"""Dựng bánh và sticker 3D bằng Blender (module bpy), PNG nền trong suốt.
Cài: pip install bpy shapely numpy   (bpy cần đúng phiên bản Python mà wheel hỗ trợ; đã chạy với bpy 5.3.1, Python 3.13)
Chạy: python tools/dung_banh_3d.py 420 36 roll donut   -> hoa3d/*.png
Tham số: độ phân giải, số mẫu, tên món. Script còn chứa hoa 3D của bản cũ, không dùng trong bản này.
Bóng đổ và chuyển sang webp là bước riêng: xem docs/03-thiet-ke.md.
"""
import os;os.makedirs("hoa3d",exist_ok=True)
import bpy,sys,math,random,time
import numpy as np
from mathutils import Vector
OUT='hoa3d/';RES=int(sys.argv[1]);SMP=int(sys.argv[2]);WANT=sys.argv[3:]
pi=math.pi;R=random.Random(4)
def lin(h):
    c=[int(h[i:i+2],16)/255 for i in(1,3,5)];return np.array([x/12.92 if x<.04045 else((x+.055)/1.055)**2.4 for x in c])
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True);s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.samples=SMP;s.cycles.use_denoising=True
    s.cycles.max_bounces=5;s.render.film_transparent=True;s.render.resolution_x=s.render.resolution_y=RES;s.view_settings.view_transform='Standard';s.render.threads_mode='AUTO'
    s.render.image_settings.file_format='PNG';s.render.image_settings.color_mode='RGBA'
    w=bpy.data.worlds.new('w');s.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(1,.97,.95,1);w.node_tree.nodes['Background'].inputs[1].default_value=.55
def light(p,e,sz,c=(1,1,1)):
    l=bpy.data.lights.new('a','AREA');l.energy=e;l.size=sz;l.color=c;o=bpy.data.objects.new('a',l);o.location=p;o.rotation_euler=(-Vector(p)).to_track_quat('-Z','Y').to_euler();bpy.context.collection.objects.link(o)
def cam(tilt,size,at=(0,0,0),az=0):
    c=bpy.data.cameras.new('c');c.type='ORTHO';c.ortho_scale=size;o=bpy.data.objects.new('c',c);t=math.radians(tilt)
    d=Vector((math.sin(t)*math.sin(az),-math.sin(t)*math.cos(az),math.cos(t)));o.location=Vector(at)+d*12;o.rotation_euler=(t,0,az);bpy.context.collection.objects.link(o);bpy.context.scene.camera=o
    m=o.rotation_euler.to_matrix();light(tuple(m@Vector((-4,5,6))),520,3.2,(1,.96,.9));light(tuple(m@Vector((5,-1,5))),130,5,(.92,.95,1))
_m={}
def mat(kind='petal',rough=.55,trans=.3,coat=0,bump=0,bs=30,sheen=0):
    m=bpy.data.materials.new('m');m.use_nodes=True;n=m.node_tree.nodes;l=m.node_tree.links;b=n['Principled BSDF'];a=n.new('ShaderNodeVertexColor');a.layer_name='Col'
    l.new(a.outputs[0],b.inputs['Base Color']);b.inputs['Roughness'].default_value=rough;b.inputs['Coat Weight'].default_value=coat;b.inputs['Sheen Weight'].default_value=sheen;b.inputs['Specular IOR Level'].default_value=.3
    if bump:
        t=n.new('ShaderNodeTexNoise');t.inputs['Scale'].default_value=bs;t.inputs['Detail'].default_value=6;u=n.new('ShaderNodeBump');u.inputs['Strength'].default_value=bump;u.inputs['Distance'].default_value=.05
        g=n.new('ShaderNodeTexCoord');l.new(g.outputs['Object'],t.inputs['Vector']);l.new(t.outputs[0],u.inputs['Height']);l.new(u.outputs[0],b.inputs['Normal'])
    if trans:
        t=n.new('ShaderNodeBsdfTranslucent');l.new(a.outputs[0],t.inputs[0]);x=n.new('ShaderNodeMixShader');x.inputs[0].default_value=trans;l.new(b.outputs[0],x.inputs[1]);l.new(t.outputs[0],x.inputs[2]);l.new(x.outputs[0],n['Material Output'].inputs[0])
    return m
def grid(P,C,m,closed=False):
    a,b=P.shape[:2];v=P.reshape(-1,3);f=[(i*b+j,i*b+j+1,(i+1)*b+j+1,(i+1)*b+j) for i in range(a-1) for j in range(b-1)]
    if closed:f+=[(i*b+b-1,i*b,(i+1)*b,(i+1)*b+b-1) for i in range(a-1)]
    me=bpy.data.meshes.new('g');me.from_pydata(v.tolist(),[],f);me.polygons.foreach_set('use_smooth',[True]*len(f));c=me.color_attributes.new('Col','FLOAT_COLOR','POINT')
    C=np.broadcast_to(C,P.shape).reshape(-1,3);c.data.foreach_set('color',np.c_[np.clip(C,0,1),np.ones(len(v))].ravel());me.materials.append(m);o=bpy.data.objects.new('g',me);bpy.context.collection.objects.link(o);return o
def rot(P,az,tilt=0,ax=None):
    c,s=math.cos(az),math.sin(az);return P@np.array([[c,s,0],[-s,c,0],[0,0,1]])
U,V=np.meshgrid(np.linspace(0,1,64),np.linspace(-1,1,27),indexing='ij')
def wob(V,U,k,sd):
    r=random.Random(sd);return sum(math.pow(.6,i)*np.sin(V*(k*(1+i*.9))+r.uniform(0,6)+U*r.uniform(-1.5,1.5)) for i in range(3))
def shade(base,edge,U,V,vein=.12,k=16,p=1.5,mid=0):
    w=(U**p)[...,None];C=base*(1-w)+edge*w;q=1-vein*(.5+.5*np.sin(V*k+np.sin(U*7)*.35))*(1-U*.6);C=C*q[...,None];return C
