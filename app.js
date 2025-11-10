// ===== Helpers & Router =====
const $ = (s,o=document)=> o.querySelector(s);
const $$ = (s,o=document)=> [...o.querySelectorAll(s)];
function showView(id){
  $$('.view').forEach(v=> v.classList.toggle('active', v.id===id));
  $$('[data-view]').forEach(a=> a.classList.toggle('active', a.dataset.view===id));
  history.replaceState({}, '', '#'+id);
}
document.addEventListener('click', (e)=>{
  const a = e.target.closest('[data-view]'); if(a){ e.preventDefault(); showView(a.dataset.view); return; }
  const j = e.target.closest('[data-jump],[data-view-link]'); if(j){ e.preventDefault(); showView(j.dataset.jump||j.dataset.viewLink); }
});
// Theme (single toggle)
(function(){
  const root = document.documentElement;
  const apply = ()=> root.classList.toggle('dark', (localStorage.getItem('theme')||'light')==='dark');
  apply();
  $('#themeBtn')?.addEventListener('click', ()=>{ const cur=localStorage.getItem('theme')||'light'; localStorage.setItem('theme', cur==='light'?'dark':'light'); apply(); });
})();

// ===== Auth mock =====
const dlgLogin = $('#dlgLogin');
$('#loginBtn')?.addEventListener('click', ()=> dlgLogin.showModal());
$('#doLogin')?.addEventListener('click', (e)=>{
  e.preventDefault();
  const u = $('#loginUser').value.trim();
  const p = $('#loginPass').value.trim();
  if(!u || !p){ alert('Completa usuario y contraseña'); return; }
  $('#userMenu').classList.remove('hidden');
  $('#loginBtn').classList.add('hidden');
  $('#userName').textContent = u;
  dlgLogin.close();
});
$('#logoutBtn')?.addEventListener('click', ()=>{
  $('#userMenu').classList.add('hidden'); $('#loginBtn').classList.remove('hidden');
});

// ===== Perfil & HL =====
const perfilKey='unab_perfil';
function loadPerfil(){
  const p = JSON.parse(localStorage.getItem(perfilKey)||'{}');
  $('#pNombre').value = p.nombre||'';
  $('#pCorreo').value = p.correo||'';
  $('#pPrograma').value = p.programa||'sistemas';
  $('#pMetaHL').value = p.metaHL||27;
  $('#hlGoal').textContent = p.metaHL||27;
}
function savePerfil(){
  const p = {
    nombre: $('#pNombre').value.trim(),
    correo: $('#pCorreo').value.trim(),
    programa: $('#pPrograma').value,
    metaHL: Number($('#pMetaHL').value||27)
  };
  localStorage.setItem(perfilKey, JSON.stringify(p));
  $('#hlGoal').textContent = p.metaHL;
  updateDashboard();
}
$('#btnGuardarPerfil')?.addEventListener('click', savePerfil);

// ===== Eventos =====
const eventosData = [
  {id:1, nombre:'InGeniotic - Taller IA', tipo:'InGeniotic', hl:2, fecha:'2025-09-10', lugar:'Auditorio A'},
  {id:2, nombre:'UNAB Fest - Voluntariado', tipo:'UNAB Fest', hl:4, fecha:'2025-10-05', lugar:'Campus El Jardín'},
  {id:3, nombre:'Semana de Ingeniería - Charla DevOps', tipo:'Semana de Ingeniería', hl:2, fecha:'2025-11-15', lugar:'Aula Magna'},
  {id:4, nombre:'Ulibro - Panel de autores', tipo:'Ulibro', hl:1, fecha:'2025-08-22', lugar:'Stand 12'},
  {id:5, nombre:'Vacaciones - Ruta ambiental', tipo:'Vacaciones', hl:3, fecha:'2025-12-08', lugar:'Parque UIS'}
];
const evRegKey='unab_eventos_reg';

function toggleEvento(id){
  let regs = JSON.parse(localStorage.getItem(evRegKey)||'[]');
  regs = regs.includes(id) ? regs.filter(x=>x!==id) : [...regs, id];
  localStorage.setItem(evRegKey, JSON.stringify(regs));
  renderEventos();
}

