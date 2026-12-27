#!/usr/bin/env python3
"""Isolated collision geometry candidate study. No game runtime or mechanics.
Usage: python collision_geometry.py --index <repo/assets/battle/battle-index.json> --out <directory>
Only reads existing index; writes JSON/PNG to output. Requires Pillow for diagrams.
"""
import argparse,collections,itertools,json,math,os,platform,random,statistics,time
from pathlib import Path
from PIL import Image,ImageDraw,ImageFont
SEED=20261227
P=(.50,.85)
R={
 'H-historical':{'player':.038,'small':.021,'medium':.030,'large':.041,'boss':.062},
 'C-compact':{'player':.030,'small':.018,'medium':.026,'large':.036,'boss':.054},
 'M-moderate':{'player':.032,'small':.021,'medium':.030,'large':.040,'boss':.060},
 'W-wide':{'player':.038,'small':.025,'medium':.036,'large':.048,'boss':.075},
}
RANKS=('player','small','medium','large','boss')
EPS=1e-10
Q=.54 # historical debug ellipse aspect only; not formal screen mapper
def dist(a,b): return math.hypot(a[0]-b[0],a[1]-b[1])
def dot(a,b): return a[0]*b[0]+a[1]*b[1]
def coll(a,b,ra,rb):return dist(a,b)<=ra+rb+EPS
def pen(a,b,ra,rb): return max(0,ra+rb-dist(a,b))
def clamp(a,r):return [max(r,min(1-r,a[0])),max(r,min(1-r,a[1]))]
def sd(p,a,b):
    d=(b[0]-a[0],b[1]-a[1]); m=dot(d,d)
    z=0 if m==0 else max(0,min(1,dot((p[0]-a[0],p[1]-a[1]),d)/m))
    return dist(p,(a[0]+d[0]*z,a[1]+d[1]*z))
def seg_hit(p,r,a,b,stroke): return sd(p,a,b)<=r+stroke+EPS
def project(p,s=1,q=Q): return (s*p[0],s*(.5+q*(p[1]-.5)))
def inv(p,s=1,q=Q): return (p[0]/s,.5+(p[1]/s-.5)/q)
def metrics(xy,rs):
    vals=[pen(xy[i],xy[j],rs[i],rs[j]) for i,j in itertools.combinations(range(len(xy)),2)]
    non=[a for a in vals if a>1e-6]
    return {'pairs':len(vals),'overlapping_pairs':len(non),'max_penetration':round(max(non,default=0),7),'sum_penetration':round(sum(non),7),'out_of_bounds':sum(dist(a,clamp(a,r))>1e-8 for a,r in zip(xy,rs))}
def ringslots(p,e):
    # Geometric upper bound on equal-size ring touching player in front semicircle:
    # adjacent centers separated by >= enemy diameter, endpoints may be tangential.
    return 1+math.floor(math.pi/(2*math.asin(e/(p+e)))+EPS)
def fixture(n,boss,seed,cluster):
    g=random.Random(seed); ranks=['player']; xy=[list(P)]
    if boss:ranks+=['boss'];xy+=[[.50,.45]]
    for j in range(n):
        rank=['small','small','medium','medium','large'][j%5]
        ranks.append(rank)
        if cluster:
            xy.append([max(.02,min(.98,g.gauss(.5,.21))),max(.03,min(.83,g.gauss(.50,.19)))])
        else:
            xy.append([g.uniform(.03,.97),g.uniform(.03,.80)])
    return ranks,xy
