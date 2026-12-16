(() => {
 const section=document.querySelector('.month-recommendations');
 if(!section)return;
 const stage=document.createElement('div');stage.className='recommendation-stage';
 stage.append(...section.childNodes);section.append(stage);
 const row=stage.querySelector('.insight-practices');
 const cards=[...row.querySelectorAll('details')];
 const guides=cards.map(card=>card.querySelector('.practice-guide'));
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let pending=false,pinned=false;
 const clamp=n=>Math.max(0,Math.min(1,n));
 const smooth=n=>n*n*(3-2*n);
 function matchCardSizes(){
  const samples=cards.map(card=>{
   const copy=card.cloneNode(true);copy.open=true;
   Object.assign(copy.style,{position:'absolute',visibility:'hidden',pointerEvents:'none',transform:'none',height:'auto',width:`${card.getBoundingClientRect().width}px`});
   copy.querySelector('summary').style.minHeight='0';
   row.append(copy);return copy;
  });
  const height=Math.max(...samples.map(c=>c.querySelector('summary').getBoundingClientRect().height));
  samples.forEach(c=>c.remove());
  cards.forEach(c=>c.querySelector('summary').style.minHeight=`${height}px`);
 }
 function update(){
  pending=false;
  const passed=-section.getBoundingClientRect().top;
  guides.forEach(guide=>{
   const rect=guide.getBoundingClientRect();
   const progress=reduced.matches?1:smooth(clamp(pinned
    ? (passed-innerHeight*.025)/(innerHeight*.32)
    : (innerHeight*.92-rect.top)/(innerHeight*.27)));
   guide.style.setProperty('--guide-progress',String(progress));
   guide.setAttribute('aria-hidden',String(progress===0));
  });
 }
 function layout(){
  cards.forEach(card=>{
   card.open=true;card.style.removeProperty('transform');
   card.style.opacity='1';card.style.zIndex='1';card.inert=false;card.style.pointerEvents='auto';
  });
  section.classList.add('recommendation-story');
  section.classList.remove('has-scroll-runway');
  matchCardSizes();
  pinned=!reduced.matches && innerWidth>=700 && stage.scrollHeight+90<=innerHeight;
  section.classList.toggle('has-scroll-runway',pinned);
  section.classList.add('uses-scroll-reveal');
  update();
 }
 cards.forEach(card=>card.querySelector('summary').addEventListener('click',e=>e.preventDefault()));
 window.addEventListener('scroll',()=>{if(!pending){pending=true;requestAnimationFrame(update);}},{passive:true});
 window.addEventListener('resize',layout);
 reduced.addEventListener('change',layout);
 window.addEventListener('trace:idle-reset',update);
 layout();
 document.fonts.ready.then(layout);
})();