function renderEventos(){
  const q = ($('#qEventos')?.value||'').toLowerCase();
  const ft = ($('#filtroTipo')?.value||'todos');
  const cont = $('#listaEventos'); if(!cont) return;
  const regs = JSON.parse(localStorage.getItem(evRegKey)||'[]');
  cont.innerHTML='';
  eventosData
    .filter(e=> (ft==='todos' || e.tipo===ft) && e.nombre.toLowerCase().includes(q))
    .forEach(e=>{
      const reg = regs.includes(e.id);
      const item = document.createElement('div');
      item.className = 'card event';
      item.innerHTML = `
        <header>
          <div><strong>${e.nombre}</strong> <span class="tag">${e.tipo}</span></div>
          <span class="tag">${e.hl} HL</span>
        </header>
        <div class="muted">${e.fecha} • ${e.lugar}</div>
        <div class="row">
          <button class="${reg?'':'primary'} small" data-ev="${e.id}">${reg?'Quitar':'Registrar'}</button>
        </div>`;
      cont.appendChild(item);
    });
  $$('[data-ev]').forEach(b=> b.addEventListener('click', ()=> toggleEvento(Number(b.dataset.ev)) ));
  renderMisEventos();
  updateHL();
}
function renderMisEventos(){
  const cont = $('#misEventos'); if(!cont) return;
  cont.innerHTML='';
  const regs = JSON.parse(localStorage.getItem(evRegKey)||'[]');
  const list = eventosData.filter(e=> regs.includes(e.id));
  list.forEach(e=>{
    const div = document.createElement('div');
    div.className='card';
    div.innerHTML = `<strong>${e.nombre}</strong><div class="muted">${e.tipo} • ${e.hl} HL</div>`;
    cont.appendChild(div);
  });
  $('#evRegistrados').textContent = list.length;
}
$('#qEventos')?.addEventListener('input', renderEventos);
$('#filtroTipo')?.addEventListener('change', renderEventos);

// ===== HL Dashboard =====
function updateHL(){
  const regs = JSON.parse(localStorage.getItem(evRegKey)||'[]');
  const suma = eventosData.filter(e=> regs.includes(e.id)).reduce((a,e)=>a+e.hl,0);
  $('#hlAcum').textContent = suma;
  const meta = Number($('#pMetaHL').value||27);
  $('#hlRest').textContent = Math.max(0, meta - suma);
  $('#hlDisponibles').textContent = suma;
  $('#hlMeta').textContent = 'Meta: ' + meta;
}
function updateDashboard(){
  updateHL();
  // clases semana = cantidad de bloques en horario
  const n = (JSON.parse(localStorage.getItem('unab_horario_slots')||'[]')||[]).length;
  $('#clasesSemana').textContent = n;
}