def flat(az,L,W,a0,a1,base,edge,m,z=0,r0=.05,prof=(.5,.8),cup=.25,ruf=0,tip=0,sd=0,vein=.12,vk=16,k=5,mid=None,p=1.5,fold=0):
    # a0,a1: góc so với trục đứng ở gốc và ngọn
    u=U;pr=(np.sin(pi*np.clip(u,0,1)**prof[0]))**prof[1];pr=np.maximum(pr,.12*(1-u))
    if tip:pr=pr*(1-tip*u**6)
    ang=np.radians(a0+(a1-a0)*np.linspace(0,1,64));ds=L/63;rr=r0+np.r_[0,np.cumsum(np.sin(ang))[:-1]]*ds;zz=z+np.r_[0,np.cumsum(np.cos(ang))[:-1]]*ds
    w=W*pr*V;h=cup*W*(V**2)*pr+fold*W*np.abs(V)*pr+ruf*wob(V,U,k,sd)*U**2.2
    X=rr[:,None]-np.cos(ang)[:,None]*h;Z=zz[:,None]+np.sin(ang)[:,None]*h
    C=shade(base,edge,U,V,vein,vk,p)
    if mid is not None:
        g=np.exp(-(V/.16)**2)*(1-U**3);C=C*(1-g[...,None]*.75)+mid*g[...,None]*.75
    return grid(rot(np.stack([X,w,Z],-1),az),C,m)
def wrap(az,Ra,H,S,lip,base,edge,m,z=0,ruf=0,sd=0,k=5,drop=.22,vein=.08,p=1.3,r0=.12,close=0,tp=.86):
    u=U;r=Ra*(r0+(1-r0)*np.sin(np.clip(u*1.25,0,1)*pi/2)**.8)+lip*u**5-close*Ra*u**3;t=V*S*(.55+.45*np.sin(np.clip(u*1.5,0,1)*pi/2))*np.sqrt(1-tp*np.clip((u-.55)/.45,0,1)**2.6)
    r=r+ruf*wob(V,U,k,sd)*u**2+.03*Ra*V;Z=z+H*u*(1-drop*np.abs(V)**2.6*u)-abs(lip)*.55*u**9
    P=np.stack([r*np.cos(t),r*np.sin(t),Z],-1);return grid(rot(P,az),shade(base,edge,U,V,vein,20,p),m)
def ball(p,r,col,m,sq=(1,1,1),n=10):
    a,b=np.meshgrid(np.linspace(0,pi,n),np.linspace(0,2*pi,n*2),indexing='ij');P=np.stack([np.sin(a)*np.cos(b)*sq[0],np.sin(a)*np.sin(b)*sq[1],np.cos(a)*sq[2]],-1)*r+np.array(p);return grid(P,np.array(col),m)
def tube(pts,rad,col,m,n=12):
    pts=np.array(pts,float);t=np.gradient(pts,axis=0);t/=np.linalg.norm(t,axis=1)[:,None]+1e-9;up=np.array([.13,.21,.97]);a=np.cross(t,up);a/=np.linalg.norm(a,axis=1)[:,None]+1e-9;b=np.cross(t,a);th=np.linspace(0,2*pi,n)
    rad=np.broadcast_to(rad,(len(pts),));P=pts[:,None]+rad[:,None,None]*(a[:,None]*np.cos(th)[None,:,None]+b[:,None]*np.sin(th)[None,:,None])
    C=np.array(col);C=C[:,None] if C.ndim==2 else C;return grid(P,C,m)
GA=pi*(3-5**.5)
def bez(a,b,c,n=16):
    t=np.linspace(0,1,n)[:,None];a,b,c=map(np.array,(a,b,c));return a*(1-t)**2+2*b*t*(1-t)+c*t*t
def rose(c):
    e=lin(c[0]);b=lin(c[1]);m=mat(trans=.22,sheen=.25,bump=.08,bs=60);N=34
    for i in range(N):
        t=i/(N-1);ra=.07+1.02*t**1.25;S=2.3-1.45*t**.6;wrap(i*GA+R.uniform(-.15,.15),ra,1.05-.38*t+.0,S,.02+.42*t**1.6,b,e*1.0+.025*t*(1-e),m,z=-.12*t,ruf=.012+.03*t,sd=i,k=3,drop=.18+.22*t,r0=.12+.05*t)
    cam(24,3.35,(0,.0,.5))
def peony(c):
    e=lin(c[0]);b=lin(c[1]);m=mat(trans=.32,sheen=.2);N=88
    for i in range(N):
        t=i/(N-1);ra=.05+.92*t**.9
        wrap(i*GA+R.uniform(-.2,.2),ra,(.95-.32*t)*R.uniform(.86,1.08),(1.2-.62*t**.5),.05+.3*t,b,e,m,z=-.1*t,ruf=.022+.016*t,sd=i,k=3.6,drop=.16,vein=.1,tp=.6)
    for i in range(12):flat(i*GA,1.32,.55,62,96,b,e,m,z=-.12,prof=(.8,.55),cup=.3,ruf=.05,sd=i,k=6)
    cam(22,3.2,(0,.02,.4))
def tulip(c):
    e=lin(c[0]);b=lin(c[1]);m=mat(trans=.28,sheen=.15);g=mat(trans=.15)
    for i in range(6):
        o=i%2;wrap(i*pi/3+.35,.52+.06*(1-o),1.5+.05*o,.92,.05,b,e,m,ruf=.012,sd=i,k=2.5,drop=.42,vein=.16,r0=.42,tp=.25,close=.2-.1*(1-o),p=.8)
    tube(bez((0,0,.05),(0,0,-.4),(.03,0,-.8)),.07,lin('#6f9a4a'),g);cam(62,2.75,(0,0,.55))
