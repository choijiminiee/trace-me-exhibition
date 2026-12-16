(() => {
 const section=document.querySelector('.month-recommendations');
 if(!section)return;
 const stage=document.createElement('div');stage.className='recommendation-stage';
 stage.append(...section.childNodes);section.append(stage);
 const row=stage.querySelector('.insight-practices');
 const cards=[...row.querySelectorAll('details')];
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const guides=cards.map(card=>card.querySelector('.practice-guide'));
 let pending=false, pinned=false;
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
 function layout(){
  cards.forEach(card=>{
   card.open=true;
   card.style.removeProperty('transform');
   card.style.opacity='1';card.style.zIndex='1';card.inert=false;card.style.pointerEvents='auto';
  });
  section.classList.add('recommendation-story');
  // Keep the page in normal flow if the reading frame cannot fit on screen.
  section.classList.toggle('has-scroll-runway',false);
  pinned=!reduced.matches && innerWidth>=700 && stage.scrollHeight+90<=innerHeight;
  section.classList.toggle('has-scroll-runway',pinned);
  matchCardSizes();
  update();
 }
 function update(){
  pending=false;
  const top=section.getBoundingClientRect().top;
  const passed=-top;
  guides.forEach(guide=>{
   const r=guide.getBoundingClientRect();
   const visible=reduced.matches || (pinned ? passed>=innerHeight*.16 : r.top<innerHeight*.82 && r.bottom>0);
   guide.classList.toggle('is-revealed',visible);
  });
 }
 cards.forEach(card=>card.querySelector('summary').addEventListener('click',e=>e.preventDefault()));
 window.addEventListener('scroll',()=>{if(!pending){pending=true;requestAnimationFrame(update);}},{passive:true});
 window.addEventListener('resize',layout);
 reduced.addEventListener('change',layout);
 window.addEventListener('trace:idle-reset',update);
 layout();
 document.fonts.ready.then(layout);
})();