def separate(xy,ranks,rr,steps=16):
    # Offline pair-overlap projection of a static point set, not game AI/physics.
    # Only player fixed; boss treated like any other disk for this illustrative test.
    # Script does not apply any game skill/AI/rules; forced-displacement priority
    # is a separate static witness.
    rs=[rr[k] for k in ranks]
    q=[list(a) if i==0 else clamp(a,rs[i]) for i,a in enumerate(xy)]
    pairs=list(itertools.combinations(range(len(q)),2))
    start=time.perf_counter_ns()
    for t in range(steps):
        for i,j in (pairs if t%2==0 else reversed(pairs)):
            x=q[j][0]-q[i][0];y=q[j][1]-q[i][1];d=math.hypot(x,y);over=rs[i]+rs[j]-d
            if over<=1e-9:continue
            if d==0: ux,uy=1,0
            else:ux,uy=x/d,y/d
            if i==0: wi,wj=0,1
            else:wi,wj=.5,.5
            if wi:q[i]=clamp((q[i][0]-ux*over*wi,q[i][1]-uy*over*wi),rs[i])
            q[j]=clamp((q[j][0]+ux*over*wj,q[j][1]+uy*over*wj),rs[j])
    return q,(time.perf_counter_ns()-start)/1e6
def run(rr):
    result={'radii':rr,'contact_distance_from_player':{k:rr['player']+rr[k] for k in RANKS[1:]},'equal_size_front_half_ring_capacity':{k:ringslots(rr['player'],rr[k]) for k in RANKS[1:]}}
    result['contact_boundary_tests']=[]
    for a,b in itertools.combinations_with_replacement(RANKS,2):
        for ang in (0,math.pi/2,math.pi/4):
            for label,delta,expect in [('inside',-.0001,True),('touch',0,True),('outside',.0001,False)]:
                d=rr[a]+rr[b]+delta; p=(.5,.5); q=(p[0]+math.cos(ang)*d,p[1]+math.sin(ang)*d)
                result['contact_boundary_tests'].append({'pair':[a,b],'angle':ang,'probe':label,'pass':coll(p,q,rr[a],rr[b])==expect})
    result['bounds_tests']=[]
    for k,r in rr.items():
        for q in [(-.12,.5),(1.18,.5),(.5,-.12),(.5,1.2),(-.1,-.1),(1.2,1.2)]:
            c=clamp(q,r); result['bounds_tests'].append({'class':k,'start':q,'end':c,'pass':all(r-EPS<=i<=1-r+EPS for i in c)})
    result['geometric_skill_tests']=[]
    # Mock path and arbitrary area only; no actual skill range or damage is adopted.
    for k,r in rr.items():
        for label,d,expect in [('inside',r+.006-.0001,True),('touch',r+.006,True),('outside',r+.006+.0001,False)]:
            hit=seg_hit((.5,.3+d),r,(.1,.3),(.9,.3),.006)
            area=coll((.5,.5),(.5+(.12+r+(-.0001 if label=='inside' else 0 if label=='touch' else .0001)),.5),.12,r)
            result['geometric_skill_tests'].append({'class':k,'case':label,'mock_segment_contact':hit,'mock_area_contact':area,'pass':hit==expect and area==expect})
    # Device-invariant inverse projection and floating ground authority.
    result['device_tests']=[]
    a=(.30,.35);b=(.30,.35+rr['medium']+rr['large']+.0001)
    for s,dpr in ((360,2),(378,2),(720,1),(832,1)):
        A=inv(project(a,s*dpr),s*dpr);B=inv(project(b,s*dpr),s*dpr)
        result['device_tests'].append({'css_square':s,'dpr':dpr,'max_roundtrip_error':max(dist(a,A),dist(b,B)),'result_equal':coll(a,b,rr['medium'],rr['large'])==coll(A,B,rr['medium'],rr['large'])})
    result['density']=[]
    boards={}
    for n,boss,cluster in [(12,False,False),(12,True,False),(64,False,True),(64,True,True),(128,True,True)]:
        key=f'{n}'+('plus-boss' if boss else '')
        measures=[]; examples=[]
        for idx in range(3):
            ranks,xy=fixture(n,boss,SEED+idx,cluster)
            rs=[rr[k] for k in ranks]
            after,dt=separate(xy,ranks,rr)
            measures.append({'seed':SEED+idx,'initial':metrics(xy,rs),'after_16_static_passes':metrics(after,rs),'elapsed_ms':round(dt,3),'fixed_player_unchanged':after[0]==xy[0]})
            examples.append((ranks,xy,after))
        total_area=sum(math.pi*rr[k]**2 for k in examples[0][0][1:])
        result['density'].append({'scenario':key,'n_enemy':n+boss,'candidate_front_rect_area':.85,'disks_area_over_front_rect_percent':round(100*total_area/.85,2),'samples':measures})
        if n==64 and boss: boards[key]=examples[0]
    # Static corridor witness: one fixed boss on centerline, player at bottom.
    # Legal clearance on x-axis around a boss is >2? blockers are not scenery.
    # Width is free center space from wall with each mover's radius to centerline exclusion boundary.
    result['one_boss_clear_side_lane_width']={k:round(.5-rr['boss']-2*rr[k],6) for k in RANKS[1:]}
    dest=(.5+rr['player']*.5,.85); displacement_overlap=pen(dest,P,rr['medium'],rr['player'])
    result['forced_move_witness']={'normal_target_start':[.6,.55],'mock_forced_destination':dest,'geometric_overlap_at_authoritative_destination':displacement_overlap,'normal_medium_contact':coll(dest,P,rr['medium'],rr['player']),'note':'No forced move solver executed: geometric conflict only. The existing priority prohibits generic repulsion from cancelling a legal forced destination and bosses retain existing immunity; precise event ordering/depenetration after forced movement remains batch 2.'}
    return result,boards
