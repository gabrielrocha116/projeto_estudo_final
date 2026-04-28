// ════════════════════════════════════════
//  STATE
// ════════════════════════════════════════
const S = {
  subjects:[],tasks:[],blocks:[],notes:[],sessions:[],
  wh:[0,0,0,0,0,0,0],streak:1,lastDate:null,
  curSubj:null,activeNote:null,editNote:null,
  routineChecks:{},   // { "blockId": true }
  routineCheckDate:'' // "YYYY-MM-DD" — para reset diário automático
};

function save(){localStorage.setItem('stos3',JSON.stringify(S))}
function load(){
  try{const d=localStorage.getItem('stos3');if(d)Object.assign(S,JSON.parse(d))}catch(e){}
}

// ════════════════════════════════════════
//  INIT
// ════════════════════════════════════════
document.addEventListener('DOMContentLoaded',()=>{
  load();streak();greet();newQ();renderAll();initChart();renderPSessions();updPSubj();
  document.querySelectorAll('.mo').forEach(m=>m.addEventListener('click',e=>{if(e.target===m)m.classList.remove('on')}));
});

function renderAll(){
  renderDash();renderSG();renderTasks();renderRoutine();updBadge();updGExSel();renderNotes();
}

// ════════════════════════════════════════
//  NAVIGATION
// ════════════════════════════════════════
function nav(p){
  document.querySelectorAll('.page').forEach(x=>x.classList.remove('on'));
  document.querySelectorAll('.ni').forEach(x=>x.classList.remove('on'));
  const pg=document.getElementById('page-'+p);
  if(pg)pg.classList.add('on');
  const ni=document.querySelector(`.ni[data-page="${p}"]`);
  if(ni)ni.classList.add('on');
  if(p==='subjects')closeSD();
  if(p==='notes')renderNotes();
  closeSB();
  const bn=document.querySelector(`.bni[data-bn="${p}"]`);
  if(bn)setBN(bn);
}
function setBN(btn){
  document.querySelectorAll('.bni').forEach(b=>b.classList.remove('on'));
  btn.classList.add('on');
}
function toggleSB(){
  const sb=document.getElementById('sb'),ov=document.getElementById('overlay'),hb=document.getElementById('hbg');
  sb.classList.toggle('on');ov.classList.toggle('on');hb.classList.toggle('on');
}
function closeSB(){
  document.getElementById('sb').classList.remove('on');
  document.getElementById('overlay').classList.remove('on');
  document.getElementById('hbg').classList.remove('on');
}

