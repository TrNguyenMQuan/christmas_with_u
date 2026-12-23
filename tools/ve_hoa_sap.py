"""Vẽ 26 nhánh hoa sáp màu (A-Z) và nơ, xuất webp nền trong suốt 640x768.
Cài: pip install numpy opencv-python-headless pillow
Chạy: python tools/ve_hoa_sap.py [CHỮ...]   ví dụ: python tools/ve_hoa_sap.py K N
Không tham số = vẽ lại tất cả. Kết quả cố định theo seed của từng chữ.
Mỗi chữ nằm trong make(); màu và kích thước sửa trực tiếp ở nhánh if của chữ đó.
"""
import numpy as np,cv2,math,base64,json
K=1.6;W,H=int(400*K),int(480*K);pi=math.pi
def nz(rs,s):
    n=rs.randn(H,W).astype('f');n=cv2.GaussianBlur(n,(0,0),s);return n/n.std()
def rgb(h):return np.array([int(h[i:i+2],16) for i in(1,3,5)],'f')
class Spray:
    def __init__(s,seed):
        s.rs=np.random.RandomState(seed);s.c=np.zeros((H,W,3),'f');s.a=np.zeros((H,W),'f');s.n1=nz(s.rs,1.0);s.n2=nz(s.rs,.7);s.n3=nz(s.rs,7)
    def lay(s,m,col,col2=None,rough=.2,grain=2.0,g=None):
        m=cv2.GaussianBlur(m.astype('f')/255,(0,0),1.5);al=np.clip((m-.5+s.n1*rough*.5)*5+.5,0,1);al*=np.where(s.n2>grain+.35,.4,1)*(m>.08)
        c=rgb(col)[None,None]*(1+.045*s.n3+.03*s.n1)[...,None]
        if col2:
            t=np.clip(g+s.n1*.12,0,1)[...,None];c=c*(1-t)+rgb(col2)[None,None]*t
        k=al[...,None];s.c=s.c*(1-k)+np.clip(c,0,255)*k;s.a=s.a*(1-al)+al;s.n1=np.roll(s.n1,(37,53),(0,1));s.n2=np.roll(s.n2,(61,29),(0,1))
    def poly(s,ps):
        m=np.zeros((H,W),'u1')
        for p in ps:cv2.fillPoly(m,[np.round(np.array(p)*K*16).astype('i4')],255,cv2.LINE_AA,4)
        return m
    def line(s,ps,w):
        m=np.zeros((H,W),'u1')
        for p in ps:
            p=np.array(p)
            for i in range(len(p)-1):cv2.line(m,tuple(int(v) for v in np.round(p[i]*K*16)),tuple(int(v) for v in np.round(p[i+1]*K*16)),255,max(1,int(round(w*K))),cv2.LINE_AA,4)
        return m
def cat(P,n=16):
    P=[2*np.array(P[0])-np.array(P[1])]+[np.array(p,float) for p in P]+[2*np.array(P[-1])-np.array(P[-2])];o=[]
    for i in range(1,len(P)-2):
        for t in np.linspace(0,1,n,endpoint=False):o.append(.5*((2*P[i])+(P[i+1]-P[i-1])*t+(2*P[i-1]-5*P[i]+4*P[i+1]-P[i+2])*t*t+(3*P[i]-P[i-1]-3*P[i+1]+P[i+2])*t**3))
    return np.array(o+[P[-2]])
def bl(cx,cy,a,b,r=0,sq=2,wob=.05,rs=None,egg=0):
    t=np.linspace(0,2*pi,40,endpoint=False);x=np.sign(np.cos(t))*np.abs(np.cos(t))**(2/sq)*a;y=np.sign(np.sin(t))*np.abs(np.sin(t))**(2/sq)*b;x=x*(1+egg*y/b)
    if rs is not None:q=1+wob*np.sin(t*2+rs.uniform(0,6))+wob*.7*np.sin(t*3+rs.uniform(0,6));x,y=x*q,y*q
    c,s=math.cos(r),math.sin(r);return np.c_[cx+x*c-y*s,cy+x*s+y*c]