def anchor_audit(index):
    rows=index['assets']; cats=collections.Counter(); evidence={}
    for a in rows:
        if a['type'] not in ('enemy','boss'):continue
        k=a['size_class'];cats[k]+=1;i=a['visible_bbox'];x,y=a['anchor']['x'],a['anchor']['y']; pts=a.get('contact_points',[])
        w=i[2]-i[0];h=i[3]-i[1]
        rec={'id':a['id'],'name':a['name'],'size_class':k,'locomotion':a['locomotion'],'width_over_height':round(w/h,4),'anchor_within_bbox':i[0]<=x<=i[2] and i[1]<=y<=i[3],'bbox_anchor_normalized':[(x-i[0])/w,(y-i[1])/h],'contact_points_count':len(pts),'floating_offset':a.get('floating_offset',0),'contact_points_in_bbox':all(i[0]<=p[0]<=i[2] and i[1]<=p[1]<=i[3] for p in pts)}
        if pts:
            rec['max_contact_offset_over_visible_height']=round(max(math.hypot(p[0]-x,p[1]-y) for p in pts)/h,4)
        evidence[a['id']]=rec
    players=[a for a in rows if a['type']=='player']
    player_support=[]
    for a in players:
        b=a['visible_bbox']; h=b[3]-b[1]; c=a['anchor'];pts=a.get('contact_points',[])
        if pts:
            radius=max(math.hypot((p[0]-c['x'])*.18/h,(p[1]-c['y'])*.18/h/Q) for p in pts)
            player_support.append({'id':a['id'],'max_contact_distance':radius})
    prs=[x['max_contact_distance'] for x in player_support]
    return {'player_support_reference_only':{'height':.18,'projection_y':Q,'players_with_visible_contact_points':len(prs),'median':statistics.median(prs),'range':[min(prs),max(prs)],'within_sample_radius':{str(r):sum(v<=r for v in prs) for r in (.03,.032,.038)},'rows':player_support,'note':'Illustrative conversion of authored foot contact points using the historical .54 debug display factor, not hitbox requirements; does not score image quality.'},'classes':dict(cats),'motion':dict(collections.Counter(r['locomotion'] for r in evidence.values())),'anchors_within_visible_bbox':sum(r['anchor_within_bbox'] for r in evidence.values()),'contacts_within_visible_bbox':sum(r['contact_points_in_bbox'] for r in evidence.values()),'rows':list(evidence.values()),'note':'Index audit only. Contact points and visible boxes are measured visual anchors, not collision radii.'}