def daisy(c):
    e=lin(c[0]);b=lin(c[1]);m=mat(trans=.25,rough=.6);d=mat(trans=0,rough=.7)
    for l,n in((0,21),(1,17)):
        for i in range(n):flat(i*2*pi/n+l*.15+R.uniform(-.05,.05),1.12-.06*l+R.uniform(-.05,.05),.125,70-10*l,96-12*l+R.uniform(-8,8),b,e,m,z=.05*l,r0=.2,prof=(.75,.42),cup=.28,ruf=.006,sd=i,vein=.2,vk=9,k=4)
    for i in range(330):
        q=(i+.5)/330;r=.35*q**.5;y=lin('#f5b400')*(1-.35*(1-q))+lin('#c07a00')*.25*(1-q);ball((r*math.cos(i*GA),r*math.sin(i*GA),.16+.15*(1-q)),.0235,y,d,(1,1,1.5),6)
    cam(20,2.75,(0,0,.1))
def lily(c):
    e=lin(c[0]);b=lin(c[1]);m=mat(trans=.28,sheen=.1);d=mat(trans=0,rough=.8);mid=lin(c[2])
    for i in range(6):
        o=i%2;flat(i*pi/3+.2,1.55,.36+.1*o,28,122,b,e,m,z=.02*o,prof=(.72,.75),cup=.3,ruf=.03,sd=i+3,k=5,mid=mid,vein=.12,vk=12,tip=.35)
        a=i*pi/3+.5;x,y=math.cos(a),math.sin(a);tube(bez((0,0,.1),(x*.1,y*.1,.7),(x*.42,y*.42,1.02)),.014,lin('#cfe0a0'),d,8);o=ball((0,0,0),.05,lin('#9a4312'),d,(2.1,.8,.8),8);o.location=(x*.42,y*.42,1.03);o.rotation_euler=(0,0,a+pi/2)
    tube(bez((0,0,.1),(0,.02,.7),(.05,.05,1.15)),.022,lin('#d8e6ae'),d,8);ball((.05,.05,1.16),.05,lin('#a8557a'),d);cam(26,3.3,(0,.0,.5))
def camellia(c):
    e=lin(c[0]);b=lin(c[1]);m=mat(trans=.2,sheen=.15,rough=.45)
    L=[(9,1.12,.5,66,92),(9,1.0,.46,58,84),(8,.86,.41,49,76),(8,.72,.36,40,68),(7,.58,.3,30,58),(6,.45,.25,20,46),(5,.33,.2,10,32),(4,.22,.15,2,18)]
    for j,(n,l,w,a,d) in enumerate(L):
        for i in range(n):flat(i*2*pi/n+j*.37,l*R.uniform(.97,1.03),w,a,d,b,e,m,z=.05*j,r0=.03,prof=(.95,.42),cup=.3,ruf=.008,sd=i+j*9,vein=.06,k=3)
    cam(18,2.6,(0,.0,.3))
def poin(c):
    e=lin(c[0]);b=lin(c[1]);m=mat(trans=.22,rough=.5,sheen=.1);g=mat(trans=.15,rough=.45);d=mat(trans=0,rough=.4)
    for i in range(6):flat(i*pi/3+.3,1.4,.36,72,98,lin('#1d4a22'),lin('#2f6b34'),g,z=-.12,prof=(.62,.8),cup=-.1,ruf=.03,fold=.15,sd=i,mid=lin('#7fae6a'),vein=.18,vk=20,tip=.2)
    for j,(n,l,w,a,q) in enumerate([(7,1.3,.36,66,92),(6,1.02,.3,56,84),(6,.68,.21,44,74)]):
        for i in range(n):flat(i*2*pi/n+j*.5,l*R.uniform(.93,1.05),w,a,q+R.uniform(-7,7),b,e,m,z=.05*j,prof=(.62,.8),cup=-.1,fold=.2,ruf=.03,sd=i+7*j,mid=e*.55+b*.2,vein=.2,vk=18,tip=.2)
    for i in range(9):
        r=.045*i**.5;x,y=r*math.cos(i*GA)*1.2,r*math.sin(i*GA)*1.2;ball((x,y,.27),.05,lin('#7ea33a'),d,(1,1,1.4));ball((x,y,.335),.027,lin('#f2c11c'),d)
    cam(16,2.95,(0,0,.1))
def anem(c):
    e=lin(c[0]);b=lin(c[1]);m=mat(trans=.3,sheen=.2);d=mat(trans=0,rough=.6)
    for j,n in((0,6),(1,6)):
        for i in range(n):flat(i*2*pi/n+j*.52,1.12-.1*j,.5,62-12*j,92-12*j,b,e,m,z=.04*j,prof=(.85,.5),cup=.25,ruf=.03,sd=i+j*7,k=4,vein=.16,vk=22,p=.7)
    for i in range(240):
        q=(i+.5)/240;r=.2*q**.5;ball((r*math.cos(i*GA),r*math.sin(i*GA),.16+.16*(1-q**2)),.018,lin('#17131f'),d,(1,1,1.6),6)
    for i in range(80):
        a=i*GA;r=R.uniform(.27,.42);x,y=r*math.cos(a),r*math.sin(a);tube(bez((x*.4,y*.4,.12),(x*.7,y*.7,.3),(x,y,.27)),.005,lin('#2a2338'),d,5);ball((x,y,.27),.02,lin('#221b33'),d,(1,1,1),6)
    cam(20,2.6,(0,0,.2))
# lá: mặt phẳng XZ nhìn từ trước
def front(size,at=(0,0,0),t=84):cam(t,size,at)
def leaf(p,ang,L,W,base,edge,m,prof=(.7,.7),spk=0,tw=0,mid=None,cup=.2):
    pr=np.sin(pi*U**prof[0])**prof[1]
    if spk:pr=pr*(1-spk*np.abs(np.sin(U*pi*3.5))**.7*1)+0
    x=W*pr*V;z=L*U;y=-cup*W*(1-V**2)*pr+.12*L*U**2;c,s=math.cos(ang),math.sin(ang);ct,st=math.cos(tw),math.sin(tw);x,y=x*ct-y*st,x*st+y*ct
    P=np.stack([x*c+z*s+p[0],y+p[1],-x*s+z*c+p[2]],-1);C=shade(base,edge,U,np.abs(V)-U*2.2,.22,14,1)
    if mid is not None:
        g=np.exp(-(V/.09)**2)[...,None]*.7;C=C*(1-g)+mid*g
    return grid(P,C,m)
