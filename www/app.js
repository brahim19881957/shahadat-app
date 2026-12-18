const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const W=1123,H=794,OW=2356,OH=1664,FR={cx:168,cy:232,rx:112,ry:160},KEY='shahadat-editor-v1';
fabric.Object.prototype.set({cornerSize:24,touchCornerSize:46,transparentCorners:false,cornerColor:'#fff',cornerStrokeColor:'#1a56db',borderColor:'#1a56db',cornerStyle:'circle',padding:6,borderScaleFactor:2});
const cv=new fabric.Canvas('c',{width:W,height:H,preserveObjectStacking:true,enableRetinaScaling:false,allowTouchScrolling:false});
const D0={name:'',school:'',teacher:'',section:'',year:(()=>{const n=new Date(),y=n.getMonth()<7?n.getFullYear()-1:n.getFullYear();return y+'/'+(y+1)})(),date:new Date().toISOString().slice(0,10),congrats:'تُمنح هذه الشهادة للتلميذ(ة)',note:'مع تمنياتنا لك بمزيد من التفوق والنجاح'};
let S={tid:'b3',d:{...D0}},hist=[],pos=-1,lock=false,timer,zoom=1,fitZ=1;
const tpl=()=>TPL.find(t=>t.id===S.tid);
const fmt=d=>d?new Date(d+'T12:00').toLocaleDateString('ar-DZ',{weekday:'long',year:'numeric',month:'long',day:'numeric'}):'';
const SPEC={congrats:{y:300,fs:30,t:d=>d.congrats},name:{y:362,fs:56,f:'Amiri',c:'#10399c',t:d=>d.name||'اسم التلميذ ولقبه'},school:{y:430,fs:28,t:d=>'من مدرسة: '+(d.school||'........')},sy:{y:474,fs:24,t:d=>[d.section&&'القسم: '+d.section,'السنة الدراسية: '+d.year].filter(Boolean).join('   |   ')},note:{y:520,fs:27,c:'#0a7a43',t:d=>d.note},teacher:{y:556,fs:22,x:480,w:300,t:d=>'الأستاذ(ة): '+(d.teacher||'........')},date:{y:556,fs:20,x:850,w:300,t:d=>fmt(d.date)}};
function fit(o,max){let s=max;do{o.set('fontSize',s);o.initDimensions();s-=2}while(o._textLines.length>1&&s>14&&o.dk==='name')}
function mk(txt,o={}){return new fabric.Textbox(txt,{originX:'center',originY:'center',left:665,top:400,width:650,textAlign:'center',direction:'rtl',fontFamily:'Cairo',fontWeight:'bold',fontSize:32,fill:'#14215c',...o})}
function sync(create){Object.entries(SPEC).forEach(([k,p])=>{let o=cv.getObjects().find(x=>x.dk===k);const txt=p.t(S.d);if(!o){if(!create)return;o=mk(txt,{dk:k,left:p.x||665,top:p.y,width:p.w||650,fontFamily:p.f||'Cairo',fill:p.c||'#14215c',fontSize:p.fs});cv.add(o)}else{o.set('text',txt);o.initDimensions()}if(k==='name')fit(o,o.baseSize||56)});cv.requestRenderAll();snap()}
cv.on('object:modified',e=>{const o=e.target;if(o&&o.type==='textbox'&&(o.scaleX!==1||o.scaleY!==1)){const sy=o.scaleY,sx=o.scaleX;o.set({fontSize:Math.round(o.fontSize*sy),width:o.width*sx,scaleX:1,scaleY:1});if(o.dk==='name')o.baseSize=o.fontSize;o.initDimensions();o.setCoords();cv.requestRenderAll();ctl()}snap()});
['object:added','object:removed'].forEach(ev=>cv.on(ev,snap));
['selection:created','selection:updated','selection:cleared'].forEach(ev=>cv.on(ev,ctl));
cv.on('text:changed',ctl);cv.on('mouse:dblclick',()=>{});
function snap(){if(lock)return;clearTimeout(timer);timer=setTimeout(()=>{const j=JSON.stringify(cv.toJSON(['dk','baseSize','perPixelTargetFind','selectable','evented']));if(hist[pos]===j)return;hist=hist.slice(0,pos+1);hist.push(j);if(hist.length>40)hist.shift();pos=hist.length-1;save()},120);btns()}
function btns(){$('#undo').disabled=pos<=0;$('#redo').disabled=pos>=hist.length-1}
function restore(){lock=true;cv.loadFromJSON(hist[pos],()=>{lock=false;cv.renderAll();ctl();btns();save()})}
$('#undo').onclick=()=>{if(pos>0){pos--;restore()}};$('#redo').onclick=()=>{if(pos<hist.length-1){pos++;restore()}};
function save(){try{localStorage.setItem(KEY,JSON.stringify({tid:S.tid,d:S.d,j:hist[pos]}))}catch(e){}}
let view='b';function setTpl(id){S.tid=id;const t=tpl();view=t.g;$('#tdel').hidden=t.g!=='c';$('#bg').src=t.src;if(t.g!=='g'){cv.getObjects().filter(o=>['photo','ring','cover'].includes(o.dk)).forEach(o=>cv.remove(o))}$$('[data-g]').forEach(b=>b.classList.toggle('on',b.dataset.g===t.g));thumbs();$('#pf').disabled=t.g!=='g';$('#imgn').textContent=t.g==='g'?'غيّر صورة الطفلة من معرض الهاتف، ثم اسحبها داخل الإطار.':'صورة الطفلة متاحة في شهادة البنات فقط.';save()}
function thumbs(){const g=view;$$('[data-g]').forEach(b=>b.classList.toggle('on',b.dataset.g===view));$('#thumbs').innerHTML='';TPL.filter(t=>t.g===g).forEach(t=>{const i=new Image();i.src=t.src;i.alt=t.n;i.className=t.id===S.tid?'on':'';i.onclick=()=>{setTpl(t.id)};$('#thumbs').appendChild(i)})}
$$('[data-g]').forEach(b=>b.onclick=()=>{const t=TPL.find(t=>t.g===b.dataset.g);if(t)setTpl(t.id);else{view=b.dataset.g;thumbs()}});
const CK='shahadat-custom-tpl';
function saveCustom(){try{localStorage.setItem(CK,JSON.stringify(TPL.filter(t=>t.g==='c')))}catch(e){alert('الذاكرة ممتلئة: احذف قالبا خاصا ثم أعد المحاولة')}}
$('#tf').onchange=e=>{const f=e.target.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{const im=new Image();im.onload=()=>{const c=document.createElement('canvas');c.width=2000;c.height=1412;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,2000,1412);const k=im.width/im.height,a=2000/1412;let w=2000,h=1412;if(Math.abs(k/a-1)>.08){if(k>a)h=2000/k;else w=1412*k}x.drawImage(im,(2000-w)/2,(1412-h)/2,w,h);const t={id:'c'+Date.now(),g:'c',n:'قالبي',src:c.toDataURL('image/jpeg',.86)};TPL.push(t);saveCustom();setTpl(t.id)};im.src=r.result};r.readAsDataURL(f);e.target.value=''};
$('#tdel').onclick=()=>{if(!confirm('حذف هذا القالب؟'))return;const i=TPL.findIndex(t=>t.id===S.tid);if(i>-1)TPL.splice(i,1);saveCustom();setTpl(TPL[0].id)};
// تبويبات
const TABS=[['tpl','القالب'],['data','البيانات'],['text','النصوص'],['img','صورة الطفلة'],['exp','تصدير']];
TABS.forEach(([k,n],i)=>{const b=document.createElement('button');b.textContent=n;b.onclick=()=>{$$('#tabs button').forEach(x=>x.classList.remove('on'));b.classList.add('on');$$('[data-t]').forEach(x=>x.classList.toggle('show',x.dataset.t===k))};$('#tabs').appendChild(b);if(!i)b.click()});
// بيانات
$$('[data-k]').forEach(i=>{i.oninput=()=>{S.d[i.dataset.k]=i.value;if(i.dataset.k==='section'||i.dataset.k==='year')sync(false);else sync(false)}});
function fillForm(){$$('[data-k]').forEach(i=>i.value=S.d[i.dataset.k]||'')}
$('#ins').onclick=()=>sync(true);
$('#next').onclick=()=>{S.d.name='';fillForm();sync(false)};
// نصوص
function act(){const o=cv.getActiveObject();return o&&o.type==='textbox'?o:null}
$('#addT').onclick=$('#addF').onclick=()=>{const o=mk('نص جديد',{left:W/2,top:H/2,width:420,fontSize:40});cv.add(o).setActiveObject(o);cv.requestRenderAll();$$('#tabs button')[2].click()};
function ctl(){const o=act();$('#tc').style.opacity=o?1:.4;if(!o)return;$('#tx').value=o.text;$('#ff').value=o.fontFamily;$('#col').value=/^#[0-9a-f]{6}$/i.test(o.fill)?o.fill:'#000000';$('#sz').value=o.fontSize;$('#rt').value=Math.round(((o.angle+180)%360+360)%360-180);$('#bd').classList.toggle('on',o.fontWeight==='bold')}
function P(k,v,re){const o=act();if(!o)return;o.set(k,v);if(re)o.initDimensions();o.setCoords();cv.requestRenderAll();snap()}
$('#tx').oninput=e=>P('text',e.target.value,1);$('#sz').oninput=e=>P('fontSize',+e.target.value,1);$('#rt').oninput=e=>P('angle',+e.target.value);$('#col').oninput=e=>P('fill',e.target.value);
$('#ff').onchange=e=>document.fonts.load(`700 24px "${e.target.value}"`).then(()=>{fabric.util.clearFabricFontCache();P('fontFamily',e.target.value,1)});
$('#bd').onclick=()=>{const o=act();if(o){P('fontWeight',o.fontWeight==='bold'?'normal':'bold',1);ctl()}};
$$('[data-a]').forEach(b=>b.onclick=()=>P('textAlign',b.dataset.a));
$('#dup').onclick=()=>{const o=cv.getActiveObject();if(!o)return;o.clone(c=>{c.set({left:o.left+30,top:o.top+30,dk:undefined});cv.add(c).setActiveObject(c)},['baseSize'])};
$('#del').onclick=()=>{const o=cv.getActiveObject();if(o&&o.dk!=='ring'){cv.remove(o);cv.discardActiveObject()}};
$('#fw').onclick=()=>{const o=cv.getActiveObject();if(o){cv.bringForward(o);snap()}};$('#bk').onclick=()=>{const o=cv.getActiveObject();if(o){cv.sendBackwards(o);snap()}};
document.addEventListener('keydown',e=>{if(e.key==='Delete'&&!/INPUT|TEXTAREA/.test(document.activeElement.tagName)&&!(cv.getActiveObject()||{}).isEditing)$('#del').click()});
// صورة الطفلة
const clip=()=>new fabric.Ellipse({left:FR.cx-FR.rx,top:FR.cy-FR.ry,rx:FR.rx,ry:FR.ry,absolutePositioned:true});
function rmPhoto(){cv.getObjects().filter(o=>['photo','ring','cover'].includes(o.dk)).forEach(o=>cv.remove(o))}
$('#pf').onchange=e=>{const f=e.target.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{const im=new Image();im.onload=()=>{const k=Math.min(1,1000/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=im.width*k;c.height=im.height*k;c.getContext('2d').drawImage(im,0,0,c.width,c.height);fabric.Image.fromURL(c.toDataURL('image/jpeg',.88),fi=>{rmPhoto();const s=Math.max(2*FR.rx/fi.width,2*FR.ry/fi.height);fi.set({dk:'photo',left:FR.cx,top:FR.cy,originX:'center',originY:'center',scaleX:s,scaleY:s,baseSize:s,clipPath:clip(),perPixelTargetFind:true});const ring=new fabric.Ellipse({dk:'ring',left:FR.cx-FR.rx,top:FR.cy-FR.ry,rx:FR.rx,ry:FR.ry,fill:'',stroke:'#e3ab22',strokeWidth:8,selectable:false,evented:false});const cov=new fabric.Rect({dk:'cover',left:48,top:52,width:252,height:358,rx:30,ry:30,fill:'#fff',selectable:false,evented:false,shadow:new fabric.Shadow({color:'#fff',blur:24})});cv.add(cov);cv.add(fi);cv.add(ring);const ts=cv.getObjects().filter(o=>o.type==='textbox');cv.sendToBack(fi);cv.sendToBack(cov);cv.bringToFront(ring);ts.forEach(t=>cv.bringToFront(t));cv.setActiveObject(fi);$('#pz').value=100;cv.requestRenderAll()})};im.src=r.result};r.readAsDataURL(f);e.target.value=''};
$('#pz').oninput=e=>{const o=cv.getObjects().find(x=>x.dk==='photo');if(o){const s=o.baseSize*e.target.value/100;o.set({scaleX:s,scaleY:s});o.setCoords();cv.requestRenderAll();snap()}};
$('#pdel').onclick=()=>{rmPhoto();cv.requestRenderAll()};
// تكبير
function zoomTo(z){zoom=Math.max(.2,Math.min(3,z));cv.setDimensions({width:W*zoom,height:H*zoom},{cssOnly:true});$('#wrap').style.width=W*zoom+'px';$('#wrap').style.height=H*zoom+'px';$('#zv').textContent=Math.round(zoom*100)+'%'}
function fitZ_(){const s=$('#stage');zoomTo(Math.min((s.clientWidth-24)/W,(s.clientHeight-24)/H))}
$('#zi').onclick=()=>zoomTo(zoom*1.2);$('#zo').onclick=()=>zoomTo(zoom/1.2);$('#zf').onclick=fitZ_;addEventListener('resize',fitZ_);
// تصدير
async function render(){cv.discardActiveObject();cv.renderAll();await document.fonts.ready;const bg=$('#bg');if(!bg.complete)await bg.decode();const c=document.createElement('canvas');c.width=OW;c.height=OH;const x=c.getContext('2d');x.drawImage(bg,0,0,OW,OH);x.drawImage(cv.toCanvasElement(OW/W),0,0,OW,OH);return c}
const fn=()=>'شهادة-'+(S.d.name||'تلميذ');
const NAT=()=>window.Capacitor&&Capacitor.isNativePlatform&&Capacitor.isNativePlatform();
async function dl(url,name){if(NAT()){try{const ext=name.split('.').pop(),f='certificate-'+Date.now()+'.'+ext,r=await Capacitor.Plugins.Filesystem.writeFile({path:f,data:url.split(',')[1],directory:'CACHE'});await Capacitor.Plugins.Share.share({title:f,url:r.uri,dialogTitle:'حفظ أو مشاركة الشهادة'});}catch(e){alert('تعذر الحفظ: '+e.message)}return}
const a=document.createElement('a');a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove()}
const msg=t=>$('#msg').textContent=t;
$('#xn').onclick=async()=>{msg('جار التحضير…');dl((await render()).toDataURL('image/png'),fn()+'.png');msg('تم تحميل PNG')};
$('#xj').onclick=async()=>{msg('جار التحضير…');dl((await render()).toDataURL('image/jpeg',.95),fn()+'.jpg');msg('تم تحميل JPG')};
$('#xp').onclick=async()=>{msg('جار التحضير…');const p=new jspdf.jsPDF({orientation:'l',unit:'mm',format:'a4'});p.addImage((await render()).toDataURL('image/jpeg',.95),'JPEG',0,0,297,210);dl(p.output('datauristring'),fn()+'.pdf');msg('تم تحميل PDF')};
$('#xpr').onclick=async()=>{$('#pimg').src=(await render()).toDataURL('image/jpeg',.95);setTimeout(()=>print(),300)};
$('#prev').onclick=async()=>{$('#pvi').src=(await render()).toDataURL('image/jpeg',.8);$('#pv').hidden=false};$('#pvx').onclick=()=>$('#pv').hidden=true;
$('#batch').onclick=async()=>{const ns=$('#names').value.split('\n').map(s=>s.trim()).filter(Boolean);if(!ns.length)return alert('اكتب أسماء التلاميذ، اسما في كل سطر');const old=S.d.name,p=new jspdf.jsPDF({orientation:'l',unit:'mm',format:'a4'});for(let i=0;i<ns.length;i++){S.d.name=ns[i];sync(false);msg(`جار التحضير ${i+1}/${ns.length}`);p.addImage((await render()).toDataURL('image/jpeg',.92),'JPEG',0,0,297,210);if(i<ns.length-1)p.addPage()}dl(p.output('datauristring'),'certificates.pdf');S.d.name=old;fillForm();sync(false);msg('تم تحميل PDF بعدد '+ns.length+' شهادة')};
$('#reset').onclick=()=>{if(!confirm('إعادة التصميم إلى الوضع الأصلي؟'))return;cv.clear();S.d={...D0};fillForm();sync(true)};
// تشغيل
(async()=>{let saved;try{saved=JSON.parse(localStorage.getItem(KEY))}catch(e){}
try{JSON.parse(localStorage.getItem(CK)||'[]').forEach(t=>TPL.push(t))}catch(e){}await document.fonts.load('700 20px Cairo');await document.fonts.load('700 20px Amiri');
if(saved){S.d={...D0,...saved.d};S.tid=TPL.some(t=>t.id===saved.tid)?saved.tid:'b3';hist=[saved.j];pos=0;fillForm();setTpl(S.tid);lock=true;cv.loadFromJSON(saved.j,()=>{lock=false;cv.renderAll();btns()})}else{fillForm();setTpl(S.tid);sync(true)}
fabric.util.clearFabricFontCache();fitZ_();ctl();window.__ready=1})();
