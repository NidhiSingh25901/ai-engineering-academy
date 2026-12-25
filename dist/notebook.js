/* Browser-local annotations. Native text selection, pointer-event handwriting,
   whole-stroke erasing, anchored comments, undo/redo and portable backup. */
(function(){
 const KEY='academy-annotations-v1',NS='http://www.w3.org/2000/svg';
 const palette={yellow:{light:'#9b5f00',dark:'#ffd36e',mark:'rgba(255,211,74,.45)'},blue:{light:'#1d5ecb',dark:'#7cb8ff',mark:'rgba(91,166,255,.35)'},pink:{light:'#bc2860',dark:'#ff87ad',mark:'rgba(248,112,166,.35)'},green:{light:'#15845b',dark:'#78e3a8',mark:'rgba(87,205,144,.36)'}};
 let store={version:1,pages:{}},page='',mode='read',color='yellow',size=3,opened=false,drawerOpen=false,scope='page',selection=null,editing=null,inkLayer=null,rectLayer=null,activeStroke=null,erasing=null,resize=null,mutation=null,pendingJump=null,saveError=false;
 const undoStacks=new Map(),redoStacks=new Map();
 try{const raw=localStorage.getItem(KEY);if(raw){const data=JSON.parse(raw);if(data?.version===1&&data.pages&&typeof data.pages==='object')store=cleanBackup(data)}}catch{saveError=true}
 let widgets=null;
 const clone=v=>JSON.parse(JSON.stringify(v)),id=()=>crypto.randomUUID?.()||('n-'+Date.now()+'-'+Math.random().toString(36).slice(2));
 function safePage(x){return typeof x==='string'&&/^[a-z0-9-]{1,100}$/i.test(x)}
 function cleanBackup(x){
  if(!x||x.version!==1||!x.pages||typeof x.pages!=='object'||Array.isArray(x.pages))throw new Error('Not an Academy annotation backup.');
  let pages={},total=0;
  for(const [key,p] of Object.entries(x.pages)){
   if(!safePage(key)||!p||!Array.isArray(p.items))throw new Error('Invalid page in backup.');
   let list=[];
   for(const a of p.items){
    if(++total>12000)throw new Error('Backup contains too many annotations.');
    if(!a||!['ink','highlight','comment'].includes(a.type)||typeof a.id!=='string'||a.id.length>150)throw new Error('Invalid annotation.');
    const base={type:a.type,id:a.id,created:Number.isFinite(a.created)?a.created:Date.now(),color:Object.hasOwn(palette,a.color)?a.color:'yellow'};
    if(a.type==='ink'){
     if(!Array.isArray(a.points)||!a.points.length||a.points.length>3000||!a.points.every(q=>Array.isArray(q)&&q.length===2&&q.every(n=>Number.isFinite(n)&&Math.abs(n)<10000)))throw new Error('Invalid pen stroke.');
     list.push({...base,anchor:typeof a.anchor==='string'?a.anchor.slice(0,250):'page',size:[2,3,5,8,16].includes(a.size)?a.size:3,marker:a.marker===true,points:a.points});
    }else{
     const segments=Array.isArray(a.segments)?a.segments:[];if(segments.length>100||!segments.every(z=>typeof z.anchor==='string'&&z.anchor.length<250&&typeof z.quote==='string'&&z.quote.length<=8000&&Number.isInteger(z.start)&&z.start>=0&&Number.isInteger(z.end)&&z.end>z.start))throw new Error('Invalid text anchor.');
     list.push({...base,segments,quote:typeof a.quote==='string'?a.quote.slice(0,8000):'',text:typeof a.text==='string'?a.text.slice(0,8000):''});
    }
   }
   pages[key]={title:typeof p.title==='string'?p.title.slice(0,250):key,items:list};
  }
  return {version:1,pages};
 }
 function bucket(k=page){if(!Object.hasOwn(store.pages,k))store.pages[k]={title:view.querySelector('h1')?.textContent?.trim()||k,items:[]};return store.pages[k]}
 function items(k=page){return Object.hasOwn(store.pages,k)?store.pages[k].items:[]}
 function stacks(map,k=page){if(!map.has(k))map.set(k,[]);return map.get(k)}
 function history(before, k=page){const s=stacks(undoStacks,k);s.push(clone(before));if(s.length>40)s.shift();stacks(redoStacks,k).length=0;}
 function announce(text){if(widgets)widgets.status.textContent=text;}
 function persist(){try{localStorage.setItem(KEY,JSON.stringify(store));saveError=false}catch{saveError=true;announce('Storage is full or unavailable. Export a backup to keep your notes.')}updateCount()}
 function commit(fn,k=page){const b=bucket(k),before=clone(b.items);fn(b.items);history(before,k);persist();if(k===page)redraw();renderDrawer();updateToolbar();}
 function changeHistory(which){const from=which==='undo'?undoStacks:redoStacks,to=which==='undo'?redoStacks:undoStacks,s=stacks(from);if(!s.length)return;stacks(to).push(clone(items()));bucket().items=s.pop();persist();redraw();renderDrawer();updateToolbar();announce(which==='undo'?'Undone.':'Redone.')}
 function title(k){return store.pages[k]?.title||k}
 function hashText(t){let h=2166136261;for(let i=0;i<t.length;i++)h=Math.imul(h^t.charCodeAt(i),16777619);return (h>>>0).toString(36)}
 function refreshAnchors(){
  const els=[...view.querySelectorAll('p,li,h1,h2,h3,h4,h5,pre,td,th,blockquote,figcaption,dt,dd,summary')].filter(e=>e.textContent.trim()&&!e.querySelector('p,li,h1,h2,h3,h4,h5,pre,td,th,blockquote,figcaption,dt,dd,summary'));
  const seen={};for(const el of els){let stem=el.tagName.toLowerCase()+'-'+hashText(el.textContent);let n=seen[stem]||0;seen[stem]=n+1;el.dataset.nbAnchor='text-'+stem+'-'+n}
  for(const e of view.querySelectorAll('section[id],div[id],article[id]'))if(e.id&&!e.id.startsWith('nb-'))e.dataset.nbBox='box-'+e.id;
  return els;
 }
 const findAnchor=k=>{if(k==='page')return view;return [...view.querySelectorAll('[data-nb-anchor],[data-nb-box]')].find(e=>e.dataset.nbAnchor===k||e.dataset.nbBox===k)||null}
 function capture(){
  const sel=window.getSelection();if(!sel||sel.isCollapsed||!sel.rangeCount)return null;
  const r=sel.getRangeAt(0);if(!view.contains(r.startContainer)||!view.contains(r.endContainer))return null;
  const quote=sel.toString().trim();if(!quote||quote.length>8000)return null;
  const segments=[];
  for(const el of refreshAnchors()){
   if(!r.intersectsNode(el))continue;
   const clip=document.createRange();clip.selectNodeContents(el);
   try{if(el.contains(r.startContainer))clip.setStart(r.startContainer,r.startOffset);if(el.contains(r.endContainer))clip.setEnd(r.endContainer,r.endOffset)}catch{continue}
   const text=clip.toString();if(!text.trim())continue;
   const startRange=document.createRange();startRange.selectNodeContents(el);startRange.setEnd(clip.startContainer,clip.startOffset);const start=startRange.toString().length;
   segments.push({anchor:el.dataset.nbAnchor,start,end:start+text.length,quote:text});
  }
  if(!segments.length)return null;
  return {quote,segments:segments.slice(0,100)};
 }
 function textRange(el,start,end){
  const range=document.createRange(),walker=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);let pos=0,sn=null,en=null,so=0,eo=0,n;
  while(n=walker.nextNode()){const len=n.textContent.length;if(sn===null&&start<=pos+len){sn=n;so=Math.max(0,start-pos)}if(end<=pos+len){en=n;eo=Math.max(0,end-pos);break}pos+=len}
  if(!sn||!en)return null;try{range.setStart(sn,so);range.setEnd(en,eo);return range}catch{return null}
 }
 function rangesFor(a){
  const all=[];
  for(const s of a.segments||[]){
   let el=findAnchor(s.anchor),start=s.start,end=s.end;
   if(!el||el.textContent.slice(start,end)!==s.quote){
    const found=[...view.querySelectorAll('[data-nb-anchor]')].filter(e=>e.textContent.includes(s.quote));if(found.length!==1)continue;el=found[0];start=el.textContent.indexOf(s.quote);if(el.textContent.indexOf(s.quote,start+1)!==-1)continue;end=start+s.quote.length;
   }
   const r=textRange(el,start,end);if(r)all.push(r)
  }
  return all;
 }
 function clearSelection(){selection=null;window.getSelection()?.removeAllRanges()}
 function addHighlight(){
  const s=capture()||selection;if(!s){setMode('highlight');announce('Select a passage, then tap Highlight.');return}
  commit(arr=>arr.push({id:id(),type:'highlight',color,created:Date.now(),segments:s.segments,quote:s.quote}));clearSelection();announce('Highlight saved.');
 }
 function visualColor(key){return (palette[key]||palette.yellow)[document.documentElement.dataset.theme==='dark'?'dark':'light']}
 function pointsFor(a){const box=findAnchor(a.anchor);if(!box)return null;const r=box.getBoundingClientRect(),v=view.getBoundingClientRect();if(r.width===0||r.height===0)return null;return a.points.map(([x,y])=>[r.left-v.left+x*r.width,r.top-v.top+y*r.height]);}
 function addSvg(a){
  const points=pointsFor(a);if(!points||!points.length)return;const stroke=visualColor(a.color);
  let node;
  if(points.length===1){node=document.createElementNS(NS,'circle');node.setAttribute('cx',points[0][0]);node.setAttribute('cy',points[0][1]);node.setAttribute('r',a.size/2);node.setAttribute('fill',stroke)}
  else {node=document.createElementNS(NS,'polyline');node.setAttribute('points',points.map(p=>p.map(x=>x.toFixed(2)).join(',')).join(' '));node.setAttribute('fill','none');node.setAttribute('stroke',stroke);node.setAttribute('stroke-width',a.size);node.setAttribute('stroke-linejoin','round');node.setAttribute('stroke-linecap','round')}
  if(a.marker)node.setAttribute('opacity','0.36');node.setAttribute('data-nb-stroke',a.id);inkLayer.appendChild(node)
 }
 function clearHighlights(){if(window.CSS?.highlights){for(const n of ['yellow','blue','pink','green','comment'])CSS.highlights.delete('academy-'+n)}if(rectLayer)rectLayer.replaceChildren();}
 function redraw(){
  if(!inkLayer?.isConnected)return;refreshAnchors();clearHighlights();inkLayer.replaceChildren();const groups={yellow:[],blue:[],pink:[],green:[],comment:[]};
  for(const a of items())if(a.type==='ink')addSvg(a);else{const target=a.type==='comment'?'comment':a.color;groups[target].push(...rangesFor(a))}
  if(activeStroke)addSvg(activeStroke);
  if(window.CSS?.highlights&&typeof window.Highlight==='function'){for(const [k,r] of Object.entries(groups))if(r.length)CSS.highlights.set('academy-'+k,new Highlight(...r))}
  else{
   const vr=view.getBoundingClientRect();for(const [k,rs] of Object.entries(groups))for(const r of rs)for(const rect of r.getClientRects()){if(!rect.width||!rect.height)continue;const el=document.createElement('div');el.className='nb-mark-rect';Object.assign(el.style,{left:(rect.left-vr.left)+'px',top:(rect.top-vr.top)+'px',width:rect.width+'px',height:rect.height+'px',background:k==='comment'?'transparent':palette[k].mark,borderBottom:k==='comment'?'2px dashed #c87925':'0'});rectLayer.appendChild(el)}
  }
  updateCount();
 }
 function updateCount(){if(!widgets)return;const n=items().length;widgets.launch.querySelector('.nb-count').textContent=n?String(n):'';widgets.launch.setAttribute('aria-label',n?'Study tools, '+n+' annotations on this page':'Study tools');widgets.local.textContent=saveError?'Not saved — export a backup':'Saved on this browser';}
 function anchorAt(x,y){
  const els=document.elementsFromPoint(x,y);
  for(const e of els){if(e===inkLayer||e===rectLayer||inkLayer.contains(e)||!view.contains(e))continue;const a=e.closest('[data-nb-anchor],[data-nb-box]');if(a&&view.contains(a))return a.dataset.nbAnchor||a.dataset.nbBox}
  return 'page';
 }
 function localPoint(e,a){const box=findAnchor(a.anchor)||view,r=box.getBoundingClientRect();return [(e.clientX-r.left)/Math.max(1,r.width),(e.clientY-r.top)/Math.max(1,r.height)].map(x=>+x.toFixed(6))}
 function distToSegment(x,y,a,b){let dx=b[0]-a[0],dy=b[1]-a[1],d=dx*dx+dy*dy,t=d?Math.max(0,Math.min(1,((x-a[0])*dx+(y-a[1])*dy)/d)):0;return Math.hypot(x-a[0]-t*dx,y-a[1]-t*dy)}
 function eraseAt(e){
  const vr=view.getBoundingClientRect(),x=e.clientX-vr.left,y=e.clientY-vr.top,list=bucket().items;
  let hit=null,best=Infinity;
  for(const a of list){if(a.type!=='ink')continue;const p=pointsFor(a);if(!p?.length)continue;let d=p.length===1?Math.hypot(x-p[0][0],y-p[0][1]):Infinity;
   for(let i=1;i<p.length;i++)d=Math.min(d,distToSegment(x,y,p[i-1],p[i]));
   if(d<=Math.max(12,a.size/2+8)&&d<best){best=d;hit=a.id}}
  if(!hit)for(const a of [...list].reverse()){if(a.type!=='highlight')continue;if(rangesFor(a).some(r=>[...r.getClientRects()].some(t=>e.clientX>=t.left&&e.clientX<=t.right&&e.clientY>=t.top&&e.clientY<=t.bottom))){hit=a.id;break}}
  if(hit){bucket().items=list.filter(a=>a.id!==hit);redraw();if(erasing)erasing.changed=true;}
 }
 function startPointer(e){if(mode!=='pen'&&mode!=='marker'&&mode!=='erase')return;if(!e.isPrimary||e.button!==0)return;e.preventDefault();clearSelection();
  inkLayer.setPointerCapture(e.pointerId);
  if(mode==='pen'||mode==='marker'){let a={id:id(),type:'ink',created:Date.now(),color:color==='yellow'?'yellow':color,size:mode==='marker'?16:size,marker:mode==='marker',anchor:anchorAt(e.clientX,e.clientY),points:[]};a.points=[localPoint(e,a)];activeStroke=a;redraw();}
  else{erasing={before:clone(items()),changed:false};eraseAt(e)}
 }
 function movePointer(e){if(activeStroke){e.preventDefault();const evs=e.getCoalescedEvents?.()||[e];for(const ev of(evSane(evs,e))){if(activeStroke.points.length>=3000)break;const q=localPoint(ev,activeStroke),last=activeStroke.points.at(-1);if(Math.hypot(q[0]-last[0],q[1]-last[1])>.0007)activeStroke.points.push(q)}inkLayer.querySelector('[data-nb-stroke="'+activeStroke.id+'"]')?.remove();addSvg(activeStroke)}else if(erasing){e.preventDefault();eraseAt(e)}}
 function evSane(a,e){return a.length?a:[e]}
 function finishPointer(e){if(activeStroke){const a=activeStroke;activeStroke=null;commit(arr=>arr.push(a));announce('Pen stroke saved.')}else if(erasing){if(erasing.changed){history(erasing.before);persist();renderDrawer();updateToolbar();announce('Erased. Undo is available.')}erasing=null}if(inkLayer?.hasPointerCapture(e.pointerId))inkLayer.releasePointerCapture(e.pointerId)}
 function setMode(m){if(activeStroke||erasing)return;mode=m;inkLayer?.classList.toggle('nb-interacting',m==='pen'||m==='marker'||m==='erase');inkLayer?.classList.toggle('nb-eraser',m==='erase');updateToolbar();if(m==='pen')announce('Draw on the lesson with pen, mouse or touch. Switch to Read to scroll and use controls.');else if(m==='marker')announce('Drag a broad translucent marker over text or diagrams. Switch to Read to scroll.');else if(m==='erase')announce('Touch a stroke or text highlight to erase it. Eraser removes whole strokes.');else if(m==='highlight')announce('Select lesson text, then tap Highlight.');else announce('Read mode — scroll, select text, and use lesson controls.')}
 function createWidgets(){
  const host=document.createElement('div');host.id='nb-root';host.innerHTML='<button type="button" id="nb-launch" class="nb-launch" aria-expanded="false" aria-controls="nb-toolbar"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M13 6h6v6L9 22H3v-6zM13 6l6 6M4 11l8-8" stroke-linejoin="round"/></svg><span>Study tools</span><span class="nb-count"></span></button><section id="nb-toolbar" class="nb-toolbar" aria-label="Study annotation tools" hidden><div class="nb-tool-line"><span class="nb-brand">Study notebook</span><button type="button" data-nb-mode="read" class="nb-small" aria-pressed="true">Read</button><button type="button" id="nb-highlight" data-nb-mode="highlight" class="nb-small" aria-pressed="false">Highlight</button><button type="button" data-nb-mode="pen" class="nb-small" aria-pressed="false">Pen</button><button type="button" data-nb-mode="marker" class="nb-small" aria-pressed="false">Marker</button><button type="button" data-nb-mode="erase" class="nb-small" aria-pressed="false">Eraser</button><button type="button" id="nb-comment" class="nb-small">Comment</button><button type="button" id="nb-notes" class="nb-small">My notes</button><button type="button" id="nb-close" class="nb-close" aria-label="Close study tools">×</button></div><div class="nb-tool-line nb-secondary"><fieldset class="nb-palette"><legend>Color</legend>'+Object.entries(palette).map(([k,p])=>'<button type="button" class="nb-swatch" style="--swatch:'+p.light+'" data-nb-color="'+k+'" aria-label="'+k+' color" aria-pressed="'+(k===color)+'"></button>').join('')+'</fieldset><label class="nb-size">Pen size <select id="nb-size" aria-label="Pen size"><option value="2">Fine</option><option value="3" selected>Medium</option><option value="5">Bold</option><option value="8">Thick</option></select></label><button type="button" id="nb-undo" class="nb-small" disabled>Undo</button><button type="button" id="nb-redo" class="nb-small" disabled>Redo</button><button type="button" id="nb-clear" class="nb-small">Clear page</button><span id="nb-local"></span></div><p id="nb-status" role="status" class="nb-status">Select text, write on the page, or add a comment.</p></section><aside id="nb-drawer" class="nb-drawer" aria-label="My study notes" hidden><header><div><h2>My study notes</h2><p>Private to this browser</p></div><button type="button" id="nb-drawer-close" class="nb-close" aria-label="Close notes panel">×</button></header><section id="nb-compose" hidden><h3 id="nb-compose-title">Add a comment</h3><blockquote id="nb-quote" hidden></blockquote><label for="nb-note-text">Your comment</label><textarea id="nb-note-text" placeholder="Write a takeaway, question, or reminder…" rows="4" maxlength="8000"></textarea><div><button type="button" id="nb-save-note" class="nb-primary">Save comment</button><button type="button" id="nb-cancel-note" class="nb-small">Cancel</button></div></section><div class="nb-tabs" role="group" aria-label="Notebook view"><button type="button" data-nb-scope="page" aria-pressed="true">This page</button><button type="button" data-nb-scope="all" aria-pressed="false">All pages</button></div><div id="nb-list"></div><footer><button type="button" id="nb-export" class="nb-small">Export backup</button><button type="button" id="nb-import" class="nb-small">Import backup</button><input type="file" id="nb-file" accept="application/json,.json" hidden><p>Download a backup before switching device or clearing browser data. Import merges notes and avoids duplicate IDs.</p></footer></aside>';document.body.append(host);
  const g=s=>host.querySelector(s);widgets={host,launch:g('#nb-launch'),toolbar:g('#nb-toolbar'),drawer:g('#nb-drawer'),status:g('#nb-status'),local:g('#nb-local'),compose:g('#nb-compose'),quote:g('#nb-quote'),text:g('#nb-note-text'),list:g('#nb-list')};
  g('#nb-launch').onclick=()=>{opened=!opened;widgets.toolbar.hidden=!opened;widgets.launch.setAttribute('aria-expanded',String(opened));if(opened)widgets.launch.hidden=true;else setMode('read');updateToolbar()};
  g('#nb-close').onclick=()=>{opened=false;widgets.toolbar.hidden=true;widgets.launch.hidden=false;widgets.launch.setAttribute('aria-expanded','false');setMode('read')};
  g('#nb-highlight').onclick=()=>{setMode('highlight');addHighlight()};
  for(const b of host.querySelectorAll('[data-nb-mode]:not(#nb-highlight)'))b.onclick=()=>setMode(b.dataset.nbMode);
  for(const b of host.querySelectorAll('[data-nb-color]'))b.onclick=()=>{color=b.dataset.nbColor;updateToolbar();announce('Color set to '+color+'.')};
  g('#nb-size').onchange=e=>{size=+e.target.value;announce('Pen size updated.')};
  g('#nb-comment').onclick=()=>composeNote();g('#nb-notes').onclick=()=>openDrawer();
  g('#nb-drawer-close').onclick=()=>{drawerOpen=false;widgets.drawer.hidden=true;editing=null;widgets.compose.hidden=true};
  g('#nb-undo').onclick=()=>changeHistory('undo');g('#nb-redo').onclick=()=>changeHistory('redo');g('#nb-clear').onclick=()=>{if(items().length&&window.confirm('Clear all annotations on this page? You can undo this.'))commit(a=>a.splice(0))};
  g('#nb-cancel-note').onclick=()=>{editing=null;widgets.compose.hidden=true;widgets.text.value=''};
  g('#nb-save-note').onclick=()=>saveNote();for(const b of host.querySelectorAll('[data-nb-scope]'))b.onclick=()=>{scope=b.dataset.nbScope;renderDrawer()};
  g('#nb-export').onclick=()=>{const blob=new Blob([JSON.stringify(store,null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='ai-academy-annotations-'+new Date().toISOString().slice(0,10)+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);announce('Backup downloaded.')};
  g('#nb-import').onclick=()=>g('#nb-file').click();g('#nb-file').onchange=async e=>{const file=e.target.files?.[0];if(!file)return;try{if(file.size>12*1024*1024)throw Error('Backup exceeds 12 MB.');const b=cleanBackup(JSON.parse(await file.text()));let added=0;for(const [k,p] of Object.entries(b.pages)){const target=Object.hasOwn(store.pages,k)?store.pages[k]:(store.pages[k]={title:p.title,items:[]}),old=clone(target.items),known=new Set(target.items.map(a=>a.id));for(const a of p.items)if(!known.has(a.id)){target.items.push(a);known.add(a.id);added++}if(target.items.length!==old.length)history(old,k)}persist();redraw();renderDrawer();updateToolbar();announce(added+' annotations imported.');widgets.drawer.querySelector('header p').textContent=added+' annotations imported.'}catch(err){widgets.drawer.querySelector('header p').textContent='Import failed: '+err.message}finally{e.target.value=''}};
  // Capture text before clicking the toolbar; native text selection may disappear on focus change.
  host.addEventListener('pointerdown',e=>{if(e.target.closest('#nb-toolbar,#nb-launch')){const s=capture();if(s)selection=s}});
  document.addEventListener('selectionchange',()=>{const s=capture();if(s)selection=s});
  view.addEventListener('pointerdown',()=>{if(mode==='read'||mode==='highlight')selection=null});
  view.addEventListener('pointerup',()=>{if(mode!=='highlight')return;requestAnimationFrame(()=>{const s=capture();if(s){selection=s;addHighlight()}})});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&(opened||drawerOpen)){if(drawerOpen){g('#nb-drawer-close').click()}else{setMode('read')}}});
  new MutationObserver(()=>redraw()).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
 }
 function updateToolbar(){if(!widgets)return;for(const b of widgets.host.querySelectorAll('[data-nb-mode]'))b.setAttribute('aria-pressed',String(b.dataset.nbMode===mode));for(const b of widgets.host.querySelectorAll('[data-nb-color]'))b.setAttribute('aria-pressed',String(b.dataset.nbColor===color));widgets.host.querySelector('#nb-undo').disabled=stacks(undoStacks).length===0;widgets.host.querySelector('#nb-redo').disabled=stacks(redoStacks).length===0;widgets.host.querySelector('#nb-clear').disabled=items().length===0;updateCount()}
 function openDrawer(){drawerOpen=true;widgets.drawer.hidden=false;renderDrawer();}
 function composeNote(a=null,k=page){
  const s=a?{quote:a.quote,segments:a.segments}:capture()||selection||{quote:'',segments:[]};
  editing={page:k,id:a?.id||null,quote:s.quote||'',segments:s.segments||[]};openDrawer();widgets.compose.hidden=false;widgets.compose.querySelector('h3').textContent=a?'Edit comment':'Add a comment';widgets.quote.hidden=!editing.quote;widgets.quote.textContent=editing.quote;widgets.text.value=a?.text||'';widgets.text.focus();clearSelection();setMode('read');
 }
 function saveNote(){const text=widgets.text.value.trim();if(!editing||!text){widgets.text.focus();announce('Write a comment before saving.');return}const edit=editing;commit(arr=>{const a=edit.id?arr.find(x=>x.id===edit.id):null;if(a){a.text=text}else{arr.push({id:id(),type:'comment',color,created:Date.now(),segments:edit.segments,quote:edit.quote,text})}},edit.page);editing=null;widgets.compose.hidden=true;widgets.text.value='';widgets.drawer.querySelector('header p').textContent='Comment saved.';announce('Comment saved.');renderDrawer();}
 function jump(k,a){
  if(k!==page){pendingJump={k,a:a.id};location.hash=k;return}
  let el=a.type==='ink'?findAnchor(a.anchor):null;if(!el){const r=rangesFor(a)[0];el=r?.startContainer?.parentElement||null}
  (el||view).scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'center'});if(!el&&a.segments?.length)announce('The original passage has changed; the saved note remains here.');
  if(window.innerWidth<750){drawerOpen=false;widgets.drawer.hidden=true}
 }
 function renderDrawer(){if(!widgets||!drawerOpen)return;for(const b of widgets.host.querySelectorAll('[data-nb-scope]'))b.setAttribute('aria-pressed',String(b.dataset.nbScope===scope));const entries=(scope==='page'?[[page,{items:items()}]]:Object.entries(store.pages)).flatMap(([k,b])=>b.items.map(a=>({k,a}))).sort((x,y)=>y.a.created-x.a.created);
  widgets.list.innerHTML=entries.length?entries.map(({k,a},i)=>'<article class="nb-item"><div class="nb-item-head"><span class="nb-item-dot" style="background:'+visualColor(a.color)+'"></span><strong>'+({comment:'Comment',highlight:'Highlight',ink:a.marker?'Marker stroke':'Pen stroke'}[a.type])+'</strong>'+(scope==='all'?'<span class="nb-page-title">'+esc(title(k))+'</span>':'')+'</div>'+(a.quote?'<blockquote>'+esc(a.quote.slice(0,900))+'</blockquote>':'')+(a.type==='comment'?'<p>'+esc(a.text)+'</p>':'')+'<div class="nb-item-actions"><button data-nb-jump="'+i+'" type="button">Go to note</button>'+(a.type==='comment'?'<button data-nb-edit="'+i+'" type="button">Edit</button>':'')+'<button data-nb-delete="'+i+'" type="button" class="nb-delete" aria-label="Delete '+a.type+'">Delete</button></div></article>').join(''):'<div class="nb-empty">No annotations '+(scope==='page'?'on this page':'yet')+'. Highlight text, draw with the pen, or add a comment.</div>';
  for(const b of widgets.list.querySelectorAll('[data-nb-jump]'))b.onclick=()=>{const {k,a}=entries[+b.dataset.nbJump];jump(k,a)};
  for(const b of widgets.list.querySelectorAll('[data-nb-edit]'))b.onclick=()=>{const {k,a}=entries[+b.dataset.nbEdit];composeNote(a,k)};
  for(const b of widgets.list.querySelectorAll('[data-nb-delete]'))b.onclick=()=>{const {k,a}=entries[+b.dataset.nbDelete];commit(arr=>{const i=arr.findIndex(x=>x.id===a.id);if(i>=0)arr.splice(i,1)},k);announce('Annotation removed.')}
 }
 function attach(){
  if(!widgets)createWidgets();
  const key=safePage(route)?route:'home';if(key===page&&inkLayer?.isConnected){redraw();return}
  page=key;selection=null;editing=null;widgets.compose.hidden=true;activeStroke=null;erasing=null;setMode('read');if(resize)resize.disconnect();if(mutation)mutation.disconnect();
  rectLayer=document.createElement('div');rectLayer.id='nb-rect-layer';rectLayer.setAttribute('aria-hidden','true');inkLayer=document.createElementNS(NS,'svg');inkLayer.id='nb-ink-layer';inkLayer.setAttribute('aria-hidden','true');view.append(rectLayer,inkLayer);
  inkLayer.addEventListener('pointerdown',startPointer);inkLayer.addEventListener('pointermove',movePointer);inkLayer.addEventListener('pointerup',finishPointer);inkLayer.addEventListener('pointercancel',finishPointer);inkLayer.addEventListener('lostpointercapture',e=>{if(activeStroke||erasing)finishPointer(e)});
  if(typeof ResizeObserver==='function'){resize=new ResizeObserver(()=>redraw());resize.observe(view)}
  // Observe only content, not our drawing layers, when interactive controls update text.
  mutation=new MutationObserver(records=>{if(records.some(r=>r.target!==inkLayer&&r.target!==rectLayer&&!inkLayer.contains(r.target)&&!rectLayer.contains(r.target)))requestAnimationFrame(redraw)});mutation.observe(view,{childList:true,subtree:true,characterData:true});
  if(Object.hasOwn(store.pages,page))store.pages[page].title=view.querySelector('h1')?.textContent?.trim()||page;
  redraw();updateToolbar();renderDrawer();
  if(pendingJump?.k===page){let a=items().find(a=>a.id===pendingJump.a);pendingJump=null;if(a)requestAnimationFrame(()=>jump(page,a))}
 }
 const previous=portalAfterRender;portalAfterRender=function(){previous();attach()};
})();