def pine(c):
    d=mat(trans=.05,rough=.45);k=mat(trans=0,rough=.8,bump=.4)
    def br(a,b,q,L,n):
        P=bez(a,b,q,30);tube(P,np.linspace(.035,.014,30),lin('#6a4526'),k,8)
        for i in range(n):
            t=(i+R.random())/n;p=P[min(29,int(t*29))];d0=P[min(29,int(t*29)+1)]-P[max(0,int(t*29)-1)];d0/=np.linalg.norm(d0);a=R.uniform(0,2*pi);s=np.array([math.cos(a),math.sin(a)*.7,0]);s=s-d0*s.dot(d0);s/=np.linalg.norm(s)+1e-6
            l=L*(1-.5*t**4)*R.uniform(.85,1.1);e=p+(d0*.75+s*.75)*l;g=lin('#1f5a34')*R.uniform(.6,1.5);tube(bez(p,p+(d0*.3+s*.45)*l,e,5),np.array([.011,.012,.011,.008,.002]),g,d,5)
    br((0,0,-1.2),(.05,0,0),(0,0,1.0),.42,620);br((0,.03,-.55),(.3,.05,-.2),(.62,.0,.3),.33,260);br((0,.03,-.35),(-.3,.05,0),(-.62,.0,.5),.33,260);front(2.75,(0,0,0))
def holly(c):
    g=mat(trans=.06,rough=.25,coat=.5);d=mat(trans=0,rough=.18,coat=.7);k=mat(trans=0)
    for a,l,y in((-1.15,1.1,.1),(1.1,1.12,.12),(-.35,1.2,.05),(.45,1.12,0),(2.3,.8,.2),(-2.3,.8,.2)):leaf((0,y,-.15),a,l,.46,lin('#0f3d1f'),lin('#2a6b36'),g,(.8,.55),.38,R.uniform(-.3,.3),lin('#9cc08a'),.35)
    for x,z in((-.14,-.1),(.13,-.16),(.0,.08),(.03,-.32)):ball((x,-.38,z-.02),.135,lin('#c1101f'),d,n=20);ball((x+.02,-.515,z-.02),.014,lin('#2a0d08'),k)
    front(2.5,(0,0,.15))
def euca(c):
    g=mat(trans=.15,rough=.6,sheen=.3);P=bez((0,0,-1.2),(.18,0,0),(-.05,0,1.05),30);tube(P,np.linspace(.03,.012,30),lin('#8c7a5e'),g,8)
    for i in range(7):
        t=.16+i*.12
        for q in(-1,1):
            p=P[min(29,int((t+.03*q)*29))];r=.5*(1-.45*t)*R.uniform(.9,1.1);a=q*(1.05-.3*t)+R.uniform(-.2,.2);d=np.array([math.sin(a),0,math.cos(a)])*.13;tube([p,p+d*.5,p+d],.012,lin('#8c7a5e'),g,6);leaf(p+d*.8,a,r,r*.44,lin('#5f8674')*R.uniform(.8,1.15),lin('#a9c6b4'),g,(.95,.45),0,R.uniform(-.8,.8),lin('#c5d6c6'),.12)
    leaf(P[-1],0,.28,.09,lin('#6f957f'),lin('#a9c5b2'),g);front(2.6)
def gyp(c):
    g=mat(trans=.1);w=mat(trans=.35,rough=.7);tops=[]
    def b(p,a,l,dp):
        q=p+np.array([math.sin(a)*l,R.uniform(-.12,.12),math.cos(a)*l]);tube(bez(p,(p+q)/2+np.array([0,0,l*.08]),q,6),.009,lin('#7d9a68'),g,5)
        if dp==0:tops.append(q);return
        for s in(-1,0,1):b(q,a+s*.42+R.uniform(-.15,.15),l*R.uniform(.5,.72),dp-1)
    for a in(-.5,-.17,.17,.5):b(np.array([0,0,-1.2]),a,1.05+R.uniform(-.1,.1),3)
    for q in tops:
        r=R.uniform(.045,.075)
        for i in range(12):
            t=(i+.5)/12;a=i*GA;ball(q+np.array([math.cos(a)*r*t**.5,-r*.6*(1-t),math.sin(a)*r*t**.5]),r*.42,lin('#fbf7f2'),w,(1,.6,1),6)
    front(3.1,(0,0,.1))
# bánh
def noise(P,sc,a,sd=0):
    r=random.Random(sd);o=0
    for i in range(6):
        k=np.array([r.gauss(0,sc) for _ in range(3)]);o=o+np.sin(P@k+r.uniform(0,6))
    return a*o/3
