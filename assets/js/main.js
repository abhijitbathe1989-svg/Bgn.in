const toggle=document.getElementById('menuToggle');const nav=document.getElementById('mainNav');
if(toggle&&nav){toggle.addEventListener('click',()=>{const open=nav.classList.toggle('open');toggle.setAttribute('aria-expanded',String(open));});nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{nav.classList.remove('open');toggle.setAttribute('aria-expanded','false');}));}
const year=document.getElementById('year');if(year)year.textContent=new Date().getFullYear();
const today=document.getElementById('today');if(today)today.textContent=new Intl.DateTimeFormat('mr-IN',{dateStyle:'full'}).format(new Date());
let allCards=[];let activeFilter='all';
function regionType(story){const r=(story.region_mr||'').toLocaleLowerCase('mr');if(/बुलढाणा|नांदुरा|नांदेड|जिल्हा|विदर्भ/.test(r))return 'district';if(/महाराष्ट्र|मुंबई|पुणे|नाशिक|कोकण/.test(r))return 'maharashtra';if(/भारत|दिल्ली|काश्मीर|जम्मू|हिमाचल|उत्तराखंड/.test(r))return 'india';return 'world';}
function filterCards(){const q=(document.getElementById('searchInput')?.value||'').trim().toLocaleLowerCase('mr');let count=0;allCards.forEach(card=>{const text=card.textContent.toLocaleLowerCase('mr');const type=card.dataset.regionType;const regionOK=activeFilter==='all'||type===activeFilter;const show=regionOK&&(!q||text.includes(q));card.hidden=!show;if(show)count++;});const status=document.getElementById('searchStatus');if(status)status.textContent=q||activeFilter!=='all'?count+' बातम्या सापडल्या.':'सर्व उपलब्ध बातम्या दाखवत आहोत.';const total=document.getElementById('storyCount');if(total)total.textContent=count+' बातम्या';}
const form=document.getElementById('siteSearch');if(form)form.addEventListener('submit',e=>{e.preventDefault();filterCards();});
const searchInput=document.getElementById('searchInput');if(searchInput)searchInput.addEventListener('input',filterCards);
document.querySelectorAll('[data-filter]').forEach(btn=>btn.addEventListener('click',()=>{activeFilter=btn.dataset.filter;document.querySelectorAll('[data-filter]').forEach(b=>b.classList.toggle('active',b===btn));filterCards();}));
document.querySelectorAll('[data-nav-filter],[data-coverage-filter]').forEach(link=>link.addEventListener('click',()=>{const f=link.dataset.navFilter||link.dataset.coverageFilter;activeFilter=f;document.querySelectorAll('[data-filter]').forEach(b=>b.classList.toggle('active',b.dataset.filter===f));filterCards();}));
function element(tag,cls,text){const el=document.createElement(tag);if(cls)el.className=cls;if(text!==undefined)el.textContent=text;return el;}
async function loadBGNNews(){const grid=document.getElementById('newsGrid');if(!grid)return;try{const response=await fetch('news.json?v='+Date.now(),{cache:'no-store'});if(!response.ok)throw new Error('feed unavailable');const data=await response.json();const stories=Array.isArray(data.stories)?data.stories:[];grid.replaceChildren();stories.filter(s=>s&&s.slug&&s.headline&&s.image_url).forEach(story=>{const card=element('a','news-card');card.href='article.html?slug='+encodeURIComponent(story.slug);card.dataset.regionType=regionType(story);const img=element('img','news-photo');img.src=story.image_url;img.alt=story.image_alt||story.headline;img.loading='lazy';img.decoding='async';img.referrerPolicy='no-referrer';img.addEventListener('error',()=>{img.alt='छायाचित्र सध्या उपलब्ध नाही';img.classList.add('image-unavailable');},{once:true});const meta=element('div','news-meta');meta.append(element('span','',story.region_mr||story.category_mr||'BGN'),element('time','',story.published_at_mr||''));const h=element('h3','',story.headline);const p=element('p','',story.summary_mr||'');card.append(img,meta,h,p);grid.append(card);});allCards=[...grid.querySelectorAll('.news-card')];const updated=document.getElementById('feedUpdated');if(updated&&data.updated_at){const date=new Date(data.updated_at);if(!Number.isNaN(date.getTime()))updated.textContent=new Intl.DateTimeFormat('mr-IN',{dateStyle:'medium'}).format(date);}filterCards();if(!allCards.length)grid.textContent='सध्या प्रदर्शित करण्यासाठी फोटोसह बातम्या उपलब्ध नाहीत.';}catch(error){console.warn('BGN feed load error',error);grid.textContent='बातम्यांचा फीड सध्या लोड होत नाही. कृपया थोड्या वेळाने पुन्हा प्रयत्न करा.';}}
loadBGNNews();

