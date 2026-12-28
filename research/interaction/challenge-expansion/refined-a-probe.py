"""Offline arithmetic examples only, not a production game engine or device test."""
from math import sqrt, hypot, pi, atan2, degrees, isclose

rows = []
def case(label, legal, counter, detail):
    assert legal and counter, (label, legal, counter)
    rows.append((label, detail))
def inside(v, a, b): return a <= v <= b

t = (3 + sqrt(5)) / 2
case('C43-1', inside(1.5*t,3.5,4.5) and inside(1.5*t+3*1.4,7.5,8.5),
     not inside(2*t,3.5,4.5), f'first={1.5*t:.4f}, second={1.5*t+4.2:.4f}, bad={2*t:.4f}')
case('C43-2', abs(1.5*2-(2+.5*2))<=.25, abs(1.5*2-(2+.5*3))>.25, 'moving support relative offset 0 vs .5')
case('C44-1', inside((2*1+1.5)/3,.1,1.9) and inside(1.5,1.4,1.6),
     not inside(2.05,1.85,2.0),'layer COM 1.1667; top 2.05 over edge')
case('C44-2', all(inside((-2+3*x)/7,-.9,.9) for x in [0,2]),
     not inside((2+6)/7,-.9,.9),'linear load COM -2/7..4/7; counter 8/7')
case('C45-1', inside(2.8**2/2,3.8,4.2), not inside(3**2/2,3.8,4.2),'stop 3.92 vs 4.5')
vb=sqrt(7.6-2*1.8); bad=sqrt(4-2*1.8)
case('C45-2', inside(1.8,1.7,1.9) and inside(2+vb**2/2,3.7,4.3),
     not inside(2+bad**2/2,3.7,4.3),'stop A=1.8 B=4; counter B=2.2')
case('C46-1', 4*2-2**2>1.4 and inside(1*4,3.8,4.2),
     2*1-1**2<1.4,'same landing x=4, wall clearance y=4 vs 1')
case('C46-2', inside(sqrt(2*2*1)*1,1.8,2.2), not inside(-2,1.8,2.2),'pendulum speed ±2; x=±2')
# Relative positions for 2s acceleration then 2s deceleration:
def rel(a,b):
    x = .5*a*4; u = 2*a
    return x, x+2*u+.5*b*4, u +2*b
p=rel(0,0); q=rel(-1,1)
case('C47-1', all(abs(x)<=1.5 for x in p[:2]), abs(q[0])>1.5, 'required +1/-1 convey acceleration; cargo x=0 vs x=-2; platform x=4')
p=rel(-.2,.2); q=rel(-.6,.6)
case('C47-2', all(abs(x)<=1 for x in p[:2]) and isclose(p[2],0,abs_tol=1e-10),
     abs(q[0])>1,'required convey acceleration; cargo A x=-.4,-.8; bad first -1.2; cargo B static where net <=.5')
R=4.5; y=R-sqrt(R*R-4); offset=hypot(2,y-2)
case('C48-1', 2**2/2<=2 and (3**2-2**2)/2<=10, offset>2.25,
     f'bad maximum-steer true arc at x=2: y={y:.4f}, center distance={offset:.4f}')
case('C48-2', inside(.5,-.6,.6) and isclose(1-1,0), 1>.75 and not isclose(1-2,0),
     'correct y=.5,w=0; bad no steering crosses; overshoot w=-1')
case('C49-1', 90*2>=180-15 and 4-1>=1 and 4-3>=1, abs(90-0)>15,'2s angular swing, 1s margin; early turn misses first')
case('C49-2', .5+90/90<=3.5-1 and 3.5-1>=1, .5+90/90>3.5-2.5,
     'switch plus rotation=1.5s; full aim at 2.5s, 1s buffer before 3.5s; late=1s available')
case('C50-1', isclose(.5+.5*sqrt(7)**2,4) and isclose(4-.5*sqrt(8)**2,0,abs_tol=1e-9) and sqrt(2)<sqrt(7),
     isclose(.5-.5*1**2,0),'red arrives sqrt7, blue wall sqrt2, blue return sqrt8')
case('C50-2', isclose(1+.5*sqrt(6)**2,4) and isclose(3+.5*sqrt(6)**2,6) and .1<=.15<.3 and isclose(6-.5*sqrt(12)**2,0,abs_tol=1e-9) and isclose(6-.5*2**2,4),
     isclose(1-.5*sqrt(2)**2,0,abs_tol=1e-9) and 6!=0,'right: red enters small hole, blue hits wall and stops; left: blue bypasses small hole to its large hole; left first red wrong-hole')
case('C51-1', all(inside(dx,.4,.9) for dx in [.8,.8,.8]), 1.1>.9,'distance .8,.8,.8; bad 1.1')
d=hypot(.55,.55)
case('C51-2', inside(d,.4,.9) and abs(degrees(atan2(.55,.55))-45)<=10
     and abs(degrees(atan2(-.55,.55))+45)<=10 and abs(0-45)>10,
     abs(0-(45-45))<=10,'split directions ±45°; wrong rotation hits 0°')
def solve52(switch):
    tiles=[('point','dot'),('round','stripe'),('point','dot'),('point','stripe')]
    out=[('L' if t[0]=='point' else 'R') if i<switch else ('L' if t[1]=='stripe' else 'R')
         for i,t in enumerate(tiles)]
    return out.count('L')==2 and out[2]=='R',out
good,ok=solve52(2); bad,fail=solve52(1)
case('C52-1', good, not bad,f'switch after 2: {ok}; after 1: {fail}')
def run(order, starts, deadline, slot=.6):
    t=.1; times={}
    for key in order:
        t=max(t,starts[key])+slot
        times[key]=t
    return all(times[k]<=deadline[k]+1e-9 for k in times),times
starts={'A1':0,'A2':.6,'B1':0}; dl={'A1':1.4,'A2':2.1,'B1':.8}
good,tgood=run(['B1','A1','A2'],starts,dl); bad,tbad=run(['A1','B1','A2'],starts,dl)
case('C52-2', good,not bad,'B1/A1/A2 feasible; A1/B1/A2 misses B1 deadline')
print('20/20 success and near-miss arithmetic predicates passed (not engine, rendered gameplay or human evaluation)')
for name, detail in rows: print(name,detail,sep='\t')
