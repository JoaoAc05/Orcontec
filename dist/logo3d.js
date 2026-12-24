/* Native WebGL. The source is a pixel-identical lossless WebP of the institutional PNG.
 * The symbol is sampled into a mask, with its contour extruded along Z.
 * No external runtime, CDN, remote assets or credential handling. */
(() => {
  "use strict";
  const stage = document.querySelector("#logo-stage");
  const canvas = document.querySelector("#brand-canvas");
  if (!stage || !canvas) return;
  const stack=stage.querySelector(".fallback-stack");
  const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
  let reduced = motionPreference.matches;
  let gl = null;
  try { gl = canvas.getContext("webgl", { alpha: true, antialias: true, premultipliedAlpha: false, powerPreference: "low-power" }); } catch (_) { /* CSS fallback */ }
  let rx = -.08, ry = -.22, targetX = -.08, targetY = -.22, dragging = false, last = null;
  let visible = true, raf = 0, ready = false, render = () => {};
  let lastFrame = 0;
  let scrollProgress = 0;
  // CSS 3D backup: successive logo silhouettes sit on separate Z planes.
  // Keeps a spatial, interactive version even when WebGL is unavailable.
  function enableFallback(){
    if(!stack || stack.classList.contains("interactive"))return;
    stack.classList.add("interactive");
    const front=stack.querySelector(".fallback-front");
    const layers=stage.clientWidth < 400 ? 26 : 36;
    for(let i=layers;i>0;i--){
      const layer=front.cloneNode();layer.className="fallback-depth";
      layer.style.setProperty("--layer",String(i/layers));
      layer.style.setProperty("--shade",String(.46+(1-i/layers)*.30));
      stack.insertBefore(layer,front);
    }
    const resizeDepth=()=>{const thickness=Math.min(22,stage.clientWidth*.055);stack.querySelectorAll(".fallback-depth").forEach(layer=>layer.style.setProperty("--z",(-thickness*Number(layer.style.getPropertyValue("--layer")))+"px"))};
    resizeDepth();
    if("ResizeObserver" in window)new ResizeObserver(resizeDepth).observe(stage);
    else window.addEventListener("resize",resizeDepth,{passive:true});
  }
  const clamp = (v,min,max) => Math.min(max,Math.max(min,v));
  function scrollTilt(){return [scrollProgress*.16,scrollProgress*.52]}
  function updateFallback(){
    const [sx,sy]=scrollTilt();
    stage.style.setProperty("--rx", (targetX+sx)*180/Math.PI+"deg");
    stage.style.setProperty("--ry", (targetY+sy)*180/Math.PI+"deg");
    stage.style.setProperty("--scroll-rise",(-scrollProgress*18)+"px");
  }
  function updateScroll(event){
    const progress = reduced ? 0 : clamp((event?.detail?.progress ?? parseFloat(stage.style.getPropertyValue("--stage-progress"))) || 0,0,1);
    if(Math.abs(progress-scrollProgress)<.0005)return;
    scrollProgress=progress;updateFallback();schedule();
  }
//   function updateScroll(event){
//     const progress = clamp(
//     (event?.detail?.progress ??
//     parseFloat(stage.style.getPropertyValue("--stage-progress"))) || 0,
//     0, 1
// );
  stage.addEventListener("orcontec:stage-progress",updateScroll);
  const preferenceChanged = () => {reduced=motionPreference.matches;updateScroll();schedule()};
  if(motionPreference.addEventListener)motionPreference.addEventListener("change",preferenceChanged);
  else if(motionPreference.addListener)motionPreference.addListener(preferenceChanged);
  // Only redraw when the view changes. Smooth interpolation is time-based,
  // so slower GPUs do not have to render dozens of nearly identical frames.
  function cancelFrame(){
    if(raf)cancelAnimationFrame(raf);
    raf=0;lastFrame=0;
  }
  function schedule(){
    if(!raf && ready && visible && !document.hidden)raf=requestAnimationFrame(frame);
  }
  function frame(ts){
    raf=0;
    if(!ready || !visible || document.hidden){lastFrame=0;return}
    const [sx,sy]=scrollTilt(), x=targetX+sx, y=targetY+sy;
    const dt=lastFrame?Math.max(1,ts-lastFrame):16.7;
    lastFrame=ts;
    const alpha=1-Math.exp(-dt/65);
    rx+=(x-rx)*alpha;ry+=(y-ry)*alpha;
    const settled=Math.abs(x-rx)+Math.abs(y-ry)<.002;
    if(settled){rx=x;ry=y}
    render();
    if(!settled)schedule();else lastFrame=0;
  }
  function syncVisibility(){
    stage.classList.toggle("stage-in-view",visible && !document.hidden);
    if(visible && !document.hidden)schedule();else cancelFrame();
  }
  document.addEventListener("visibilitychange",syncVisibility);
  const change=(x,y)=>{targetX=clamp(x,-.42,.42);targetY=clamp(y,-.72,.72);updateFallback();schedule()};
  stage.addEventListener("pointermove",e=>{
    const b=stage.getBoundingClientRect();
    if(dragging && last){change(targetX+(e.clientY-last.y)*.007,targetY+(e.clientX-last.x)*.008);last={x:e.clientX,y:e.clientY};}
    else if(e.pointerType==="mouse") change(-.08+(e.clientY-b.top-b.height/2)/b.height*.55,-.18+(e.clientX-b.left-b.width/2)/b.width*.85);
  });
  canvas.addEventListener("pointerdown",e=>{dragging=true;last={x:e.clientX,y:e.clientY};if(e.pointerType==="mouse")canvas.setPointerCapture(e.pointerId);schedule()});
  const release=()=>{dragging=false;last=null;schedule()};
  canvas.addEventListener("pointerup",release);canvas.addEventListener("pointercancel",release);canvas.addEventListener("lostpointercapture",release);
  stage.addEventListener("pointerleave",()=>{if(!dragging)change(-.08,-.22)});
  canvas.addEventListener("keydown", e=>{
    const steps={ArrowLeft:[0,-.13],ArrowRight:[0,.13],ArrowUp:[-.13,0],ArrowDown:[.13,0],Home:[-.08-targetX,-.22-targetY]};
    if(steps[e.key]){e.preventDefault();change(targetX+steps[e.key][0],targetY+steps[e.key][1])}
  });
  if("IntersectionObserver" in window)new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;syncVisibility();},{threshold:.02}).observe(stage);
  else syncVisibility();
  updateScroll();updateFallback();
  if(!gl){enableFallback();return}
  const vert=`
    attribute vec3 aPosition; attribute vec3 aNormal; attribute vec2 aUV; attribute vec3 aColor; attribute float aFace;
    uniform vec2 uRotation; uniform float uAspect; uniform float uTime;
    varying vec3 vNormal; varying vec3 vColor; varying vec2 vUV; varying float vFace; varying vec3 vPos;
    vec3 rotate(vec3 p) {
      float sx=sin(uRotation.x),cx=cos(uRotation.x),sy=sin(uRotation.y),cy=cos(uRotation.y);
      vec3 q=vec3(p.x,p.y*cx-p.z*sx,p.y*sx+p.z*cx);
      return vec3(q.x*cy+q.z*sy,q.y,-q.x*sy+q.z*cy);
    }
    void main(){
      vec3 p=rotate(aPosition);p.y += 0.11 + sin(uTime)*0.027;
      vNormal=rotate(aNormal);vUV=aUV;vColor=aColor;vFace=aFace;vPos=p;
      float d=4.65-p.z;gl_Position=vec4(p.x*3.1/uAspect,p.y*3.1, d*1.040816-0.408163, d);
    }`;
  const frag=`
    precision mediump float;uniform sampler2D uTexture;
    varying vec3 vNormal; varying vec3 vColor; varying vec2 vUV; varying float vFace; varying vec3 vPos;
    void main(){
      vec4 tex=texture2D(uTexture,vUV);vec3 col=vColor;
      if(vFace>0.5){if(tex.a<0.35)discard;col=tex.rgb;}
      vec3 n=normalize(vNormal), l=normalize(vec3(-0.55,0.78,1.0)), l2=normalize(vec3(0.9,0.2,-0.75));
      float diffuse=max(dot(n,l),0.0),rim=max(dot(n,l2),0.0);
      vec3 h=normalize(l+normalize(vec3(-vPos.xy,4.5-vPos.z)));
      float shine=pow(max(dot(n,h),0.0),32.0);
      vec3 result=col*(0.57+diffuse*0.66+rim*0.18)+vec3(0.11,0.20,0.15)*shine;
      if(vFace<0.5)result += vec3(0.07,0.12,0.09)*pow(diffuse,3.0);
      gl_FragColor=vec4(clamp(result,0.0,1.0),1.0);
    }`;
  function shader(type, source){const s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s}
  try {
    const program=gl.createProgram();gl.attachShader(program,shader(gl.VERTEX_SHADER,vert));gl.attachShader(program,shader(gl.FRAGMENT_SHADER,frag));gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));gl.useProgram(program);
    const image = new Image();
    image.onload=()=>{
      try{
        // Crop only the symbol from the original vertical lockup, leaving source untouched.
        const surface=document.createElement("canvas"), w=1065,h=938;
        surface.width=w;surface.height=h;const ctx=surface.getContext("2d",{willReadFrequently:true});ctx.drawImage(image,0,0,w,h,0,0,w,h);
        const width=2.45,height=width*h/w, depth=.22, front=depth/2,back=-front, scale=width/w;
        const contours=window.ORCONTEC_CONTOURS;
        if(!Array.isArray(contours)||!contours.length)throw Error("Contorno suavizado indisponível");
        const validContours=contours.filter(loop=>Number.isInteger(loop.length/7)&&loop.length/7>=3);
        const pointCount=validContours.reduce((sum,loop)=>sum+loop.length/7,0);
        // Two face quads plus six bevel bands and five side quads per point.
        // Allocate directly in the GPU's final storage format; no conversion/copy of large dynamic arrays.
        const vertexCount=8+pointCount*6, indexCount=12+pointCount*5*6;
        if(vertexCount>65535)throw Error("Limite de índices WebGL excedido");
        const vertData=new Float32Array(vertexCount*12), indices=new Uint16Array(indexCount);
        let vp=0,ip=0;
        const push=(p,n,uv,color,face)=>{
          for(const value of p)vertData[vp++]=value;
          for(const value of n)vertData[vp++]=value;
          for(const value of uv)vertData[vp++]=value;
          for(const value of color)vertData[vp++]=value;
          vertData[vp++]=face;
        };
        const pushIndex=(a,b,c,d,e,f)=>{indices[ip++]=a;indices[ip++]=b;indices[ip++]=c;indices[ip++]=d;indices[ip++]=e;indices[ip++]=f;};
        const quad=(a,b,c,d,n,uv,color,face)=>{
          const points=[a,b,c,d],base=vp/12;for(let j=0;j<4;j++)push(points[j],n,uv[j],color,face);pushIndex(base,base+1,base+2,base,base+2,base+3);
        };
        const uv=[[0,1],[1,1],[1,0],[0,0]],unit=[1,1,1];
        quad([-width/2,-height/2,front],[width/2,-height/2,front],[width/2,height/2,front],[-width/2,height/2,front],[0,0,1],uv,unit,1);
        quad([-width/2,-height/2,back],[width/2,-height/2,back],[width/2,height/2,back],[-width/2,height/2,back],[0,0,-1],uv,unit,1);
        // Beveled side walls. The front edge follows the alpha contour;
        // the subtly rounded edges blend into the original textured faces.
        // Averaged normals vary per vertex rather than per square pixel.
        const bevel=2.6, bz=.016;
        const profile=[
          {offset:0,z:front,nxy:.12,nz:.993,shade:1.15},
          {offset:bevel*.72,z:front-bz*.28,nxy:.707,nz:.707,shade:1.06},
          {offset:bevel,z:front-bz,nxy:1,nz:0,shade:1},
          {offset:bevel,z:back+bz,nxy:1,nz:0,shade:.87},
          {offset:bevel*.72,z:back+bz*.28,nxy:.707,nz:-.707,shade:.84},
          {offset:0,z:back,nxy:.12,nz:-.993,shade:.90}
        ];
        const point=(loop,i,band)=>{
          const k=i*7,nx=loop[k+2],ny=loop[k+3];
          const pos=[(loop[k]+nx*band.offset-w*.5)*scale,(h*.5-loop[k+1]-ny*band.offset)*scale,band.z];
          const normal=[nx*band.nxy,-ny*band.nxy,band.nz];
          const color=[loop[k+4]*band.shade,loop[k+5]*band.shade,loop[k+6]*band.shade];
          return [pos,normal,[0,0],color,0];
        };
        for(const loop of validContours){
          const count=loop.length/7, base=vp/12, bands=profile.length;
          for(let i=0;i<count;i++)for(const band of profile)push(...point(loop,i,band));
          for(let i=0;i<count;i++){
            const next=(i+1)%count;
            for(let j=0;j<bands-1;j++){
              const a=base+i*bands+j,b=base+next*bands+j,c=b+1,d=a+1;
              pushIndex(a,b,c,a,c,d);
            }
          }
        }
        if(vp!==vertData.length||ip!==indices.length)throw Error("Malha 3D incompleta");
        const buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,vertData,gl.STATIC_DRAW);
        let offset=0;for(const [name,size] of [["aPosition",3],["aNormal",3],["aUV",2],["aColor",3],["aFace",1]]){
          const a=gl.getAttribLocation(program,name);gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,size,gl.FLOAT,false,48,offset*4);offset+=size;
        }
        const indexBuffer=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,indexBuffer);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,indices,gl.STATIC_DRAW);
        const texture=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,texture);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,surface);
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
        gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.clearColor(0,0,0,0);
        const rot=gl.getUniformLocation(program,"uRotation"),aspect=gl.getUniformLocation(program,"uAspect"),time=gl.getUniformLocation(program,"uTime");
        let stageBounds=stage.getBoundingClientRect();
        const refreshSize=()=>{stageBounds=stage.getBoundingClientRect();schedule();};
        render=()=>{
          const b=stageBounds,dpr=Math.min(devicePixelRatio||1,2.5,Math.sqrt(1700000/Math.max(1,b.width*b.height))),cw=Math.round(b.width*dpr),ch=Math.round(b.height*dpr);
          if(!cw||!ch)return;if(canvas.width!==cw||canvas.height!==ch){canvas.width=cw;canvas.height=ch;}
          gl.viewport(0,0,cw,ch);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
          gl.uniform2f(rot,rx,ry);gl.uniform1f(aspect,cw/ch);gl.uniform1f(time,0);gl.drawElements(gl.TRIANGLES,indices.length,gl.UNSIGNED_SHORT,0);
        };
        render();ready=true;stage.classList.add("rendered");syncVisibility();
        if("ResizeObserver" in window)new ResizeObserver(refreshSize).observe(stage);
        window.addEventListener("resize",refreshSize,{passive:true});
      }catch(e){ready=false;cancelFrame();stage.classList.remove("rendered");enableFallback();console.warn("Visualização 3D indisponível.",e);}
    };
    image.onerror=()=>{ready=false;cancelFrame();stage.classList.remove("rendered");enableFallback()};
    image.src="assets/logo-original.webp";
    canvas.addEventListener("webglcontextlost",e=>{e.preventDefault();stage.classList.remove("rendered");ready=false;cancelFrame();render=()=>{};enableFallback();});
  }catch(e){ready=false;cancelFrame();stage.classList.remove("rendered");enableFallback();console.warn("Visualização 3D indisponível.",e);}
})();