def roll(c):
    m=mat(trans=0,rough=.5,bump=.3,bs=12,coat=.12);k=mat(trans=0,rough=.45,bump=.5,bs=20,coat=.2);w=mat(trans=0,rough=.2,coat=.5);n=300;T=2*pi*3.5;th=np.linspace(0,T,n);en=np.clip((th-T+1.1)/1.1,0,1);rr=.1+.28*th/(2*pi)-.17*en**2
    q=np.linspace(0,2*pi,30);cs=np.cos(q);sn=np.sin(q);sx=.135*np.sign(cs)*np.abs(cs)**.8;sz=.42*np.sign(sn)*np.abs(sn)**.6;hh=1.15-.3*(rr/rr.max())**2;ww=1-.55*en**2
    r=rr[:,None]+sx[None]*ww[:,None];P=np.stack([r*np.cos(th)[:,None],r*np.sin(th)[:,None],sz[None]*hh[:,None]],-1);P=P+noise(P,2.2,.022)[...,None]
    f=np.clip(sz/.42,0,1)[None,:,None]**2;C=lin('#e9b873')*(1-f)+lin('#cd8436')*f;grid(P,np.broadcast_to(C,P.shape)*(1+noise(P,2,.18,3))[...,None],m)
    r=rr[:-26]+.14;t2=th[:-26];tube(np.stack([r*np.cos(t2),r*np.sin(t2),.25*hh[:-26]],-1),.055,lin('#5a2a10'),k)
    a,b=np.meshgrid(np.linspace(0,1,130),np.linspace(0,2*pi,260),indexing='ij')
    lob=.95+.10*np.sin(b*3+.6)+.09*np.sin(b*5+2)+.14*np.clip(np.sin(b*7+1),0,1)**3+.22*np.clip(np.sin(b*4+2.2),0,1)**8;rd=a*lob;ro=1.05
    rv=np.where(rd<ro,rd,ro+.12*(1-np.exp(-(rd-ro)*6)));x=rv*np.cos(b);y=rv*np.sin(b);d=(rd-.1)/.28-(b/(2*pi));cr=.5+.5*np.cos(d*2*pi);cr=cr*np.clip(rd/.2,0,1)
    top=.485-.12*(rd/1.1)**2;z=top-.06*(1-cr)+.03-.10*np.clip((a-.93)/.07,0,1)**2.5;z=np.where(rd>ro-.12,z-.9*np.clip(rd-ro+.12,0,1)**1.35,z)+noise(np.stack([x,y,z],-1),3,.012)
    g=((1-cr)**4*.8*np.clip(rd/.15,0,1))[...,None];grid(np.stack([x,y,z],-1),lin('#fff9ec')*(1-g)+lin('#a8662c')*g,w);cam(33,2.9,(0,0,.02))
def slab(poly,h,col,edge,m,at=0,rnd=.05,n=0):
    cu=bpy.data.curves.new('c','CURVE');cu.dimensions='2D';cu.fill_mode='BOTH';cu.extrude=h;cu.bevel_depth=rnd;cu.bevel_resolution=4;s=cu.splines.new('POLY');s.points.add(len(poly)-1)
    for p,q in zip(s.points,poly):p.co=(q[0],q[1],0,1)
    s.use_cyclic_u=True;o=bpy.data.objects.new('s',cu);bpy.context.collection.objects.link(o);dg=bpy.context.evaluated_depsgraph_get();me=bpy.data.meshes.new_from_object(o.evaluated_get(dg));bpy.data.objects.remove(o)
    v=np.array([x.co for x in me.vertices]);t=np.clip((v[:,2]+h)/(2*h+rnd),0,1)[:,None]**3;C=np.array(edge)*(1-t)+np.array(col)*t;ca=me.color_attributes.new('Col','FLOAT_COLOR','POINT');ca.data.foreach_set('color',np.c_[C,np.ones(len(v))].ravel())
    me.materials.clear();me.materials.append(m);me.polygons.foreach_set('use_smooth',[False]*len(me.polygons));ob=bpy.data.objects.new('s',me);ob.location=(0,0,at);bpy.context.collection.objects.link(ob)
def union(shapes,rs=.05):
    from shapely.geometry import LineString,Point
    from shapely.ops import unary_union
    g=unary_union([LineString(p).buffer(r,24) if len(p)>1 else Point(p[0]).buffer(r,48) for p,r in shapes]).buffer(rs).buffer(-2*rs).buffer(rs);return list(g.simplify(.004).exterior.coords)[:-1]
def pipe(pts,w,r=.028,col='#fffdf8',z=.135):tube([(x,y,z) for x,y in pts],r,lin(col),w,10)
def ginger(c):
    m=mat(trans=0,rough=.75,bump=.35,bs=22);w=mat(trans=0,rough=.35);s=[([(0,.62)],.4),([(0,.15),(0,-.2)],.36),([(-.72,.16),(.72,.16)],.19),([(-.1,-.2),(-.38,-.85)],.215),([(.1,-.2),(.38,-.85)],.215)]
    slab(union(s),.07,lin('#b8672b'),lin('#7a3d14'),m)
    for x in(-.14,.14):ball((x,.7,.13),.045,lin('#2b120a'),w)
    pipe([(.2*math.cos(a),.62+.2*math.sin(a)) for a in np.linspace(pi*1.18,pi*1.82,14)],w)
    for x in(-1,1):
        pipe([(x*.68+.0*t,.0+.32*t) if 0 else (x*(.66+.05*math.sin(t*9)),.0+.32*t) for t in np.linspace(0,1,14)],w)
        pipe([(x*(.2+.4*t),-.74-.05*x*0+.05*math.sin(t*9)-(-.12)*(1-t)*.0) for t in np.linspace(0,1,14)],w)
    for y,q in((.22,'#c1101f'),(.0,'#1f6b3a'),(-.2,'#c1101f')):ball((0,y,.12),.06,lin(q),w,(1,1,.7))
    cam(14,2.6,(0,-.05,0))
def cane(c):
    w=mat(trans=.1,rough=.12,coat=.8);P=np.array([(0,-1.1+i*.05,0) for i in range(30)]+[(.36-.36*math.cos(a),.38+.36*math.sin(a),0) for a in np.linspace(0,pi*1.02,40)]);t=np.gradient(P,axis=0);L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))]
    s=np.linspace(0,L[-1],240);P=np.stack([np.interp(s,L,P[:,i]) for i in range(3)],-1);t=np.gradient(P,axis=0);t/=np.linalg.norm(t,axis=1)[:,None];b=np.array([0,0,1.]);a=np.cross(t,b);h=np.linspace(0,2*pi,40);rad=.135*np.sqrt(np.clip(1-np.maximum(0,np.abs(s/L[-1]*2-1)-.95)**2/.0025,0,1))
    Q=P[:,None]+rad[:,None,None]*(a[:,None]*np.cos(h)[None,:,None]+b*np.sin(h)[None,:,None]);f=((s[:,None]*2.6+h[None]/(2*pi))%1);C=np.where((f<.42)[...,None]|((f>.62)&(f<.70))[...,None],lin('#c20f22'),lin('#fffaf5'));grid(Q,C,w);cam(12,2.5,(.3,-.15,0))