def stem(x,y,bend=.4):return cat([(200-(x-200)*.16,448),(200+(x-200)*.02,392),(200+(x-200)*bend,394-(394-y)*.5),(x,y)])
def daisy(s,x,y,r,c,cc,n=9,w=.21,rot=0,scr=None):
    r*=1.25
    ps=[]
    for i in range(n):
        a=rot+i*2*pi/n+s.rs.uniform(-.08,.08);d=r*.64;q=s.rs.uniform(.88,1.1);ps.append(bl(x+math.sin(a)*d,y-math.cos(a)*d,r*w,r*.37*q,a,2,.07,s.rs))
    s.lay(s.poly(ps),c)
    if scr:
        l=[]
        for i in range(n):a=rot+i*2*pi/n;l.append([(x+math.sin(a)*r*.5,y-math.cos(a)*r*.5),(x+math.sin(a+.05)*r*.8,y-math.cos(a+.05)*r*.8)])
        s.lay(s.line(l,.8),scr,rough=.9)
    s.lay(s.poly([bl(x,y,r*.27,r*.25,0,2,.06,s.rs)]),cc)
def five(s,x,y,r,c,cc,n=5,rot=0,w=.36,cr=.2):
    r*=1.25
    s.lay(s.poly([bl(x+math.sin(rot+i*2*pi/n)*r*.55,y-math.cos(rot+i*2*pi/n)*r*.55,r*w,r*.46,rot+i*2*pi/n,2,.06,s.rs) for i in range(n)]),c)
    if cc:s.lay(s.poly([bl(x,y,r*cr,r*cr,0,2,.08,s.rs)]),cc)
YY=np.mgrid[0:H,0:W][0].astype('f')/K;XX=np.mgrid[0:H,0:W][1].astype('f')/K
def gr(y0,y1):return np.clip((YY-y0)/(y1-y0),0,1)
def tul(s,x,y,a,b,r,c,c2,cup=1):
    a*=1.3;b*=1.3
    t=[(-1,-.75),(-.62,-1),(-.32,-.72),(0,-1.08),(.32,-.72),(.62,-1),(1,-.75),(1.02,.1),(.72,.75),(.0,1.0),(-.72,.75),(-1.02,.1)] if cup else [(-.75,-.8),(0,-1.05),(.75,-.8),(1,.1),(.7,.8),(0,1),(-.7,.8),(-1,.1)]
    co,si=math.cos(r),math.sin(r);P=[(x+u*a*co-v*b*si,y+u*a*si+v*b*co) for u,v in t];P=cat(P+[P[0]],6);s.lay(s.poly([P]),c,c2,g=gr(y-b*.2,y+b*1.2))
def buds(s,x,y,sz,c,c2,n,ex,bend=.42,stemc=None,step=.115):
    sz*=1.3;n=min(n,4) if n<7 else 6
    L=stem(x,y,bend);ps=[]
    ps.append(bl(x,y-sz*.5,sz*.78,sz*1.12,(x-200)/260,2,.06,s.rs,-.12))
    for i in range(n):
        t=1-.10-step*i;p=L[int(t*(len(L)-1))];q=L[int(t*(len(L)-1))-2];d=p-q;d/=np.linalg.norm(d)+1e-6;sd=1 if i%2 else -1;o=np.array([-d[1],d[0]])*sd;m=p+o*sz*1.0-d*0;z=sz*(.72+.0*i);ps.append(bl(m[0],m[1]-2,z*.66,z*.98,math.atan2(o[0],1.2)*.9,2,.06,s.rs))
    return ps