// ===== Materias =====
const catalogoProgramas = {
  sistemas: [
    {sem:1, nombre:'Cálculo Diferencial', creditos:4},
    {sem:1, nombre:'Expresión', creditos:4},
    {sem:1, nombre:'Fundamentos de Programación', creditos:3},
    {sem:1, nombre:'Seminario de Ingeniería I', creditos:2},
    {sem:1, nombre:'Álgebra Lineal', creditos:3},
    {sem:2, nombre:'Cálculo Integral', creditos:4},
    {sem:2, nombre:'Diseño de Interfaces de Usuario', creditos:3},
    {sem:2, nombre:'Identidad', creditos:3},
    {sem:2, nombre:'Laboratorio de Mecánica', creditos:0},
    {sem:2, nombre:'Mecánica y Laboratorio', creditos:3},
    {sem:2, nombre:'Programación de Computadores', creditos:3},
    {sem:2, nombre:'Taller de Deportes, Recreación y Cultura', creditos:1},
    {sem:2, nombre:'Taller de Desarrollo Humano', creditos:1},
    {sem:3, nombre:'Creatividad', creditos:3},
    {sem:3, nombre:'Cálculo en Varias Variables', creditos:3},
    {sem:3, nombre:'Electromagnetismo y Laboratorio', creditos:3},
    {sem:3, nombre:'Estructura de Datos y Análisis de Algoritmos', creditos:3},
    {sem:3, nombre:'Matemáticas Computacionales', creditos:3},
    {sem:3, nombre:'Seminario de Ingeniería II', creditos:2},
    {sem:4, nombre:'Base de Datos I', creditos:3},
    {sem:4, nombre:'Desarrollo Multimedia', creditos:3},
    {sem:4, nombre:'Ecuaciones Diferenciales', creditos:3},
    {sem:4, nombre:'Estadística General', creditos:3},
    {sem:4, nombre:'Inteligencia Artificial', creditos:3},
    {sem:4, nombre:'Tecnologías Móviles', creditos:3},
    {sem:5, nombre:'Actividades Libres de Recreación, Deporte y Cultura y de Desarrollo Humano', creditos:2},
    {sem:5, nombre:'Arquitectura de Software', creditos:3},
    {sem:5, nombre:'Base de Datos II', creditos:3},
    {sem:5, nombre:'Electiva de Profundización', creditos:3},
    {sem:5, nombre:'Infraestructura Tecnológica', creditos:3},
    {sem:5, nombre:'Ingeniería de Software I', creditos:3},
    {sem:6, nombre:'Ciencias de Datos', creditos:3},
    {sem:6, nombre:'Electiva de Profundización', creditos:3},
    {sem:6, nombre:'Ética de la Ingeniería de Sistemas', creditos:2},
    {sem:6, nombre:'Ingeniería de Software II', creditos:3},
    {sem:6, nombre:'Internet de las Cosas', creditos:3},
    {sem:6, nombre:'Teoría de Sistemas y Organizaciones', creditos:3},
    {sem:7, nombre:'Ciberseguridad', creditos:3},
    {sem:7, nombre:'Electiva Sociohumanística', creditos:3},
    {sem:7, nombre:'Electiva de Contexto', creditos:3},
    {sem:7, nombre:'Electiva de Profundización', creditos:3},
    {sem:7, nombre:'Investigación de Operaciones I', creditos:3},
    {sem:7, nombre:'Proyecto en Ingeniería de Sistemas I', creditos:2},
    {sem:8, nombre:'Dinámica de Sistemas', creditos:3},
    {sem:8, nombre:'Electiva Sociohumanística', creditos:3},
    {sem:8, nombre:'Electiva de Profundización', creditos:3},
    {sem:8, nombre:'Investigación de Operaciones II', creditos:3},
    {sem:8, nombre:'Proyecto en Ingeniería de Sistemas II', creditos:4},
    {sem:9, nombre:'Electiva de Contexto', creditos:3},
    {sem:9, nombre:'Práctica en Ingeniería de Sistemas', creditos:12},
  ]
};
const materiasSelKey='unab_materias_sel';
function getPlanSel(){ return JSON.parse(localStorage.getItem(materiasSelKey)||'[]') }
function setPlanSel(a){ localStorage.setItem(materiasSelKey, JSON.stringify(a)); }

function renderMaterias(){
  const prog = $('#selPrograma')?.value || 'sistemas';
  const sem  = $('#selSemestre')?.value || 'todos';
  const q    = ($('#txtBuscarMateria')?.value||'').toLowerCase();
  let list = catalogoProgramas[prog]||[];
  if(sem!=='todos') list = list.filter(x=> String(x.sem)===sem);
  if(q) list = list.filter(x=> x.nombre.toLowerCase().includes(q));

  const cont = $('#listaMaterias'); if(!cont) return; cont.innerHTML='';
  list.forEach(m=>{
    const div = document.createElement('div'); div.className='card';
    div.innerHTML = `<header class="row-between"><strong>${m.nombre}</strong><span class="tag">Sem ${m.sem} • ${m.creditos} cr</span></header>
      <div class="row">
        <button class="primary small" data-add="${m.nombre}:${m.creditos}">Seleccionar</button>
        <button class="small" data-add-hr="${m.nombre}:${m.creditos}">Agregar al horario…</button>
      </div>`;
    cont.appendChild(div);
  });
  $$('[data-add]').forEach(b=> b.addEventListener('click', ()=>{
    const [nombre, creditos] = b.dataset.add.split(':');
    const plan = getPlanSel(); if(plan.some(x=> x.nombre===nombre)) return;
    plan.push({nombre, creditos:Number(creditos)}); setPlanSel(plan); renderPlan();
  }));
  $$('[data-add-hr]').forEach(b=> b.addEventListener('click', ()=>{
    const [nombre] = b.dataset.addHr.split(':');
    const dia = Number(prompt('Día (Lunes=1 ... Sábado=6):','1')); if(!dia) return;
    const start = Number(prompt('Inicio (hora 24h):','7')); if(!start) return;
    const dur = Number(prompt('Duración (h):','2')); if(!dur) return;
    addSlotSafe({nombre, dia, start, dur, aula:''}); showView('horario');
  }));
}
function renderPlan(){
  const cont = $('#miPlan'); if(!cont) return; cont.innerHTML='';
  const plan = getPlanSel();
  if(!plan.length){ cont.innerHTML='<span class="muted">Aún no seleccionas materias.</span>'; return; }
  plan.forEach(m=>{
    const chip = document.createElement('span'); chip.className='chip';
    chip.innerHTML = `${m.nombre} • ${m.creditos} cr <button class="ghost small" data-rm="${m.nombre}">✕</button>`;
    cont.appendChild(chip);
  });
  $$('[data-rm]').forEach(b=> b.addEventListener('click', ()=>{
    const plan = getPlanSel().filter(x=> x.nombre!==b.dataset.rm); setPlanSel(plan); renderPlan();
  }));
}

