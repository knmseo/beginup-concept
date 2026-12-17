const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];

// phone menu
const ham=$('.ham'),nav=$('.nav');
const menu=o=>{nav.classList.toggle('open',o);ham.setAttribute('aria-expanded',o)};
ham.onclick=e=>{e.stopPropagation();menu(!nav.classList.contains('open'))};
document.addEventListener('click',e=>{if(!nav.contains(e.target))menu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape')menu(false)});

// the sun looks at the pointer
const looks=$$('.sun .look'),calm=matchMedia('(prefers-reduced-motion: reduce)');
if(looks.length)addEventListener('pointermove',e=>{
  if(calm.matches||e.pointerType==='touch')return;
  looks.forEach(l=>{const b=l.ownerSVGElement.getBoundingClientRect(),x=e.clientX-b.left-b.width/2,y=e.clientY-b.top-b.height/3,d=Math.hypot(x,y)||1,k=Math.min(6,d/30);
    l.style.transform=`translate(${x/d*k-4}px,${y/d*k+5}px)`});
});

// home: each stage lifts the sun and points to a page
const dock=$('.dock');
if(dock){
  const dots=$$('.dot',dock),lines=$$('.stage>div'),go=[$('.go',dock),$('.bar .btn')];
  let at=2;
  const set=i=>{at=(i+dots.length)%dots.length;
    $('.frame').dataset.stage=at;
    dots.forEach((d,n)=>d.setAttribute('aria-pressed',n===at));
    lines.forEach((l,n)=>l.classList.toggle('on',n===at));
    go.forEach(a=>{a.href=dots[at].dataset.href;a.textContent=dots[at].dataset.cta})};
  dots.forEach((d,i)=>d.onclick=()=>set(i));
  $$('[data-go]',dock).forEach(b=>b.onclick=()=>set(at+ +b.dataset.go));
  addEventListener('keydown',e=>{
    if(scrollY>innerHeight/2||e.target.closest('[data-tabs],input,textarea'))return;
    if(e.key==='ArrowRight')set(at+1);if(e.key==='ArrowLeft')set(at-1)});
  set(2);
}

// tab groups: [data-tabs="id"] buttons switch children of #id
$$('[data-tabs]').forEach(g=>{
  const btns=$$('button',g),panels=[...document.getElementById(g.dataset.tabs).children];
  const show=i=>{btns.forEach((b,n)=>{b.setAttribute('aria-selected',n===i);b.tabIndex=n===i?0:-1});panels.forEach((p,n)=>{p.classList.toggle('on',n===i);p.inert=n!==i})};
  btns.forEach((b,i)=>{b.onclick=()=>show(i);b.onkeydown=e=>{
    const d={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1}[e.key];
    if(d){e.preventDefault();const n=(i+d+btns.length)%btns.length;show(n);btns[n].focus()}}});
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
  const draw=()=>{
    const m=G.filter(g=>(f.r==='전체'||g[1]===f.r||g[1]==='전국')&&(f.s==='전체'||g[2]===f.s)&&(f.k==='전체'||g[3]===f.k)).sort((a,b)=>a[5]-b[5]);
    $('#n').textContent=m.length;
    list.innerHTML=m.map(g=>`<details class="gr"><summary><b>${g[0]}</b><span>${g[4]}</span><span class="num">D-${g[5]}</span></summary><p>${g[1]} · ${g[2]} · ${g[3]}<br>${g[6]}</p></details>`).join('')||'<p class="sub" style="padding:28px 0;border-top:1px solid var(--line)">맞는 공고가 없습니다. 조건을 하나 풀어 보세요.</p>';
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