Hd={3:[(-76,142),(-4,102),(70,134)],2:[(-54,136),(50,106)]}
def pos(s,n,j=8):return[(200+x+s.rs.uniform(-j,j),y+s.rs.uniform(-j,j)) for x,y in Hd[n]]
G1,G2,G3,G4='#1f6a55','#6f9f8f','#8a9f4a','#3f8a4c'
def make(ch):
    s=Spray(ord(ch)*7);rs=s.rs
    def st(P,c,w=4.8,b=.42):s.lay(s.line([stem(x,y,b) for x,y in P],w),c,rough=.32,grain=1.9)
    if ch in'QRU':
        P=pos(s,2 if ch=='U' else 3);st(P,G1);c={'Q':('#f7f6f2','#ffd91f','#b9b6b0'),'R':('#1c7df2','#ffdc1c',None),'U':('#efa3e0','#f5b53c','#c56fb4')}[ch]
        for x,y in P:daisy(s,x,y,33 if ch!='U' else 36,c[0],c[1],8 if ch=='Q' else 10,.2,rs.uniform(0,1),c[2])
    elif ch=='W':
        P=pos(s,3);st(P,G4)
        for x,y in P:
            five(s,x,y,29,'#ff9a4d',None,4,rs.uniform(.3,1),.42);s.lay(s.poly([bl(x,y,9,7,0,2,.1,rs)]),'#e8662a')
    elif ch in'EAM':
        P=[(200+x,y) for x,y in((-78,150),(-14,100),(56,122))];c={'E':('#ffbe5c','#ffe3b0',14,4,G2),'A':('#ffb9cf','#ffdbe6',12.5,5,G2),'M':('#9fd6f7','#e3f4ff',10,5,'#8f9f86')}[ch];st(P,c[4],3.6,.45);ps=[]
        for x,y in P:ps+=buds(s,x,y,c[2],0,0,c[3],0,.45)
        for p in ps:cy=p[:,1].mean();s.lay(s.poly([p]),c[0],c[1],g=np.clip((YY-cy+(XX-p[:,0].mean())*.4)/(c[2]*1.2),0,1))
    elif ch in'TYF':
        P=pos(s,2 if ch=='T' else 3);st(P,{'T':G4,'Y':G4,'F':'#8b8a5e'}[ch]);c={'T':('#c79bf2','#fff3c4'),'Y':('#f277c6','#ffd76a'),'F':('#86c9f5','#fff0a8')}[ch]
        for x,y in P:five(s,x,y,30 if ch=='T' else 26,c[0],c[1],5,rs.uniform(0,1.2),.38 if ch!='F' else .44)
    elif ch=='I':
        P=[(200+x,y) for x,y in((-52,112),(0,92),(50,116))];st(P,'#5aa56c',3.4,.4);ps=[]
        for x,y in P:ps+=buds(s,x,y,10,0,0,7,0,.4,step=.075)
        s.lay(s.poly(ps),'#bda6ee','#e4dafb',g=np.clip(np.sin(YY*.35)*.5+.3,0,1))
    elif ch in'OJ':
        c=('#ffe95a','#3f8f86') if ch=='O' else('#1590b8','#2b8c93');P=[(200+x,y) for x,y in((-58,150),(0,128),(58,146))];st(P,c[1],3.4,.4);tip=[];ln=[]
        for x,y in P:
            for dx,dy in((-24,-14),(-8,-34),(14,-28),(26,-6)):q=(x+dx+rs.uniform(-4,4),y+dy+rs.uniform(-4,4));ln.append(cat([(x-(x-200)*.05,y+14),(x+dx*.4,y+dy*.35),q],6));tip.append(q)
        s.lay(s.line(ln,2.4),c[1],rough=.4)
        for x,y in tip:
            if ch=='O':s.lay(s.poly([bl(x,y,9.5,10.5,rs.uniform(-1,1),2,.12,rs)]),c[0],'#fff7c0',g=gr(y-2,y+12))
            else:five(s,x,y,12,c[0],'#bfeaf5',4,rs.uniform(0,1.5),.4,.2)
    elif ch in'PL':
        P=pos(s,2 if ch=='L' else 3);st(P,G2 if ch=='P' else G3,4.6)
        for x,y in P:
            r=(x-200)/170;z=1.35 if ch=='L' else 1.0;a,b=36*z,17*z;s.lay(s.poly([bl(x,y,a,b,r,2.3,.05,rs)]),'#ee9db4' if ch=='L' else '#f7b9b9','#d9809c' if ch=='L' else '#e795a0',g=gr(y,y+b*1.4));s.lay(s.poly([bl(x+math.sin(r)*b*.6,y-math.cos(r)*b*.55,a*.6,b*.62,r,2,.05,rs)]),'#ffe0b0' if ch=='L' else '#ffe9dc')
    elif ch in'SDKX':
        P=pos(s,3);st(P,G1);c={'S':('#f4573a','#ff9a6a',15,22,1),'D':('#ffa9bf','#ffe0e6',14,22,0),'K':('#3f9dfb','#8fcaff',17,30,0),'X':('#b07cf0','#dcc4ff',16,17,1)}[ch]
        for x,y in P:tul(s,x,y,c[2],c[3],(x-200)/150,c[0],c[1],c[4])
    elif ch in'GZ':
        P=pos(s,3);st(P,'#6a8f5a' if ch=='G' else G4,3.8)
        for x,y in P:
            r=(x-200)/220;s.lay(s.poly([bl(x,y,36,15.5,r,2,.08,rs)]),'#d9bdf4' if ch=='G' else '#f9f7ee');s.lay(s.poly([bl(x,y-3,19,7,r,2,.08,rs)]),'#fffaf2' if ch=='G' else '#f5e25c')
    elif ch=='H':
        P=pos(s,2);st(P,G4,4.6)
        for x,y in P:daisy(s,x,y,39,'#ff8f9c','#ffc93c',11,.27,rs.uniform(0,1))
    elif ch=='C':
        P=pos(s,3);st(P,'#2b8a6c')
        for x,y in P:
            five(s,x,y,28,'#b583ec',None,3,rs.uniform(0,2),.52)
            s.lay(s.poly([bl(x,y,8,7,0,2,.12,rs)]),'#fff4fb')
    elif ch=='V':
        P=pos(s,3);st(P,G1)
        for x,y in P:
            o=rs.uniform(0,1.2);t=[(x+math.sin(o+i*pi/5)*(37 if i%2==0 else 19),y-math.cos(o+i*pi/5)*(37 if i%2==0 else 19)) for i in range(10)];s.lay(s.poly([cat(t+[t[0]],5)]),'#ffd2bf','#fff0e2',g=gr(y-4,y+24));s.lay(s.poly([bl(x,y,5.5,5.5,0,2,.1,rs)]),'#e08a72')
    elif ch=='B':
        P=pos(s,3);st(P,'#4a8f6a',3.8)
        for x,y in P:
            r=(x-200)/200;five(s,x,y,23,'#2f6fe0',None,7,r,.26);s.lay(s.poly([bl(x,y-1,8,7,r,2,.1,rs)]),'#a9d4ff')
    elif ch=='N':
        P=pos(s,2);st(P,G3,5)
        for x,y in P:five(s,x,y,39,'#ffd92e','#8a5426',6,rs.uniform(0,1),.4,.27);s.lay(s.poly([bl(x,y,5,5,0,2,.1,rs)]),'#5d3413')
    return s
