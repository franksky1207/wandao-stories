import numpy as np
from PIL import Image,ImageDraw
from scipy.ndimage import gaussian_filter, map_coordinates, zoom, label
from pathlib import Path
BASE=Path(__import__('os').environ.get('ROTATION_STUDY_INPUT', '.')); OUT=BASE/'c2'; W,H=300,600
def extract(p,lo=0,hi=None):
    a=np.asarray(Image.open(p).convert('RGBA'))[:,lo:hi]
    mask=a[:,:,3]>128
    l,n=label(mask)
    ids=np.bincount(l.ravel());ids[0]=0
    mask=l==ids.argmax()
    y,x=np.where(mask)
    crop=Image.fromarray(a).crop((max(0,x.min()-3),max(0,y.min()-3),min(a.shape[1],x.max()+4),min(a.shape[0],y.max()+4)))
    size=(round(crop.width*(H-16)/crop.height),H-16)
    crop=crop.resize(size,Image.Resampling.LANCZOS)
    im=Image.new('RGBA',(W,H));im.paste(crop,((W-crop.width)//2,H-8-crop.height))
    a=np.asarray(im)/255.
    a[:,:,:3]*=a[:,:,3:]
    return a
def remap(a,x,y):
    return np.stack([map_coordinates(a[:,:,i],[y,x],order=1,mode='constant',cval=0) for i in range(a.shape[2])],axis=-1)
def gray(a): return a[:,:,:3]@np.array([.299,.587,.114])+.35*(1-a[:,:,3])
def flow(a,b):
    A,B=gray(a),gray(b)
    uv=None
    for scale in [.125,.25,.5,1]:
        f,g=[zoom(z,scale,order=1) for z in [A,B]]
        y,x=np.mgrid[:f.shape[0],:f.shape[1]].astype(float)
        if uv is None: u=np.zeros_like(f);v=u.copy()
        else:
            u=zoom(uv[0],(f.shape[0]/uv[0].shape[0],f.shape[1]/uv[0].shape[1]),order=1)*2
            v=zoom(uv[1],(f.shape[0]/uv[1].shape[0],f.shape[1]/uv[1].shape[1]),order=1)*2
        for _ in range(4):
            w=map_coordinates(g,[y+v,x+u],order=1,mode='nearest')
            iy,ix=np.gradient(gaussian_filter((f+w)*.5,.8));it=w-f
            du=np.zeros_like(f);dv=du.copy()
            for _ in range(55):
                au=gaussian_filter(du,1);av=gaussian_filter(dv,1)
                r=(ix*au+iy*av+it)/(.035**2+ix*ix+iy*iy)
                du=au-ix*r;dv=av-iy*r
            u+=np.clip(du,-4,4);v+=np.clip(dv,-4,4)
        uv=u,v
    return uv
def unprem(a):
    b=a.copy();b[:,:,:3]/=np.maximum(b[:,:,3:],1e-7)
    return Image.fromarray(np.uint8(np.clip(b*255,0,255)), 'RGBA')
def composite(a,b,t,ab,ba):
    y,x=np.mgrid[:H,:W].astype(float)
    a1=remap(a,x-t*ab[0],y-t*ab[1]);b1=remap(b,x-(1-t)*ba[0],y-(1-t)*ba[1])
    return unprem((1-t)*a1+t*b1)
def rowbounds(a):
    rows=np.where(a[:,:,3]>.35);lo=np.full(H,np.nan);hi=lo.copy()
    for y in np.unique(rows[0]):
        xx=rows[1][rows[0]==y];lo[y]=xx.min();hi[y]=xx.max()
    y=np.arange(H);lo=np.interp(y,y[np.isfinite(lo)],lo[np.isfinite(lo)]);hi=np.interp(y,y[np.isfinite(hi)],hi[np.isfinite(hi)])
    return gaussian_filter(lo,3),gaussian_filter(hi,3)
def shape(a,b,t):
    y,x=np.mgrid[:H,:W].astype(float)
    l,r=rowbounds(a);p,q=rowbounds(b);L=l*(1-t)+p*t;R=r*(1-t)+q*t
    frac=(x-L[:,None])/np.maximum(1,R-L)[:,None]
    A=remap(a,l[:,None]+frac*(r-l)[:,None],y)
    B=remap(b,p[:,None]+frac*(q-p)[:,None],y)
    return unprem((1-t)*A+t*B)
for sex,side in [('male',(450,880)),('female',(0,590))]:
    a=extract(BASE/(sex+'.png'))
    b=extract(BASE/(sex+'-sheet.png'),*side)
    ab=flow(a,b);ba=flow(b,a)
    imgs=[('0°原正面',unprem(a))]
    for t in [.25,.5]:
        for method,fn in [('flow',lambda:composite(a,b,t,ab,ba)),('row',lambda:shape(a,b,t))]:
            im=fn();name=f'{sex}-{method}-{t*90:g}.png';im.save(OUT/name);imgs.append((name,im))
    imgs.append(('90° side',unprem(b)))
    contact=Image.new('RGB',(W*6,H+32),'#686868');d=ImageDraw.Draw(contact)
    for i,(n,im) in enumerate(imgs):
        contact.paste(im,(i*W,32),im);d.text((i*W+5,8),n.replace('0°原正面','0 front'),fill='white')
    contact.save(OUT/(sex+'-comparison.jpg'),quality=91)
