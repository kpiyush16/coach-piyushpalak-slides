/* Coach Piyush*Palak slide-site engine
   Keys: ←/→/Space/PgUp/PgDn navigate · Home/End · F fullscreen · N speaker notes · O overview · I original slide image
   Hash #5 deep-links to slide 5. Swipe on touch devices.                                                     */
(function(){
  const stage=document.getElementById('stage');
  const slides=[...stage.querySelectorAll('.slide')];
  const total=slides.length;
  let cur=0;

  // inject chrome into each slide
  const deckTitle=document.body.dataset.deck||document.title;
  slides.forEach((s,i)=>{
    if(!s.querySelector('.brandbar')){
      const bb=document.createElement('div');bb.className='brandbar';
      bb.innerHTML=`<div class="b"><i></i>COACH PIYUSH*PALAK <span class="sub">· Transformation Coaches</span></div><div class="sub">${String(i+1).padStart(2,'0')} / ${String(total).padStart(2,'0')}</div>`;
      s.prepend(bb);
    }
    if(!s.querySelector('.handle')){const h=document.createElement('div');h.className='handle';h.textContent='@coach_piyushpalak';s.appendChild(h);}
    // stagger index for .r children
    s.querySelectorAll('.r').forEach((el,k)=>{if(!el.style.getPropertyValue('--i'))el.style.setProperty('--i',k)});
  });

  // scale stage to window
  function fit(){const k=Math.min(innerWidth/1920,innerHeight/1080);stage.style.transform=`translate(-50%,-50%) scale(${k})`;}
  addEventListener('resize',fit);
  document.addEventListener('fullscreenchange',()=>{fit();setTimeout(fit,100);});
  document.addEventListener('webkitfullscreenchange',()=>{fit();setTimeout(fit,100);});
  fit();

  // HUD
  const prog=document.createElement('div');prog.id='progress';document.body.appendChild(prog);
  const hud=document.createElement('div');hud.id='hud';
  hud.innerHTML=`<button data-a="prev" title="Previous (←)">‹</button><span class="count"></span><button data-a="next" title="Next (→)">›</button><button data-a="ov" title="Overview (O)">▦</button><button data-a="notes" title="Speaker notes (N)">✎</button><button data-a="fs" title="Fullscreen (F)">⛶</button>`;
  document.body.appendChild(hud);
  const notes=document.createElement('div');notes.id='notes';document.body.appendChild(notes);
  const help=document.createElement('div');help.id='help';help.textContent='← → navigate · O overview · N notes · F fullscreen';document.body.appendChild(help);
  setTimeout(()=>help.style.opacity=0,6000);
  const ov=document.createElement('div');ov.id='overview';document.body.appendChild(ov);
  slides.forEach((s,i)=>{const b=document.createElement('button');const t=(s.querySelector('h1,h2')||{}).textContent||s.dataset.title||'';
    b.innerHTML=`<span>${i+1}</span>${t.trim().slice(0,80)}`;b.onclick=()=>{go(i);document.body.classList.remove('show-overview')};ov.appendChild(b);});

  function go(n){
    n=Math.max(0,Math.min(total-1,n));
    slides.forEach((s,i)=>{s.classList.toggle('active',i===n);s.classList.toggle('prev',i<n);});
    cur=n;
    hud.querySelector('.count').textContent=`${n+1} / ${total}`;
    prog.style.width=((n+1)/total*100)+'%';
    const nt=slides[n].querySelector('aside.notes');
    notes.textContent=nt?nt.textContent.trim():'(no speaker notes)';
    [...ov.children].forEach((b,i)=>b.classList.toggle('cur',i===n));
    if(location.hash!=='#'+(n+1))history.replaceState(null,'','#'+(n+1));
  }
  const next=()=>go(cur+1),prev=()=>go(cur-1);
  hud.addEventListener('click',e=>{const a=e.target.closest('button')?.dataset.a;
    if(a==='next')next();else if(a==='prev')prev();
    else if(a==='ov')document.body.classList.toggle('show-overview');
    else if(a==='notes')document.body.classList.toggle('show-notes');
    else if(a==='fs')toggleFs();});
  function toggleFs(){
    const el=document.documentElement;
    if(document.fullscreenElement||document.webkitFullscreenElement){
      (document.exitFullscreen||document.webkitExitFullscreen)?.call(document);
    }else{
      (el.requestFullscreen||el.webkitRequestFullscreen)?.call(el);
    }
  }
  addEventListener('keydown',e=>{
    if(e.target.matches('input,textarea'))return;
    const k=e.key;
    if(['ArrowRight','PageDown',' '].includes(k)){e.preventDefault();next();}
    else if(['ArrowLeft','PageUp'].includes(k)){e.preventDefault();prev();}
    else if(k==='Home')go(0);else if(k==='End')go(total-1);
    else if(k==='f'||k==='F')toggleFs();
    else if(k==='n'||k==='N')document.body.classList.toggle('show-notes');
    else if(k==='o'||k==='O'||k==='Escape'&&document.body.classList.contains('show-overview'))document.body.classList.toggle('show-overview');
    else if(k==='i'||k==='I')document.body.classList.toggle('show-orig');
  });
  let tx=null;
  addEventListener('touchstart',e=>{tx=e.touches[0].clientX},{passive:true});
  addEventListener('touchend',e=>{if(tx==null)return;const d=e.changedTouches[0].clientX-tx;if(Math.abs(d)>50)(d<0?next:prev)();tx=null});

  /* ---------- components ---------- */
  // flip cards
  stage.querySelectorAll('.flip').forEach(f=>f.addEventListener('click',()=>f.classList.toggle('on')));
  // quizzes: <div class="quiz" data-answer="B"> ... <button class="opt" data-k="A">
  stage.querySelectorAll('.quiz').forEach(q=>{
    const ans=(q.dataset.answer||'').split(',').map(s=>s.trim());
    q.querySelectorAll('.opt').forEach(o=>o.addEventListener('click',()=>{
      if(q.classList.contains('done'))return;
      q.querySelectorAll('.opt').forEach(x=>{if(ans.includes(x.dataset.k))x.classList.add('right');});
      if(!ans.includes(o.dataset.k))o.classList.add('wrong');
      q.classList.add('done');
    }));
  });
  // self-check lists: <div class="check" data-out="#id"> with checkboxes; output element shows count
  stage.querySelectorAll('.check').forEach(c=>{
    const out=c.dataset.out&&stage.querySelector(c.dataset.out);
    const upd=()=>{const n=c.querySelectorAll('input:checked').length;if(out)out.textContent=n;
      const msg=c.dataset.msg&&stage.querySelector(c.dataset.msg);
      if(msg){const t=JSON.parse(msg.dataset.levels||'[]');let m='';t.forEach(([min,txt])=>{if(n>=min)m=txt});msg.textContent=m;}};
    c.addEventListener('change',upd);upd();
  });
  // tabs
  stage.querySelectorAll('.tabs').forEach(t=>{
    const bs=[...t.querySelectorAll('.tabbar button')],ps=[...t.querySelectorAll('.pane')];
    bs.forEach((b,i)=>b.addEventListener('click',e=>{e.stopPropagation();bs.forEach(x=>x.classList.remove('on'));ps.forEach(x=>x.classList.remove('on'));b.classList.add('on');ps[i]&&ps[i].classList.add('on');}));
    if(!bs.some(b=>b.classList.contains('on'))){bs[0]?.classList.add('on');ps[0]?.classList.add('on');}
  });
  // count-up numbers: <span class="countup" data-to="72">0</span>
  const obs=new MutationObserver(()=>{});
  function countups(s){s.querySelectorAll('.countup').forEach(el=>{const to=parseFloat(el.dataset.to),dec=(el.dataset.to.split('.')[1]||'').length;const t0=performance.now();
    const step=t=>{const p=Math.min(1,(t-t0)/1200),e=1-Math.pow(1-p,3);el.textContent=(to*e).toFixed(dec)+(el.dataset.suffix||'');if(p<1)requestAnimationFrame(step)};requestAnimationFrame(step);});}
  const _go=go;go=function(n){_go(n);countups(slides[cur]);};

  const h=parseInt(location.hash.slice(1));
  go(isNaN(h)?0:h-1);
})();
