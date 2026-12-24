// Dos lienzos WebGL en uno: la habitación (un cubo visto desde dentro) y el mundo de cada canción.
const RUIDO = `
precision highp float;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return n(p)*.55+n(p*2.1+7.)*.28+n(p*4.3+3.)*.17;}
`;
const CUARTO = RUIDO + `
varying vec2 q;uniform float yaw,pitch,fov,asp,T,luz;uniform vec2 torch,beat;
uniform sampler2D N,E,S,W,F;
float g(vec2 p,vec2 c,float r){vec2 d=(p-c)/r;return exp(-dot(d,d));}
void main(){
  float k=tan(fov*.5);vec3 d=normalize(vec3(q.x*asp*k,q.y*k,-1.));
  float cp=cos(pitch),sp=sin(pitch),cy=cos(yaw),sy=sin(yaw);
  d=vec3(d.x,d.y*cp-d.z*sp,d.y*sp+d.z*cp);d=vec3(d.x*cy-d.z*sy,d.y,d.x*sy+d.z*cy);
  vec3 a=abs(d);vec2 u;vec3 c;float em=0.,w=1.;vec3 ec=vec3(1.);
  float s=floor(T*5.);
  #define BOIL u+=(vec2(n(u*14.+s*3.7),n(u*14.+s*5.1+40.))-.5)*(.003+beat.x*.004);
  if(a.y>a.x&&a.y>a.z){
    u=d.xz/a.y*.5+.5;
    if(d.y<0.){BOIL c=texture2D(F,u).rgb;em=g(u,vec2(.27,.99),.2)*.55;ec=vec3(1.,.72,.35);}
    else c=vec3(.07,.085,.07)*(.7+.6*fbm(u*vec2(30.,6.)));
  }else if(a.z>a.x){
    if(d.z<0.){u=vec2(d.x,-d.y)/a.z*.5+.5;BOIL c=texture2D(N,u).rgb;
      float ojo=.75+.25*sin(T*.7)+beat.x*.9;
      em=g(u,vec2(.80,.30),.13)*.5*ojo+g(u,vec2(.03,.40),.1)*.35+g(u,vec2(.40,.2),.13)*.3;
      c+=vec3(1.,.55,.1)*(g(u,vec2(.841,.181),.008)+g(u,vec2(.869,.231),.008))*(.25+ojo*.6);
    }else{u=vec2(-d.x,-d.y)/a.z*.5+.5;BOIL c=texture2D(S,u).rgb;
      float tv=.55+.25*n(vec2(T*3.,1.))+beat.y*.35;
      vec2 b=abs(u-vec2(.405,.647))-vec2(.076,.072);em=step(max(b.x,b.y),0.)*tv*1.3;
      b=abs(u-vec2(.17,.527))-vec2(.088,.107);em+=step(max(b.x,b.y),0.)*(.38+beat.x*.4);
      em+=step(.977,u.y)*step(abs(u.x-.725),.104)*(.8+.2*sin(T*1.3));
      c+=vec3(1.,.75,.35)*g(u,vec2(.725,1.),.1)*.12+vec3(.2,.15,1.)*g(u,vec2(.17,.53),.17)*.05+vec3(.3,.5,.55)*g(u,vec2(.405,.65),.17)*.06*tv;
    }
  }else{
    if(d.x>0.){u=vec2(d.z,-d.y)/a.x*.5+.5;BOIL c=texture2D(E,u).rgb*1.12;em=g(u,vec2(.12,.3),.1)*.42+g(u,vec2(.63,.5),.17)*(.12+beat.y*.5);}
    else{u=vec2(-d.z,-d.y)/a.x*.5+.5;BOIL c=texture2D(W,u).rgb*1.75;em=g(u,vec2(.74,.5),.14)*(.1+beat.x*.25);}
  }
  vec2 e=min(u,1.-u);float ao=mix(.35,1.,smoothstep(0.,.13,min(e.x,e.y)));
  vec2 m=(q-torch)*vec2(asp,1.)*k;float r=length(m);
  float foco=smoothstep(.56,.05,r)*.95+smoothstep(.2,.0,r)*.35;foco*=.97+.03*n(vec2(T*9.,2.));
  vec3 L=vec3(.075,.095,.12)*(1.+beat.x*.8)+foco*vec3(1.08,.98,.8);
  L=mix(L,vec3(.98,.93,.84),luz*.92);
  c=c*(L*ao+em*ec*(1.-luz*.6));
  c+=(h(q*431.+fract(T)*7.)-.5)*.022;
  gl_FragColor=vec4(c,1.);
}`;
const MUNDO = RUIDO + `
varying vec2 q;uniform float asp,T,ia,abre;uniform vec2 torch,beat;uniform int modo;uniform sampler2D I;
vec2 cov(vec2 p,float z){float a=asp/ia;vec2 s=a>1.?vec2(1.,1./a):vec2(a,1.);s/=z;vec2 room=(1.-s)*.5;return .5+(p-.5)*s+vec2(torch.x,-torch.y)*room*.75;}
vec3 t(vec2 u){return texture2D(I,clamp(u,.002,.998)).rgb;}
void main(){
  vec2 p=vec2(q.x,-q.y)*.5+.5;float B=beat.x,A=beat.y;vec2 u=cov(p,1.1+B*.025);vec3 c;
  vec2 tr=vec2(torch.x,-torch.y)*.5+.5;float dm=length((p-tr)*vec2(asp,1.));
  if(modo==1){float k=smoothstep(.75,.0,u.y);u+=vec2(fbm(vec2(u.x*7.,u.y*7.+T*1.1))-.5,fbm(vec2(u.x*6.+9.,u.y*5.+T*1.5))-.5)*k*(.045+B*.05);
    c=t(u);c*=1.+k*B*.35;vec2 z=vec2(p.x*asp*22.,p.y*22.+T*3.);float s=h(floor(z));c+=vec3(1.,.5,.1)*step(.985,s)*smoothstep(.22,.0,length(fract(z)-.5))*(.5+A);}
  else if(modo==2){float k=smoothstep(.32,1.,u.y);u.x+=sin(u.y*46.-T*1.6)*.005*k;u.y+=(sin(u.x*17.+T*.9+u.y*20.)*.010+(fbm(u*8.+T*.35)-.5)*.03)*k;u.x+=(fbm(vec2(u.x*3.,T*.1))-.5)*.02*(1.-k);
    c=t(u);c+=vec3(1.,.8,.4)*k*pow(n(vec2(u.x*60.,u.y*140.-T*2.)),9.)*1.3;}
  else if(modo==3){vec2 o=vec2(fbm(u*2.4+T*.07),fbm(u*2.4+5.-T*.06))-.5;c=vec3(0.);for(int i=0;i<7;i++)c+=t(u+o*(.05+float(i)*(.018+B*.02)));c/=7.;}
  else if(modo==4){float k=smoothstep(.56,.8,u.y);u.x+=(n(vec2(u.x*20.,u.y*90.-T*2.4))-.5)*.022*k*(1.+B);c=t(u);
    vec2 z=vec2(p.x*asp*70.+p.y*6.,p.y*3.+T*3.2);float g=step(.93,h(vec2(floor(z.x),floor(z.y+h(vec2(floor(z.x),1.))*9.))));c+=g*.09*smoothstep(.5,.1,abs(fract(z.x)-.5));c*=1.+B*.25;}
  else if(modo==5){float l=floor(p.y*70.);float j=step(.965-B*.07,h(vec2(l,floor(T*7.))));u.x+=j*(h(vec2(l,T))-.5)*.06;float s=.003+A*.006;c=vec3(t(u+vec2(s,0.)).r,t(u).g,t(u-vec2(s,0.)).b)*1.55;c*=.88+.12*sin(p.y*560.);c+=vec3(.5,.06,.03)*B*.16*smoothstep(.4,1.,u.y);}
  else if(modo==6){vec2 z=(u-.5);float r=length(z),a=atan(z.y,z.x);a+=sin(r*16.-T*1.1)*.05*smoothstep(.2,.5,r);r*=1.-B*.05+sin(r*30.-T*3.)*.008;u=.5+r*vec2(cos(a),sin(a));if(r<.16)u-=(vec2(torch.x,-torch.y))*.035*smoothstep(.16,.09,r);
    c=t(u);float w=smoothstep(.27,.42,r)*(.3+.3*sin(T*.25));vec3 k=c.gbr;c=mix(c,k,w);}
  else if(modo==7){vec2 o=vec2(fbm(u*4.+T*.05),fbm(u*4.+8.+T*.05))-.5;float land=smoothstep(-.12,.02,u.y-u.x*.95-.08);u+=o*.035*(1.-land)+vec2(.7,.72)*(fbm(u*5.-T*.05)-.5)*.03*land;c=t(u);vec2 z=p*vec2(asp,1.)*90.;float s=h(floor(z));c+=(1.-land)*step(.99,s)*smoothstep(.32,.0,length(fract(z)-.5))*(.6+.4*sin(T*2.+s*900.))*(.5+A);c*=1.+B*.3*exp(-9.*length(u-vec2(.59,.3)));}
  else if(modo==8){vec2 z=u-.5;float r=length(z);u+=z*sin(r*26.-T*1.4)*(.012+B*.03);u.x+=sin(u.y*9.+T*.6)*.008;c=vec3(t(u+z*.012).r,t(u).g,t(u-z*.012).b);c*=.9+B*.5;}
  else if(modo==9){vec2 z=p*vec2(asp,1.)*7.;vec2 i=floor(z),f=fract(z);float m=9.,m2=9.;vec2 id;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(float(x),float(y));vec2 o=vec2(h(i+g),h(i+g+31.));float d=length(g+o-f);if(d<m){m2=m;m=d;id=i+g;}else if(d<m2)m2=d;}
    vec2 o=vec2(h(id),h(id+9.))-.5;float k=smoothstep(.75,.0,dm)*.5+B*.55+.08;u+=o*k*.2+o*sin(T*.4+h(id)*6.)*.012;c=t(u);float e=smoothstep(.0,.06,m2-m);c=c*mix(.25,1.,e)*(1.+o.x*.7)+(1.-e)*vec3(.35,.6,.65)*A*.6;}
  else if(modo==10){float ojo=length((u-vec2(.47,.37))*vec2(1.,1.));u+=(fbm(vec2(u.x*20.,u.y*7.-T*.4))-.5)*.014*smoothstep(.15,.4,ojo);if(ojo<.09)u-=vec2(torch.x,-torch.y)*.012*smoothstep(.09,.04,ojo);c=t(u);c*=.82+smoothstep(.12,.03,ojo)*(.5+B*.9);c*=.65+.6*smoothstep(.8,.1,dm);}
  else if(modo==11){float d1=sin(T*.21)*.025,d2=cos(T*.17)*.03;c=max(t(u+vec2(d1,0.)),t(vec2(1.-u.x,u.y)*1.+vec2(d2,.02))*(.35+.4*B));float f=fbm(vec2(u.x*3.+T*.12,u.y*4.-T*.05));c=mix(c,vec3(.62,.72,.78),f*f*.75*(.55+B*.6));c*=.55+.75*smoothstep(.75,.0,dm);}
  else if(modo==13){u+=(vec2(fbm(u*5.+T*.08),fbm(u*5.+9.-T*.07))-.5)*.02;c=t(u);float r=length((p-vec2(.5+.22*sin(T*.13),-.12))*vec2(asp*.8,1.));float haz=exp(-r*(2.6-B*1.5));float mano=smoothstep(.5,.0,dm);
    c=c*(.06+haz*(1.1+B*1.5)+mano*.85)+vec3(1.,.86,.55)*haz*(.10+B*.28)*(.75+.5*fbm(vec2(u.x*9.+T*.2,u.y*2.-T*.15)));}
  else {vec2 z=u-vec2(.40,.42);c=vec3(0.);for(int i=0;i<9;i++)c+=t(vec2(.40,.42)+z*(1.-float(i)*(.006+B*.011)*smoothstep(.12,.55,length(z-vec2(.27,.16)))));c/=9.;c*=1.+A*.12;}
  c*=1.-.45*pow(length(q)*.72,3.);c+=(h(q*517.+fract(T)*3.)-.5)*.02;
  gl_FragColor=vec4(c*abre,1.);
}`;
class Pintura {
  constructor(cv){
    const g=this.g=cv.getContext('webgl',{antialias:false,alpha:false,powerPreference:'low-power'});
    if(!g) throw new Error('sin webgl');
    this.cv=cv;this.tx={};
    this.cuarto=this.prog(CUARTO);this.mundo=this.prog(MUNDO);
    g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());
    g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);
    g.enableVertexAttribArray(0);g.vertexAttribPointer(0,2,g.FLOAT,false,0,0);
  }
  prog(fs){
    const g=this.g,p=g.createProgram();
    for(const [t,s] of [[g.VERTEX_SHADER,'attribute vec2 a;varying vec2 q;void main(){q=a;gl_Position=vec4(a,0.,1.);}'],[g.FRAGMENT_SHADER,fs]]){
      const o=g.createShader(t);g.shaderSource(o,s);g.compileShader(o);
      if(!g.getShaderParameter(o,g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(o));
      g.attachShader(p,o);
    }
    g.bindAttribLocation(p,0,'a');g.linkProgram(p);
    const u={};for(let i=0;i<g.getProgramParameter(p,g.ACTIVE_UNIFORMS);i++){const n=g.getActiveUniform(p,i).name;u[n]=g.getUniformLocation(p,n);}
    return {p,u};
  }
  carga(n){
    return this.tx[n]??=new Promise((ok,mal)=>{
      const i=new Image();
      i.onload=()=>{const g=this.g,t=g.createTexture();g.activeTexture(g.TEXTURE7);g.bindTexture(g.TEXTURE_2D,t);
        g.texImage2D(g.TEXTURE_2D,0,g.RGB,g.RGB,g.UNSIGNED_BYTE,i);
        for(const [k,v] of [[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE],[g.TEXTURE_MIN_FILTER,g.LINEAR]])g.texParameteri(g.TEXTURE_2D,k,v);
        ok({t,a:i.width/i.height});};
      i.onerror=()=>{delete this.tx[n];mal(new Error(n));};
      i.src='img/'+n+'.jpg';
    });
  }
  medida(){
    const r=Math.min(devicePixelRatio||1,1.5),w=Math.round(innerWidth*r),h=Math.round(innerHeight*r),s=Math.min(1,1500/Math.max(w,h));
    this.cv.width=w*s;this.cv.height=h*s;this.g.viewport(0,0,this.cv.width,this.cv.height);
  }
  pinta(prog,f,tex){
    const g=this.g,u=prog.u;g.useProgram(prog.p);
    let k=0;for(const n in tex){g.activeTexture(g.TEXTURE0+k);g.bindTexture(g.TEXTURE_2D,tex[n]);g.uniform1i(u[n],k++);}
    for(const n in f){if(n==='modo')g.uniform1i(u[n],f[n]);else if(Array.isArray(f[n]))g.uniform2f(u[n],f[n][0],f[n][1]);else g.uniform1f(u[n],f[n]);}
    g.drawArrays(g.TRIANGLES,0,3);
  }
}
