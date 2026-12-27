"""Sprite sheet trials: non-destructive alpha/crop validation, transparent WebP, per-frame source evidence.
Usage: python tools/effect_art_trial.py --plan path.json --output assets/battle/effects --evidence evidence-dir
Plan includes sheet source path, explicit rectangles, frame assignment, and edge-cleanup policy. 
No generation; no original sheet retained in deployment.
"""
from PIL import Image
from pathlib import Path
import argparse, hashlib, json, math
import numpy as np

def sha(p):return hashlib.sha256(Path(p).read_bytes()).hexdigest()
def box(a, threshold=24):
    mask=a>threshold
    y,x=np.where(mask)
    if not len(x):return None
    return int(x.min()),int(y.min()),int(x.max()+1),int(y.max()+1)
def edges(a,n=3):
    return np.concatenate((a[:n,:].flatten(),a[-n:,:].flatten(),a[:,:n].flatten(),a[:,-n:].flatten()))
def fixed_alpha(img, threshold=8):
    # Only clear near-zero matte noise. Intrinsic semitransparent particles > threshold retained.
    x=np.array(img.convert('RGBA'))
    masked=x[:,:,3]<=threshold
    x[masked]=0
    return Image.fromarray(x),float(masked.mean())
def rect_grid(img,cols,rows,manual=None):
    if manual:return manual
    w,h=img.size
    return [[round(x*w/cols),round(y*h/rows),round((x+1)*w/cols),round((y+1)*h/rows)] for y in range(rows) for x in range(cols)]
def smart_boundaries(img,cols,rows):
    # Use actual transparent gaps around nominal lattice; boundary shifts limited to 10% cell pitch.
    a=np.array(img)[:,:,3];h,w=a.shape
    pp=np.maximum(a.astype(float)-40,0)**2
    yy=[0];xx=[0]
    for j in range(1,rows):
        nom=j*h/rows; radius=max(3,round(h/rows*.11)); cand=range(round(nom)-radius,round(nom)+radius+1)
        yy.append(min(cand,key=lambda n: pp[n-1:n+2].sum()+abs(n-nom)*pp.mean()*w*.03))
    yy.append(h)
    out=[]
    for y in range(rows):
        xs=[0]
        for j in range(1,cols):
            nom=j*w/cols; radius=max(3,round(w/cols*.12)); cand=range(round(nom)-radius,round(nom)+radius+1)
            xs.append(min(cand,key=lambda n:pp[yy[y]:yy[y+1],n-1:n+2].sum()+abs(n-nom)*pp.mean()*(yy[y+1]-yy[y])*.03))
        xs.append(w)
        out += [[xs[x],yy[y],xs[x+1],yy[y+1]] for x in range(cols)]
    return out
def normalize_frame(img,rect,pad,cw,ch,origin,scale):
    # Preserve relative shape growth and the group's common reference center/foot anchor.
    a=np.array(img)[:,:,3]; b=box(a,12)
    if not b:return None
    w,h=img.size;ax,ay=origin
    crop=img
    if scale != 1:
        crop=img.resize((max(1,round(w*scale)),max(1,round(h*scale))),Image.Resampling.LANCZOS)
    target=Image.new('RGBA',(cw,ch))
    if abs(cw/2-ax*scale)>cw or abs(ch/2-ay*scale)>ch:raise ValueError('anchor outside target')
    ox=round(cw/2-ax*scale);oy=round(ch/2-ay*scale)
    target.alpha_composite(crop,(ox,oy))
    return target