def stick(c):
    k=mat(trans=0,rough=.75,bump=.7,bs=12);rb=mat(trans=0,rough=.4,sheen=.4)
    for x,y,a in((-.24,0,.05),(.2,0,-.07),(-.02,.22,.02)):
        th=np.linspace(0,1,90);f=np.where(th<.5,1,-1);u=np.abs(th-.5)*2;an=u*pi*2.1;r=.2*(1-.62*u);px=f*(r*np.sin(an)*.95);py=.2-r*np.cos(an)*1-.2;z=np.linspace(-1.05,1.05,40);X=np.broadcast_to(px,(40,90))+0;Y=np.broadcast_to(py,(40,90))+0;Z=np.repeat(z[:,None],90,1)
        P=np.stack([X,Y,Z],-1);P=P+noise(P*[6,6,1],1.2,.012,3)[...,None]*[1,1,0];C=lin('#a55a26')*(1+noise(P*[14,14,1],1.5,.35,5))[...,None];o=grid(P,C,k);o.location=(x,y,0);o.rotation_euler=(0,a,0);o.modifiers.new('s','SOLIDIFY').thickness=.03
    a=np.linspace(0,2*pi,60);
    for z in(-.06,.06):tube(np.stack([.5*np.cos(a),.12+.4*np.sin(a),0*a+z],-1),.07,lin('#b3142a'),rb)
    front(2.55,t=74)
def star(c):
    m=mat(trans=0,rough=.75,bump=.3,bs=22);w=mat(trans=0,rough=.3,coat=.2)
    def st(R1,R2):return [((R1 if i%2==0 else R2)*math.sin(i*pi/5),(R1 if i%2==0 else R2)*math.cos(i*pi/5)) for i in range(10)]
    from shapely.geometry import Polygon
    f=lambda a,b,r:list(Polygon(st(a,b)).buffer(-r).buffer(2*r).buffer(-r).simplify(.004).exterior.coords)[:-1]
    slab(f(1.15,.6,.09),.08,lin('#e0a254'),lin('#a5641f'),m);slab(f(.92,.48,.08),.02,lin('#fffaf0'),lin('#fffaf0'),w,at=.13,rnd=.03)
    for i in range(46):
        a=R.uniform(0,2*pi);r=.52*R.random()**.5;o=ball((r*math.cos(a),r*math.sin(a),.19),.026,lin(R.choice(['#c1101f','#1f7a44','#e6b325'])),w,(1.7,.8,.8),7)
    cam(16,2.55)
def maca(c):
    e=lin(c[0]);m=mat(trans=0,rough=.5,bump=.08,bs=50);k=mat(trans=0,rough=.7);a=np.linspace(0,2*pi,90)
    for s in(1,-1):
        u=np.linspace(0,1,24)[:,None];r=np.cos(u*pi/2)**.42;z=.14+.42*np.sin(u*pi/2)**.9;P=np.stack([r*np.cos(a),r*np.sin(a),np.broadcast_to(z,(24,90))*s],-1);P[-1,:,:2]=0;grid(P,e,m)
        for i in range(120):b=i*2*pi/120;ball((1.0*math.cos(b),1.0*math.sin(b),s*(.15+R.uniform(-.02,.02))),.058,e*.93,k,(1.1,1.1,R.uniform(.8,1.3)),6)
    u=np.linspace(-1,1,12)[:,None];P=np.stack([(.93+.04*np.sqrt(1-u**2))*np.cos(a),(.93+.04*np.sqrt(1-u**2))*np.sin(a),np.broadcast_to(u*.11,(12,90))],-1);grid(P,lin('#fff3df'),k);cam(68,2.45)
def donut(c):
    m=mat(trans=0,rough=.65,bump=.2,bs=18);g=mat(trans=0,rough=.14,coat=.7);w=mat(trans=0,rough=.3);a=np.linspace(0,2*pi,140);q=np.linspace(0,2*pi,48);r=.7+.42*np.cos(q);P=np.stack([np.outer(np.cos(a),r),np.outer(np.sin(a),r),np.broadcast_to(.34*np.sin(q),(140,48))],-1);b=np.exp(-(np.sin(q)/.18)**2)[None,:,None];C=lin('#c98034')*(1-b)+lin('#f3d6a0')*b;grid(P,np.broadcast_to(C,P.shape),m)
    t=np.linspace(0,1,40);lo=.12+.16*np.sin(a*7)+.1*np.sin(a*4+1);an=lo[:,None]*(1-t)[None]+ (pi-.15+.1*np.sin(a*6))[:,None]*t[None];th=.035*np.sin(np.clip(t,0,1)*pi)**.25;rr=.7+(.42+th)*np.cos(an);P=np.stack([rr*np.cos(a)[:,None],rr*np.sin(a)[:,None],(.34+th)*np.sin(an)],-1);grid(P,lin(c[0]),g)
    for i in range(70):
        b=R.uniform(0,2*pi);k=R.uniform(.65,2.5);rq=.7+.46*math.cos(k);p=np.array((rq*math.cos(b),rq*math.sin(b),.385*math.sin(k)));d=np.array([math.cos(b+R.uniform(0,6)),math.sin(b*3+i),0])*.05;tube([p-d,p-d*.9,p+d*.9,p+d],[.004,.019,.019,.004],lin(R.choice(['#fff6ea','#e0566f','#e6b325','#4d9a63','#f3a6bb'])),w,8)
    cam(26,2.6)
