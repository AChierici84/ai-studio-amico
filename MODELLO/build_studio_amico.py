"""Studio Amico - mascotte 3D parametrica. Uso: python build_studio_amico.py   (pip install bpy)
Unità di lavoro = pixel dell'immagine di riferimento; SCALE le porta a 1.7 unità di altezza.
Fronte = -Y in Blender (+Z nel GLB), piedi a quota 0."""
import bpy, bmesh, math, os, sys
import numpy as np
from mathutils import Matrix
HERE=os.path.dirname(os.path.abspath(__file__)); OUT=os.path.join(HERE,'out'); os.makedirs(OUT,exist_ok=True)
FONT=os.path.join(HERE,'Fredoka_700Bold.ttf')
SCALE=1.7/317
COL=dict(blue='#a3d6ee',trim='#7fc0e0',cream='#fae7b8',orange='#f2a06a',white='#fffdf6',navy='#3f4a66',
 mouth='#7d2f2e',tongue='#f0817a',star='#ffdf7e',lav='#d5daf0',screen='#bfe0ea',gold='#f3b94f',spine='#e58a45',pink='#f59a8c')

# ================= POSE =================
MOUTH=dict(w=14,s=4,up=.7,lo=1.3,th=0,tg=0,mz=0)
DEF=dict(MOUTH, pitch=0,roll=0,yaw=0,hz=0, bzL=0,bzR=0,brL=0,brR=0,bc=1, lid=0,low=0,lc=0,ls=0,lash=0,
 px=0,pz=0,ps=1,hl=1, ck=.85,
 # braccio libero (destro del robot)
 E=(-134,0,118),W=(-133,-6,82),d=(-.22,-.12,-1),n=(1,-.15,0),tb=(1,-.2,0),td=(.05,-.15,-1),tl=8,curl=(.2,.2,.2),fl=11,
 # braccio con tablet: spostamento della mano e rotazione del tablet
 T=(0,0,0),tr=0,shr=0)
K={}
def key(name,**p): K[name]=dict(DEF,**p)
key('expr_neutral')
key('expr_happy',w=19,s=1.5,up=0,lo=17.5,th=5,tg=.5,mz=2,bzL=2,bzR=2,ck=1.05)
key('expr_sad',w=12,s=-5,up=1,lo=1,mz=-3,brL=20,brR=20,bzL=1,bzR=1,bc=.3,lid=.3,ls=.35,pz=-3,pitch=5,ck=.7)
key('expr_confused',w=9,s=-1,up=1,lo=1.4,mz=-1,bzL=7,bzR=-3,brL=6,brR=-10,roll=8,px=2.5,pz=2)
key('expr_thinking',w=8,s=-.5,up=.9,lo=1,mz=-1,bzL=5,bzR=1,brL=0,brR=-8,px=-4,pz=5.5,roll=-4,pitch=-3)
key('expr_angry',w=12,s=-4,up=1.2,lo=1.2,mz=-2,brL=-24,brR=-24,bzL=-6,bzR=-6,bc=.1,lid=.32,ls=-.42,pitch=3,ck=.8)
key('expr_surprised',w=9,s=0,up=8,lo=11,tg=.3,mz=-1,bzL=5.5,bzR=5.5,bc=1.3,ps=.82,ck=.8)
key('expr_embarrassed',w=9,s=2.5,up=.8,lo=1,mz=-1,brL=14,brR=14,bzL=2,bzR=2,px=-3,pz=-5.5,lid=.22,ck=1.5,pitch=6,roll=-4)
key('expr_tired',w=9,s=-1,up=.7,lo=2.6,mz=-2,brL=8,brR=8,bzL=-2,bzR=-2,bc=.6,lid=.62,lash=.8,pz=-4,pitch=5,ck=.75)
key('expr_excited',w=22,s=2.5,up=0,lo=22,th=5.5,tg=.5,mz=3,bzL=5,bzR=5,bc=1.2,ps=1.16,hl=1.35,ck=1.2,pitch=-3)
key('expr_worried',w=11,s=-2.5,up=1,lo=1,mz=-1,brL=22,brR=22,bzL=5,bzR=5,bc=.2,ps=.9,ck=.75)
V=lambda _k,**p:key('viseme_'+_k,**p)
V('PP',w=11,s=0,up=.5,lo=.6)
V('FF',w=13,s=1,up=2.5,lo=3,th=4.2)
V('TH',w=13,s=1,up=3,lo=5,th=2.4,tg=.72)
V('DD',w=13,s=1.5,up=2,lo=6,th=3,tg=.55)
V('KK',w=13,s=1,up=2.5,lo=8,th=2.6,tg=.35)
V('SS',w=15,s=2,up=2,lo=3.6,th=5)
V('NN',w=12,s=1.5,up=1.5,lo=3.6,tg=.6)
V('A',w=15,s=1,up=3,lo=17,th=4,tg=.38)
V('E',w=18,s=2,up=1.5,lo=9,th=4,tg=.4)
V('I',w=20,s=3,up=1,lo=5.5,th=4.2,tg=.2)
V('O',w=10,s=0,up=7,lo=10,tg=.25)
V('U',w=6,s=0,up=4.5,lo=5.5,tg=0)
G=lambda _k,**p:key('gesture_'+_k,**p)
open5=dict(curl=(-.1,-.1,-.1),fl=15,tl=12)
G('idle',E=(-136,0,119),W=(-135.5,-6,83),T=(1.2,0,1.2),hz=1)   # respiro leggero: ciclo 0<->1
G('waving',E=(-140,-6,122),W=(-150,-16,166),d=(-.18,-.1,1),n=(0,-1,0),tb=(1,0,0),td=(.75,-.1,.65),roll=-3,**open5)
G('pointing',E=(-141,-14,120),W=(-146,-34,154),d=(-.4,-.2,.9),n=(.3,-1,0),tb=(.9,-.4,.1),td=(.5,-.7,.3),tl=8,curl=(2.3,-.05,2.3),fl=18)
G('shrugging',E=(-142,-10,122),W=(-152,-36,132),d=(-.8,-.5,.3),n=(.1,-.3,1),tb=(.5,-.8,.3),td=(.1,-.9,.5),T=(16,-4,16),tr=-10,shr=7,roll=5,hz=-2,**open5)
G('thinking',E=(-136,-58,110),W=(-88,-94,150),d=(.42,-.1,.9),n=(.35,.9,.1),tb=(.9,-.1,.3),td=(.8,0,.6),tl=12,curl=(1.7,.35,1.7),fl=14,roll=-5,pitch=3)
G('excited',E=(-146,-10,122),W=(-166,-22,164),d=(-.65,-.25,.8),n=(.2,-1,.1),tb=(.6,-.2,.8),td=(.3,-.2,1),T=(46,14,58),tr=14,shr=4,pitch=-4,**open5)
G('confused',E=(-146,-24,112),W=(-150,-48,156),d=(-.5,-.35,.8),n=(.25,-1,.2),tb=(.85,-.3,.3),td=(.6,-.5,.7),T=(20,-4,26),tr=-6,shr=5,roll=7,**open5)
G('beckoning',E=(-150,-34,110),W=(-140,-78,136),d=(.1,-.45,.9),n=(.25,.95,.3),tb=(.95,-.1,.1),td=(.75,-.1,.65),tl=11,curl=(1.25,1.25,1.25),fl=15,pitch=3)
key('blink',lid=1,lash=1,lc=-.12)          # extra: battito di ciglia