def run(plan,output,evidence,catalog):
    output.mkdir(parents=True,exist_ok=True); evidence.mkdir(parents=True,exist_ok=True)
    cats={x['id']:x for x in catalog['assets']}
    groups={}; reports=[]; sheet_reports=[]
    for sheet in plan['sheets']:
        im=Image.open(sheet['path'])
        if im.mode!='RGBA':raise ValueError('Expected RGBA '+str(sheet['path']))
        alpha=np.array(im)[:,:,3]
        rects=sheet.get('rects') or smart_boundaries(im,*sheet['layout'])
        srep={'sheet':sheet['id'],'sha256':sha(sheet['path']),'size':im.size,'layout':sheet['layout'],'transparent_fraction':float((alpha<=8).mean()),'cells':[],'notes':sheet.get('notes','')}
        if sheet.get('reject'):
            srep['rejected']=sheet['reject'];sheet_reports.append(srep);continue
        for i,(rec,spec) in enumerate(zip(rects,sheet['cells']),1):
            if spec is None:continue
            aid,frame=spec[:2]
            img=im.crop(rec)
            a=np.array(img)[:,:,3]; ed=edges(a); bb=box(a,24); significant=box(a,96)
            report={'sheet':sheet['id'],'cell':i,'asset_id':aid,'frame':frame,'rect':rec,'raw_cell_px':img.size,
               'edge_alpha_gt_32':float((ed>32).mean()),'edge_alpha_gt_128':float((ed>128).mean()),'content_bbox_alpha_gt_24':bb,'core_bbox_gt_96':significant}
            if not bb or not significant:report['problem']='空白或無清楚核心'
            elif (ed>128).mean()>.015:report['problem']='明顯跨格或截斷（不接受強 alpha 切割，需另裁框／重製）'
            if sheet.get('reject_cells',{}).get(str(i)):report['problem']=sheet['reject_cells'][str(i)]
            if 'problem' not in report:
                img,_=fixed_alpha(img,8)
                # Very low alpha from sheet-wide haze can remain. Only subtract near-border matte
                # when it is <=32 and clearly broad, not the intrinsic sprite/particle core.
                if (ed>16).mean()>.05 and (ed>128).mean()<=.015:
                    xa=np.array(img); hh,ww=xa.shape[:2]; Y,X=np.indices((hh,ww))
                    dist=np.minimum.reduce([X,Y,ww-1-X,hh-1-Y]); border=dist<max(4,min(hh,ww)*.095)
                    near=border & (xa[:,:,3]<=32)
                    xa[near]=0;img=Image.fromarray(xa)
                    report['cleanup']='距邊緣約9.5%且alpha≤32的薄霧雜訊清理；保留主體與其他半透明像素'
                # Refuse remaining dense low-opacity border. True transparency around all significant pixels is checked.
                a=np.array(img)[:,:,3];ed2=edges(a)
                if (ed2>32).mean()>.18:report['problem']='透明分隔不足；高透明霧跨格'
                else:groups.setdefault(aid,[]).append((frame,img,report,sheet.get('scales',{}).get(aid,1)))
            reports.append(report);srep['cells'].append(report)
        sheet_reports.append(srep)
    result=[]
    for aid,frames in groups.items():
        asset=cats[aid];frames.sort(key=lambda x:x[0]);expected=int(asset['frames'])
        if [f for f,_,_,_ in frames]!=list(range(1,expected+1)):
            for _,_,report,_ in frames:report['problem']='序列不全或其中一格未過，整組暫不匯入'
            continue
        # Fixed source-space center per frame. Ground assets prefer near ground anchor.
        anchor_type='ground' if ('地錨' in asset['anchor'] or '腳底' in asset['anchor'] or '地面' in asset['anchor'] or '柱腳' in asset['anchor']) else 'center'
        frame_infos=[]
        peak=0; max_halfw=max_halfh=0; centers=[]
        # Larger than 16px safe transparent padding. Fit full frame bounds (not thresholding solid material).
        for frame,img,report,sc in frames:
            b=box(np.array(img)[:,:,3],24);w,h=img.size
            # Center sprites at group's average cell center, never normalize each frame bbox to same size.
            if expected==1:
                ax=(b[0]+b[2])/2;ay=(b[1]+b[3])/2 if anchor_type=='center' else b[3]
            else:
                ax=w/2;ay=h/2 if anchor_type=='center' else h*.86
            centers.append((ax,ay))
            max_halfw=max(max_halfw,(ax-b[0])*sc,(b[2]-ax)*sc)
            max_halfh=max(max_halfh,(ay-b[1])*sc,(b[3]-ay)*sc)
            peak=max(peak,(b[2]-b[0])*sc,(b[3]-b[1])*sc)
        # Native effective source px measured on peak. Lower actual resolution retained if still >= min practical
        # and explicitly recorded rather than upscaled.
        req=asset['required_content_px'];quality='A'
        if peak<req:quality='B' if peak>=max(asset['display_px'][1],req*.72) else 'C'
        if quality=='C':
            for _,_,r,_ in frames:r['problem']=f'有效最高原生邊 {peak:.1f} < 欲用最小要求；不可放大蒙混'
            continue
        # Union all frame sizes in a shared native-size square. No upscaling.
        cw=max(16,int(math.ceil(2*(max_halfw+8)/8)*8));ch=max(16,int(math.ceil(2*(max_halfh+8)/8)*8))
        # Cap art to practical peak dimension only when it is oversampled; resizing is downsampling.
        # Ground anchor placed at center in padded output, not at image bottom.
        saved=[]
        # Independent static sprites crop tightly around complete alpha, and foot origin is retained as proportion.
        for (frame,img,report,sc),center in zip(frames,centers):
            if expected==1:
                b=box(np.array(img)[:,:,3],24); ax,ay=center
                # An explicit 8px transparent margin with no source resampling before cropping.
                crop=img.crop((b[0]-8,b[1]-8,b[2]+8,b[3]+8))
                cw,ch=crop.size
                origin={'x':(ax-b[0]+8)/cw,'y':(ay-b[1]+8)/ch}
                normalized=crop
            else:
                origin={'x':.5,'y':.5}
                normalized=normalize_frame(img,report['rect'],8,cw,ch,center,sc)
            if normalized is None:break
            # Downsample oversampled assets once to prototype display requirements; never upscale.
            target_max=max(req+16,asset['display_px'][1]+16)
            factor=min(1,target_max/peak)
            if factor<1:
                normalized=normalized.resize((max(8,round(normalized.width*factor)),max(8,round(normalized.height*factor))),Image.Resampling.LANCZOS)
            ow,oh=normalized.size
            # Restore post-downsample safety gutter with transparent padding only (not scaling).
            padded=Image.new('RGBA',(ow+8,oh+8));padded.alpha_composite(normalized,(4,4));normalized=padded
            origin={'x':(origin['x']*ow+4)/(ow+8),'y':(origin['y']*oh+4)/(oh+8)}
            ow,oh=normalized.size
            # guarantee zero alpha edges when rest of cell includes negligible noise; 2px perimeter only.
            xa=np.array(normalized);edge=edges(xa[:,:,3],2)
            if (edge>32).any():
                report['problem']='定位後有效內容抵邊，維持資料、不匯入';break
            xa[:2]=0;xa[-2:]=0;xa[:,:2]=0;xa[:,-2:]=0
            normalized=Image.fromarray(xa)
            f=output/(aid+('-f%02d'%frame if expected>1 else '')+'.webp')
            normalized.save(f,format='WEBP',quality=95,method=6,alpha_quality=100,exact=True,lossless=False)
            recalc=np.array(Image.open(f).convert('RGBA'))[:,:,3]
            if not np.array_equal(recalc,xa[:,:,3]):raise ValueError('WebP alpha mismatch '+str(f))
            bb=box(recalc,24);act={k:round(n/d,6) for k,n,d in [('x',bb[0],ow),('y',bb[1],oh),('width',bb[2]-bb[0],ow),('height',bb[3]-bb[1],oh)]}
            frame_infos.append(dict(path='assets/battle/effects/'+f.name,width=ow,height=oh,anchor=origin,
              actualVisibleBounds=act,sha256=sha(f),bytes=f.stat().st_size,sourceSheet=report['sheet'],sourceRect=report['rect'],sourceScale=sc,outputScale=factor))
            saved.append(f)
        if len(saved)!=expected:
            for f in saved:f.unlink()
            continue
        union={'x':round(min(f['actualVisibleBounds']['x'] for f in frame_infos),6),'y':round(min(f['actualVisibleBounds']['y'] for f in frame_infos),6)}
        union['width']=round(max(f['actualVisibleBounds']['x']+f['actualVisibleBounds']['width'] for f in frame_infos)-union['x'],6)
        union['height']=round(max(f['actualVisibleBounds']['y']+f['actualVisibleBounds']['height'] for f in frame_infos)-union['y'],6)
        for f in frame_infos:f['visibleBounds']=dict(union)
        result.append(dict(id=aid,name=asset['name'],mode=asset['mode'],display_px=asset['display_px'],required_content_px=req,
           peak_source_content_px=round(peak,2),source_frames=expected,frames=frame_infos,quality=quality,
           anchor=asset['anchor'],alpha='獨立透明 WebP Q95，Alpha 對轉檔前一致；2px安全邊與低Alpha雜訊檢查'))
    return result,sheet_reports,reports
if __name__=='__main__':
    parser=argparse.ArgumentParser();parser.add_argument('--plan',type=Path,required=True);parser.add_argument('--output',type=Path,required=True);parser.add_argument('--evidence',type=Path,required=True);parser.add_argument('--catalog',type=Path,default=Path('research/art/battle-av-rebuild/asset-catalog.json'));args=parser.parse_args()
    assets,sheets,reports=run(json.loads(args.plan.read_text()),args.output,args.evidence,json.loads(args.catalog.read_text()))
    (args.evidence/'crop-validation.json').write_text(json.dumps(dict(assets=assets,sheets=sheets,cells=reports),ensure_ascii=False,indent=2))
    print('Accepted',len(assets),'assets',sum(len(a['frames']) for a in assets),'files, rejected/held',sum('problem' in r for r in reports),'cells.')
