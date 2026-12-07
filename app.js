/* منصة دراسة M1 كهروميكانيك — نسخة ثابتة لا تحتاج إلى npm أو خادم محلي */
const app = document.getElementById('app');
const STORAGE_KEY = 'm1em_static_progress_v1';
const CATEGORY_LABELS = {cours:'دروس ومحاضرات',td:'أعمال موجهة TD',tp:'أعمال تطبيقية TP',student:'ملخصات الأساتذة',other:'ملفات متنوعة',exam:'اختبارات'};
let state = {page:'home', subject:null, query:'', category:'all', theme:'light'};
let saved = {done:[], recent:[]};
try { saved = {...saved, ...JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}')}; } catch (_) {}

const esc = (v='') => String(v).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const sizeText = n => n < 1024 ? `${n} بايت` : n < 1048576 ? `${Math.round(n/1024)} كيلوبايت` : `${(n/1048576).toFixed(n<10485760?1:0)} ميغابايت`;
const fileUrl = f => './' + f.path.split('/').map(encodeURIComponent).join('/');
const done = id => saved.done.includes(id);
const save = () => { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(saved)); } catch (_) {} };
const subjectById = id => SUBJECTS.find(s=>s.id===id);
const filesFor = id => FILES.filter(f=>f.subject===id);
const isSummary = f => f.category==='student';
const kindIcon = ext => ({pdf:'▤',docx:'W',pptx:'P',ppt:'P',csv:'▦',py:'</>',txt:'TXT',jpg:'▧',png:'▧',mp4:'▶',mp3:'♫'})[ext] || '↗';
const categoryName = c => CATEGORY_LABELS[c] || 'ملف';

