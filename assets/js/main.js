(()=>{
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const root=document.documentElement, reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
root.classList.add('js'); if(reduce) root.classList.add('static');

/* abertura: a moldura do logo vira janela */
const hero=$('#hero'), stage=$('.stage'), win=$('#win'), im=$('#heroimg'), frame=$('#frame');
const htop=$('#htop'), hbot=$('#hbot'), cap1=$('#cap1'), cap2=$('#cap2'), shade=$('#shade'), hint=$('#hint');
const IW=3072, IH=4096, GX=.531, GY=.392, GW=.223;
let G, target=0, cur=0, raf=0;
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
const range=(p,a,b)=>clamp((p-a)/(b-a));
const ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
const mix=(a,b,t)=>a+(b-a)*t;

function measure(){
  const W=stage.clientWidth, H=stage.clientHeight, mob=W<=760;
  const pad=parseFloat(getComputedStyle(htop).left)||20;
  const navH=$('#nav').offsetHeight;
  htop.style.bottom=hbot.style.top='auto';
  const th=htop.offsetHeight, bh=hbot.offsetHeight;
  const maxH=H-navH-th-bh-90;
  const sw=W-pad*2, sh=Math.max(90,Math.min(maxH, mob?sw*.62:sw*.3));
  const free=H-navH-(th+22+sh+24+bh);
  const top=navH+Math.max(10,free/2)+th+22;
  htop.style.top=(top-22-th)+'px'; hbot.style.top=(top+sh+24)+'px';
  /* inicio: os oculos preenchem a fenda */
  const s0w=Math.min(sw*(mob?.8:.52), sh*(mob?2.3:2.2))/GW;
  const s1w=Math.max(W, H*IW/IH);
  const place=(w,cx,cy)=>{const h=w*IH/IW;return{w,x:clamp(cx-GX*w,Math.min(0,W-w),0),y:clamp(cy-GY*h,Math.min(0,H-h),0)}};
  const a={w:s0w,x:W/2-GX*s0w,y:top+sh/2-GY*s0w*IH/IW};
  const b=place(s1w,W*(mob?.5:.62),H*(mob?.34:.36));
  G={W,H,pad,top,sh,a,b};
  im.style.width=s1w+'px';
  draw(cur,true);
}
function draw(p){
  if(!G) return;
  const {W,H,pad,top,sh,a,b}=G;
  const o=ease(range(p,.03,.55));
  const t=mix(top,0,o), l=mix(pad,0,o), bt=mix(H-top-sh,0,o);
  win.style.clipPath=`inset(${t}px ${l}px ${bt}px ${l}px)`;
  const w=mix(a.w,b.w,o);
  im.style.transform=`translate3d(${mix(a.x,b.x,o)}px,${mix(a.y,b.y,o)}px,0) scale(${w/b.w})`;
  Object.assign(frame.style,{top:t+'px',left:l+'px',right:l+'px',bottom:bt+'px',opacity:1-range(o,.8,1)});
  const out=range(p,.02,.22);
  htop.style.opacity=hbot.style.opacity=1-out;
  htop.style.transform=`translateY(${-out*60}px)`; hbot.style.transform=`translateY(${out*60}px)`;
  htop.style.visibility=hbot.style.visibility=out>=1?'hidden':'visible';
  shade.style.opacity=range(p,.42,.6);
  const show=(el,v,dy)=>{el.style.opacity=v;el.style.visibility=v>0?'visible':'hidden';el.style.transform=`translateY(${dy}px)`};
  const c1=Math.min(range(p,.52,.6),1-range(p,.72,.77));
  show(cap1,c1,(1-c1)*30);
  const c2=range(p,.78,.88); show(cap2,c2,(1-c2)*30);
  hint.style.opacity=1-range(p,0,.05);
}
function tick(){
  cur+=(target-cur)*.14;
  if(Math.abs(target-cur)<.0008) cur=target;
  draw(cur);
  raf=cur===target?0:requestAnimationFrame(tick);
}
function onScroll(){
  if(!reduce){
    const r=hero.getBoundingClientRect(), d=hero.offsetHeight-stage.offsetHeight;
    target=d>0?clamp(-r.top/d):0;
    if(!raf) raf=requestAnimationFrame(tick);
  }
  const y=scrollY, down=y>last+4, up=y<last-4;
  if(down&&y>hero.offsetHeight-innerHeight*.5) $('#nav').classList.add('hide'); else if(up||y<hero.offsetHeight*.5) $('#nav').classList.remove('hide');
  last=y;
  const loja=$('#loja').getBoundingClientRect();
  $('#float').classList.toggle('show', y>hero.offsetHeight-innerHeight*.6 && loja.top>innerHeight*.5);
}
let last=0;
addEventListener('scroll',onScroll,{passive:true});
let lw=innerWidth;
addEventListener('resize',()=>{ if(innerWidth!==lw||innerWidth>760){lw=innerWidth;measure();onScroll()} });
measure(); onScroll();
document.fonts&&document.fonts.ready.then(measure);

/* tres armacoes */
const M={
 gato:{w:'GATINHO',cor:'Vermelho translúcido',des:'Cat eye',com:'Ousadia, autoconfiança e personalidade marcante.',msg:'a armação gatinho em vermelho translúcido'},
 hexa:{w:'HEXAGONAL',cor:'Marrom, preto e caramelo',des:'Hexagonal',com:'Presença, estilo autêntico e elegância sem esforço.',msg:'a armação hexagonal tartaruga'},
 octa:{w:'OCTOGONAL',cor:'Cinza, textura amadeirada',des:'Octogonal',com:'Elegância contemporânea, versatilidade e leveza no visual.',msg:'a armação octogonal cinza'}};
const tabs=$$('[role=tab]'), keys=tabs.map(t=>t.dataset.k); let sel='gato';
function pick(k,focus){
  sel=k; const m=M[k];
  $('#armacoes').dataset.m=k;
  $$('.spec').forEach(i=>{const on=i.dataset.k===k;i.classList.toggle('on',on);i.setAttribute('aria-hidden',!on)});
  tabs.forEach(t=>{const on=t.dataset.k===k;t.setAttribute('aria-selected',on);t.tabIndex=on?0:-1;if(on&&focus)t.focus()});
  $('#labword').textContent=m.w; $('#i-cor').textContent=m.cor; $('#i-des').textContent=m.des; $('#i-com').textContent=m.com;
  $('#i-cta').href='https://wa.me/5581996658751?text='+encodeURIComponent(`Oi, Boulevard! Quero ver ${m.msg}. Ainda tem?`);
}
const step=(d,f)=>pick(keys[(keys.indexOf(sel)+d+keys.length)%keys.length],f);
tabs.forEach(t=>{t.onclick=()=>pick(t.dataset.k);t.onkeydown=e=>{if(e.key==='ArrowRight')step(1,true);if(e.key==='ArrowLeft')step(-1,true)}});
let sx=null; const ls=$('#labstage');
ls.addEventListener('pointerdown',e=>sx=e.clientX);
ls.addEventListener('pointerup',e=>{if(sx!==null&&Math.abs(e.clientX-sx)>45)step(e.clientX<sx?1:-1);sx=null});
pick('gato');

/* vitrine horizontal so em telas largas */
if(window.gsap&&window.ScrollTrigger&&!reduce){
  gsap.registerPlugin(ScrollTrigger);
  gsap.matchMedia().add('(min-width:901px) and (min-height:600px)',()=>{
    root.classList.add('pinned');
    const tr=$('#track'), dist=()=>tr.scrollWidth-document.documentElement.clientWidth;
    const tl=gsap.timeline({scrollTrigger:{trigger:'.walk-pin',start:'top top',end:()=>'+='+dist(),pin:true,scrub:.6,invalidateOnRefresh:true,anticipatePin:1}});
    tl.to(tr,{x:()=>-dist(),ease:'none'},0).to('#walkbar',{scaleX:1,ease:'none'},0);
    return()=>root.classList.remove('pinned');
  });
  addEventListener('load',()=>ScrollTrigger.refresh());
}

/* entradas */
if('IntersectionObserver'in window){
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{rootMargin:'0px 0px -8% 0px'});
  $$('.rv').forEach(el=>io.observe(el));
}else $$('.rv').forEach(el=>el.classList.add('in'));

/* mensagem */
const form=$('#msg');
function text(){
  const f=new FormData(form), n=(f.get('nome')||'').trim(), forma=f.get('forma');
  let t=`Oi, Boulevard! ${n?`Aqui é ${n}. `:''}Procuro ${f.get('tipo')}. `;
  t+=forma?`Gostei do formato ${forma}.`:'Podem me indicar um formato?';
  if(f.get('receita')) t+=' Já tenho a receita.';
  return t;
}
form.addEventListener('input',()=>$('#preview').textContent=text());
form.addEventListener('submit',e=>{e.preventDefault();const u='https://wa.me/5581996658751?text='+encodeURIComponent(text());window.open(u,'_blank','noopener');});
})();
