"use strict";
document.documentElement.classList.add("js-enabled");
const menu=document.querySelector(".menu"),nav=document.querySelector(".navlinks");
if(menu&&nav){const close=()=>{nav.classList.remove("open");menu.setAttribute("aria-expanded","false");menu.setAttribute("aria-label","Abrir menu")};menu.addEventListener("click",()=>{const open=nav.classList.toggle("open");menu.setAttribute("aria-expanded",String(open));menu.setAttribute("aria-label",open?"Fechar menu":"Abrir menu")});nav.querySelectorAll("a").forEach(a=>a.addEventListener("click",close));document.addEventListener("keydown",e=>{if(e.key==="Escape"){close();menu.focus()}});window.addEventListener("resize",()=>{if(innerWidth>820)close()})}
if("IntersectionObserver" in window&&!window.matchMedia("(prefers-reduced-motion: reduce)").matches){const ob=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.remove("pending");ob.unobserve(e.target)}}),{threshold:.08});document.querySelectorAll(".reveal").forEach(el=>{if(el.getBoundingClientRect().top>innerHeight){el.classList.add("pending");ob.observe(el)}})}


// Scroll-linked decorative motion, independent of WebGL, including mobile
// viewports and an outer scroll container (such as a same-origin preview).
(() => {
  const stage = document.querySelector("#logo-stage");
  const hero = stage?.closest(".hero");
  const guide = document.querySelector(".guide-object");
  const news = guide?.closest("#noticias");
  const book = guide?.querySelector(".book");
  if (!stage && !book) return;

  const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
  const clamp = value => Math.min(1, Math.max(0, value));
  let pending = 0, lastOrbit = -1, lastBook = -1;
  const embedding = window.self !== window.top;
  const sampledRects = new Map();

  // An embedded preview may scroll a surrounding document instead of the
  // site itself. Read a same-origin parent's visible slice when permitted.
  // Never access a cross-origin parent's document or send it private data.
  function viewport() {
    const visual = window.visualViewport;
    let top = visual?.offsetTop || 0;
    let bottom = top + (visual?.height || window.innerHeight);
    let parentIsReadable = false;
    if (embedding) {
      try {
        let child = window, offset = 0;
        while (child !== child.parent && child.frameElement) {
          const frame = child.frameElement.getBoundingClientRect();
          // frame position is relative to parent's viewport
          offset += frame.top + child.frameElement.clientTop;
          const parent = child.parent;
          top = Math.max(top, -offset);
          bottom = Math.min(bottom, parent.innerHeight - offset);
          parentIsReadable = true;
          child = parent;
        }
      } catch (_) { /* Cross-origin preview: IntersectionObserver below. */ }
    }
    return {top, bottom:Math.max(top+1,bottom), parentIsReadable};
  }

  function setOrbit(progress) {
    if (!stage || Math.abs(progress-lastOrbit)<.0005) return;
    lastOrbit=progress;
    stage.style.setProperty("--stage-progress",String(progress));
    // Independent explicit angles avoid CSS calc quirks in older Safari.
    stage.style.setProperty("--orbit-spin",(progress*205).toFixed(2)+"deg");
    stage.style.setProperty("--orbit-spin-2",(-progress*260).toFixed(2)+"deg");
    stage.style.setProperty("--orbit-spin-3",(progress*310).toFixed(2)+"deg");
    stage.style.setProperty("--orbit-tilt",(56+progress*20).toFixed(2)+"deg");
    stage.style.setProperty("--orbit-tilt-2",(51+progress*26).toFixed(2)+"deg");
    stage.style.setProperty("--orbit-tilt-3",(59-progress*14).toFixed(2)+"deg");
    stage.style.setProperty("--orbit-lift",(progress*-24).toFixed(2)+"px");
    stage.dispatchEvent(new CustomEvent("orcontec:stage-progress",{detail:{progress}}));
  }
  function setBook(progress, height) {
    if (!book || Math.abs(progress-lastBook)<.0005) return;
    lastBook=progress;
    const lift=Math.min(19,height*.095);
    book.style.setProperty("--book-rise",((.5-progress)*2*lift).toFixed(2)+"px");
    book.style.setProperty("--book-turn",(-39+progress*78).toFixed(2)+"deg");
    book.style.setProperty("--book-tilt",(19-progress*38).toFixed(2)+"deg");
    book.style.setProperty("--book-roll",(-27+progress*42).toFixed(2)+"deg");
  }

  // IntersectionObserver exposes visible intersections with ancestor clips,
  // even in a cross-origin iframe. Infer a conservative viewport slice when
  // the iframe is auto-sized and normal window scroll does not change.
  function externalSlice(element, section, fallback) {
    if(!embedding || fallback.parentIsReadable || document.documentElement.scrollHeight > window.innerHeight+8) return fallback;
    const own=sampledRects.get(element), region=sampledRects.get(section);
    if(!own && !region) return fallback;
    const clipped = e=>e?.isIntersecting && (e.intersectionRect.top>e.boundingClientRect.top+1 || e.intersectionRect.bottom<e.boundingClientRect.bottom-1);
    const r=[own,region].filter(clipped).sort((a,b)=>b.time-a.time)[0];
    if(!r)return fallback;
    const box=r.boundingClientRect, cut=r.intersectionRect;
    const clippedTop=cut.top>box.top+1, clippedBottom=cut.bottom<box.bottom-1;
    if(!clippedTop&&!clippedBottom) return fallback;
    const guessedHeight=Math.min(fallback.bottom-fallback.top,Math.max(280,Math.min(900,screen.height||900)));
    const top=clippedTop?cut.top:Math.max(fallback.top,cut.bottom-guessedHeight);
    const bottom=clippedBottom?cut.bottom:Math.min(fallback.bottom,top+guessedHeight);
    return {top,bottom:Math.max(top+1,bottom)};
  }

  function update() {
    pending=0;
    // if(preference.matches){
    //   setOrbit(0);
    //   if(book)for(const v of ["--book-rise","--book-turn","--book-tilt","--book-roll"])book.style.removeProperty(v);
    //   lastBook=-1;
    //   return;
    // }
    const base=viewport();
    if(stage&&hero){
      const v=externalSlice(stage,hero,base),rect=stage.getBoundingClientRect(),h=Math.max(1,v.bottom-v.top);
      const startTop=Math.min(rect.top+(window.scrollY||document.documentElement.scrollTop||0),h*.86);
      const compact=stage.clientWidth<550 && window.innerWidth<=820;
      const distance=compact?Math.max(180,Math.min(rect.height*.95+h*.24,h*.8)):Math.max(140,Math.min(rect.height*.75,h*.56));
      // For narrow screens the scene is below the headline: begin only
      // when the logo is arriving in the visible area, not before it appears.
      const progress=clamp((startTop-(rect.top-v.top))/distance);
      setOrbit(progress);
    }
    if(book&&guide){
      const v=externalSlice(guide,news,base),r=guide.getBoundingClientRect();
      const height=Math.max(1,v.bottom-v.top);
      const progress=clamp((v.bottom-r.top)/(height+r.height));
      setBook(progress,r.height);
    }
  }
  function requestUpdate(){if(!pending)pending=window.requestAnimationFrame(update)}
  window.addEventListener("scroll",requestUpdate,{passive:true,capture:true});
  document.addEventListener("scroll",requestUpdate,{passive:true,capture:true});
  window.addEventListener("resize",requestUpdate,{passive:true});
  window.addEventListener("pageshow",requestUpdate);
  window.addEventListener("load",requestUpdate);
  if(window.visualViewport){
    visualViewport.addEventListener("scroll",requestUpdate,{passive:true});
    visualViewport.addEventListener("resize",requestUpdate,{passive:true});
  }
  if(embedding){
    try {
      let parent=window.parent;
      while(parent!==window){
        parent.addEventListener("scroll",requestUpdate,{passive:true,capture:true});
        parent.addEventListener("resize",requestUpdate,{passive:true});
        if(parent===parent.parent)break;
        parent=parent.parent;
      }
    }catch(_){/* Parent inaccessible; use intersection records. */}
    if("IntersectionObserver" in window){
      const watcher=new IntersectionObserver(entries=>{
        for(const entry of entries)sampledRects.set(entry.target,entry);
        requestUpdate()
      },{threshold:Array.from({length:101},(_,i)=>i/100)});
      for(const el of [stage,hero,guide,news])if(el)watcher.observe(el)
    }
  }
  if("ResizeObserver" in window){
    const resize=new ResizeObserver(requestUpdate);
    for(const el of [stage,hero,guide,news])if(el)resize.observe(el)
  }
  if(preference.addEventListener)preference.addEventListener("change",requestUpdate);
  else if(preference.addListener)preference.addListener(requestUpdate);
  requestUpdate();
})();