def bow():
    s=Spray(5);f=lambda q:cat(q+[q[0]],8)
    s.lay(s.poly([f([(198,396),(176,446),(188,440),(196,450),(206,402)]),f([(202,396),(224,446),(212,440),(204,450),(194,402)])]),'#d9d9d9')
    s.lay(s.poly([f([(200,394),(172,372),(144,378),(142,404),(168,412)]),f([(200,394),(228,372),(256,378),(258,404),(232,412)])]),'#f6f6f6');s.lay(s.line([cat([(196,394),(176,390),(160,394)]),cat([(204,394),(224,390),(240,394)])],2),'#b5b5b5',rough=.5);s.lay(s.poly([bl(200,394,11,12,0,2.6,.05,s.rs)]),'#ffffff');return s
from PIL import Image;import io
def out(s):
    im=np.dstack([np.clip(s.c/np.maximum(s.a,1e-3)[...,None],0,255),s.a*255]).astype('u1');b=io.BytesIO();Image.fromarray(im,'RGBA').save(b,'WEBP',quality=80,method=6);return im,base64.b64encode(b.getvalue()).decode()
if __name__=='__main__':
    import sys,pathlib
    d=pathlib.Path(__file__).resolve().parent.parent/'public'/'hoa';d.mkdir(parents=True,exist_ok=True)
    for ch in [c.upper() for c in sys.argv[1:]] or [*'ABCDEFGHIJKLMNOPQRSTUVWXYZ','NO']:
        _,b=out(bow() if ch=='NO' else make(ch));f=d/('no.webp' if ch=='NO' else ch+'.webp');f.write_bytes(base64.b64decode(b));print(f.name,f.stat().st_size//1024,'KB')