def ballx(c):
    g=mat(trans=0,rough=.16,coat=.8);k=mat(trans=0,rough=.3);k.node_tree.nodes['Principled BSDF'].inputs['Metallic'].default_value=.9;g.node_tree.nodes['Principled BSDF'].inputs['Metallic'].default_value=.35
    ball((0,0,0),1,lin(c[0]),g,n=60);a=np.linspace(0,2*pi,50);tube(np.stack([.17*np.cos(a),.17*np.sin(a),0*a+1.03],-1),.05,lin('#d9a441'),k);ball((0,0,1.05),.17,lin('#d9a441'),k,(1,1,.7));tube(np.stack([.11*np.cos(a),0*a,1.24+.11*np.sin(a)],-1),.02,lin('#d9a441'),k)
    for z in(-.16,.16):r=(1-z*z)**.5+.003;tube(np.stack([r*np.cos(a),r*np.sin(a),0*a+z],-1),.018,lin('#f0cf85'),k)
    for i in range(16):b=i*2*pi/16;ball((1.0*math.cos(b),1.0*math.sin(b),0),.045,lin('#f6e2b2'),k)
    cam(80,2.6,(0,0,.14))
# nơ và giấy gói: trắng, đổi màu trên web
def bow(c):
    m=mat(trans=.12,rough=.42,sheen=.5);w=lin('#f4f4f4');n=60;t=np.linspace(0,1,n);v=np.linspace(-1,1,24)
    for s in(-1,1):
        a=t*2*pi;x=s*(.62*(1-np.cos(a)));z=.40*np.sin(a)*(1-np.cos(a))**.6*.8+.16*(1-np.cos(a));wd=.09+.27*np.sin(t*pi)**.8
        P=np.stack([np.repeat(x[:,None],24,1),v[None]*wd[:,None]*.75-.02+.03*np.sin(v[None]*7+t[:,None]*5)*np.sin(t*pi)[:,None],z[:,None]*.75+v[None]*wd[:,None]*.42],-1);grid(P,w,m)
        x=s*(.1+.55*t+.06*np.sin(t*6));z=-1.15*t;wd=.08+.14*t;P=np.stack([x[:,None]+v[None]*wd[:,None],.06+.09*np.sin(t*7)[:,None]+.04*np.sin(v*6)[None]*t[:,None],z[:,None]+s*v[None]*.12*t[:,None]-.12*(1-np.abs(v[None]))*-1*(t[:,None]**12)],-1);grid(P,w,m)
    ball((0,-.12,.02),.17,w*.96,mat(trans=0,rough=.45,sheen=.5,bump=.5,bs=6),(1,.8,1.05),20);front(2.8,(0,0,-.2))
def fan(a0,a1,ln,y,m,pl,amp,k=(0,0),n=150,q=60,sd=0,col='#f3f3f3'):
    a=np.linspace(a0,a1,n);t=np.linspace(0,1,q);L=ln(np.linspace(0,1,n));r=t[:,None]*L[None];s=np.linspace(0,1,n)[None]
    X=k[0]+r*np.sin(a)[None];Z=k[1]+r*np.cos(a)[None];Y=y(s,t[:,None])+amp*np.abs(np.sin(s*pi*pl))**.8*(.25+.75*t[:,None]);P=np.stack([X,Y,Z],-1);Y2=noise(P,1.6,.05,sd)+noise(P,4,.018,sd+1);P[...,1]+=Y2*(.2+t[:,None]);grid(P,lin(col),m)
# đơn vị: 1 = 100px, gốc (200,240)
def P2(m='b'):
    mt=mat(trans=.12,rough=.7,bump=.12,bs=9);K=(0,-1.62)
    if m=='b':
        fan(-.66,.66,lambda s:2.62+.14*np.sin(s*pi*5)+.1*np.sin(s*pi),lambda s,t:.55*t-.35*(2*s-1)**2*t,mt,7,.13,K,sd=2)
    else:
        fan(-.70,.42,lambda s:2.45*(1-s)**.75+.62+.04*np.sin(s*20),lambda s,t:-.55*np.sin(s*pi*.62)*t-.1,mt,3.5,.07,K,sd=5)
        fan(-.42,.70,lambda s:2.45*s**.75+.62+.04*np.sin(s*20),lambda s,t:-.68*np.sin((1-s)*pi*.62)*t-.22,mt,3.5,.07,K,sd=9)
        fan(pi-.6,pi+.6,lambda s:.68+.05*np.sin(s*17),lambda s,t:-.2-.28*np.sin(s*pi)*t,mt,5,.12,K,sd=4)
    cam(90,4.8,(0,0,0))
def paperb(c):P2('b')
def paperf(c):P2('f')
def mug(c):
    m=mat(trans=0,rough=.18,coat=.6);w=lin('#f2f2f2');a=np.linspace(0,2*pi,100);pr=[(.86,-.60),(.93,-.585),(.95,-.63),(.94,-1.2),(.9,-1.75),(.82,-2.0),(.68,-2.1),(.0,-2.1)];t=np.linspace(0,1,8);tt=np.linspace(0,1,60);rr=np.interp(tt,t,[p[0] for p in pr]);zz=np.interp(tt,t,[p[1] for p in pr])
    grid(np.stack([np.outer(rr,np.cos(a)),np.outer(rr,np.sin(a)),np.repeat(zz[:,None],100,1)],-1),w,m);h=np.linspace(-1.9,1.9,40);tube(np.stack([.88+.5*np.cos(h),0*h,-1.28+.45*np.sin(h)],-1),.095,w,m,20);cam(90,4.8)
def bx(w,z0,z1,d,m,col='#f2f2f2',y=0):
    bpy.ops.mesh.primitive_cube_add(size=1,location=(0,y,(z0+z1)/2),scale=(w,d,abs(z1-z0)));o=bpy.context.object;o.modifiers.new('b','BEVEL').width=.03;c=o.data.color_attributes.new('Col','FLOAT_COLOR','POINT');c.data.foreach_set('color',list(np.r_[lin(col),1])*8);o.data.materials.append(m)