function setPage(page, subject=null) { state.page=page; state.subject=subject; state.category='all'; state.query=''; render(); window.scrollTo({top:0,behavior:'smooth'}); }
function subjectCard(s) {
  const fs=filesFor(s.id), finished=fs.filter(f=>done(f.id)).length, percent=fs.length?Math.round(finished/fs.length*100):0;
  return `<button class="subject-card ${fs.length?'':'empty'}" data-subject="${esc(s.id)}" type="button">
    <span class="subject-symbol">${s.kind==='tp'?'⚙':s.id==='python'?'Py':'▦'}</span>
    <span class="subject-title">${esc(s.name)}</span><span class="subject-official">${esc(s.official)}</span>
    <span class="subject-meta"><span>${fs.length} ملف</span><span>${fs.length?`${finished}/${fs.length} مكتمل`:'لا توجد ملفات بعد'}</span></span>
    <span class="progress-track"><i style="width:${percent}%"></i></span>
  </button>`;
}
function fileCard(f) {
  const subject=subjectById(f.subject);
  return `<article class="file-card">
    <span class="file-icon ext-${esc(f.ext)}">${esc(kindIcon(f.ext))}</span>
    <div class="file-info"><div class="file-title">${esc(f.name)}</div>
      <div class="file-meta"><span>${esc(categoryName(f.category))}</span><span>${esc(f.ext.toUpperCase())}</span><span>${sizeText(f.size)}</span>${state.page==='search'?`<span>${esc(subject?.name||'')}</span>`:''}</div>
    </div>
    <div class="file-actions"><button type="button" class="btn small primary" data-open="${esc(f.id)}">${f.ext==='pdf'?'عرض الملف':'فتح الملف'}</button>
      <button type="button" class="check-btn ${done(f.id)?'checked':''}" data-done="${esc(f.id)}" title="${done(f.id)?'إلغاء إكمال الملف':'وضع علامة مكتمل'}">${done(f.id)?'✓':'○'}</button></div>
  </article>`;
}
function emptyState(title,desc) { return `<div class="empty-state"><div class="empty-mark">—</div><h3>${esc(title)}</h3><p>${esc(desc)}</p></div>`; }
function header() {
 return `<header class="topbar"><div class="brand"><div class="brand-mark">م</div><div><strong>منصتي الدراسية</strong><small>ماستر 1 كهروميكانيك · السداسي الأول</small></div></div>
 <div class="top-actions"><label class="searchbox"><span>⌕</span><input id="global-search" type="search" placeholder="ابحث عن مادة أو درس..." value="${esc(state.query)}" autocomplete="off"></label><button class="theme-btn" id="theme-toggle" type="button" title="تغيير المظهر">${state.theme==='light'?'◐':'☼'}</button></div></header>`;
}
function nav() {
 const links=[['home','الرئيسية','⌂'],['subjects','المواد','▦'],['summaries','الملخصات','▤']];
 return `<nav class="main-nav">${links.map(([id,label,ico])=>`<button data-page="${id}" class="nav-link ${state.page===id|| (state.page==='subject'&&id==='subjects')?'active':''}"><span>${ico}</span>${label}</button>`).join('')}</nav>`;
}
function homePage() {
 const total=FILES.length, completed=FILES.filter(f=>done(f.id)).length, populated=SUBJECTS.filter(s=>s.count).length;
 const recent=(saved.recent||[]).map(id=>FILES.find(f=>f.id===id)).filter(Boolean).slice(0,3);
 return `<section class="welcome"><div><span class="eyebrow">السنة الجامعية 2026–2027 · جامعة ميلة</span><h1>كل دروسك في مكان واحد.</h1><p>اختر المادة، افتح الدرس، وسجّل تقدمك دون إعدادات معقدة.</p><button class="btn primary" data-page="subjects">استعرض المواد <span>←</span></button></div><div class="welcome-art"><div class="book-stack"><i></i><i></i><i></i><b>م1</b></div></div></section>
 <section class="stats-grid"><div class="stat"><span>إجمالي الملفات</span><strong>${total}</strong><small>ملف دراسي جاهز</small></div><div class="stat"><span>المواد المتاحة</span><strong>${populated} / ${SUBJECTS.length}</strong><small>توجد ملفات في ${populated} مواد</small></div><div class="stat"><span>تقدمك</span><strong>${completed} / ${total}</strong><small>${total?Math.round(completed/total*100):0}% من الملفات مكتمل</small></div></section>
 ${recent.length?`<section class="section"><div class="section-head"><div><h2>تابع من حيث توقفت</h2><p>آخر الملفات التي فتحتها</p></div></div><div class="file-list">${recent.map(fileCard).join('')}</div></section>`:''}
 <section class="section"><div class="section-head"><div><h2>مواد السداسي الأول</h2><p>اختر المادة لعرض دروسها وملفاتها</p></div><button class="text-btn" data-page="subjects">عرض كل المواد ←</button></div><div class="subjects-grid">${SUBJECTS.slice(0,6).map(subjectCard).join('')}</div></section>
 <div class="notice"><span>i</span><div><strong>ملاحظة حول تقدمك</strong><p>علامات الإكمال تُحفظ في هذا المتصفح فقط. لا تحذف بيانات المتصفح إن أردت الاحتفاظ بتقدمك.</p></div></div>`;
}
function subjectsPage() {
 return `<div class="page-heading"><span class="eyebrow">السداسي الأول</span><h1>المواد الدراسية</h1><p>المواد مرتبة حسب برنامج ماستر 1 كهروميكانيك.</p></div><div class="subjects-grid">${SUBJECTS.map(subjectCard).join('')}</div>`;
}
function subjectPage() {
 const s=subjectById(state.subject); if(!s) return subjectsPage();
 let fs=filesFor(s.id); if(state.category!=='all') fs=fs.filter(f=>f.category===state.category);
 const groups=['cours','td','tp','student','other','exam'].filter(c=>filesFor(s.id).some(f=>f.category===c));
 const completed=filesFor(s.id).filter(f=>done(f.id)).length;
 return `<div class="back-row"><button class="text-btn" data-page="subjects">← كل المواد</button></div><section class="subject-hero"><div class="subject-symbol large">${s.kind==='tp'?'⚙':s.id==='python'?'Py':'▦'}</div><div class="subject-hero-info"><span class="eyebrow">${esc(s.kindLabel)}</span><h1>${esc(s.name)}</h1><p>${esc(s.official)} ${s.teacher?` · الأستاذ: ${esc(s.teacher)}`:''}</p><div class="subject-summary"><span>${filesFor(s.id).length} ملف</span><span>${completed} مكتمل</span></div></div></section>
 <div class="filter-row"><div class="filter-chips"><button data-category="all" class="chip ${state.category==='all'?'selected':''}">الكل (${filesFor(s.id).length})</button>${groups.map(c=>`<button data-category="${c}" class="chip ${state.category===c?'selected':''}">${esc(categoryName(c))} (${filesFor(s.id).filter(f=>f.category===c).length})</button>`).join('')}</div></div>
 ${fs.length?`<div class="file-list">${fs.map(fileCard).join('')}</div>`:emptyState('لا توجد ملفات في هذا التصنيف','لم تتم إضافة ملفات لهذا القسم بعد.')}`;
}
function summariesPage() {
 const fs=FILES.filter(isSummary);
 return `<div class="page-heading"><span class="eyebrow">مكتبة المراجعة</span><h1>ملخصات الأساتذة</h1><p>الملخصات الموجودة في ملفاتك الأصلية، مرتبة حسب المادة.</p></div>${fs.length?`<div class="file-list">${fs.map(fileCard).join('')}</div>`:emptyState('لا توجد ملخصات','لم يتم العثور على ملفات ملخصات.')}`;
}
function searchPage() {
 const q=state.query.trim().toLocaleLowerCase();
 const subjectMatches=SUBJECTS.filter(s=>(s.name+' '+s.official).toLocaleLowerCase().includes(q));
 const found=FILES.filter(f=>{const s=subjectById(f.subject);return (f.name+' '+(s?.name||'')+' '+(s?.official||'')+' '+categoryName(f.category)).toLocaleLowerCase().includes(q)});
 return `<div class="page-heading"><span class="eyebrow">نتائج البحث</span><h1>بحث في المنصة</h1><p>${found.length} ملف و${subjectMatches.length} مادة تطابق «${esc(state.query)}».</p></div>${subjectMatches.length?`<h2 class="minor-heading">المواد</h2><div class="subjects-grid compact">${subjectMatches.map(subjectCard).join('')}</div>`:''}<h2 class="minor-heading">الملفات</h2>${found.length?`<div class="file-list">${found.map(fileCard).join('')}</div>`:emptyState('لا توجد نتائج','جرّب كتابة جزء من اسم المادة أو الملف.')}`;
}
function render() {
 let content=state.page==='home'?homePage():state.page==='subjects'?subjectsPage():state.page==='subject'?subjectPage():state.page==='summaries'?summariesPage():searchPage();
 document.documentElement.dataset.theme=state.theme;
 app.innerHTML=`${header()}${nav()}<main class="main-content">${content}</main><footer class="footer"><span>منصتي الدراسية · M1 Électromécanique</span><span>ملفاتك محفوظة ضمن هذه النسخة، وتقدمك محفوظ على جهازك</span></footer><dialog id="viewer" class="viewer-dialog"><div id="viewer-body"></div></dialog>`;
 bind();
}
function bind(){
 document.querySelectorAll('[data-page]').forEach(el=>el.addEventListener('click',()=>setPage(el.dataset.page)));
 document.querySelectorAll('[data-subject]').forEach(el=>el.addEventListener('click',()=>setPage('subject',el.dataset.subject)));
 document.querySelectorAll('[data-category]').forEach(el=>el.addEventListener('click',()=>{state.category=el.dataset.category;render()}));
 document.querySelectorAll('[data-done]').forEach(el=>el.addEventListener('click',()=>{
  const id=el.dataset.done; saved.done=done(id)?saved.done.filter(x=>x!==id):[...saved.done,id]; save(); render();
 }));
 document.querySelectorAll('[data-open]').forEach(el=>el.addEventListener('click',()=>openFile(el.dataset.open)));
 const search=document.getElementById('global-search');
 search.addEventListener('input',()=>{const pos=search.selectionStart;state.query=search.value;const q=state.query.trim();if(q) state.page='search';else if(state.page==='search')state.page='home';render();const next=document.getElementById('global-search');next.focus();try{next.setSelectionRange(pos,pos)}catch(_){}});
 document.getElementById('theme-toggle').addEventListener('click',()=>{state.theme=state.theme==='light'?'dark':'light';render()});
}
function openFile(id){
 const f=FILES.find(x=>x.id===id); if(!f)return;
 saved.recent=[id,...(saved.recent||[]).filter(x=>x!==id)].slice(0,8);save();
 const dlg=document.getElementById('viewer'), body=document.getElementById('viewer-body'), url=fileUrl(f);
 let preview='';
 if(f.ext==='pdf') preview=`<iframe class="pdf-frame" title="${esc(f.name)}" src="${url}#toolbar=1&navpanes=0&view=FitH"></iframe>`;
 else if(['png','jpg','jpeg','webp','gif','svg'].includes(f.ext)) preview=`<div class="image-preview"><img src="${url}" alt="${esc(f.name)}"></div>`;
 else if(['mp4','webm','mov'].includes(f.ext)) preview=`<video class="media-preview" controls src="${url}"></video>`;
 else if(['mp3','wav','ogg','m4a'].includes(f.ext)) preview=`<div class="audio-preview"><div class="file-icon">♫</div><audio controls src="${url}"></audio></div>`;
 else if(['py','txt','md','csv','json','js','html','css','m','c','cpp','h','xml','yml','yaml','sh','bat','ino','tex','log'].includes(f.ext)) preview=`<div class="text-hint"><div class="file-icon">${esc(kindIcon(f.ext))}</div><h3>ملف نصي أو برمجي</h3><p>افتح الملف في تبويب جديد لعرض محتواه، أو نزّله إلى جهازك.</p></div>`;
 else preview=`<div class="text-hint"><div class="file-icon">${esc(kindIcon(f.ext))}</div><h3>هذا الملف يحتاج إلى تطبيق مناسب</h3><p>ملفات Word وPowerPoint لا تُعرض مباشرة داخل المتصفح. حمّل الملف وافتحه ببرنامج Microsoft Office أو LibreOffice.</p></div>`;
 body.innerHTML=`<div class="viewer-head"><div><span class="eyebrow">${esc(categoryName(f.category))} · ${esc(f.ext.toUpperCase())}</span><h2>${esc(f.name)}</h2></div><button class="close-viewer" type="button" aria-label="إغلاق">×</button></div><div class="viewer-content">${preview}</div><div class="viewer-foot"><a class="btn primary" href="${url}" target="_blank" rel="noopener">فتح في تبويب جديد</a><a class="btn secondary" href="${url}" download>تحميل الملف</a><button class="btn secondary" type="button" data-mark-in-viewer="${esc(f.id)}">${done(f.id)?'إلغاء علامة مكتمل':'وضع علامة مكتمل'}</button></div>`;
 dlg.showModal();
 dlg.querySelector('.close-viewer').addEventListener('click',()=>dlg.close());
 dlg.querySelector('[data-mark-in-viewer]').addEventListener('click',()=>{saved.done=done(f.id)?saved.done.filter(x=>x!==f.id):[...saved.done,f.id];save();dlg.close();render()});
 dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()},{once:true});
}
render();
