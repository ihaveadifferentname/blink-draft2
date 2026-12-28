var e=[61.96,33.36],t=[13.354,10.98,25.106,17.31],n=[17.98,.05,13.89],r=`precision highp float;
uniform vec3 eye, sun; uniform float time, dusk; uniform sampler2D map, bay;
float hash(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
float noise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y); }
float fbm(vec2 p){ float a=.5,s=0.; for(int i=0;i<4;i++){ s+=a*noise(p); p=mat2(1.6,1.2,-1.2,1.6)*p; a*=.5; } return s; }
vec3 sky(vec3 d){
  float h=max(d.y,0.), a=.5+.5*dot(normalize(d.xz),normalize(sun.xz)), w=pow(a,7.);
  vec3 c=mix(vec3(.0035,.0095,.030),vec3(.022,.060,.135),exp(-h*5.5));
  c=mix(c,vec3(.20,.055,.075),(.12+.88*w)*exp(-h*7.));
  c=mix(c,vec3(.92,.125,.010),(.05+.95*w)*exp(-h*(20.-8.*w)));
  c=mix(c,vec3(1.08,.27,.016),w*exp(-h*30.));
  float s=max(dot(d,sun),0.);
  c+=vec3(1.,.36,.06)*(pow(s,90.)*.16+pow(s,1400.)*.8)+vec3(1.,.80,.42)*smoothstep(.99980,.99989,s)*2.2;
  return c*(1.-.22*dusk);
}
vec3 clouds(vec3 d, vec3 c){
  if(d.y<.012) return c;
  vec2 p=d.xz/(d.y+.06)*vec2(.9,.9)+vec2(time*.004,0.);
  float n=smoothstep(.50,.86,fbm(p*1.3+3.)), a=.5+.5*dot(normalize(d.xz),normalize(sun.xz));
  vec3 lit=mix(vec3(.02,.04,.09),vec3(.95,.17,.03),pow(a,6.));
  return mix(c,lit,n*.62*smoothstep(.012,.09,d.y)*(1.-smoothstep(.35,.75,d.y)));
}
vec3 ground(vec2 p){
  vec2 uv=p/vec2(${e.map(e=>e.toFixed(3)).join(`,`)});
  vec3 c=vec3(.082,.196,.337);
  if(uv.x>0.&&uv.y>0.&&uv.x<1.&&uv.y<1.){ c=texture2D(map,uv).rgb; }
  vec2 q=(p-vec2(${t[0]},${t[1]}))/vec2(${(t[2]-t[0]).toFixed(3)},${(t[3]-t[1]).toFixed(3)});
  vec2 e=smoothstep(vec2(0.),vec2(.08),q)*smoothstep(vec2(0.),vec2(.08),1.-q);
  c=mix(c,texture2D(bay,clamp(q,0.,1.)).rgb,e.x*e.y);
  return c*c;
}
vec3 air(vec3 c, vec3 p){ vec3 d=p-eye; float l=length(d); d/=l; d.y=max(d.y,.004); return mix(c,sky(normalize(d)),1.-exp(-l*l*.00006-l*.0006)); }
vec3 film(vec3 c){ c*=1.12; c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14); return pow(clamp(c,0.,1.),vec3(1./2.2)); }`,i=`${r}
varying vec2 v; uniform mat4 back;
void main(){
  vec4 f=back*vec4(v,1.,1.); vec3 d=normalize(f.xyz/f.w-eye), c;
  if(d.y>=-.0004){ c=clouds(d,sky(d)); }
  else {
    float l=-eye.y/d.y; vec3 p=eye+d*l;
    vec3 g=ground(p.xz); float deep=1.-smoothstep(.05,.16,g.g);
    float k=exp(-l*.055);
    vec2 w=p.xz*7., t=vec2(time*.10,time*.07);
    vec2 n=vec2(noise(w+t)-noise(w-t.yx+9.),noise(w*1.1-t+4.)-noise(w+t.yx+17.));
    vec2 m=vec2(noise(w*5.+t*4.)-.5,noise(w*5.3-t*4.+7.)-.5);
    vec3 N=normalize(vec3((n*.10+m*.12*k)*(.35+.65*k),1.).xzy);
    vec3 r=reflect(d,N); r.y=abs(r.y)+.002;
    float fr=.02+.98*pow(1.-max(dot(-d,N),0.),5.);
    vec3 body=mix(g*vec3(.75,.95,1.)*1.05,vec3(.010,.036,.075),deep*.85);
    body*=mix(vec3(1.),vec3(.55,.62,.75),dusk);
    c=mix(body,sky(normalize(r)),clamp(fr,0.,.92));
    float s=max(dot(normalize(r),sun),0.);
    c+=vec3(1.,.38,.07)*(pow(s,260.)*1.5+pow(s,30.)*.08)*(.35+.65*noise(p.xz*24.+t*9.));
    c=air(c,p);
  }
  gl_FragColor=vec4(film(c),1.);
}`,a=`${r}
varying vec3 P, N; varying float W;
void main(){
  if(W>.42) discard;
  vec3 g=ground(P.xz), n=normalize(N);
  float l=length(P-eye), near=exp(-l*.16);
  float tree=noise(P.xz*70.)*.6+noise(P.xz*150.)*.4, wood=smoothstep(.0,.03,g.g-g.b)*(1.-smoothstep(.12,.3,g.r));
  g*=mix(1.,.62+.76*tree,near*.8*wood);
  n=normalize(n+vec3(noise(P.xz*60.)-.5,0.,noise(P.xz*60.+31.)-.5)*.5*near*wood);
  float s=max(dot(n,normalize(sun+vec3(0.,.10,0.))),0.);
  vec3 c=g*(vec3(.40,.52,.74)*(.55+.45*n.y)*mix(1.,.62,dusk)+vec3(3.1,1.35,.42)*s*mix(1.,.75,dusk));
  float town=smoothstep(.16,.42,min(g.r,g.g))*step(.55,noise(P.xz*48.));
  c+=vec3(1.,.55,.16)*town*dusk*.55;
  gl_FragColor=vec4(film(air(c,P)),1.);
}`,o=(e,t)=>[e[0]-t[0],e[1]-t[1],e[2]-t[2]],s=(e,t)=>[e[1]*t[2]-e[2]*t[1],e[2]*t[0]-e[0]*t[2],e[0]*t[1]-e[1]*t[0]],c=e=>{let t=Math.hypot(...e)||1;return[e[0]/t,e[1]/t,e[2]/t]},l=(e,t)=>e[0]*t[0]+e[1]*t[1]+e[2]*t[2],u=e=>new Promise((t,n)=>{let r=new Image;r.onload=()=>t(r),r.onerror=n,r.src=e}),d=[{at:0,eye:[43.5,3.5,-.9],to:[20,1.55,12],fov:.72,dusk:0,shift:[.5,0]},{at:.26,eye:[36,3.7,1.9],to:[19,.9,12.8],fov:.74,dusk:.15,shift:[.42,0]},{at:.5,eye:[25.4,2.3,8],to:[18.4,.35,13.9],fov:.78,dusk:.45,shift:[.38,0]},{at:.64,eye:[20.6,1.15,10.4],to:[18,.1,13.85],fov:.74,dusk:.8,shift:[.24,0]},{at:.82,eye:[18.5,.42,12.75],to:[17.98,.05,13.89],fov:.66,dusk:.95,shift:[.1,0]}],f=[{at:0,eye:[42,3.6,-.4],to:[20,2.6,12.4],fov:1,dusk:0,shift:[.12,-.27]},{at:.26,eye:[36,4,1.8],to:[19,1.2,13],fov:1,dusk:.15,shift:[0,-.36]},{at:.5,eye:[25.4,2.6,7.8],to:[18.4,.35,13.9],fov:1,dusk:.45,shift:[0,-.5]},{at:.64,eye:[20.8,1.3,10.2],to:[18,.1,13.85],fov:1,dusk:.8,shift:[0,-.3]},{at:.82,eye:[18.5,.45,12.7],to:[17.98,.05,13.89],fov:.9,dusk:.95,shift:[0,-.1]}],p=(e,t,n)=>e+(t-e)*n;function m(e,t){let n=e.length-2;for(;n>0&&e[n].at>t;)n--;let r=e[n],i=e[n+1],a=Math.min(1,Math.max(0,(t-r.at)/(i.at-r.at)));a=p(a,a*a*(3-2*a),.6);let o=e=>r[e].map((t,n)=>p(t,i[e][n],a));return{at:t,eye:o(`eye`),to:o(`to`),fov:p(r.fov,i.fov,a),dusk:p(r.dusk,i.dusk,a),shift:[p(r.shift[0],i.shift[0],a),p(r.shift[1],i.shift[1],a)]}}var h=document.querySelector(`.flight`),g=document.querySelector(`.top`),_=matchMedia(`(prefers-reduced-motion: reduce)`).matches;if(h){let t=h.querySelector(`canvas`),r=h.querySelector(`.pin`),p=h.querySelector(`.house`),v=p.querySelector(`img`),y=p.querySelector(`span`),b=h.querySelector(`.ring`),x=(e,t,n)=>Math.min(1,Math.max(0,(e-t)/(n-t))),S=()=>x(-h.getBoundingClientRect().top,0,h.offsetHeight-innerHeight*1.15),C=(e,n,r)=>{let i=x(e,.745,.88),a=t.clientWidth,o=t.clientHeight;if(p.style.visibility=b.style.visibility=i?`visible`:`hidden`,!i)return;let s=8+(Math.hypot(a,o)-8)*i**2.6,c=v.offsetWidth,l=v.offsetHeight,u=Math.min(1,s*2.25/Math.min(c,l)),d=u**3,f=[n*a,r*o],m=[v.offsetLeft+c*.55,v.offsetTop+l*.52],[h,g]=f.map((e,t)=>e+(m[t]-e)*d);p.style.clipPath=i<1?`circle(${s.toFixed(1)}px at ${h.toFixed(1)}px ${g.toFixed(1)}px)`:`none`,v.style.transform=`translate(${(h-m[0]).toFixed(1)}px, ${(g-m[1]).toFixed(1)}px) scale(${u.toFixed(4)})`,y.style.opacity=d.toFixed(3),b.style.opacity=(1-x(i,.55,.85)).toFixed(3),b.style.width=b.style.height=`${(2*s).toFixed(1)}px`,b.style.transform=`translate(${(h-s).toFixed(1)}px, ${(g-s).toFixed(1)}px)`},w=()=>g.classList.toggle(`clear`,h.getBoundingClientRect().bottom>90);addEventListener(`scroll`,w,{passive:!0}),w();let T=!1,E=h.querySelector(`.stop:last-child > div`),D=()=>{_?p.classList.toggle(`here`,E.getBoundingClientRect().top<innerHeight*.62):T||C(S(),.62,.55)};addEventListener(`scroll`,D,{passive:!0}),D(),_||async function(t,n=`/roatan/`){let r=t.getContext(`webgl`,{antialias:!0,alpha:!1,powerPreference:`high-performance`});if(!r||!r.getExtension(`OES_element_index_uint`))throw Error(`no 3D here`);let d=Math.min(r.getParameter(r.MAX_TEXTURE_SIZE),4096)<4096||Math.min(innerWidth,innerHeight)<600,[f,p,m]=await Promise.all([u(`${n}roatan-${d?2048:4096}.webp`),u(`${n}bay.webp`),u(`${n}roatan-heights.png`)]),h=(e,t)=>{let n=r.createProgram();for(let[i,a]of[[r.VERTEX_SHADER,e],[r.FRAGMENT_SHADER,t]]){let e=r.createShader(i);if(r.shaderSource(e,a),r.compileShader(e),!r.getShaderParameter(e,r.COMPILE_STATUS))throw Error(r.getShaderInfoLog(e)??`shader`);r.attachShader(n,e)}return r.linkProgram(n),n},g=h(`attribute vec2 p; varying vec2 v; void main(){ v=p; gl_Position=vec4(p,0.,1.); }`,i),_=h(`attribute vec3 p; attribute vec3 n; attribute float w; uniform mat4 cam; varying vec3 P, N; varying float W;
void main(){ P=p; N=n; W=w; gl_Position=cam*vec4(p,1.); }`,a),v=r.getExtension(`EXT_texture_filter_anisotropic`);[f,p].forEach((e,t)=>{r.activeTexture(r.TEXTURE0+t),r.bindTexture(r.TEXTURE_2D,r.createTexture());let n=document.createElement(`canvas`);n.width=t?1024:d?2048:4096,n.height=t?512:n.width/2,n.getContext(`2d`).drawImage(e,0,0,n.width,n.height),r.texImage2D(r.TEXTURE_2D,0,r.RGB,r.RGB,r.UNSIGNED_BYTE,n),r.generateMipmap(r.TEXTURE_2D),r.texParameteri(r.TEXTURE_2D,r.TEXTURE_MIN_FILTER,r.LINEAR_MIPMAP_LINEAR),r.texParameteri(r.TEXTURE_2D,r.TEXTURE_WRAP_S,r.CLAMP_TO_EDGE),r.texParameteri(r.TEXTURE_2D,r.TEXTURE_WRAP_T,r.CLAMP_TO_EDGE),v&&r.texParameterf(r.TEXTURE_2D,v.TEXTURE_MAX_ANISOTROPY_EXT,8)});let y=m.width,b=m.height,x=document.createElement(`canvas`);x.width=y,x.height=b;let S=x.getContext(`2d`,{willReadFrequently:!0});S.drawImage(m,0,0);let C=S.getImageData(0,0,y,b).data,w=new Float32Array(y*b);for(let e=0;e<y*b;e++)w[e]=(C[e*4]*256+C[e*4+1])/1e5*1.9;let T=d?2:1,E=e[0]/y,D=e[1]/b,O=new Int32Array(y*b).fill(-1),k=[],A=[],j=(e,t)=>w[Math.min(b-1,Math.max(0,t))*y+Math.min(y-1,Math.max(0,e))],M=(e,t)=>{let n=t*y+e;if(O[n]<0){O[n]=k.length/7;let r=c([(j(e-T,t)-j(e+T,t))/(2*E*T),1,(j(e,t-T)-j(e,t+T))/(2*D*T)]);k.push((e+.5)*E,w[n],(t+.5)*D,r[0],r[1],r[2],C[n*4+2]/255)}return O[n]};for(let e=0;e<b-T;e+=T)for(let t=0;t<y-T;t+=T)if([[t,e],[t+T,e],[t,e+T],[t+T,e+T]].some(([e,t])=>C[(t*y+e)*4+2]<200)){let n=M(t,e),r=M(t+T,e),i=M(t,e+T),a=M(t+T,e+T);A.push(n,i,r,r,i,a)}let N=(e,t)=>{let n=r.createBuffer();return r.bindBuffer(e,n),r.bufferData(e,t,r.STATIC_DRAW),n},P=N(r.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3])),F=N(r.ARRAY_BUFFER,new Float32Array(k)),I=N(r.ELEMENT_ARRAY_BUFFER,new Uint32Array(A)),L=c([-.9,.052,.42]),R=new Float32Array(16),z=(e,t,n,i)=>{r.useProgram(e);let a=t=>r.getUniformLocation(e,t);r.uniform3fv(a(`eye`),t),r.uniform3fv(a(`sun`),L),r.uniform1f(a(`time`),n),r.uniform1f(a(`dusk`),i),r.uniform1i(a(`map`),0),r.uniform1i(a(`bay`),1)};return{draw(e,n,i=[0,0]){let a=t.width,u=t.height;r.viewport(0,0,a,u);let{cam:d,back:f}=function(e,t,n,r,i){let a=c(o(t,e)),u=c(s(a,[0,1,0])),d=s(u,a),f=Math.tan(n/2),p=1/(f*r),m=1/f,h=(t,n,r)=>[n*t[0]+r*a[0],n*t[1]+r*a[1],n*t[2]+r*a[2],-n*l(t,e)-r*l(a,e)],g=h(u,p,i[0]),_=h(d,m,i[1]),v=[1.0004546487838146*a[0],1.0004546487838146*a[1],1.0004546487838146*a[2],-1.0004546487838146*l(a,e)+-.10002273243919073],y=[a[0],a[1],a[2],-l(a,e)],b=new Float32Array([g[0],_[0],v[0],y[0],g[1],_[1],v[1],y[1],g[2],_[2],v[2],y[2],g[3],_[3],v[3],y[3]]),x=t=>[u[t]/p,d[t]/m,0,e[t]+a[t]-u[t]*i[0]/p-d[t]*i[1]/m],S=x(0),C=x(1),w=x(2);return{cam:b,back:new Float32Array([S[0],C[0],w[0],0,S[1],C[1],w[1],0,S[2],C[2],w[2],0,S[3],C[3],w[3],1])}}(e.eye,e.to,e.fov,a/u,i);R=d,r.disable(r.DEPTH_TEST),z(g,e.eye,n,e.dusk),r.uniformMatrix4fv(r.getUniformLocation(g,`back`),!1,f),r.bindBuffer(r.ARRAY_BUFFER,P);let p=r.getAttribLocation(g,`p`);r.enableVertexAttribArray(p),r.vertexAttribPointer(p,2,r.FLOAT,!1,0,0),r.drawArrays(r.TRIANGLES,0,3),r.disableVertexAttribArray(p),r.enable(r.DEPTH_TEST),r.clear(r.DEPTH_BUFFER_BIT),z(_,e.eye,n,e.dusk),r.uniformMatrix4fv(r.getUniformLocation(_,`cam`),!1,d),r.bindBuffer(r.ARRAY_BUFFER,F),r.bindBuffer(r.ELEMENT_ARRAY_BUFFER,I),[[`p`,3,0],[`n`,3,12],[`w`,1,24]].forEach(([e,t,n])=>{let i=r.getAttribLocation(_,e);r.enableVertexAttribArray(i),r.vertexAttribPointer(i,t,r.FLOAT,!1,28,n)}),r.drawElements(r.TRIANGLES,A.length,r.UNSIGNED_INT,0)},where(e){let t=R,n=n=>t[n]*e[0]+t[n+4]*e[1]+t[n+8]*e[2]+t[n+12],r=n(3);return{x:.5+n(0)/r/2,y:.5-n(1)/r/2,front:r>0}},wait(){r.readPixels(0,0,1,1,r.RGBA,r.UNSIGNED_BYTE,new Uint8Array(4))},faces:A.length/3}}(t).then(async e=>{let i=(n,r)=>{t.width=n,t.height=r;let i=1/0;for(let t=0;t<6;t++){let n=performance.now();e.draw(m(d,.7),t),e.wait(),t>1&&(i=Math.min(i,performance.now()-n))}return i},a=()=>Math.max(1,i(1280,720)-i(128,72))/.91,o=a(),s=location.search.includes(`fly`);for(let e=0;e<2&&o>40&&!s;e++)await new Promise(e=>setTimeout(e,1500)),o=Math.min(o,a());if(h.dataset.cost=o.toFixed(1),o>40&&!s)return;let c=Math.min(4.2,Math.max(.7,8/o))*1e6,l=!0,u=0,p=()=>{let e=t.clientWidth,n=t.clientHeight,r=Math.min(devicePixelRatio,2,Math.sqrt(c/(e*n)));t.width=Math.round(e*r),t.height=Math.round(n*r)};u=S(),p(),addEventListener(`resize`,p);let g=i=>{if(!l)return;u+=(S()-u)*.12;let a=m(t.clientWidth/t.clientHeight<.8?f:d,u);e.draw(a,i/1e3,a.shift);let o=e.where(n),s=x(u,.3,.38)*(1-x(u,.75,.78));r.style.transform=`translate(${(o.x*t.clientWidth).toFixed(1)}px, ${(o.y*t.clientHeight).toFixed(1)}px)`,r.style.opacity=String(o.front?s:0),r.classList.toggle(`close`,u>.6),C(u,o.x,o.y),requestAnimationFrame(g)};new IntersectionObserver(([e])=>{let t=l;(l=e.isIntersecting)&&!t&&requestAnimationFrame(g)}).observe(h),requestAnimationFrame(e=>{T=!0,g(e),h.classList.add(`flying`)})}).catch(e=>{h.dataset.cost=String(e)})}