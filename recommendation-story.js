(() => {
 const section=document.querySelector('.month-recommendations');
 if(!section)return;
 const stage=document.createElement('div');stage.className='recommendation-stage';
 stage.append(...section.childNodes);section.append(stage);
 const row=stage.querySelector('.insight-practices');
 const cards=[...row.querySelectorAll('details')];
 function matchCardSizes(){
  const samples=cards.map(card=>{
   const copy=card.cloneNode(true);copy.open=true;
   Object.assign(copy.style,{position:'absolute',visibility:'hidden',pointerEvents:'none',transform:'none',height:'auto',width:`${card.getBoundingClientRect().width}px`});
   copy.querySelectorAll('summary, :scope > p').forEach(e=>e.style.minHeight='0');
   row.append(copy);return copy;
  });
  const summaryHeight=Math.max(...samples.map(c=>c.querySelector('summary').getBoundingClientRect().height));
  samples.forEach(c=>c.remove());
  cards.forEach(c=>{
   c.querySelector('summary').style.minHeight=`${summaryHeight}px`;
  });
 }
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let pending=false;
 const reveals=new WeakMap();
 function revealGuide(card,visible,animate){
  const guide=card.querySelector('.practice-guide');
  if(!guide)return;
  const wasVisible=guide.classList.contains('is-revealed');
  guide.classList.toggle('is-revealed',visible);
  if(wasVisible===visible)return;
  reveals.get(guide)?.cancel();
  if(visible&&animate){
   const reveal=guide.animate([
    {opacity:0,clipPath:'inset(0 0 12% 0)',transform:'translateY(10px)'},
    {opacity:1,clipPath:'inset(0 0 0 0)',transform:'translateY(0)'}
   ],{duration:320,easing:'cubic-bezier(.22,1,.36,1)'});
   reveals.set(guide,reveal);
  }
 }
 function update(){
  pending=false;
  section.classList.toggle('recommendation-story',innerWidth>=700&&!reduced.matches);
  cards.forEach(card=>{
   card.open=true;
   card.style.removeProperty('transform');
   card.style.opacity='1';
   card.style.zIndex='1';
   card.inert=false;
   card.style.pointerEvents='auto';
   const guide=card.querySelector('.practice-guide');
   const bounds=guide.getBoundingClientRect();
   const visible=reduced.matches || (bounds.top < innerHeight*.9 && bounds.bottom > 0);
   revealGuide(card,visible,!reduced.matches);
  });
 }
 cards.forEach(card=>{
  card.querySelector('summary').addEventListener('click',event=>{
   event.preventDefault();
  });
 });
 window.addEventListener('scroll',()=>{if(!pending){pending=true;requestAnimationFrame(update);}},{passive:true});
 window.addEventListener('resize',()=>{matchCardSizes();update();});reduced.addEventListener('change',update);
 window.addEventListener('trace:idle-reset',()=>{
  cards.forEach(card=>revealGuide(card,false,false));
  update();
 });
 matchCardSizes();
 document.fonts.ready.then(()=>{matchCardSizes();update();});
 update();
})();
