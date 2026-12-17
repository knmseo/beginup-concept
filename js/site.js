const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];

// page loader: a piece lands for each thing that is really done.
// First visit in a tab is paced so the B can be seen; after that it only shows on slow loads.
const root=document.documentElement,bits=$$('.ld i');
const gap=root.classList.contains('seen')||matchMedia('(prefers-reduced-motion: reduce)').matches?0:190;
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const cap=p=>Promise.race([p,wait(4000)]);
(async()=>{
  const done=[Promise.resolve(),new Promise(r=>document.readyState==='loading'?document.addEventListener('DOMContentLoaded',r):r()),
    document.fonts?document.fonts.ready:0,new Promise(r=>document.readyState==='complete'?r():addEventListener('load',r))];
  for(let i=0;i<4;i++){await cap(done[i]);bits[i].classList.add('in');if(gap)await wait(gap)}
  if(gap)await wait(160);
  root.classList.add('ready');
})();

// phone menu
const ham=$('.ham'),nav=$('.nav');
const menu=o=>{nav.classList.toggle('open',o);ham.setAttribute('aria-expanded',o)};
ham.onclick=e=>{e.stopPropagation();menu(!nav.classList.contains('open'))};
document.addEventListener('click',e=>{if(!nav.contains(e.target))menu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape')menu(false)});

// menu underline: one line that travels from item to item
const ul=document.createElement('span');ul.className='ul';nav.append(ul);nav.classList.add('live');
const current=()=>$('a[aria-current]',nav);
const put=(a,slide)=>{
  if(!a){ul.style.opacity=0;return}
  const shown=ul.style.opacity==='1';
  ul.classList.toggle('move',slide&&shown);
  ul.style.transform=`translateX(${a.offsetLeft}px) scaleX(${a.offsetWidth})`;
  if(!shown){ul.offsetWidth;ul.classList.add('move')}
  ul.style.opacity=1;
};
$$('a',nav).forEach(a=>{a.addEventListener('pointerenter',()=>put(a,true));a.addEventListener('focus',()=>put(a,true))});
nav.addEventListener('pointerleave',()=>put(current(),true));
nav.addEventListener('focusout',e=>{if(!nav.contains(e.relatedTarget))put(current(),true)});
(document.fonts?document.fonts.ready:Promise.resolve()).then(()=>put(current(),false));
addEventListener('resize',()=>put(current(),false));

// links that leave the site show they are on their way
document.addEventListener('click',e=>{
  const a=e.target.closest('.btn,.small');
  if(!a||!/^http/.test(a.getAttribute('href'))||e.metaKey||e.ctrlKey||e.shiftKey||e.button)return;
  a.classList.add('going');a.setAttribute('aria-busy','true');
  setTimeout(()=>stop(a),8000);
});
const stop=a=>{a.classList.remove('going');a.removeAttribute('aria-busy')};
addEventListener('pageshow',e=>{if(e.persisted)$$('.going').forEach(stop)});

// everything that belongs to one page's content; runs again after each swap
function setup(){
  // home hero: each piece of the B moves outward as the mouse comes near it
  const bee=$('.bee');
  if(bee&&matchMedia('(hover:hover) and (prefers-reduced-motion:no-preference)').matches){
    const hero=$('.top'),out=[[-1,-1],[1,-1],[-1,1],[1,1]];
    const p=$$('.pc').map((el,i)=>({el,x:out[i][0],y:out[i][1],now:0,to:0}));
    let raf=0;
    const step=()=>{
      let busy=false;
      p.forEach(q=>{q.now+=(q.to-q.now)*.14;if(Math.abs(q.to-q.now)>.001)busy=true;else q.now=q.to;
        q.el.style.transform=q.now?`translate(${q.x*q.now*34}%,${q.y*q.now*12}%)`:''});
      raf=busy?requestAnimationFrame(step):0;
    };
    const run=()=>{if(!raf)raf=requestAnimationFrame(step)};
    hero.addEventListener('pointermove',e=>{
      const b=bee.getBoundingClientRect(),s=b.width;
      p.forEach(q=>{const cx=b.left+s*(.5+q.x*.25),cy=b.top+s*(.5+q.y*.25),d=Math.hypot(e.clientX-cx,e.clientY-cy);
        q.to=Math.exp(-Math.pow(d/(s*.62),2))});
      run();
    });
    hero.addEventListener('pointerleave',()=>{p.forEach(q=>q.to=0);run()});
  }

  // tab groups: [data-tabs="id"] buttons switch children of #id
  $$('[data-tabs]').forEach(g=>{
    const btns=$$('button',g),panels=[...document.getElementById(g.dataset.tabs).children];
    const show=i=>{btns.forEach((b,n)=>{b.setAttribute('aria-selected',n===i);b.tabIndex=n===i?0:-1});panels.forEach((p,n)=>{p.classList.toggle('on',n===i);p.inert=n!==i})};
    // the mockup has no server, so the draft's writing time is simulated
    const box=document.getElementById(g.dataset.tabs);let t;
    const pick=i=>{show(i);if(box.id!=='draft')return;
      box.classList.add('busy');box.setAttribute('aria-busy','true');clearTimeout(t);
      t=setTimeout(()=>{box.classList.remove('busy');box.removeAttribute('aria-busy')},650)};
    btns.forEach((b,i)=>{b.onclick=()=>pick(i);b.onkeydown=e=>{
      const d={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1}[e.key];
      if(d){e.preventDefault();const n=(i+d+btns.length)%btns.length;pick(n);btns[n].focus()}}});
    show(0);
  });

  // the home page links straight to the scoring step
  if(location.hash==='#check')$$('[data-tabs=steps] button')[2]?.click();

  // bootcamp: a day opens its week
  const days=$('.days');
  if(days){
    const tabs=$$('[data-tabs=weeks] button');
    const paint=w=>$$('button',days).forEach((b,i)=>b.classList.toggle('on',Math.floor(i/7)===w));
    $$('button',days).forEach((b,i)=>b.onclick=()=>tabs[Math.floor(i/7)].click());
    tabs.forEach((t,w)=>{t.addEventListener('click',()=>paint(w));t.addEventListener('focus',()=>paint(w))});
    paint(0);
  }

  // grants
  const list=$('.list');
  if(list){
    const G=[
      ['청년 첫 창업 사업화 자금','서울','예비','자금','최대 5,000만 원',4,'사업자등록 전인 만 39세 이하. 시제품 제작과 첫 판매에 쓰는 비용을 지원합니다.'],
      ['로컬 브랜드 성장 지원','부산','3년 이내','자금','최대 3,000만 원',6,'부산에 사업장을 둔 3년 이내 기업. 지역 자원을 활용한 제품이 대상입니다.'],
      ['초기 기업 스케일업 패키지','전국','3년 이내','자금','최대 1억 원',11,'창업 3년 이내 전 업종. 서류평가 뒤 발표평가가 있습니다.'],
      ['도약기 판로 개척 지원','전국','7년 이내','판로','최대 2,000만 원',13,'창업 3년 초과 7년 이내. 전시회 참가와 온라인 입점 비용을 지원합니다.'],
      ['창업 공간 입주 기업 모집','서울','예비','공간','사무실 1년',9,'예비 창업자와 1년 이내 기업. 관리비만 부담합니다.'],
      ['제주 농식품 가공 사업화','제주','3년 이내','자금','최대 4,000만 원',15,'제주산 원료를 쓰는 식품 기업. 시설비는 자부담이 필요합니다.'],
      ['예비 창업자 실전 교육','전국','예비','교육','전액 지원',3,'6주 과정. 수료하면 일부 사업에서 가점 근거가 됩니다.'],
      ['경기 제조 시제품 제작 지원','경기','3년 이내','자금','최대 2,500만 원',18,'경기도 소재 제조업. 금형과 시제품 제작비가 대상입니다.'],
      ['수출 초보 기업 바우처','전국','7년 이내','판로','최대 3,000만 원',21,'직전 연도 수출 실적이 적은 기업. 번역과 인증 비용을 포함합니다.'],
      ['부산 청년 창업 멘토링','부산','예비','교육','멘토링 10회',8,'부산 거주 청년. 사업계획서 검토가 포함됩니다.'],
      ['경기 북부 공유 작업장 입주','경기','7년 이내','공간','작업장 2년',25,'목공, 금속, 섬유 분야. 장비를 함께 씁니다.'],
      ['서울 생활 서비스 실증 지원','서울','7년 이내','자금','최대 8,000만 원',16,'서울 시내에서 서비스를 시험할 기업. 결과 보고가 필요합니다.']
    ];
    const f={r:'전체',s:'전체',k:'전체'};
    let t;
    const draw=()=>{
      const m=G.filter(g=>(f.r==='전체'||g[1]===f.r||g[1]==='전국')&&(f.s==='전체'||g[2]===f.s)&&(f.k==='전체'||g[3]===f.k)).sort((a,b)=>a[5]-b[5]);
      // same number of rows as the result, so nothing jumps; the wait is simulated
      list.setAttribute('aria-busy','true');$('#n').textContent='–';
      list.innerHTML=Array.from({length:m.length||1},(_,i)=>`<div class="sk" style="--w:${[46,34,40,30][i%4]}%"><i></i><i></i><i></i></div>`).join('');
      clearTimeout(t);t=setTimeout(()=>{
        $('#n').textContent=m.length;
        list.innerHTML=m.map(g=>`<details class="gr"><summary><b>${g[0]}</b><span>${g[4]}</span><span class="num">D-${g[5]}</span></summary><p>${g[1]} · ${g[2]} · ${g[3]}<br>${g[6]}</p></details>`).join('')||'<p class="empty" style="padding:28px 0">맞는 공고가 없습니다. 조건을 하나 풀어 보세요.</p>';
        list.removeAttribute('aria-busy');
      },550);
    };
    $$('.chip').forEach(c=>c.onclick=()=>{
      $$('.chip',c.parentNode).forEach(x=>x.setAttribute('aria-pressed',x===c));
      f[c.parentNode.dataset.f]=c.textContent;draw();
    });
    draw();
  }

  // resources
  const cats=$('[data-cats]');
  if(cats)$$('button',cats).forEach(b=>b.onclick=()=>{
    $$('button',cats).forEach(x=>x.setAttribute('aria-pressed',x===b));
    $$('.res a').forEach(a=>a.hidden=b.textContent!=='전체'&&a.dataset.c!==b.textContent);
  });
}
setup();

// changing pages: the header stays, only the content under it is swapped.
// Anything unexpected (slow host, new version, error) falls back to a normal page load.
const kept=new Map(),ver=d=>$('link[href*="css/style"]',d).getAttribute('href');
const get=url=>{
  const k=url.pathname;
  if(!kept.has(k))kept.set(k,fetch(k).then(r=>{if(!r.ok)throw 0;return r.text()}).catch(e=>{kept.delete(k);throw e}));
  return kept.get(k);
};
const inside=a=>{
  if(!a||a.target||a.origin!==location.origin||location.protocol==='file:')return null;
  const u=new URL(a.href);return /\/($|[\w-]+\.html$)/.test(u.pathname)&&u.pathname.startsWith(base)?u:null;
};
const base=location.pathname.replace(/[^/]*$/,'');
const name=u=>u.pathname.split('/').pop()||'index.html';
let trip=0;
async function go(url,y,push){
  const me=++trip,slow=setTimeout(()=>nav.classList.add('wait'),250);
  // the underline leaves at once, before the content arrives
  $$('nav a').forEach(a=>a.toggleAttribute('aria-current',false));
  $$('nav a').forEach(a=>{if(a.getAttribute('href')===name(url))a.setAttribute('aria-current','page')});
  put(current(),true);menu(false);
  try{
    const doc=new DOMParser().parseFromString(await get(url),'text/html');
    if(me!==trip)return;
    if(ver(doc)!==ver(document))throw 0;
    if(push){history.replaceState({y:scrollY},'');history.pushState({y:0},'',url)}
    $('main').replaceWith(document.adoptNode($('main',doc)));
    $('.hd').className=$('.hd',doc).className;
    ['.hd .btn','.bar .btn'].forEach(s=>{const a=$(s),b=$(s,doc);stop(a);a.href=b.getAttribute('href');a.textContent=b.textContent});
    document.title=doc.title;
    setup();
    const mark=url.hash&&document.getElementById(url.hash.slice(1));
    if(mark&&y==null)mark.scrollIntoView();else scrollTo(0,y||0);
    if(push){const m=$('main');m.tabIndex=-1;m.focus({preventScroll:true})}
  }catch(e){if(me===trip)location.href=url.href}
  finally{clearTimeout(slow);if(me===trip)nav.classList.remove('wait')}
}
let at=location.pathname;
document.addEventListener('click',e=>{
  if(e.defaultPrevented||e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
  const u=inside(e.target.closest('a'));if(!u)return;
  if(u.pathname===location.pathname&&u.hash)return;
  e.preventDefault();
  if(name(u)===name(location)){scrollTo(0,0);menu(false);return}
  go(u,null,true).then(()=>at=location.pathname);
});
document.addEventListener('pointerover',e=>{const u=inside(e.target.closest('a'));if(u)get(u).catch(()=>{})});
if('scrollRestoration' in history)history.scrollRestoration='manual';
if(history.state&&history.state.y)addEventListener('load',()=>scrollTo(0,history.state.y));
addEventListener('pagehide',()=>history.replaceState({y:scrollY},''));
addEventListener('popstate',e=>{if(location.pathname===at)return;at=location.pathname;go(new URL(location.href),e.state?e.state.y:0,false)});