COL={'player':'#ffc96d','small':'#59dbac','medium':'#5fb8f0','large':'#dc83e9','boss':'#fa7a62'}
def font(n,bold=False):
    p='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf' if bold else '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
    return ImageFont.truetype(p,n)
def render(out,results,boards):
    im=Image.new('RGB',(1580,1180),'#131b27');d=ImageDraw.Draw(im)
    d.text((26,18),'Collision geometry study - normalized ground plane, not sprite sizes',font=font(28,True),fill='#f1f5fd')
    d.text((26,58),'Identical seed 20261227 | 64 regular + 1 boss + fixed player | synthetic static stress, NOT a game cap',font=font(18),fill='#b7c8d8')
    def panel(origin,rank,xy,rr,scale,title,caption):
        ox,oy=origin
        d.text((ox,oy),title,font=font(19,True),fill='#f1f5fd')
        d.text((ox,oy+24),caption,font=font(15),fill='#b7c8d8')
        y0=oy+48
        d.rectangle((ox,y0,ox+scale,y0+scale),outline='#617d92',fill='#1e3042',width=2)
        d.line((ox,y0+.85*scale,ox+scale,y0+.85*scale),fill='#7b868f',width=1)
        for k,p in zip(rank,xy):
            x=ox+p[0]*scale;y=y0+p[1]*scale;r=rr[k]*scale
            d.ellipse((x-r,y-r,x+r,y+r),outline=COL[k],width=2)
            d.ellipse((x-2,y-2,x+2,y+2),fill=COL[k])
        if 'boss' in rank:
            i=rank.index('boss');p=xy[i]
            d.text((ox+p[0]*scale+10,y0+p[1]*scale-15),'B',font=font(13,True),fill=COL['boss'])
    width=354
    for idx,(key,rr) in enumerate(R.items()):
        r,initial,after=boards[key]['64plus-boss']; x=26+idx*388
        row=next(v for v in results[key]['density'] if v['scenario']=='64plus-boss')['samples'][0]
        panel((x,100),r,initial,rr,width,key+' / before',f"overlap pairs: {row['initial']['overlapping_pairs']}")
        panel((x,530),r,after,rr,width,key+' / after 16 passes',f"overlap pairs: {row['after_16_static_passes']['overlapping_pairs']}")
    dx=28
    for k in RANKS:
        d.ellipse((dx,992,dx+19,1011),outline=COL[k],width=3);d.text((dx+27,991),k,font=font(18),fill='#e0eaf2');dx+=146
    d.text((28,1040),'Circles = logical disks; line = player ground Y (not a collision wall). Every actor uses ground anchor.',font=font(19),fill='#e0eaf2')
    d.text((28,1075),'Pair projection is a diagnostic, not enemy motion, attack logic, a spawn rule or a proposed hard crowd cap.',font=font(18),fill='#b7c8d8')
    d.text((28,1108),'Residual overlap is intentionally reported; no guarantee of complete packing or engine performance.',font=font(18),fill='#b7c8d8')
    im.save(out/'collision-geometry-comparison.png')
    im=Image.new('RGB',(1280,770),'#141e29');d=ImageDraw.Draw(im)
    d.text((24,18),'Moderate candidate | circles in ground coordinates, projection only for presentation',font=font(24,True),fill='#eaf0f8')
    rr=R['M-moderate'];s=470
    def plot(ox,oy,q):
        d.rectangle((ox,oy,ox+s,oy+s),fill='#203044',outline='#597488',width=2)
        def pt(v):x,y=project(v,s,q);return ox+x,oy+y
        def ring(p,r,col):x,y=pt(p);d.ellipse((x-r*s,y-r*s*q,x+r*s,y+r*s*q),outline=col,width=3);d.ellipse((x-3,y-3,x+3,y+3),fill=col)
        for i,k in enumerate(RANKS[1:]):
            p=(.18+i*.21,.84); ring(p,rr['player'],COL['player'])
            r=rr[k];v=(p[0],p[1]-rr['player']-r)
            ring(v,r,COL[k]); x,y=pt(v);d.text((x-12,y-18),k[0].upper(),font=font(12,True),fill=COL[k])
        # independent geometry witnesses not formal skill shape or radius
        v=(.42,.34); ring(v,rr['medium'],COL['medium']);a=pt((.10,.34-rr['medium']-.006));b=pt((.90,.34-rr['medium']-.006))
        d.line([a,b],fill='#f1f4f7',width=max(1,round(.012*s*q)))
        d.text((int(a[0]),int(a[1])-24),'synthetic tangent segment',font=font(14),fill='#f1f4f7')
        f=(.70,.45); ring(f,rr['large'],COL['large'])
        x,y=pt(f); y2=y-.14*.24*s
        d.line((x,y,x,y2),fill='#cad2da',width=1);d.ellipse((x-4,y2-4,x+4,y2+4),fill='#cad2da');d.text((x+8,y2-18),'floating visual marker',font=font(14),fill='#cad2da')
    d.text((48,75),'Logical 2D | q=1',font=font(19,True),fill='#eaf0f8');plot(48,105,1)
    d.text((687,75),'Historical debug ellipse | q=.54',font=font(19,True),fill='#eaf0f8');plot(687,105,.54)
    d.text((28,610),'Identical ground tangency under x/y projection; never compare CSS pixel Euclidean distances.',font=font(19),fill='#eaf0f8')
    d.text((28,645),'Floating marker is NOT a separate hitbox. The ground disk remains fixed. No shadow or art-pixel hit tests.',font=font(18),fill='#b7c8d8')
    d.text((28,680),'Mock segment and rings show geometry only, not skill range, targeting permissions, damage, or physics.',font=font(18),fill='#b7c8d8')
    im.save(out/'collision-anchor-projection.png')