def box(c):
    m=mat(trans=0,rough=.6,bump=.05,bs=20);bx(2.16,-.7,-2.1,1.6,m);bx(2.34,-.54,-.82,1.8,m);cam(90,4.8)
def boxr(c):
    m=mat(trans=0,rough=.35,sheen=.5);bx(.3,-.8,-2.105,1.63,m);bx(.3,-.535,-.825,1.84,m);cam(90,4.8)
def hat(c):
    m=mat(trans=0,rough=.8,sheen=.7,bump=.15,bs=40);f=mat(trans=.1,rough=.9);P=bez((0,0,-.35),(-.1,0,1.35),(.95,0,.35),60);t=np.linspace(0,1,60);tube(P,.78*(1-t)**.75*(1+.03*np.sin(t*24))+.03,lin('#c01226'),m,40)
    for i in range(900):
        a=R.uniform(0,2*pi);b=R.uniform(0,2*pi);q=.17*R.random()**.4;ball(((.8+q*math.cos(b))*math.cos(a),(.8+q*math.cos(b))*math.sin(a)*.8,-.42+q*math.sin(b)),.055,lin('#fbf8f4'),f,n=5)
    for i in range(260):
        d=np.array([R.gauss(0,1) for _ in range(3)]);d/=np.linalg.norm(d);ball(np.array([.97,0,.3])+d*.17,.05,lin('#fbf8f4'),f,n=5)
    cam(82,2.6,(.05,0,.05))
def antl(c):
    m=mat(trans=0,rough=.6,bump=.4,bs=10)
    for s in(-1,1):
        for a,b,q,r0,r1 in(((.18,0,-1),(.25,0,-.1),(.75,0,.8),.11,.05),((.36,0,-.2),(.8,0,-.1),(1.1,0,.35),.075,.04),((.5,0,.25),(.4,0,.6),(.32,0,.9),.07,.04)):
            f=lambda p:(p[0]*s,p[1],p[2]);tube(bez(f(a),f(b),f(q),24),np.linspace(r0,r1,24),lin('#8a5a30'),m,16);ball(f(q),r1,lin('#8a5a30'),m)
    front(2.6)
def nose(c):ball((0,0,0),.55,lin('#d0102a'),mat(trans=0,rough=.12,coat=.8),n=40);cam(30,2.6)
V_={
'rose':(rose,{'red':('#c4122a','#7a0616'),'pink':('#f2a9b9','#d96883'),'white':('#fff8ee','#f0dcbc'),'peach':('#f9bf96','#e88a5e')}),
'peony':(peony,{'pink':('#f7bccb','#dd6a8b'),'white':('#fffaf5','#f6d3d3'),'coral':('#f79a86','#e0584f'),'wine':('#a81f46','#5e0d25')}),
'tulip':(tulip,{'peach':('#f9b268','#ea6a4a'),'pink':('#f08aa6','#f9d8cf'),'yellow':('#f8cd3e','#e9a21e'),'violet':('#7d3f96','#b98acb')}),
'daisy':(daisy,{'white':('#ffffff','#eef0dc'),'pink':('#f3a7c0','#fbe3ea'),'yellow':('#f9d447','#eeae1a')}),
'lily':(lily,{'pink':('#fbe9ee','#e88aa8','#d23c72'),'white':('#ffffff','#e6efcf','#dbe8b8'),'orange':('#f8a043','#ea6b1e','#c23c10')}),
'camellia':(camellia,{'pink':('#f07f9d','#d9486f'),'white':('#fffaf3','#f5e3cf'),'red':('#c71a33','#8a0a1e')}),
'poin':(poin,{'red':('#cf1226','#8f0716'),'white':('#fff6e2','#dfe6b0'),'pink':('#f39a9e','#d9636c')}),
'anem':(anem,{'white':('#fffdfb','#e9e3f0'),'blue':('#6f6fc8','#d6d4f2'),'wine':('#a8194a','#efc6d2')}),
'pine':(pine,{'':0}),'holly':(holly,{'':0}),'euca':(euca,{'':0}),'gyp':(gyp,{'':0}),
'roll':(roll,{'':0}),'ginger':(ginger,{'':0}),'cane':(cane,{'':0}),'stick':(stick,{'':0}),'star':(star,{'':0}),
'maca':(maca,{'pink':('#f0a3b8',),'green':('#b5cf9c',),'choco':('#8a5136',),'lilac':('#c3a8dd',)}),'donut':(donut,{'choco':('#4a2412',),'pink':('#f08fae',),'white':('#fbf3e4',)}),
'ball':(ballx,{'red':('#b80f22',),'green':('#13603a',),'gold':('#d9a032',),'blue':('#2c5aa0',)}),
'bow':(bow,{'':0}),'mug':(mug,{'':0}),'box':(box,{'':0}),'boxr':(boxr,{'':0}),'hat':(hat,{'':0}),'antl':(antl,{'':0}),'nose':(nose,{'':0}),'paperb':(paperb,{'':0}),'paperf':(paperf,{'':0})}
first=WANT and WANT[-1]=='1' ;WANT=[w for w in WANT if w!='1']
for k,(f,cs) in V_.items():
    if WANT and k not in WANT:continue
    for i,(cn,c) in enumerate(cs.items()):
        if first and i:break
        reset();R.seed(4);t=time.time();f(c);bpy.context.scene.render.filepath=OUT+k+('-'+cn if cn else '')+'.png'
        if k in('paperb','paperf','mug','box','boxr'):bpy.context.scene.render.resolution_x=bpy.context.scene.render.resolution_y=int(RES*1.7)
        bpy.ops.render.render(write_still=True);print('OK',k,cn,round(time.time()-t,1),flush=True)