const refreshFeed=document.getElementById('refreshFeed');
if(refreshFeed)refreshFeed.addEventListener('click',async()=>{
  const original=refreshFeed.textContent;
  refreshFeed.disabled=true;refreshFeed.textContent='लोड होत आहे…';
  await loadBGNNews();
  refreshFeed.disabled=false;refreshFeed.textContent=original;
});

(function initPageNavigation(){
  const progress=document.getElementById('readingProgress');
  const topButton=document.getElementById('backToTop');
  let ticking=false;
  const update=()=>{
    const max=document.documentElement.scrollHeight-window.innerHeight;
    const ratio=max>0?window.scrollY/max:0;
    if(progress)progress.style.transform='scaleX('+ratio+')';
    if(topButton)topButton.classList.toggle('is-visible',window.scrollY>420);
    ticking=false;
  };
  window.addEventListener('scroll',()=>{if(!ticking){window.requestAnimationFrame(update);ticking=true;}},{passive:true});
  update();
  if(topButton)topButton.addEventListener('click',()=>window.scrollTo({top:0,behavior:'smooth'}));

  const sections=[...document.querySelectorAll('main section[id]')];
  const navLinks=[...document.querySelectorAll('#mainNav a[href^="#"]')];
  if('IntersectionObserver' in window&&sections.length){
    const observer=new IntersectionObserver(entries=>{
      entries.forEach(entry=>{
        if(!entry.isIntersecting)return;
        const id=entry.target.id;
        navLinks.forEach(link=>link.classList.toggle('active',link.getAttribute('href')==='#'+id));
      });
    },{rootMargin:'-25% 0px -65% 0px',threshold:0});
    sections.forEach(section=>observer.observe(section));
  }
})();

/* Progressive scroll reveal: content remains visible when motion APIs are unavailable. */
(function initBgnVisualEffects(){
  if(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  if(!('IntersectionObserver' in window))return;
  const revealTargets=[
    '.section-head','.coverage-head','.coverage-grid a','.about',
    '.business-section .section-head','.business-card','.campaign-strip',
    '.service-row > div','.ad-space-heading','.ad-banner-placeholder'
  ];
  const reveal=document.querySelectorAll(revealTargets.join(','));
  reveal.forEach((node,index)=>{
    node.classList.add('bgn-reveal');
    if(index%4)node.classList.add('bgn-reveal-delay-'+(index%4));
  });
  const observer=new IntersectionObserver((entries,obs)=>{
    entries.forEach(entry=>{
      if(entry.isIntersecting){entry.target.classList.add('is-visible');obs.unobserve(entry.target);}
    });
  },{threshold:0.12,rootMargin:'0px 0px -35px 0px'});
  reveal.forEach(node=>observer.observe(node));
  // News cards are rendered asynchronously after the news feed arrives.
  const grid=document.getElementById('newsGrid');
  if(grid){
    const watch=new MutationObserver(()=>{
      grid.querySelectorAll('.news-card:not(.bgn-reveal)').forEach((node,index)=>{
        node.classList.add('bgn-reveal');
        if(index%4)node.classList.add('bgn-reveal-delay-'+(index%4));
        observer.observe(node);
      });
    });
    watch.observe(grid,{childList:true});
  }
})();


/* Pointer-responsive depth on cards; disabled on touch and reduced-motion devices. */
(function initBgnCardDepth(){
  const reduced=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer=window.matchMedia&&window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  if(reduced||!finePointer)return;
  const selector='.news-card,.business-card,.coverage-grid a,.service-row > div,.ad-banner-placeholder';
  function attach(root){
    root.querySelectorAll(selector+':not(.bgn-tilt)').forEach(card=>{
      card.classList.add('bgn-tilt');
      card.addEventListener('pointermove',event=>{
        const rect=card.getBoundingClientRect();
        const x=(event.clientX-rect.left)/rect.width-.5;
        const y=(event.clientY-rect.top)/rect.height-.5;
        card.style.setProperty('--tilt-x',(x*4).toFixed(2)+'deg');
        card.style.setProperty('--tilt-y',(y*-4).toFixed(2)+'deg');
      });
      card.addEventListener('pointerleave',()=>{
        card.style.setProperty('--tilt-x','0deg');
        card.style.setProperty('--tilt-y','0deg');
      });
    });
  }
  attach(document);
  const grid=document.getElementById('newsGrid');
  if(grid)new MutationObserver(()=>attach(grid)).observe(grid,{childList:true,subtree:true});
})();