# ================= UTIL =================
A=np.array
def nrm(v): v=np.asarray(v,float); return v/np.linalg.norm(v,axis=-1,keepdims=True)
def grid_faces(nu,nv,wrap=False,o=0):
    f=[]
    for j in range(nv-1):
        for i in range(nu if wrap else nu-1):
            a=o+j*nu+i;b=o+j*nu+(i+1)%nu
            f.append((a,b,b+nu,a+nu))
    return f
class Part:   # insieme di vertici con topologia fissa
    def __init__(s,v,f,m,patch=False,uv=None): s.v=np.asarray(v,float);s.f=f;s.m=m if isinstance(m,list) else [m]*len(f);s.patch=patch;s.uv=uv
def rings(R,mat,caps=True):  # lista di anelli (k,n,3)
    R=np.asarray(R,float);k,n=R.shape[:2]
    f=grid_faces(n,k,True);m=[mat]*len(f) if isinstance(mat,str) else [mat[i//n] for i in range(len(f))]
    if caps: f+=[tuple(range(n))[::-1],tuple(range((k-1)*n,k*n))];m+=[m[0],m[-1]]
    return Part(R.reshape(-1,3),f,m)
def frames(P,ref):
    T=nrm(np.gradient(P,axis=0));u=[];r=A(ref,float)
    for t in T: r=nrm(r-t*(r@t));u.append(r)
    u=A(u);return T,u,np.cross(T,u)
def tube(P,r,mat,n=16,ref=(0,1,0)):  # tubo con estremità arrotondate
    P=A(P,float);r=np.broadcast_to(r,len(P)).astype(float);T,u,w=frames(P,ref)
    C=[];rr=[];a=np.linspace(0,np.pi/2,5)
    for t in a[:-1]: C.append(P[0]-T[0]*r[0]*np.cos(t));rr.append(max(.02,r[0]*np.sin(t)))
    for p,q in zip(P,r): C.append(p);rr.append(q)
    for t in a[::-1][1:]: C.append(P[-1]+T[-1]*r[-1]*np.cos(t));rr.append(max(.02,r[-1]*np.sin(t)))
    U=np.vstack([[u[0]]*4,u,[u[-1]]*4]);W=np.vstack([[w[0]]*4,w,[w[-1]]*4])
    th=np.linspace(0,2*np.pi,n,endpoint=False)
    return rings([c+q*(np.cos(th)[:,None]*x+np.sin(th)[:,None]*y) for c,q,x,y in zip(C,rr,U,W)],mat)
def ellipsoid(c,r,mat,n=32,m=17,zmin=None):
    t=np.linspace(np.pi-.01,.01,m);
    if zmin is not None: t=np.linspace(math.acos((zmin-c[2])/r[2]),.01,m)
    th=np.linspace(0,2*np.pi,n,endpoint=False);R=[]
    if zmin is not None:
        for q in (.02,.93): R.append(np.c_[c[0]+q*r[0]*np.sin(t[0])*np.cos(th),c[1]+q*r[1]*np.sin(t[0])*np.sin(th),np.full(n,zmin-1.5)])
    for a in t: R.append(np.c_[c[0]+r[0]*np.sin(a)*np.cos(th),c[1]+r[1]*np.sin(a)*np.sin(th),np.full(n,c[2]+r[2]*np.cos(a))])
    return rings(R,mat)
def lathe_x(prof,cy,cz,mat,sgn,n=40):
    th=np.linspace(0,2*np.pi,n,endpoint=False)
    return rings([np.c_[np.full(n,sgn*x),cy+r*np.cos(th),cz+r*np.sin(th)] for x,r in prof],mat)
def spow(x,p): return np.sign(x)*np.abs(x)**p
def star(r,k=.5,n=5,rot=0): 
    a=np.arange(2*n)*np.pi/n+np.pi/2+rot;q=np.where(np.arange(2*n)%2==0,r,r*k);return np.c_[q*np.cos(a),q*np.sin(a)]
def rrect(w,h,r,n=6):
    o=[]
    for cx,cz,a0 in((w-r,h-r,0),(r-w,h-r,90),(r-w,r-h,180),(w-r,r-h,270)):
        for a in np.radians(np.linspace(a0,a0+90,n)): o.append((cx+r*np.cos(a),cz+r*np.sin(a)))
    return A(o)
def plate(poly,y0,y1,mat,ch=.6): # lastra estrusa verso -Y, spigolo anteriore smussato
    p=A(poly,float);c=p.mean(0);ex=np.abs(p-c).max()
    s=lambda q:c+(p-c)*(1-q/ex)
    R=[np.c_[s(e)[:,0],np.full(len(p),y),s(e)[:,1]] for e,y in((ch,y0),(0,y0-ch),(0,y1+ch),(ch*.3,y1+ch*.3),(ch,y1))]
    return rings(R,mat)

# ================= SUPERFICI ANALITICHE =================
class Surf:
    def __init__(s,a,b,cz,cu,cd,n,nu,nd): s.__dict__.update(a=a,b=b,cz=cz,cu=cu,cd=cd,n=n,nu=nu,nd=nd)
    def zt(s,z): z=np.asarray(z,float)-s.cz; return np.where(z>0,np.abs(z/s.cu)**s.nu,np.abs(z/s.cd)**s.nd)
    def y(s,x,z): return -s.b*np.clip(1-np.abs(np.asarray(x)/s.a)**s.n-s.zt(z),1e-6,None)**(1/s.n)
    def ray(s,d):
        lo=np.zeros(len(d));hi=np.full(len(d),400.)
        for _ in range(45):
            m=(lo+hi)/2;p=d*m[:,None];v=np.abs(p[:,0]/s.a)**s.n+np.abs(p[:,1]/s.b)**s.n+s.zt(p[:,2]+s.cz)
            lo=np.where(v<1,m,lo);hi=np.where(v<1,hi,m)
        return d*lo[:,None]+A([0,0,s.cz])
    def ring(s,z,n,k=1):
        w=np.clip(1-s.zt(z),1e-6,None)**(1/s.n);t=np.linspace(0,2*np.pi,n,endpoint=False)
        return np.c_[k*s.a*w*spow(np.cos(t),2/s.n),k*s.b*w*spow(np.sin(t),2/s.n),np.full(n,float(z))]
HEL=Surf(100,82,205,103,33,2.6,2.2,11)
FACE=Surf(97,79,205,100,33,2.6,2.2,5)
BODY=Surf(99,80,90,72,53,2.5,24,2.4)
FC=A([0,231.]); NECK=A([0,0,173.])
def hole(n,k=1):
    t=np.linspace(0,2*np.pi,n,endpoint=False);c,s=np.cos(t),np.sin(t);e=np.where(s>0,2.5,3.1)
    r=(np.abs(c)**e+np.abs(s)**e)**(-1/e)
    return np.c_[79.5*k*r*c,FC[1]+k*r*s*np.where(s>0,54,47)]
def head_xf(v,p):
    q=np.radians([p['pitch'],p['roll'],p['yaw']]);cx,sx=np.cos(q[0]),np.sin(q[0]);cy,sy=np.cos(q[1]),np.sin(q[1])
    Rx=A([[1,0,0],[0,cx,-sx],[0,sx,cx]]);Ry=A([[cy,0,sy],[0,1,0],[-sy,0,cy]])
    return (v-NECK)@(Ry@Rx).T+NECK+A([0,-.6*max(0,p['pitch']),p['hz']])

# ================= TESTA =================
def b_shell(p):
    n=88;h=hole(n);P=np.c_[h[:,0],HEL.y(*h.T),h[:,1]];d=nrm(P-A([0,0,HEL.cz]))
    ang=np.arccos(np.clip(-d[:,1],-1,1));side=d.copy();side[:,1]=0;side=nrm(side);R=[]
    for t in np.linspace(0,1,30):
        a=ang+(np.pi-.01-ang)*t;R.append(HEL.ray(np.c_[np.sin(a)*side[:,0],-np.cos(a),np.sin(a)*side[:,2]]))
    parts=[rings(R,'blue',False)]
    parts[0].f+=[tuple(range(29*n,30*n))];parts[0].m+=['blue']
    # bordo arrotondato dell'apertura
    c=np.c_[h[:,0],FC[1]+(h[:,1]-FC[1])]*1;ce=A([0,FC[1]]);o=nrm(c-ce);Q=np.c_[c[:,0]+o[:,0]*2.6,HEL.y(*(c+o*2.6).T)+2.2,c[:,1]+o[:,1]*2.6]
    O=np.c_[o[:,0],np.zeros(n),o[:,1]];Y=A([0,-1,0]);v=[]
    for a in np.linspace(0,2*np.pi,12,endpoint=False): v.append(Q+4.2*(np.cos(a)*O+np.sin(a)*Y))
    v=A(v);f=[]
    for i in range(12):
        for j in range(n): f.append((i*n+j,i*n+(j+1)%n,((i+1)%12)*n+(j+1)%n,((i+1)%12)*n+j))
    parts.append(Part(v.reshape(-1,3),f,'blue'))
    # viso
    R=[]
    for k in np.r_[.02,np.linspace(.1,1.04,16)]: q=hole(n,k);R.append(np.c_[q[:,0],FACE.y(*q.T),q[:,1]])
    fp=rings(R,'cream',False);fp.f.append(tuple(range(n)));fp.m.append('cream');fp.patch=True;parts.append(fp)
    th=np.linspace(0,2*np.pi,48,endpoint=False)   # tappo superiore
    parts.append(rings([np.c_[r*33*spow(np.cos(th),.9),r*26*np.sin(th),np.full(48,z)] for r,z in((1,298),(1.03,306),(1.02,310),(.97,313.5),(.87,315.8),(.5,317.3),(.02,317.6))],'orange'))
    for s in(-1,1):
        parts.append(lathe_x([(85,25),(101,25),(105,24),(107.5,21.5),(108.5,18),(108.6,.05)],6,226,'orange',s))
        parts.append(lathe_x([(104,17.5),(110.5,17.5),(112.5,16),(113.5,13),(113.9,.05)],6,226,'cream',s))
    return parts,head_xf
def on(x,z,o): return np.stack([x,FACE.y(x,z)-o,z],-1)
def disc(cx,cz,rx,rz,h,off,mat,n=32,m=7,base=None,poly=None):
    r=np.linspace(0.02,1,m)[:,None];t=np.linspace(0,2*np.pi,n,endpoint=False)[None]
    X,Z=(r*np.cos(t)*rx,r*np.sin(t)*rz) if poly is None else (r*poly[:,0][None],r*poly[:,1][None]); n=X.shape[1]
    x,z=cx+X,cz+Z;o=off+h*(1-r**2)+(base(x,z) if base else 0)
    f=grid_faces(n,m,True)+[tuple(range(n))]
    uv=np.stack([.5+.5*r*np.cos(t),.5+.5*r*np.sin(t)],-1).reshape(-1,2) if poly is None else None
    return Part(on(x,z,o).reshape(-1,3),f,mat,True,uv)
def strip(x,z0,z1,off,mat,nv=7,puff=0):
    v=np.linspace(0,1,nv)[:,None];Z=z0+(z1-z0)*v;X=np.broadcast_to(x,Z.shape);o=(off(X,Z) if callable(off) else off)+puff*np.sin(np.pi*v)
    return Part(on(X,Z,o).reshape(-1,3),grid_faces(len(x),nv),mat,True)
def b_feat(p):
    parts=[]
    for s in(-1,1):
        S='L' if s>0 else 'R';cx,cz=42*s,231;R=19.6
        dome=lambda x,z,cx=cx:2.2*np.clip(1-((x-cx)**2+(z-cz)**2)/R**2,0,1)
        parts.append(disc(cx,cz,R,R,0,.7,'white',40,9,dome))
        t=np.linspace(0,2*np.pi,49)[:-1];v=[]   # anello
        for a in np.linspace(0,2*np.pi,10,endpoint=False):
            q=20.3+2.5*np.cos(a);x,z=cx+q*np.cos(t),cz+q*np.sin(t);v.append(on(x,z,1.2+2.9*np.sin(a)))
        n=48;f=[(i*n+j,i*n+(j+1)%n,((i+1)%10)*n+(j+1)%n,((i+1)%10)*n+j) for i in range(10) for j in range(n)]
        parts.append(Part(A(v).reshape(-1,3),f,'trim'))
        ux,uz=cx-2.2*s+p['px'],cz+p['pz'];r=12.4*p['ps']
        parts.append(disc(ux,uz,r,r,.5,1.0,'navy',32,6,dome))
        k=p['hl'];q=p['ps']
        parts.append(disc(ux-4.3*s*q,uz+4.4*q,3.7*k,3.7*k,.2,1.75,'white',20,4,dome))
        parts.append(disc(ux+4.6*s*q,uz-5*q,1,1,0,1.8,'star',4,4,dome,poly=star(3.9*k)))
        # palpebre: ls>0 = lato esterno più basso (triste), <0 = lato interno (arrabbiato)
        u=np.linspace(-1,1,25);x=np.sin(u*np.pi/2)*(R-.2);top=np.sqrt(np.maximum(R*R-x*x,.05));edge=-top*.12+p['lc']*30*(1-(x/R)**2)
        l=np.clip(p['lid']*(1+p['ls']*s*x/R*1.6),0,1);le=top+(edge-top)*np.maximum(l,.012)
        lo=4.6   # profondità costante: la palpebra resta davanti alla pupilla anche a pesi intermedi
        parts.append(strip(cx+x,cz+top,cz+le,lo,'cream',8))
        parts.append(strip(cx+x,cz+le+.3,cz+le-.05-2.1*p['lash']*np.sqrt(np.clip(1-u**4,0,1)),5.0,'navy',4))
        # sopracciglia
        a=np.linspace(-1,1,13);L=11;rot=np.radians(p['br'+S]);X=a*L;Z=p['bc']*(-3.2*a**2-1.6*a*s)+1
        # interno verso l'alto con br>0
        th=-rot*s;xx,zz=X*np.cos(th)-Z*np.sin(th),X*np.sin(th)+Z*np.cos(th)
        bx,bz=46.5*s+xx,264+p['bz'+S]+zz;parts.append(tube(on(bx,bz,1.6),2.5,'navy',12))
        parts.append(disc(55*s,202,16*p['ck'],10*p['ck'],.7,-.3,'cheek',32,8))
    # bocca
    u=np.linspace(-1,1,33);x=p['w']*np.sin(u*np.pi/2);uu=x/p['w'];pr=np.clip(1-np.abs(uu)**2.3,0,1)**.62
    mid=214+p['mz']+p['s']*uu**2;up=mid+p['up']*pr+.12;lo=mid-p['lo']*pr-.12;gap=up-lo
    parts.append(strip(x,up,lo,.7,'mouth',9))
    tb=np.sqrt(np.clip(1-(uu/.68)**2,0,1));tz=lo+np.maximum(.05,gap.max()*p['tg']*tb-(lo-lo.min())*.9*(tb>0));tz=np.minimum(tz,lo+gap*.92)
    parts.append(strip(x,tz,lo,.95,'tongue',6,.6*min(1,p['tg']*3)))
    tt=np.clip(1-(uu/.93)**6,0,1)**.5
    parts.append(strip(x,up,up-np.maximum(.05,np.minimum(p['th']*tt,gap*.88)),1.2,'white',5,.3*min(1,p['th'])))
    X=np.r_[x,x[-2:0:-1]];Z=np.r_[up,lo[-2:0:-1]];n=len(X);c=np.c_[X,Z]
    tg=np.roll(c,-1,0)-np.roll(c,1,0);no=nrm(np.c_[-tg[:,1],tg[:,0]]+1e-9)
    v=[on(*(c+no*(1.15+1.2*np.cos(a))).T,.35+1.5*np.sin(a)) for a in np.linspace(0,2*np.pi,8,endpoint=False)]
    parts.append(Part(A(v).reshape(-1,3),[(i*n+j,i*n+(j+1)%n,((i+1)%8)*n+(j+1)%n,((i+1)%8)*n+j) for i in range(8) for j in range(n)],'cream'))
    return parts,head_xf

# ================= BRACCIA =================
def bez(S,E,W,n): t=np.linspace(0,1,n)[:,None];return (1-t)**2*S+2*t*(1-t)*E+t*t*W
def arm(S,E,W,d,n,tb,td,tl,curl,fl,ref,fr=6.6,sp=8.2):
    S,E,W,d,n,tb,td=[A(q,float) for q in(S,E,W,d,n,tb,td)];d=nrm(d);n=nrm(n-d*(n@d));q=np.cross(d,n);tb=nrm(tb);td=nrm(td)
    P=bez(S,E,W,26);P[-4:]+=0;s=np.linspace(0,1,26);r=19+2.5*np.sin(np.clip(s/.75,0,1)*np.pi/2)
    T,u,w=frames(P,ref);th=np.linspace(0,2*np.pi,28,endpoint=False);R=[];mt=[]
    def ring(c,q,x,y): R.append(c+q*(np.cos(th)[:,None]*x+np.sin(th)[:,None]*y))
    ring(P[0],.05,u[0],w[0]);mt.append('blue')
    for i in range(26):
        b=17<=i<=20;ring(P[i],r[i]+(.8 if b else 0),u[i],w[i]);mt.append('cream' if 17<=i<20 else 'blue')
    for a in np.linspace(0,np.pi/2,9)[1:]: ring(P[-1]+T[-1]*13*np.sin(a),max(.05,r[-1]*np.cos(a)**.8),u[-1],w[-1]);mt.append('blue')
    out=[rings(R,mt[:-1])]
    B=W+nrm(T[-1]+d)*7
    out.append(ellipsoid(B+d*2,(11.5,11.5,11.5),'orange',20,11))
    k=len(curl)
    for i,c in enumerate(curl):
        o=(i-(k-1)/2);pt=[B+q*o*sp*.8+d*4];
        for j in range(8):
            a=c*(j+1)/8*1.25;pt.append(pt[-1]+(d*np.cos(a)+n*np.sin(a)+q*o*.12)*(fl+5)/8)
        out.append(tube(A(pt),np.linspace(fr*.95,fr,9),'orange',14,q))
    pt=[B+tb*10+td*tl*t for t in np.linspace(0,1,6)];out.append(tube(A(pt),6.2,'orange',14,np.cross(td,tb+A([.01,.02,.03]))))
    return out
def b_armR(p):
    S=A([-104,0,134.+p['shr']])
    a=arm(S,A(p['E'])+[0,0,p['shr']],A(p['W'])+[0,0,p['shr']],p['d'],p['n'],p['tb'],p['td'],p['tl'],p['curl'],p['fl'],(0,1,0))
    return a,None
def b_armL(p):
    T=A(p['T'],float);S=A([104,0,134.+p['shr']])
    return arm(S,A([146,-24,116.])+T*.55,A([137,-77,106.])+T,(-1,-.32,.03),(-.3,1,0),(-.3,1,.2),(-1,.1,.1),6,(.0,.0),8,(0,1,0),7.4,14.5),None
TC=A([86,-88,112.])
def tab_xf(v,p):
    def rz(a): c,s=np.cos(a),np.sin(a);return A([[c,-s,0],[s,c,0],[0,0,1]])
    def ry(a): c,s=np.cos(a),np.sin(a);return A([[c,0,s],[0,1,0],[-s,0,c]])
    piv=A([116,-88,106.]);v=v@(rz(.2)@ry(math.radians(12.5))).T+TC
    return (v-piv)@ry(math.radians(p['tr'])).T+piv+A(p['T'],float)
def b_tab(p):
    c,s=math.cos(math.radians(-12.5)),math.sin(math.radians(-12.5))
    def L(pts):
        q=[(90+a/5-250-86,409-235-b/5-112) for a,b in pts];return A([(x*c+z*s,-x*s+z*c) for x,z in q])
    # coordinate del ritaglio -> assi locali del tablet
    o=[plate(rrect(28.5,46.5,6),4,-3.4,'lav',1.6),plate(rrect(26.8,44.8,4.8),-3,-4.2,'navy',.5),plate(rrect(23,36.5,2.2)+[0,2.2],-4,-4.6,'screen',.2)]
    t=np.linspace(0,2*np.pi,20,endpoint=False);ci=lambda x,z,r,k=1:np.c_[x+r*np.cos(t),z+k*r*np.sin(t)]
    o.append(plate(ci(0,-39.8,2.2),-4,-4.7,'lav',.2))
    o.append(plate(L([(1150,404),(1285,425),(1291,382),(1200,364),(1200,192),(1190,190),(1172,200),(1134,382),(1138,396)]) [::-1],-4.4,-6,'spine',.3))
    o.append(plate(L([(1156,392),(1284,411),(1290,380),(1166,358),(1150,368),(1147,382)])[::-1],-4.5,-6.4,'white',.3))
    o.append(plate(L([(1166,362),(1312,384),(1336,208),(1328,201),(1204,190),(1194,197)])[::-1],-4.6,-7.2,'gold',.5))
    def arc(cx,cy,w,h): a=np.linspace(-1,1,9);q=L(np.c_[cx+a*w,cy+h*a*a]);return tube(np.c_[q[:,0],np.full(9,-7.3),q[:,1]],.75,'navy',8,(0,1,0))
    o+=[arc(1221,260,13,14),arc(1281,268,13,14),arc(1246,318,18,-14)]
    for a in((1202,291),(1291,304)): q=L([a])[0];o.append(plate(ci(q[0],q[1],2.2,.8),-7,-7.5,'pink',.1))
    return o,tab_xf

# ================= CORPO (statico) =================
def b_body(p):
    n=96;o=[]
    R=[BODY.ring(z,n) for z in np.r_[90+(-53)*np.cos(np.linspace(.02,np.pi/2-.1,20)),88]];o.append(rings(R,'cream'))
    zs=[81,81,82.2,84]+list(np.linspace(90,150,9))+[154,157,159,160.3,161.2];ks=[.96,1.004,1.014,1.016]+[1.016]*14
    o.append(rings([BODY.ring(z,n,k) for z,k in zip(zs,ks)],'blue'))
    a=np.linspace(-np.pi/2,np.pi/2,9)
    o.append(rings([Surf(1,1,0,1,1,2.6,2,2).ring(0,n)*[96+5.5*np.cos(t),78+5.5*np.cos(t),0]+[0,0,167+6.3*np.sin(t)] for t in a],'orange'))
    for s in(-1,1):
        o.append(lathe_x([(90,22),(104,22),(107,21),(108.8,18.5),(109.4,14),(109.4,.05)],0,134,'orange',s))
        for x,y,k in((71,-34,1),(43,34,.96)):
            o.append(ellipsoid((s*x,y,19*k),(19*k,19*k,19*k),'orange'))
            o.append(ellipsoid((s*x,y,29),(24*k,25*k,28),'blue',40,15,18))
            o.append(ellipsoid((s*(x-16.5),y-11,23),(8.5,13,14.5),'cream',28,15))
    return o,None
def text_parts():
    out=[]
    def mk(txt,x0,x1,z0,z1,off,ext,bev,dep,mat):
        cu=bpy.data.curves.new('t','FONT');cu.body=txt;cu.font=bpy.data.fonts.load(FONT,check_existing=True);cu.size=30;cu.resolution_u=3
        def mesh():
            ob=bpy.data.objects.new('t',cu);bpy.context.collection.objects.link(ob);bpy.context.view_layer.update()
            m=bpy.data.meshes.new_from_object(ob.evaluated_get(bpy.context.evaluated_depsgraph_get()));bpy.data.objects.remove(ob);return m
        cu.space_character=1.06;m=mesh();v=A([q.co[:] for q in m.vertices]);lo,hi=v.min(0),v.max(0)
        cu.offset=off;cu.extrude=ext;cu.bevel_depth=bev;cu.bevel_resolution=1;m=mesh()
        bm=bmesh.new();bm.from_mesh(m);bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=.004)
        kx,kz=(x1-x0)/(hi[0]-lo[0]),(z1-z0)/(hi[1]-lo[1])
        for q in bm.verts: q.co=((q.co.x-lo[0])*kx+x0,(q.co.y-lo[1])*kz+z0,q.co.z)
        for x in np.arange(-56,60,8.): bmesh.ops.bisect_plane(bm,geom=bm.verts[:]+bm.edges[:]+bm.faces[:],plane_co=(x,0,0),plane_no=(1,0,0))
        bm.verts.index_update();v=A([q.co[:] for q in bm.verts]);f=[tuple(q.index for q in g.verts) for g in bm.faces];bm.free()
        y=BODY.y(v[:,0]/1.016,v[:,1])*1.016-dep-v[:,2];out.append(Part(np.c_[v[:,0],y,v[:,1]],f,mat))
    for t,a in(('STUDIO',(-49,49,124,144)),('AMICO',(-44,45,98.5,118.5))):
        mk(t,*a,2.3,.5,.35,.2,'trim');mk(t,*a,.25,.6,.7,.9,'white')
    for cx,cy,r in((510,152,5),(470,190,2.9),(516,211,2.9),(1066,284,3.4),(1062,332,2.6)):
        x,z=90+cx/5-250,174-cy/5;q=plate(star(r,.55)+[x,z],0,-1.6,'cream',.4);q.v[:,1]+=BODY.y(q.v[:,0]/1.016,q.v[:,2])*1.016;out.append(q)
    return out

# ================= COSTRUZIONE =================
def lin(h): c=[int(h[i:i+2],16)/255 for i in(1,3,5)];return [x/12.92 if x<=.04045 else((x+.055)/1.055)**2.4 for x in c]
MAT={}
def material(k):
    if k in MAT: return MAT[k]
    m=bpy.data.materials.new('SA_'+k);m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF'];b.inputs['Roughness'].default_value=.5 if k not in('navy','mouth') else .35
    if k=='cheek':
        N=128;g=np.linspace(-1,1,N);r=np.hypot(*np.meshgrid(g,g));a=np.clip(1-r,0,1);a=(a*a*(3-2*a))**.9*.9
        srgb=lambda h:A([int(h[i:i+2],16)/255 for i in(1,3,5)])
        px=np.ones((N,N,4));px[...,:3]=srgb(COL['cream'])*(1-a[...,None])+srgb('#f58f80')*a[...,None]
        im=bpy.data.images.new('guance',N,N);im.pixels=px.ravel().tolist();im.file_format='PNG';im.pack()
        t=m.node_tree.nodes.new('ShaderNodeTexImage');t.image=im;m.node_tree.links.new(t.outputs[0],b.inputs['Base Color'])
    else: b.inputs['Base Color'].default_value=(*lin(COL[k]),1)
    m.diffuse_color=(*lin(COL.get(k,COL['cream'])),1)
    MAT[k]=m;return m
def assemble(parts): return np.vstack([q.v for q in parts])
def make(name,fn,origin,extra=None,parent=None):
    parts,xf=fn(DEF);parts+=extra or [];X=lambda v,p:xf(v,p) if xf else v
    V0=X(assemble(parts),DEF);F=[];M=[];o=0;UV={}
    for q in parts:
        v=q.v;tri=[(f[0],f[i],f[i+1]) for f in q.f for i in range(1,len(f)-1)];t=A(tri)
        cr=np.cross(v[t[:,1]]-v[t[:,0]],v[t[:,2]]-v[t[:,0]])
        flip=(cr[:,1].sum()>0) if q.patch else (np.einsum('ij,ij->i',v[t[:,0]]-v.mean(0),cr).sum()<0)
        F+=[tuple(i+o for i in(f[::-1] if flip else f)) for f in q.f];M+=q.m
        if q.uv is not None: UV.update({i+o:q.uv[i] for i in range(len(v))})
        o+=len(v)
    og=A(origin,float);co=lambda v:((v-og)*SCALE)
    me=bpy.data.meshes.new(name);me.from_pydata(co(V0).tolist(),[],F);names=sorted(set(M))
    for k in names: me.materials.append(material(k))
    me.polygons.foreach_set('material_index',[names.index(k) for k in M]);me.polygons.foreach_set('use_smooth',[True]*len(F))
    if 'cheek' in names:
        l=me.uv_layers.new(name='UVMap')
        for i,lp in enumerate(me.loops): l.data[i].uv=UV.get(lp.vertex_index,(0,0))
    me.update();me.set_sharp_from_angle(angle=math.radians(50))
    ob=bpy.data.objects.new(name,me);bpy.context.collection.objects.link(ob);ob.location=(og*SCALE)
    if parent: ob.parent=parent;ob.location=((og-parent['og'])*SCALE)
    ob['og']=og.tolist() if False else 0;ob_og[name]=og
    if fn is not b_body:
        ob.shape_key_add(name='Basis',from_mix=False)
        for k,p in K.items():
            v=X(assemble(fn(p)[0]),p);assert v.shape==V0.shape,(name,k);assert np.isfinite(v).all(),(name,k)
            if np.abs(v-V0).max()<1e-3 and not(k=='expr_neutral' and name=='Viso'): continue
            s=ob.shape_key_add(name=k,from_mix=False);s.data.foreach_set('co',co(v).ravel())
            s.slider_min=0;s.slider_max=1
    print(name,len(V0),'vert',len(ob.data.shape_keys.key_blocks)-1 if ob.data.shape_keys else 0,'key')
    return ob
ob_og={}
def build():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    root=bpy.data.objects.new('StudioAmico',None);bpy.context.collection.objects.link(root)
    O={}
    O['Corpo']=make('Corpo',b_body,(0,0,0),text_parts())
    O['Testa']=make('Testa',b_shell,NECK);O['Viso']=make('Viso',b_feat,NECK)
    O['Braccio_R']=make('Braccio_R',b_armR,(-104,0,134));O['Braccio_L']=make('Braccio_L',b_armL,(104,0,134))
    O['Tablet']=make('Tablet',b_tab,(104,0,134))
    par=dict(Corpo=None,Testa=None,Viso='Testa',Braccio_R=None,Braccio_L=None,Tablet='Braccio_L')
    for k,q in par.items():
        O[k].parent=O[q] if q else root
        if q: O[k].location=(0,0,0)
        if 'og' in O[k]: del O[k]['og']
    return O
def setk(O,**w):
    for o in O.values():
        if o.data.shape_keys:
            for b in o.data.shape_keys.key_blocks[1:]: b.value=w.get(b.name,0)
def studio():
    s=bpy.context.scene;w=bpy.data.worlds.new('W');s.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(1,1,1,1);w.node_tree.nodes['Background'].inputs[1].default_value=.8
    def area(n,loc,e,size):
        l=bpy.data.lights.new(n,'AREA');l.energy=e;l.size=size;o=bpy.data.objects.new(n,l);s.collection.objects.link(o);o.location=loc
        from mathutils import Vector
        o.rotation_euler=(Vector((0,0,.9))-Vector(loc)).to_track_quat('-Z','Y').to_euler()
    area('Luce_principale',(-2,-2.8,4.4),85,2.6);area('Luce_riempimento',(3,-3,2.6),14,3);area('Luce_retro',(0,3,3),60,2)
    m=bpy.data.meshes.new('Pavimento');m.from_pydata([(-9,-9,0),(9,-9,0),(9,9,0),(-9,9,0)],[],[(0,1,2,3)]);f=bpy.data.objects.new('Pavimento',m);s.collection.objects.link(f);f.is_shadow_catcher=True
    c=bpy.data.cameras.new('Camera');c.lens=108;co=bpy.data.objects.new('Camera',c);s.collection.objects.link(co);co.location=(0,-6.2,1.0);co.rotation_euler=(math.radians(88.7),0,0);s.camera=co
    s.render.engine='CYCLES';s.cycles.samples=48;s.cycles.use_denoising=True;s.cycles.max_bounces=5;s.view_settings.view_transform='Standard';s.render.film_transparent=True
    s.render.resolution_x=s.render.resolution_y=1000
if __name__=='__main__':
    O=build();setk(O,expr_happy=1)
    glb=os.path.join(OUT,'bot-3d.glb');setk(O)
    bpy.ops.object.select_all(action='DESELECT')
    bpy.ops.export_scene.gltf(filepath=glb,export_format='GLB',export_yup=True,export_apply=False,export_morph=True,export_morph_normal=True,export_morph_tangent=False,export_try_sparse_sk=True,export_animations=False,export_cameras=False,export_lights=False)
    studio();setk(O,expr_happy=1);bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT,'studio-amico.blend'),compress=True)