// ===== Horario (grid con DnD, resize y choques) =====
const horarioKey = 'unab_horario_slots';
const HOUR_PX = 48;
function getSlots(){ return JSON.parse(localStorage.getItem(horarioKey)||'[]') }
function setSlots(arr){ localStorage.setItem(horarioKey, JSON.stringify(arr)); renderSlots(); updateDashboard(); }
function overlap(a,b){ if(a.dia!==b.dia) return false; const a1=a.start,a2=a.start+a.dur,b1=b.start,b2=b.start+b.dur; return a1<b2 && b1<a2; }
function isValidPlacement(dia,start,dur,ignore=-1){ const s=getSlots(); const cand={dia,start,dur}; for(let i=0;i<s.length;i++){ if(i===ignore)continue; if(overlap(cand,s[i])) return false;} return true; }
function addSlotSafe(o){ if(!isValidPlacement(o.dia,o.start,o.dur)){ alert('Choque de horario'); return false;} const s=getSlots(); s.push(o); setSlots(s); return true; }

function drawWeeklyGrid(){
  const W = $('#weeklyGrid'); if(!W) return;
  const start = Math.min(22, Math.max(6, Number($('#gridStart').value||7)));
  const end   = Math.min(23, Math.max(start+1, Number($('#gridEnd').value||21)));
  W.innerHTML='';
  const days = ['','Lunes','Martes','Miércoles','Jueves','Viernes','Sábado'];
  for(let c=0;c<7;c++){ const cell = document.createElement('div'); cell.className='cell header'; cell.textContent=days[c]; W.appendChild(cell); }
  for(let h=start;h<end;h++){
    const t = document.createElement('div'); t.className='cell time'; t.textContent = String(h).padStart(2,'0')+':00'; W.appendChild(t);
    for(let d=1; d<=6; d++){ const c=document.createElement('div'); c.className='cell'; c.dataset.day=d; c.dataset.hour=h; W.appendChild(c); }
  }
  renderSlots();
}
function renderSlots(){
  const W=$('#weeklyGrid'); if(!W) return;
  $$('.slot',W).forEach(s=> s.remove());
  const slots = getSlots();
  slots.forEach((s, idx)=>{
    const startCell = $(`.cell[data-day="${s.dia}"][data-hour="${s.start}"]`, W);
    if(!startCell) return;
    const el = document.createElement('div'); el.className='slot';
    el.style.height = (s.dur*HOUR_PX - 6) + 'px';
    el.innerHTML = `<div class="title">${s.nombre}</div><div class="meta">${['','Lun','Mar','Mié','Jue','Vie','Sáb'][s.dia]} ${String(s.start).padStart(2,'0')}:00 • ${s.dur}h</div><span class="remove" title="Eliminar">✕</span><div class="resize"></div>`;
    el.querySelector('.remove').addEventListener('click', ()=>{ const a=getSlots(); a.splice(idx,1); setSlots(a); });
    startCell.appendChild(el);
  });
  enableDragOnSlots();
  enableResizeOnSlots();
}

