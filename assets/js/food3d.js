/* Alimentos en 3D en tiempo real (WebGL, sin librerías).
   Tomate, limón, dos aceitunas y una hoja de olivo modelados con campos de distancia
   y sombreados con luz principal, luz de contorno, brillo especular, oclusión y sombras suaves.
   Se mueven con el ratón y el scroll, y se detienen cuando no están en pantalla. */
(() => {
  "use strict";
  const boxes = Array.from(document.querySelectorAll(".food3d"));
  if (!boxes.length) return;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  const VS = "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}";
  const FS = `
precision highp float;
uniform vec2 uRes; uniform float uTime; uniform vec2 uMouse; uniform float uScroll;
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float sdEll(vec3 p,vec3 r){float k0=length(p/r);float k1=length(p/(r*r));return k0*(k0-1.)/k1;}
float smin(float a,float b,float k){float h=clamp(.5+.5*(b-a)/k,0.,1.);return mix(b,a,h)-k*h*(1.-h);}
vec2 opU(vec2 a,vec2 b){return a.x<b.x?a:b;}
vec2 map(vec3 p){
  float T=uTime;
  // Tomate
  vec3 q=p-vec3(-1.0,.42+.07*sin(T*.9),0.);
  q.yz*=rot(-.55+uMouse.y*.35); q.xz*=rot(T*.22+uMouse.x*.7+uScroll*1.4);
  float a=atan(q.z,q.x);
  float lob=1.+.06*cos(5.*a)*smoothstep(.75,0.,abs(q.y));
  vec2 res=vec2((length(q*vec3(1.,1.3,1.))-.84*lob)*.74,1.);
  vec3 c=q-vec3(0.,.625,0.);
  float rs=.34*(.3+.7*pow(abs(cos(2.5*a)),3.));
  float dC=max(length(c.xz)-rs,abs(c.y+.55*dot(c.xz,c.xz))-.022)*.6;
  vec2 st=abs(vec2(length(c.xz),c.y-.07))-vec2(.035,.09);
  float dS=min(max(st.x,st.y),0.)+length(max(st,0.));
  res=opU(res,vec2(min(dC,dS),2.));
  // Limón
  vec3 l=p-vec3(1.0,-.12+.08*sin(T*.8+1.3),.25);
  l.xy*=rot(.55+uMouse.y*.25); l.xz*=rot(-T*.18+uMouse.x*.55+1.+uScroll*1.1);
  float dL=sdEll(l,vec3(.58,.58,.8));
  dL=smin(dL,sdEll(vec3(l.xy,abs(l.z)-.8),vec3(.11,.11,.1)),.12);
  dL+=.0022*sin(l.x*53.+sin(l.y*41.)*2.)*sin(l.y*47.+sin(l.z*37.)*2.)*sin(l.z*59.+sin(l.x*43.)*2.);
  res=opU(res,vec2(dL*.9,3.));
  // Aceituna morada
  vec3 o=p-vec3(-.15,-1.02+.06*sin(T*1.1+2.),.95);
  o.xy*=rot(.9+uMouse.x*.3); o.xz*=rot(T*.3);
  res=opU(res,vec2(sdEll(o,vec3(.26,.26,.36)),4.));
  // Aceituna verde
  vec3 o2=p-vec3(-.72,-1.12+.05*sin(T+4.),.3);
  o2.yz*=rot(.6); o2.xy*=rot(-T*.25+2.+uMouse.y*.3);
  res=opU(res,vec2(sdEll(o2,vec3(.25,.25,.35)),5.));
  // Hoja de olivo
  vec3 f=p-vec3(.62,-1.28+.05*sin(T*.9+5.),1.1);
  f.xz*=rot(1.25+.25*sin(T*.5)+uMouse.x*.3); f.yz*=rot(1.1); f.xy*=rot(.35);
  f.y-=.3*f.z*f.z;
  res=opU(res,vec2(sdEll(f,vec3(.17,.03,.62))*.7,6.));
  return res;
}
vec3 nor(vec3 p){vec2 e=vec2(.0012,-.0012);return normalize(e.xyy*map(p+e.xyy).x+e.yyx*map(p+e.yyx).x+e.yxy*map(p+e.yxy).x+e.xxx*map(p+e.xxx).x);}
float ao(vec3 p,vec3 n){float o=0.,s=1.;for(int i=1;i<=4;i++){float h=.04*float(i);o+=(h-map(p+n*h).x)*s;s*=.7;}return clamp(1.-2.2*o,0.,1.);}
float shadow(vec3 ro,vec3 rd){float r=1.,t=.03;for(int i=0;i<18;i++){float h=map(ro+rd*t).x;r=min(r,10.*h/t);t+=clamp(h,.03,.3);if(r<.01||t>4.)break;}return clamp(r,0.,1.);}
vec3 shade(vec3 p,vec3 rd,float id){
  vec3 n=nor(p);
  vec3 base=vec3(.78,.1,.06);float spec=.45,gl=45.,sss=.55;
  if(id<1.5){}
  else if(id<2.5){base=vec3(.2,.44,.13);spec=.12;gl=12.;sss=.3;}
  else if(id<3.5){base=vec3(.95,.74,.16);spec=.25;gl=22.;sss=.5;}
  else if(id<4.5){base=vec3(.17,.05,.13);spec=1.1;gl=110.;sss=.1;}
  else if(id<5.5){base=vec3(.36,.42,.11);spec=.8;gl=90.;sss=.25;}
  else {base=vec3(.42,.52,.36);spec=.3;gl=24.;sss=.5;}
  base=pow(base,vec3(2.2));
  vec3 L=normalize(vec3(-.55,.78,.6));
  float d=dot(n,L);
  float dif=max(d,0.),wrap=max((d+.5)/1.5,0.);
  float sh=shadow(p+n*.01,L);
  float occ=ao(p,n);
  vec3 H=normalize(L-rd);
  float sp=pow(max(dot(n,H),0.),gl)*spec*(gl+8.)/60.;
  float fre=pow(1.-max(dot(n,-rd),0.),3.);
  vec3 col=base*vec3(1.,.95,.88)*2.1*mix(dif*sh,wrap*mix(.6,1.,sh),sss);
  col+=base*vec3(.3,.42,.7)*.55*(.55+.45*n.y)*occ;
  col+=vec3(1.,.96,.9)*sp*sh*.55;
  col+=vec3(.5,.66,.9)*fre*.32*occ;
  vec3 L2=normalize(vec3(.85,.15,-.55));
  col+=base*vec3(1.,.78,.5)*pow(max(dot(n,L2),0.),2.)*.9;
  return col*mix(.55,1.,occ);
}
void main(){
  vec2 uv=(gl_FragCoord.xy-.5*uRes)/uRes.y;
  vec3 ro=vec3(uMouse.x*.7,uMouse.y*.45+.15,7.);
  vec3 ta=vec3(0.,-.25,.3);
  vec3 fw=normalize(ta-ro),rt=normalize(cross(fw,vec3(0.,1.,0.))),up=cross(rt,fw);
  float fl=1.75;
  vec3 rd=normalize(uv.x*rt+uv.y*up+fl*fw);
  // Esfera envolvente: si el rayo no la toca, transparente
  vec3 oc=ro-vec3(0.,-.2,.4);float b=dot(oc,rd),cc=dot(oc,oc)-2.7*2.7,h=b*b-cc;
  if(h<0.){gl_FragColor=vec4(0.);return;}
  float t=max(-b-sqrt(h),0.),tmax=-b+sqrt(h);
  float px=1./(uRes.y*fl*.5);
  float md=1e5,mt=t,id=0.;bool hit=false;
  for(int i=0;i<90;i++){
    vec2 r=map(ro+rd*t);
    float dd=r.x/t;
    if(dd<md){md=dd;mt=t;id=r.y;}
    if(r.x<.0007*t){hit=true;id=r.y;break;}
    t+=r.x;
    if(t>tmax)break;
  }
  float alpha=hit?1.:clamp(1.-md/(1.6*px),0.,1.);
  if(alpha<=0.){gl_FragColor=vec4(0.);return;}
  vec3 col=shade(ro+rd*(hit?t:mt),rd,id);
  col=col*(2.51*col+.03)/(col*(2.43*col+.59)+.14);
  col=pow(clamp(col,0.,1.),vec3(1./2.2));
  gl_FragColor=vec4(col*alpha,alpha);
}`;

  const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
  addEventListener("pointermove", (e) => {
    mouse.tx = (e.clientX / innerWidth) * 2 - 1;
    mouse.ty = -((e.clientY / innerHeight) * 2 - 1);
  }, { passive: true });

  boxes.forEach((box) => {
    const cv = box.querySelector("canvas");
    const gl = cv && (cv.getContext("webgl", { premultipliedAlpha: true, alpha: true, antialias: false }) || cv.getContext("experimental-webgl"));
    if (!gl) { box.classList.add("food3d-off"); return; }
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
    const pr = gl.createProgram();
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS));
    gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { box.classList.add("food3d-off"); return; }
    gl.useProgram(pr);
    const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(pr, "p"); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const U = (n) => gl.getUniformLocation(pr, n);
    const uRes = U("uRes"), uTime = U("uTime"), uMouse = U("uMouse"), uScroll = U("uScroll");
    gl.clearColor(0, 0, 0, 0);

    const resize = () => {
      const dpr = box.dataset.low ? 0.8 : Math.min(devicePixelRatio || 1, innerWidth < 768 ? 1.25 : 1.5);
      const w = Math.round(box.clientWidth * dpr), h = Math.round(box.clientHeight * dpr);
      if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; gl.viewport(0, 0, w, h); }
    };
    let visible = false, raf = 0, t0 = performance.now(), slow = 0;
    const draw = (now) => {
      resize();
      mouse.x += (mouse.tx - mouse.x) * 0.05; mouse.y += (mouse.ty - mouse.y) * 0.05;
      const r = box.getBoundingClientRect();
      const sc = Math.max(-1, Math.min(1, (innerHeight / 2 - (r.top + r.height / 2)) / innerHeight));
      gl.uniform2f(uRes, cv.width, cv.height);
      gl.uniform1f(uTime, reduce ? 4 : (now - t0) / 1000);
      gl.uniform2f(uMouse, reduce ? 0 : mouse.x, reduce ? 0 : mouse.y);
      gl.uniform1f(uScroll, reduce ? 0 : sc);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      box.classList.add("food3d-on");
    };
    const loop = (now) => {
      const a = performance.now();
      draw(now);
      // Si el equipo va justo, baja la resolución para mantener la fluidez
      if (performance.now() - a > 28 && ++slow > 20 && !box.dataset.low) { box.dataset.low = "1"; }
      if (visible && !reduce) raf = requestAnimationFrame(loop);
    };
    new IntersectionObserver((es) => {
      visible = es[0].isIntersecting;
      cancelAnimationFrame(raf);
      if (visible) raf = requestAnimationFrame(loop);
    }, { rootMargin: "120px" }).observe(box);
    addEventListener("resize", () => { if (reduce) requestAnimationFrame(draw); });
  });
})();