// ════════════════════════════════════════
//  HELPERS
// ════════════════════════════════════════
function uid(){return Math.random().toString(36).slice(2,9)+Date.now().toString(36)}
function esc(s){return s?String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'):''}
function today(){return new Date().toISOString().split('T')[0]}
function fmtD(s){if(!s)return'';const[y,m,d]=s.split('-');return`${d}/${m}/${y}`}
function fmtD2(ts){return ts?new Date(ts).toLocaleDateString('pt-BR',{day:'2-digit',month:'short'}):''}
function fmtT(ts){return ts?new Date(ts).toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'}):''}
function clr(ids){ids.forEach(id=>{const e=document.getElementById(id);if(e)e.value=''})}
function shuf(a){const r=[...a];for(let i=r.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[r[i],r[j]]=[r[j],r[i]];}return r}

function toast(msg,type=''){
  const t=document.getElementById('toast');
  t.textContent=msg;t.className='toast on'+(type?' '+type:'');
  clearTimeout(t._t);t._t=setTimeout(()=>{t.className='toast'},2900);
}

function openM(id){
  fillSelects();
  document.getElementById(id).classList.add('on');
}
function closeM(id){document.getElementById(id).classList.remove('on')}

function fillSelects(){
  const ids=['mt-subj','mb-subj','mn-subj'];
  ids.forEach(id=>{
    const el=document.getElementById(id);if(!el)return;
    const v=el.value;
    el.innerHTML='<option value="">— Sem matéria —</option>';
    S.subjects.forEach(s=>el.innerHTML+=`<option value="${s.id}">${s.ico} ${esc(s.name)}</option>`);
    el.value=v;
  });
  const nf=document.getElementById('nt-f');
  if(nf){
    const v=nf.value;
    nf.innerHTML='<option value="">Todas</option>';
    S.subjects.forEach(s=>nf.innerHTML+=`<option value="${s.id}">${s.ico} ${esc(s.name)}</option>`);
    nf.value=v;
  }
}

// ════════════════════════════════════════
//  STREAK / GREET / QUOTE
// ════════════════════════════════════════
function streak(){
  const td=new Date().toDateString();
  if(S.lastDate!==td){
    const yd=new Date(Date.now()-86400000).toDateString();
    S.streak=S.lastDate===yd?(S.streak||0)+1:1;
    S.lastDate=td;save();
  }
  document.getElementById('sk').textContent=S.streak||1;
}
function greet(){
  const h=new Date().getHours();
  document.getElementById('greet').textContent=h<12?'Bom dia! 🌤':h<18?'Boa tarde! ☀️':'Boa noite! 🌙';
}
const QS=['\"O sucesso é a soma de pequenos esforços diários.\"','\"Educação é a arma mais poderosa para mudar o mundo.\"','\"Disciplina é a ponte entre metas e conquistas.\"','\"Cada especialista já foi um iniciante.\"','\"Comece onde você está. Use o que você tem.\"','\"O aprendizado acompanha seu dono para sempre.\"','\"Não é sobre ter tempo, é sobre fazer tempo.\"'];
function newQ(){const e=document.getElementById('mot-q');if(e)e.textContent=QS[Math.floor(Math.random()*QS.length)]}

// ════════════════════════════════════════
//  SUBJECTS
// ════════════════════════════════════════
function addSubj(){
  const name=document.getElementById('ms-name').value.trim();
  if(!name){toast('Digite o nome!','er');return}
  const s={id:uid(),name,ico:document.getElementById('ms-ico').value.trim()||'📘',color:document.getElementById('ms-col').value,desc:document.getElementById('ms-desc').value.trim(),progress:0,lessons:[],createdAt:Date.now()};
  S.subjects.push(s);save();closeM('m-subj');
  clr(['ms-name','ms-ico','ms-desc']);document.getElementById('ms-col').value='#6366f1';
  renderAll();toast(`Matéria "${name}" criada! 🎉`,'ok');
}
function delSubj(id,e){
  e.stopPropagation();
  if(!confirm('Excluir esta matéria?'))return;
  S.subjects=S.subjects.filter(s=>s.id!==id);
  S.tasks=S.tasks.filter(t=>t.sid!==id);
  S.blocks=S.blocks.filter(b=>b.sid!==id);
  S.notes=S.notes.filter(n=>n.sid!==id);
  save();closeSD();renderAll();toast('Matéria removida.','er');
}
function renderSG(){
  const g=document.getElementById('sg');if(!g)return;
  if(!S.subjects.length){g.innerHTML='<p class="empty">Nenhuma matéria. Clique em "+ Nova Matéria".</p>';return}
  g.innerHTML=S.subjects.map(s=>{
    const ls=s.lessons||[];const ts=S.tasks.filter(t=>t.sid===s.id);
    return`<div class="scard" onclick="openSD('${s.id}')" style="--cc:${s.color}">
      <div class="scard-ico">${s.ico}</div>
      <div class="scard-name">${esc(s.name)}</div>
      <div class="scard-desc">${esc(s.desc||'')}</div>
      <div class="pb-wrap"><div class="pb-track"><div class="pb-fill" style="width:${s.progress}%;background:${s.color}"></div></div><span style="font-size:.78rem;color:var(--tx2)">${s.progress}%</span></div>
      <div class="scard-meta"><span>📖 ${ls.length} lições</span><span>📋 ${ts.length} tarefas</span></div>
      <div onclick="event.stopPropagation()" style="margin-top:9px"><button class="bd bs" onclick="delSubj('${s.id}',event)">✕ Excluir</button></div>
    </div>`;
  }).join('');
}
function openSD(id){
  const s=S.subjects.find(x=>x.id===id);if(!s)return;
  S.curSubj=id;
  document.getElementById('sg').style.display='none';
  document.getElementById('subj-ph').style.display='none';
  document.getElementById('sd').style.display='block';
  document.getElementById('sd-ico').textContent=s.ico;
  document.getElementById('sd-name').textContent=s.name;
  document.getElementById('sd-bar').style.width=s.progress+'%';
  document.getElementById('sd-pct').textContent=s.progress+'%';
  renderLL(id);renderSTasks(id);renderSNotes(id);fillExLS(id);
  stab('lessons',document.querySelector('#stabs .tab'));
}
function closeSD(){
  document.getElementById('sd').style.display='none';
  const sg=document.getElementById('sg');if(sg)sg.style.display='';
  const ph=document.getElementById('subj-ph');if(ph)ph.style.display='';
  S.curSubj=null;
}
function stab(t,btn){
  document.querySelectorAll('.stc').forEach(x=>x.style.display='none');
  document.querySelectorAll('#stabs .tab').forEach(x=>x.classList.remove('on'));
  document.getElementById('st-'+t).style.display='block';
  if(btn)btn.classList.add('on');
}

// ════════════════════════════════════════
//  LESSONS
// ════════════════════════════════════════
function addLesson(){
  const t=document.getElementById('ml-t').value.trim();
  if(!t){toast('Digite o título!','er');return}
  const s=S.subjects.find(x=>x.id===S.curSubj);if(!s)return;
  const l={id:uid(),title:t,content:document.getElementById('ml-c').value.trim(),done:false,createdAt:Date.now()};
  s.lessons=s.lessons||[];s.lessons.push(l);
  updProg(s.id);save();closeM('m-lesson');clr(['ml-t','ml-c']);
  renderLL(s.id);fillExLS(s.id);toast(`Lição "${t}" adicionada!`,'ok');
}
function togLesson(sid,lid){
  const s=S.subjects.find(x=>x.id===sid);if(!s)return;
  const l=s.lessons.find(x=>x.id===lid);if(!l)return;
  l.done=!l.done;updProg(sid);save();renderLL(sid);renderDash();
}
function delLesson(sid,lid){
  const s=S.subjects.find(x=>x.id===sid);if(!s)return;
  s.lessons=s.lessons.filter(x=>x.id!==lid);
  updProg(sid);save();renderLL(sid);fillExLS(sid);toast('Lição removida.');
}
function renderLL(sid){
  const s=S.subjects.find(x=>x.id===sid);
  const c=document.getElementById('ll');if(!c||!s)return;
  const ls=s.lessons||[];
  if(!ls.length){c.innerHTML='<p class="empty">Nenhuma lição. Adicione a primeira!</p>';return}
  c.innerHTML=ls.map(l=>`
    <div class="li">
      <div class="lchk ${l.done?'on':''}" onclick="togLesson('${sid}','${l.id}')"></div>
      <div style="flex:1">
        <div class="l-title" style="${l.done?'text-decoration:line-through;opacity:.5':''}">${esc(l.title)}</div>
        <div class="l-prev">${esc(l.content||'').substring(0,100)}${l.content&&l.content.length>100?'...':''}</div>
      </div>
      <button class="bd bs" onclick="delLesson('${sid}','${l.id}')">✕</button>
    </div>`).join('');
}
function updProg(sid){
  const s=S.subjects.find(x=>x.id===sid);if(!s)return;
  const ls=s.lessons||[];const ts=S.tasks.filter(t=>t.sid===sid);
  let pts=0,tot=0;
  if(ls.length){tot+=ls.length;pts+=ls.filter(l=>l.done).length}
  if(ts.length){tot+=ts.length;pts+=ts.filter(t=>t.done).length}
  s.progress=tot>0?Math.round((pts/tot)*100):0;
  const bar=document.getElementById('sd-bar');const pct=document.getElementById('sd-pct');
  if(bar){bar.style.width=s.progress+'%';pct.textContent=s.progress+'%'}
}

// ════════════════════════════════════════
//  TASKS
// ════════════════════════════════════════
function openAddTaskForSubj(){
  fillSelects();openM('m-task');
  setTimeout(()=>{const el=document.getElementById('mt-subj');if(el&&S.curSubj)el.value=S.curSubj},50);
}
function addTask(){
  const title=document.getElementById('mt-title').value.trim();
  if(!title){toast('Digite o título!','er');return}
  const t={id:uid(),title,desc:document.getElementById('mt-desc').value.trim(),sid:document.getElementById('mt-subj').value,pri:document.getElementById('mt-pri').value,date:document.getElementById('mt-date').value,done:false,doneAt:null,createdAt:Date.now()};
  S.tasks.push(t);save();closeM('m-task');clr(['mt-title','mt-desc','mt-date']);
  document.getElementById('mt-subj').value='';document.getElementById('mt-pri').value='medium';
  if(S.curSubj){updProg(S.curSubj);renderSTasks(S.curSubj)}
  renderTasks();renderDash();updBadge();toast(`Tarefa "${title}" criada!`,'ok');
}
function togTask(id){
  const t=S.tasks.find(x=>x.id===id);if(!t)return;
  t.done=!t.done;t.doneAt=t.done?Date.now():null;
  if(t.sid)updProg(t.sid);
  save();renderTasks();renderDash();updBadge();
  if(S.curSubj)renderSTasks(S.curSubj);
  if(t.done)toast('Tarefa concluída! ✅','ok');
}
function delTask(id){
  const t=S.tasks.find(x=>x.id===id);
  S.tasks=S.tasks.filter(x=>x.id!==id);
  if(t?.sid)updProg(t.sid);
  save();renderTasks();renderDash();updBadge();
  if(S.curSubj)renderSTasks(S.curSubj);
  toast('Tarefa removida.');
}
let curFilt='all';
function filt(f,btn){
  curFilt=f;
  document.querySelectorAll('.fbtn').forEach(b=>b.classList.remove('on'));
  btn.classList.add('on');renderTasks();
}
function renderTasks(){
  const c=document.getElementById('tl');if(!c)return;
  const td=today();let ts=[...S.tasks];
  if(curFilt==='today')ts=ts.filter(t=>t.date===td);
  else if(curFilt==='overdue')ts=ts.filter(t=>!t.done&&t.date&&t.date<td);
  else if(curFilt==='done')ts=ts.filter(t=>t.done);
  ts.sort((a,b)=>{if(a.done!==b.done)return a.done?1:-1;const p={high:0,medium:1,low:2};return(p[a.pri]||1)-(p[b.pri]||1)});
  if(!ts.length){c.innerHTML='<p class="empty">Nenhuma tarefa aqui.</p>';return}
  c.innerHTML=ts.map(t=>taskHTML(t)).join('');
}
function renderSTasks(sid){
  const c=document.getElementById('st-tl');if(!c)return;
  const ts=S.tasks.filter(t=>t.sid===sid);
  if(!ts.length){c.innerHTML='<p class="empty">Sem tarefas para esta matéria.</p>';return}
  c.innerHTML=ts.map(t=>taskHTML(t)).join('');
}
function taskHTML(t){
  const s=S.subjects.find(x=>x.id===t.sid);
  const td=today();const ov=!t.done&&t.date&&t.date<td;
  return`<div class="ti ${t.done?'done':''}" id="ti-${t.id}">
    <div class="tchk ${t.done?'on':''}" onclick="togTask('${t.id}')"></div>
    <div style="flex:1">
      <div class="t-title">${esc(t.title)}</div>
      <div class="t-meta">
        ${s?`<span class="tag" style="background:${s.color}22;color:${s.color}">${s.ico} ${esc(s.name)}</span>`:''}
        <span class="tag tag-${t.pri}">${t.pri==='high'?'🔴 Alta':t.pri==='medium'?'🟡 Média':'🟢 Baixa'}</span>
        ${t.date?`<span class="tag ${ov?'tag-ov':''}">${ov?'⚠️ ':'📅'}${fmtD(t.date)}</span>`:''}
      </div>
    </div>
    <button class="bd bs" onclick="delTask('${t.id}')">✕</button>
  </div>`;
}
function updBadge(){
  const n=S.tasks.filter(t=>!t.done).length;
  const b=document.getElementById('tb');if(b){b.textContent=n;b.classList.toggle('hid',n===0)}
}

// ════════════════════════════════════════
//  ROUTINE
// ════════════════════════════════════════
// ════════════════════════════════════════
//  ROUTINE
// ════════════════════════════════════════
function addBlock(){
  const sid=document.getElementById('mb-subj').value;
  const day=parseInt(document.getElementById('mb-day').value);
  const s=document.getElementById('mb-s').value;
  const e=document.getElementById('mb-e').value;
  if(!sid){toast('Selecione uma matéria.','er');return}
  if(!s||!e){toast('Defina horários.','er');return}
  S.blocks.push({id:uid(),sid,day,start:s,end:e,type:document.getElementById('mb-type').value});
  save();closeM('m-block');renderRoutine();toast('Bloco adicionado!','ok');
}
function delBlock(id){
  S.blocks=S.blocks.filter(b=>b.id!==id);
  delete S.routineChecks[id];
  save();renderRoutine();
}

function togRoutineBlock(id){
  // auto-reset if new day
  checkRoutineDayReset();
  S.routineChecks[id]=!S.routineChecks[id];
  save();renderRoutine();
  if(S.routineChecks[id])toast('Bloco concluído! ✅','ok');
}

function checkRoutineDayReset(){
  const td=today();
  if(S.routineCheckDate && S.routineCheckDate!==td){
    S.routineChecks={};
  }
  S.routineCheckDate=td;
}

function resetRoutineDay(){
  if(!confirm('Resetar todos os checkboxes de hoje?'))return;
  S.routineChecks={};
  S.routineCheckDate=today();
  save();renderRoutine();toast('Checkboxes resetados!');
}

function updRoutineProgress(){
  const tidx=(new Date().getDay()+6)%7;
  const todayBlocks=S.blocks.filter(b=>b.day===tidx);
  const total=todayBlocks.length;
  const done=todayBlocks.filter(b=>S.routineChecks[b.id]).length;
  const pct=total>0?Math.round((done/total)*100):0;
  const fill=document.getElementById('rp-fill');
  const dEl=document.getElementById('rp-done');
  const tEl=document.getElementById('rp-total');
  const pEl=document.getElementById('rp-pct');
  const lEl=document.getElementById('rp-label');
  if(fill)fill.style.width=pct+'%';
  if(dEl)dEl.textContent=done;
  if(tEl)tEl.textContent=total;
  if(pEl)pEl.textContent=pct+'%';
  if(lEl)lEl.textContent=done===total&&total>0?'Tudo concluído hoje! 🎉':`${done} de ${total} blocos concluídos`;
}

function renderRoutine(){
  checkRoutineDayReset();
  const g=document.getElementById('rg');if(!g)return;
  const days=['Segunda','Terça','Quarta','Quinta','Sexta','Sábado','Domingo'];
  const tidx=(new Date().getDay()+6)%7;
  g.innerHTML=days.map((d,i)=>{
    const bs=S.blocks.filter(b=>b.day===i).sort((a,b)=>a.start.localeCompare(b.start));
    const doneCount=bs.filter(b=>S.routineChecks[b.id]).length;
    const pct=bs.length>0?Math.round((doneCount/bs.length)*100):0;
    return`<div class="rd ${i===tidx?'today':''}">
      <div class="rd-label">${d}</div>
      ${bs.length>0?`
        <div class="rd-prog"><div class="rd-prog-fill" style="width:${pct}%"></div></div>
        <div class="rd-count">${doneCount}/${bs.length}</div>
      `:''}
      ${bs.map(b=>{
        const sj=S.subjects.find(s=>s.id===b.sid);
        const c=sj?.color||'#6366f1';
        const tl={study:'Estudo',review:'Revisão',practice:'Prática',exercise:'Exercícios'}[b.type]||b.type;
        const chk=!!S.routineChecks[b.id];
        return`<div class="rblock ${chk?'done-block':''}" style="background:${c}22;border-left:3px solid ${c}">
          <div class="rb-row">
            <div class="rb-chk ${chk?'on':''}" onclick="togRoutineBlock('${b.id}')"></div>
            <div class="rb-info">
              <div class="rblock-time">${b.start}–${b.end}</div>
              <div class="rblock-name ${chk?'done-txt':''}">${sj?sj.ico+' '+esc(sj.name):'?'}</div>
              <div class="rblock-type">${tl}</div>
            </div>
          </div>
          <button class="rb-del" onclick="delBlock('${b.id}')">✕</button>
        </div>`;
      }).join('')}
      ${bs.length===0?`<div style="color:var(--tx3);font-size:.72rem;text-align:center;padding:14px 0;margin-top:auto">Sem blocos</div>`:''}
    </div>`;
  }).join('');
  updRoutineProgress();
}

// ════════════════════════════════════════
//  POMODORO
// ════════════════════════════════════════
let pInt=null,pRun=false,pPhase='focus',pLeft=25*60,pTotal=25*60,pStart=null;
const CIRC=2*Math.PI*85;

function updPSubj(){
  const el=document.getElementById('p-subj');if(!el)return;
  el.innerHTML='<option value="">— Geral —</option>';
  S.subjects.forEach(s=>el.innerHTML+=`<option value="${s.id}">${s.ico} ${s.name}</option>`);
}
function startP(){
  if(pRun){clearInterval(pInt);pRun=false;document.getElementById('p-start').textContent='▶ Continuar';return}
  if(!pStart){
    const fm=parseInt(document.getElementById('p-fm').value)||25;
    pTotal=fm*60;pLeft=fm*60;pPhase='focus';pStart=Date.now();
    document.getElementById('p-lbl').textContent='Foco';
  }
  pRun=true;document.getElementById('p-start').textContent='⏸ Pausar';
  pInt=setInterval(tickP,1000);
}
function tickP(){
  pLeft--;
  if(pLeft<=0){
    clearInterval(pInt);pRun=false;
    if(pPhase==='focus'){
      const fm=parseInt(document.getElementById('p-fm').value)||25;
      const sid=document.getElementById('p-subj').value;
      S.sessions.push({id:uid(),sid,date:today(),minutes:fm,startedAt:pStart,completedAt:Date.now()});
      const di=(new Date().getDay()+6)%7;S.wh[di]=(S.wh[di]||0)+fm/60;
      save();renderPSessions();updChart();renderDash();
      toast('Sessão concluída! 🎉 Hora da pausa.','ok');
      const bm=parseInt(document.getElementById('p-bm').value)||5;
      pPhase='break';pTotal=bm*60;pLeft=bm*60;pStart=null;
      document.getElementById('p-lbl').textContent='Pausa';
      document.getElementById('p-start').textContent='▶ Iniciar Pausa';
    }else{
      toast('Pausa acabou! Bora focar 💪','ok');
      const fm=parseInt(document.getElementById('p-fm').value)||25;
      pPhase='focus';pTotal=fm*60;pLeft=fm*60;
      document.getElementById('p-lbl').textContent='Foco';
      document.getElementById('p-start').textContent='▶ Iniciar';
    }
  }
  renderPTimer();
}
function resetP(){
  clearInterval(pInt);pRun=false;pStart=null;pPhase='focus';
  const fm=parseInt(document.getElementById('p-fm').value)||25;
  pTotal=fm*60;pLeft=fm*60;
  document.getElementById('p-lbl').textContent='Foco';
  document.getElementById('p-start').textContent='▶ Iniciar';
  renderPTimer();
}
function renderPTimer(){
  const m=String(Math.floor(pLeft/60)).padStart(2,'0');
  const s=String(pLeft%60).padStart(2,'0');
  document.getElementById('p-timer').textContent=`${m}:${s}`;
  const pct=1-(pLeft/pTotal);
  const offset=CIRC*(1-pct);
  const r=document.getElementById('r-fill');
  if(r){r.style.strokeDasharray=CIRC;r.style.strokeDashoffset=offset}
}
function renderPSessions(){
  const c=document.getElementById('p-sl');const td=today();
  const ts=S.sessions.filter(s=>s.date===td);
  if(!c)return;
  if(!ts.length){c.innerHTML='<p class="empty">Nenhuma sessão ainda.</p>'}
  else c.innerHTML=ts.map(s=>{
    const sj=S.subjects.find(x=>x.id===s.sid);
    return`<div class="ps-item"><div class="ps-dot"></div><div><div style="font-weight:600">${s.minutes} min de foco</div><div style="color:var(--tx2);font-size:.75rem">${sj?sj.ico+' '+sj.name:'Geral'} · ${fmtT(s.startedAt)}</div></div></div>`;
  }).join('');
  const tot=ts.reduce((a,s)=>a+s.minutes,0);
  const h=Math.floor(tot/60),m=tot%60;
  document.getElementById('ft-t').textContent=`${h}h ${m}m`;
  document.getElementById('ft-s').textContent=ts.length;
}

// ════════════════════════════════════════
//  NOTES
// ════════════════════════════════════════
function openAddNote(forSubj){
  S.editNote=null;clr(['mn-t','mn-c']);
  document.getElementById('mn-title').textContent='Nova Anotação';
  fillSelects();
  if(forSubj&&S.curSubj)setTimeout(()=>{const e=document.getElementById('mn-subj');if(e)e.value=S.curSubj},50);
  openM('m-note');
}
function editN(id){
  const n=S.notes.find(x=>x.id===id);if(!n)return;
  S.editNote=id;fillSelects();
  document.getElementById('mn-title').textContent='Editar Anotação';
  setTimeout(()=>{
    document.getElementById('mn-t').value=n.title;
    document.getElementById('mn-c').value=n.content;
    document.getElementById('mn-subj').value=n.sid||'';
  },50);
  openM('m-note');
}
function saveNote(){
  const t=document.getElementById('mn-t').value.trim();
  if(!t){toast('Digite o título!','er');return}
  const c=document.getElementById('mn-c').value.trim();
  const sid=document.getElementById('mn-subj').value;
  if(S.editNote){
    const n=S.notes.find(x=>x.id===S.editNote);
    if(n){n.title=t;n.content=c;n.sid=sid;n.upd=Date.now()}
  }else{
    S.notes.push({id:uid(),title:t,content:c,sid,created:Date.now(),upd:Date.now()});
  }
  S.editNote=null;save();closeM('m-note');renderNotes();
  if(S.curSubj)renderSNotes(S.curSubj);
  toast('Anotação salva! 📄','ok');
}
function delNote(id){
  if(!confirm('Excluir esta anotação?'))return;
  S.notes=S.notes.filter(n=>n.id!==id);
  if(S.activeNote===id)S.activeNote=null;
  save();renderNotes();if(S.curSubj)renderSNotes(S.curSubj);toast('Anotação excluída.');
}
function renderNotes(){
  fillSelects();
  const q=(document.getElementById('nt-s')?.value||'').toLowerCase();
  const fs=document.getElementById('nt-f')?.value||'';
  let ns=[...S.notes];
  if(q)ns=ns.filter(n=>n.title.toLowerCase().includes(q)||n.content.toLowerCase().includes(q));
  if(fs)ns=ns.filter(n=>n.sid===fs);
  ns.sort((a,b)=>b.upd-a.upd);
  const sb=document.getElementById('nsb');if(!sb)return;
  if(!ns.length){sb.innerHTML='<p class="empty">Sem anotações.</p>'}
  else sb.innerHTML=ns.map(n=>{
    const s=S.subjects.find(x=>x.id===n.sid);
    return`<div class="nsi ${n.id===S.activeNote?'on':''}" onclick="viewNote('${n.id}')">
      <div class="nsi-title">${esc(n.title)}</div>
      <div class="nsi-meta"><span>${s?s.ico+' '+esc(s.name):'Geral'}</span><span>${fmtD2(n.upd)}</span></div>
    </div>`;
  }).join('');
  if(S.activeNote){const n=S.notes.find(x=>x.id===S.activeNote);if(n)showNote(n)}
}
function viewNote(id){
  S.activeNote=id;
  const n=S.notes.find(x=>x.id===id);if(!n)return;
  showNote(n);
  document.querySelectorAll('.nsi').forEach(e=>e.classList.remove('on'));
  document.querySelectorAll('.nsi').forEach(e=>{if(e.getAttribute('onclick')===`viewNote('${id}')`)e.classList.add('on')});
}
function showNote(n){
  const a=document.getElementById('nea');if(!a)return;
  const s=S.subjects.find(x=>x.id===n.sid);
  a.innerHTML=`
    <div class="nvh">
      <div><div class="nvt">${esc(n.title)}</div><div style="font-size:.75rem;color:var(--tx3);margin-top:2px">${s?s.ico+' '+esc(s.name)+' · ':''} ${fmtD2(n.upd)}</div></div>
      <div style="display:flex;gap:7px">
        <button class="bg bs" onclick="editN('${n.id}')">✎ Editar</button>
        <button class="bd bs" onclick="delNote('${n.id}')">✕</button>
      </div>
    </div>
    <div class="nvc">${parseMD(n.content)}</div>`;
}
function parseMD(t){
  if(!t)return'';
  return t.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')
    .replace(/^# (.+)$/gm,'<h2 style="font-family:var(--fh);font-size:1.35rem;margin:12px 0 5px">$1</h2>')
    .replace(/^## (.+)$/gm,'<h3 style="font-family:var(--fh);font-size:1.05rem;margin:9px 0 4px">$1</h3>')
    .replace(/\*\*(.+?)\*\*/g,'<strong>$1</strong>')
    .replace(/\*(.+?)\*/g,'<em>$1</em>')
    .replace(/^- (.+)$/gm,'<li style="margin-left:18px">$1</li>')
    .replace(/\n/g,'<br>');
}
function renderSNotes(sid){
  const c=document.getElementById('st-nl');if(!c)return;
  const ns=S.notes.filter(n=>n.sid===sid).sort((a,b)=>b.upd-a.upd);
  if(!ns.length){c.innerHTML='<p class="empty">Nenhuma anotação para esta matéria.</p>';return}
  c.innerHTML=ns.map(n=>`
    <div class="nsi" style="border:1px solid var(--brd);margin-bottom:7px">
      <div style="display:flex;justify-content:space-between;align-items:center">
        <div class="nsi-title">${esc(n.title)}</div>
        <div style="display:flex;gap:5px"><button class="bg bs" onclick="editN('${n.id}')">✎</button><button class="bd bs" onclick="delNote('${n.id}')">✕</button></div>
      </div>
      <div style="font-size:.8rem;color:var(--tx2);margin-top:5px;line-height:1.5">${esc(n.content||'').substring(0,120)}${n.content?.length>120?'...':''}</div>
    </div>`).join('');
}
function fmtN(cmd){
  const ta=document.getElementById('mn-c');if(!ta)return;
  const s=ta.selectionStart,e=ta.selectionEnd,sel=ta.value.substring(s,e);
  const w=cmd==='bold'?`**${sel||'texto'}**`:`*${sel||'texto'}*`;
  ta.value=ta.value.substring(0,s)+w+ta.value.substring(e);
}
function insL(){const ta=document.getElementById('mn-c');if(!ta)return;const p=ta.selectionStart;ta.value=ta.value.substring(0,p)+'\n- Item 1\n- Item 2\n- Item 3\n'+ta.value.substring(p)}
function insH(){const ta=document.getElementById('mn-c');if(!ta)return;const p=ta.selectionStart;ta.value=ta.value.substring(0,p)+'# Título\n'+ta.value.substring(p)}

// ════════════════════════════════════════
//  EXERCISES
// ════════════════════════════════════════
function fillExLS(sid){
  const s=S.subjects.find(x=>x.id===sid);
  const el=document.getElementById('ex-ls');if(!el)return;
  el.innerHTML='<option value="">Todas as lições</option>';
  (s?.lessons||[]).forEach(l=>el.innerHTML+=`<option value="${l.id}">${esc(l.title)}</option>`);
}
function genEx(){
  const s=S.subjects.find(x=>x.id===S.curSubj);if(!s){toast('Nenhuma matéria selecionada.','er');return}
  const lid=document.getElementById('ex-ls')?.value;
  const ls=lid?(s.lessons||[]).filter(l=>l.id===lid):(s.lessons||[]);
  if(!ls.length){toast('Adicione lições primeiro!','er');return}
  const exs=buildExs(s.name,ls);
  renderExDOM(exs,'ex-cont');
}
function updGExSel(){
  const el=document.getElementById('gex-s');if(!el)return;
  el.innerHTML='<option value="">Selecionar matéria...</option>';
  S.subjects.forEach(s=>el.innerHTML+=`<option value="${s.id}">${s.ico} ${s.name}</option>`);
}
function updGexL(){
  const sid=document.getElementById('gex-s').value;
  const s=S.subjects.find(x=>x.id===sid);
  const el=document.getElementById('gex-l');if(!el)return;
  el.innerHTML='<option value="">Todas as lições</option>';
  (s?.lessons||[]).forEach(l=>el.innerHTML+=`<option value="${l.id}">${esc(l.title)}</option>`);
}
function genGEx(){
  const sid=document.getElementById('gex-s').value;
  if(!sid){toast('Selecione uma matéria.','er');return}
  const s=S.subjects.find(x=>x.id===sid);if(!s)return;
  const lid=document.getElementById('gex-l').value;
  const ls=lid?(s.lessons||[]).filter(l=>l.id===lid):(s.lessons||[]);
  if(!ls.length){toast('Esta matéria não tem lições.','er');return}
  const exs=buildExs(s.name,ls);renderExDOM(exs,'gex-cont');
}
function buildExs(subj,lessons){
  const exs=[];
  lessons.forEach(l=>{
    const lines=(l.content||'').split('\n').map(x=>x.replace(/^[-*•]\s*/,'').trim()).filter(x=>x.length>2);
    const topics=lines.length?lines:[l.title];
    topics.forEach(tp=>{exs.push(mkMCQ(subj,l.title,tp));exs.push(mkTF(subj,l.title,tp))});
    exs.push(mkOpen(subj,l.title,topics[0]||l.title));
  });
  return shuf(exs).slice(0,8);
}
function mkMCQ(subj,lesson,topic){
  const tpls=[
    {q:`Qual alternativa descreve corretamente "${topic}" em ${subj}?`,c:`"${topic}" é um elemento fundamental abordado na lição "${lesson}" de ${subj}.`,ws:[`"${topic}" não tem nenhuma relação com ${subj}.`,`"${topic}" é um conceito obsoleto desconsiderado em ${subj}.`,`"${topic}" pertence exclusivamente a outra área de conhecimento.`]},
    {q:`Sobre "${topic}" (lição: ${lesson}), o que está correto?`,c:`"${topic}" faz parte do conteúdo principal de ${subj}.`,ws:[`"${topic}" contradiz os fundamentos de ${subj}.`,`"${topic}" é apenas um sinônimo sem significado próprio.`,`"${topic}" é irrelevante para quem estuda ${subj}.`]},
  ];
  const tpl=tpls[Math.floor(Math.random()*tpls.length)];
  const opts=shuf([tpl.c,...tpl.ws]);
  return{type:'mc',question:tpl.q,options:opts,correct:opts.indexOf(tpl.c),lesson};
}
function mkTF(subj,lesson,topic){
  const isT=Math.random()>.5;
  const trues=[`"${topic}" é um dos tópicos da lição "${lesson}" em ${subj}.`,`Compreender "${topic}" é essencial para dominar ${subj}.`];
  const falses=[`"${topic}" não possui nenhuma relação com ${subj}.`,`"${topic}" deve ser ignorado ao estudar ${subj}.`];
  const stmt=isT?trues[Math.floor(Math.random()*trues.length)]:falses[Math.floor(Math.random()*falses.length)];
  return{type:'tf',question:`Verdadeiro ou Falso: ${stmt}`,options:['Verdadeiro','Falso'],correct:isT?0:1,lesson};
}
function mkOpen(subj,lesson,topic){
  const ps=[`Explique com suas palavras o que é "${topic}" em ${subj}.`,`Como o conceito de "${topic}" se aplica na prática em ${subj}?`,`Faça um resumo da lição "${lesson}" destacando "${topic}".`];
  return{type:'open',question:ps[Math.floor(Math.random()*ps.length)],hint:`Dica: revise "${topic}" na lição "${lesson}".`,lesson};
}
function renderExDOM(exs,cid){
  const c=document.getElementById(cid);if(!c)return;
  if(!exs.length){c.innerHTML='<p class="empty">Nenhum exercício gerado.</p>';return}
  const eid='ex_'+uid();
  c.innerHTML=`
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;flex-wrap:wrap;gap:8px">
      <p style="color:var(--tx2);font-size:.88rem">${exs.length} exercícios</p>
    </div>
    ${exs.map((ex,i)=>exHTML(ex,i,eid)).join('')}
    <button class="bp lg" onclick="checkAll('${eid}',${exs.length})" style="margin-top:6px">✓ Verificar Respostas</button>
    <div id="${eid}-score" style="display:none" class="score-card" style="margin-top:14px"></div>`;
  window[eid]=exs;
}
function exHTML(ex,i,eid){
  const tb={mc:'Múltipla Escolha',tf:'Verdadeiro/Falso',open:'Dissertativa'}[ex.type];
  const tc={mc:'emc',tf:'etf',open:'eop'}[ex.type];
  const body=(ex.type==='mc'||ex.type==='tf')
    ?`<div class="ex-opts">${ex.options.map((o,oi)=>`<button class="ex-opt" id="${eid}-o-${i}-${oi}" onclick="selOpt('${eid}',${i},${oi})">${esc(o)}</button>`).join('')}</div>`
    :`<textarea class="ex-oi" id="${eid}-oi-${i}" placeholder="Escreva sua resposta..."></textarea><div id="${eid}-hint-${i}" style="display:none;margin-top:7px;color:var(--tx2);font-size:.8rem">💡 ${esc(ex.hint||'')}</div>`;
  return`<div class="excard" id="${eid}-c-${i}">
    <div class="ex-num">Exercício ${i+1} · ${esc(ex.lesson)}</div>
    <span class="ex-badge ${tc}">${tb}</span>
    <div class="ex-q">${esc(ex.question)}</div>
    ${body}
    <div class="ex-fb" id="${eid}-fb-${i}" style="display:none"></div>
  </div>`;
}
function selOpt(eid,ei,oi){
  const exs=window[eid];if(!exs)return;
  exs[ei].options.forEach((_,x)=>{
    const b=document.getElementById(`${eid}-o-${ei}-${x}`);
    if(b){b.style.borderColor='';b.style.background=''}
  });
  const b=document.getElementById(`${eid}-o-${ei}-${oi}`);
  if(b){b.style.borderColor='var(--acc)';b.style.background='var(--acc-g)'}
  exs[ei]._sel=oi;
}
function checkAll(eid,total){
  const exs=window[eid];if(!exs)return;
  let ok=0;
  exs.forEach((ex,i)=>{
    const fb=document.getElementById(`${eid}-fb-${i}`);if(!fb)return;
    if(ex.type==='open'){
      const v=document.getElementById(`${eid}-oi-${i}`)?.value.trim();
      fb.style.display='block';
      if(v&&v.length>8){ok++;fb.className='ex-fb ok';fb.textContent='✅ Resposta registrada!';const h=document.getElementById(`${eid}-hint-${i}`);if(h)h.style.display='block'}
      else{fb.className='ex-fb no';fb.textContent='⚠️ Escreva pelo menos uma frase.'}
      return;
    }
    const sel=ex._sel;
    fb.style.display='block';
    if(sel===undefined||sel===null){fb.className='ex-fb no';fb.textContent='⚠️ Não respondida.';return}
    const isCk=sel===ex.correct;if(isCk)ok++;
    ex.options.forEach((_,oi)=>{
      const b=document.getElementById(`${eid}-o-${i}-${oi}`);if(!b)return;
      b.disabled=true;
      if(oi===ex.correct)b.classList.add('ok');
      else if(oi===sel&&!isCk)b.classList.add('no');
    });
    fb.className=`ex-fb ${isCk?'ok':'no'}`;
    fb.textContent=isCk?'✅ Correto!':'❌ Incorreto. Resposta: "'+esc(ex.options[ex.correct])+'"';
  });
  const pct=Math.round((ok/total)*100);
  const em=pct>=80?'🏆':pct>=60?'👍':'📚';
  const sc=document.getElementById(`${eid}-score`);
  if(sc){sc.style.display='block';sc.innerHTML=`<div style="font-size:2rem">${em}</div><div class="score-v">${pct}%</div><div style="color:var(--tx2);font-size:.85rem">${ok}/${total} corretas</div>`}
  toast(`${pct}% (${ok}/${total}) ${em}`,pct>=60?'ok':'');
}

// ════════════════════════════════════════
//  AI PLAN
// ════════════════════════════════════════
function genPlan(){
  const sn=document.getElementById('ai-s').value.trim();
  const go=document.getElementById('ai-g').value.trim();
  if(!sn){toast('Digite a matéria.','er');return}
  if(!go){toast('Digite o objetivo.','er');return}
  const hd=parseInt(document.getElementById('ai-h').value)||2;
  const wk=parseInt(document.getElementById('ai-w').value)||4;
  const lv=document.getElementById('ai-lv').value;
  const plan=mkPlan(sn,go,hd,wk,lv);
  showPlan(plan,sn,go,hd,wk,lv);
}
function mkPlan(subj,goal,hd,wk,lv){
  const phases={iniciante:['Fundamentos','Conceitos essenciais','Prática guiada','Revisão e aplicação'],intermediario:['Revisão','Técnicas avançadas','Projetos práticos','Aperfeiçoamento'],avancado:['Especialização','Projetos complexos','Estudo de casos','Masterização']};
  const ph=phases[lv]||phases.iniciante;
  const wpph=Math.max(1,Math.floor(wk/ph.length));
  const days=['Segunda','Terça','Quarta','Quinta','Sexta','Sábado','Domingo'];
  const plan=[];let wn=1;
  ph.forEach((phase,pi)=>{
    const nw=pi===ph.length-1?wk-wn+1:wpph;
    for(let w=0;w<nw;w++){
      const ds=days.map((d,di)=>{
        if(di>=5&&hd<3)return{day:d,tasks:['Descanso / revisão leve']};
        const tpls=['Teoria e conceitos','Exercícios práticos','Revisão do conteúdo','Projeto aplicado'];
        const ts=[];for(let i=0;i<Math.min(hd,3);i++)ts.push(`${tpls[(di+i)%tpls.length]} — ${subj} (1h)`);
        return{day:d,tasks:ts};
      });
      plan.push({week:wn++,phase,days:ds});
    }
  });
  return plan;
}
function showPlan(plan,sn,go,hd,wk,lv){
  const c=document.getElementById('ai-res');if(!c)return;
  const tot=hd*7*wk;
  c.innerHTML=`
    <div style="margin-bottom:18px">
      <h3 style="font-family:var(--fh);font-size:1.15rem;font-weight:800;margin-bottom:6px">📋 ${esc(sn)}</h3>
      <p style="color:var(--tx2);font-size:.85rem">Objetivo: ${esc(go)} · ${wk} semanas · ~${tot}h total · Nível ${lv}</p>
    </div>
    <div style="max-height:460px;overflow-y:auto;padding-right:4px">
      ${plan.map(w=>`<div class="pw">
        <div class="pw-t">Semana ${w.week} — ${esc(w.phase)}</div>
        ${w.days.map(d=>`<div class="pd"><div class="pd-l">${d.day}</div><div class="pd-t">${d.tasks.map(t=>'• '+esc(t)).join('<br>')}</div></div>`).join('')}
      </div>`).join('')}
    </div>
    <button class="bp full" style="margin-top:14px" onclick="applyPlan('${esc(sn)}','${lv}',${wk},${hd})">✅ Aplicar ao Sistema</button>`;
  toast('Plano gerado! 🧠','ok');
}
function applyPlan(sn,lv,wk,hd){
  let s=S.subjects.find(x=>x.name.toLowerCase()===sn.toLowerCase());
  if(!s){
    s={id:uid(),name:sn,ico:'🎯',color:'#6366f1',desc:`Plano IA — ${lv}`,progress:0,lessons:[],createdAt:Date.now()};
    S.subjects.push(s);
  }
  const phases={iniciante:['Fundamentos','Conceitos essenciais','Prática guiada','Revisão e aplicação'],intermediario:['Revisão','Técnicas avançadas','Projetos práticos','Aperfeiçoamento'],avancado:['Especialização','Projetos complexos','Estudo de casos','Masterização']};
  const ph=phases[lv]||phases.iniciante;
  const ex=s.lessons.map(l=>l.title);
  ph.forEach(p=>{
    if(!ex.includes(p))s.lessons.push({id:uid(),title:p,content:`- Tópico 1\n- Tópico 2\n- Tópico 3`,done:false,createdAt:Date.now()});
  });
  const td=new Date();
  ph.forEach((p,i)=>{
    const dl=new Date(td);dl.setDate(td.getDate()+(i+1)*Math.ceil(wk/ph.length)*7);
    S.tasks.push({id:uid(),title:`${sn}: Concluir ${p}`,desc:'Fase do plano de estudos',sid:s.id,pri:i===0?'high':'medium',date:dl.toISOString().split('T')[0],done:false,createdAt:Date.now()});
  });
  for(let d=0;d<5;d++){
    S.blocks.push({id:uid(),sid:s.id,day:d,start:'08:00',end:`${8+Math.min(hd,2)}:00`,type:'study'});
  }
  updProg(s.id);save();renderAll();
  toast(`Plano "${sn}" aplicado! Acesse Matérias. 🎉`,'ok');nav('subjects');
}

// ════════════════════════════════════════
//  DASHBOARD
// ════════════════════════════════════════
function renderDash(){
  const td=today();
  const ts=S.sessions.filter(s=>s.date===td);
  const tot=ts.reduce((a,s)=>a+s.minutes,0);
  const h=Math.floor(tot/60),m=tot%60;
  document.getElementById('s-h').textContent=`${h}h ${m}m`;
  const done=S.tasks.filter(t=>t.done&&t.doneAt&&new Date(t.doneAt).toDateString()===new Date().toDateString()).length;
  document.getElementById('s-td').textContent=done;
  const avg=S.subjects.length?Math.round(S.subjects.reduce((a,s)=>a+s.progress,0)/S.subjects.length):0;
  document.getElementById('s-pg').textContent=avg+'%';
  document.getElementById('s-sb').textContent=S.subjects.length;
  const pl=document.getElementById('d-prog');
  if(pl){
    if(!S.subjects.length)pl.innerHTML='<p class="empty">Nenhuma matéria.</p>';
    else pl.innerHTML=S.subjects.map(s=>`<div class="spi"><div class="spt"><span class="spn">${s.ico} ${esc(s.name)}</span><span style="font-size:.78rem;color:var(--tx2)">${s.progress}%</span></div><div class="pb-track"><div class="pb-fill" style="width:${s.progress}%;background:${s.color}"></div></div></div>`).join('');
  }
  const tl=document.getElementById('d-tasks');
  if(tl){
    const tt=S.tasks.filter(t=>t.date===td&&!t.done).slice(0,5);
    if(!tt.length)tl.innerHTML='<p class="empty">Sem tarefas para hoje! 🎉</p>';
    else tl.innerHTML=tt.map(t=>`<div style="display:flex;align-items:center;gap:9px;padding:7px 0;border-bottom:1px solid var(--brd)"><div class="tchk" onclick="togTask('${t.id}')"></div><span style="font-size:.88rem;flex:1">${esc(t.title)}</span><span class="tag tag-${t.pri}">${t.pri==='high'?'🔴':t.pri==='medium'?'🟡':'🟢'}</span></div>`).join('');
  }
}

// ════════════════════════════════════════
//  CHART
// ════════════════════════════════════════
let wChart=null;
function initChart(){
  const ctx=document.getElementById('wChart');if(!ctx)return;
  wChart=new Chart(ctx,{
    type:'bar',
    data:{labels:['Seg','Ter','Qua','Qui','Sex','Sáb','Dom'],datasets:[{label:'Horas',data:S.wh.map(h=>Math.round(h*10)/10),backgroundColor:'rgba(124,106,247,.5)',borderColor:'#7c6af7',borderWidth:2,borderRadius:6}]},
    options:{responsive:true,maintainAspectRatio:false,plugins:{legend:{display:false}},scales:{x:{grid:{color:'rgba(255,255,255,.05)'},ticks:{color:'#9ba3c8',font:{size:11}}},y:{grid:{color:'rgba(255,255,255,.05)'},ticks:{color:'#9ba3c8',font:{size:11}},min:0}}}
  });
}
function updChart(){if(!wChart)return;wChart.data.datasets[0].data=S.wh.map(h=>Math.round(h*10)/10);wChart.update()}