function cellFromPoint(x,y){ const el = document.elementFromPoint(x,y); return el?.closest?.('.cell')||null; }
function enableDragOnSlots(){
  $$('.slot').forEach((slotEl, idx)=>{
    let dragging=false, hint=null;
    slotEl.addEventListener('mousedown', (e)=>{
      if(e.target.closest('.remove')||e.target.closest('.resize')) return;
      dragging=true; slotEl.classList.add('dragging'); document.body.style.userSelect='none';
    });
    document.addEventListener('mousemove', (e)=>{
      if(!dragging) return;
      const cell = cellFromPoint(e.clientX, e.clientY);
      if(hint!==cell){ hint?.classList.remove('drop-hint'); hint=null; }
      if(cell && cell.dataset.day){ hint=cell; hint.classList.add('drop-hint');
        const dia=Number(cell.dataset.day), start=Number(cell.dataset.hour);
        const cur=getSlots()[idx]; const ok=isValidPlacement(dia,start,cur.dur,idx);
        slotEl.classList.toggle('conflict', !ok);
      } else { slotEl.classList.remove('conflict'); }
    });
    document.addEventListener('mouseup', (e)=>{
      if(!dragging) return;
      dragging=false; slotEl.classList.remove('dragging'); slotEl.classList.remove('conflict'); document.body.style.userSelect='';
      hint?.classList.remove('drop-hint'); const cell = cellFromPoint(e.clientX, e.clientY); if(!cell||!cell.dataset.day) return;
      const dia=Number(cell.dataset.day), start=Number(cell.dataset.hour);
      const arr=getSlots(); const cur=arr[idx];
      if(!isValidPlacement(dia,start,cur.dur,idx)){ alert('Choque de horario'); return; }
      arr[idx]={...cur, dia, start}; setSlots(arr);
    });
  });
}
function enableResizeOnSlots(){
  $$('.slot').forEach((slotEl, idx)=>{
    const handle = slotEl.querySelector('.resize'); if(!handle) return;
    let resizing=false, startY=0, originDur=0;
    handle.addEventListener('mousedown', (e)=>{
      e.stopPropagation(); resizing=true; slotEl.classList.add('resizing'); startY=e.clientY; originDur=getSlots()[idx].dur; document.body.style.userSelect='none';
    });
    document.addEventListener('mousemove', (e)=>{
      if(!resizing) return; const dy=e.clientY-startY; const delta=Math.round(dy/HOUR_PX); let newDur=Math.max(1, originDur+delta);
      const cur=getSlots()[idx]; const ok=isValidPlacement(cur.dia,cur.start,newDur,idx); slotEl.classList.toggle('conflict', !ok); slotEl.style.height=(newDur*HOUR_PX-6)+'px';
    });
    document.addEventListener('mouseup', (e)=>{
      if(!resizing) return; resizing=false; slotEl.classList.remove('resizing'); slotEl.classList.remove('conflict'); document.body.style.userSelect='';
      const dy=e.clientY-startY; const delta=Math.round(dy/HOUR_PX); let newDur=Math.max(1, originDur+delta);
      const arr=getSlots(); const cur=arr[idx];
      if(!isValidPlacement(cur.dia,cur.start,newDur,idx)){ slotEl.style.height=(originDur*HOUR_PX-6)+'px'; alert('Choque de horario'); return; }
      arr[idx]={...cur, dur:newDur}; setSlots(arr);
    });
  });
}
// Dbl click create
$('#weeklyGrid')?.addEventListener('dblclick', (e)=>{
  const cell = e.target.closest('.cell'); if(!cell || !cell.dataset.day) return;
  const dia = Number(cell.dataset.day), start = Number(cell.dataset.hour);
  const nombre = prompt('Nombre de la materia/bloque:', 'Clase'); if(!nombre) return;
  const dur = Number(prompt('Duración (h):', '2')||'2');
  addSlotSafe({nombre, dia, start, dur, aula:''});
});

// ===== Boot =====
document.addEventListener('DOMContentLoaded', ()=>{
  loadPerfil();
  renderEventos();
  renderMaterias(); renderPlan();
  drawWeeklyGrid();
  $('#btnRedrawGrid')?.addEventListener('click', drawWeeklyGrid);
  $('#btnClearGrid')?.addEventListener('click', ()=>{ localStorage.removeItem(horarioKey); renderSlots(); updateDashboard(); });
  $('#btnPrintHorario')?.addEventListener('click', ()=> window.print());
  updateDashboard();
});