def render_anchor_examples(index,repo,out):
    # Actual formal sprites only; read-only display; normalized candidate radii
    # compared at historical or discussion reference heights, NOT A-line recommendation.
    ids=['battle-player-00-male','battle-player-00-female','battle-enemy-01','battle-enemy-03','battle-enemy-36','battle-enemy-34','battle-enemy-17','battle-enemy-24','battle-boss-14','battle-boss-32']
    rows={a['id']:a for a in index['assets']};rr=R['M-moderate'];hs={'player':.18,'small':.09,'medium':.15,'large':.24,'boss':.36}
    im=Image.new('RGB',(2440,1115),'#14202e');d=ImageDraw.Draw(im)
    d.text((24,20),'Formal asset anchors | candidate disk independent of visual height',font=font(27,True),fill='#eaf1fa')
    d.text((24,57),'Illustrative 720 px scene scale | heights 18 / 9 / 15 / 24 / 36% | historical debug projection .54 only',font=font(18),fill='#b9c8d7')
    for idx,aid in enumerate(ids):
        a=rows[aid];k=a['size_class'];f=open(repo/a['path'],'rb');sprite=Image.open(f).convert('RGBA')
        # Canvas location from georeferenced ground anchor, not bottom of image.
        x0=25+(idx%5)*481;y0=95+(idx//5)*485;cx=x0+232;cy=y0+395
        d.rounded_rectangle((x0,y0,x0+462,y0+465),radius=8,fill='#253748')
        d.text((x0+10,y0+8),aid.replace('battle-',''),font=font(16,True),fill='#f2f6ff')
        d.text((x0+10,y0+30),f"{k} / {a['locomotion']} / h={hs[k]*100:.0f}%  r={rr[k]*100:.1f}%",font=font(15),fill='#bdcfdb')
        b=a['visible_bbox'];scale=720*hs[k]/(b[3]-b[1]);offset=720*hs[k]*a.get('floating_offset',0)
        r=720*rr[k];d.ellipse((cx-r,cy-r*Q,cx+r,cy+r*Q),fill='#192833',outline=COL[k],width=2)
        sw,sh=sprite.size;sprite=sprite.resize((round(sw*scale),round(sh*scale)),Image.Resampling.LANCZOS)
        ax,ay=a['anchor']['x'],a['anchor']['y']; px=round(cx-ax*scale);py=round(cy-ay*scale-offset)
        im.paste(sprite,(px,py),sprite);d=ImageDraw.Draw(im)
        d.ellipse((cx-r,cy-r*Q,cx+r,cy+r*Q),outline=COL[k],width=2)
        d.ellipse((cx-3,cy-3,cx+3,cy+3),fill='#fff2ad')
        for cp in a.get('contact_points',[]):
            xx=cx+(cp[0]-ax)*scale;yy=cy+(cp[1]-ay)*scale-offset
            d.ellipse((xx-3,yy-3,xx+3,yy+3),fill='#f8edf7',outline='#18202b')
        if offset:
            d.line((cx,cy,cx,cy-offset),fill='#fff2ad',width=2)
            d.ellipse((cx-3,cy-offset-3,cx+3,cy-offset+3),fill='#fff2ad')
        d.text((x0+10,y0+440),'Yellow=ground anchor  White=visible feet',font=font(12),fill='#e0e7ef')
    d.text((24,1083),'Art may extend beyond the logical disk; visual overhang, foot span, shadows and floating offset are not per-pixel hitboxes.',font=font(16),fill='#b9c8d7')
    im.save(out/'collision-real-anchor-examples.png')

def main():
    p=argparse.ArgumentParser();p.add_argument('--index',type=Path,required=True);p.add_argument('--out',type=Path,required=True);p.add_argument('--repo',type=Path,help='Optional checkout with representative formal WebPs, used only in read-only anchor diagram');a=p.parse_args();a.out.mkdir(parents=True,exist_ok=True)
    start=time.monotonic();idx=json.loads(a.index.read_text())
    res={};boards={}
    for k,rr in R.items(): res[k],boards[k]=run(rr)
    result={'run_type':'isolated geometry study; not game engine, not formal parameters','seed':SEED,'normalized_ground_domain':[0,1],'projection_debug_y_factor':Q,'player_anchor_fixture':P,'python':platform.python_version(),'platform':platform.platform(),'machine':platform.machine(),'index_anchor_audit':anchor_audit(idx),'candidates':res,'method':{'repulsion_static_passes':16,'synthetic_scenarios':'12/64 and 128 regular, some with one boss; three seeds per candidate; not spawn rules, not caps','device_projection':'continuous forward/inverse, no pixel rounding, q=.54 illustrative only','collision':'closed circles; tangent included; EPS 1e-10 tolerance demonstration only; boundary clamp for disks only; choose final tolerance in engine implementation','force':'illustrative conflict, no simulation, not new mechanics'}}
    render(a.out,res,boards)
    if a.repo: render_anchor_examples(idx,a.repo,a.out)
    result['elapsed_seconds']=round(time.monotonic()-start,3)
    (a.out/'collision-geometry-results.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
    print(json.dumps({k:{'pass':all(t['pass'] for t in v['contact_boundary_tests']+v['bounds_tests']+v['geometric_skill_tests']),'devices':all(t['result_equal'] for t in v['device_tests']),'density':[(r['scenario'],r['disks_area_over_front_rect_percent'],[t['after_16_static_passes']['overlapping_pairs'] for t in r['samples']],[t['after_16_static_passes']['max_penetration'] for t in r['samples']]) for r in v['density']]} for k,v in res.items()},indent=2))
if __name__=='__main__':main()
