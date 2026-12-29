/* ============ APP ============ */
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const TRACKS=COURSE.tracks,TK=Object.keys(TRACKS),trackOf=x=>x.track||TK[0];
const strip=h=>String(h||'').replace(/<[^>]+>/g,' ').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&').replace(/&nbsp;/g,' ').replace(/\s+/g,' ').trim();
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
if(COURSE.lang)LANG=COURSE.lang;
const PAPER=!!COURSE.paper; // a handwritten exam: no boxes to type in. The student writes on paper, checks, and taps what was missed

/* ---------- steps: content written for the first engine {b, q, hook} becomes two screens ---------- */
function split(b){ // short part first, the rest behind "More"
  const bl=String(b||'').match(/<(p|ul|ol|div|pre|table|figure|h\d)\b[\s\S]*?<\/\1>/g)||[b||''];let a='',n=0,i=0;
  while(i<bl.length&&(n<90||n+strip(bl[i]).length<=260)){a+=bl[i];n+=strip(bl[i]).length;i++}
  return{say:a,more:bl.slice(i).join('')};
}
function norm(s,m){
  if(s.beats)return s;const q=s.q||{},b=split(s.b),f=STEPFIG[s.id];
  return{...s,fig:f,lec:strip(s.b),beats:[{ask:esc(s.t),...b,hook:s.hook,hookId:s.id},q.k==='mcq'?{ask:esc(q.p),o:q.o.map(esc),x:esc(q.x||''),fig:null}:{ask:esc(q.p||s.t),rec:q.a||'',fig:null}]};
}
const ALL=M.flatMap(m=>m.steps.map(s=>({...norm(s,m),mod:m,track:trackOf(m)}))),byId=Object.fromEntries(ALL.map(s=>[s.id,s]));
const isQ=b=>b.sketch||b.o||b.gaps||b.num||b.order||b.write||b.rec!==undefined;

/* ---------- progress: this browser, plus the account when the page runs on claude.ai ---------- */
const KEY='trainer-'+COURSE.key,blank=()=>({done:{},cards:{},t:[],drills:{},mock:{},cur:null,prac:{f:'mixed',tr:''},stuck:{},qs:[],u:0});
let S=blank();try{S=Object.assign(blank(),JSON.parse(localStorage.getItem(KEY)||'{}'))}catch{}
let db=null,saveT=null;
function save(){S.u=Date.now();try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}clearTimeout(saveT);if(db)saveT=setTimeout(push,1500)}
async function push(){try{await db.doc('progress/me').set(JSON.parse(JSON.stringify(S)))}catch(e){if(e?.code==='invalid_argument')db=null}}
const u0=S.u; // the account copy is read before anything is written to it, so a new device cannot overwrite it with an empty one
(async function connect(){let d,x;try{x=await self.claude?.use('db')}catch{}if(!x)return;
  try{d=await x.doc('progress/me').get()}catch{}if(!d||!d.exists&&d.metadata?.fromCache)return setTimeout(connect,8000);
  const v=d.exists?JSON.parse(JSON.stringify(d.data())):{},used=S.u!==u0;db=x;
  if((v.u||0)>u0){S=used?{...blank(),...v,done:{...v.done,...S.done},cards:{...v.cards,...S.cards},mock:{...v.mock,...S.mock},cur:S.cur}:Object.assign(blank(),v);if(!used)render()}if(used||(v.u||0)<u0)save()})();
const card=id=>S.cards[id]||(S.cards[id]={box:0,last:0,wrong:0});
const grade=(id,ok)=>{const c=card(id);c.last=Date.now();if(ok)c.box=Math.min(4,c.box+1);else{c.box=0;c.wrong++}};

/* ---------- pace: steps left in this part and when they end at your own speed ---------- */
let clock=Date.now();
function lap(){const d=Math.min(Date.now()-clock,8*6e4);clock=Date.now();if(d>5e3)S.t=[...S.t,d].slice(-20)}
const per=()=>S.t.length<4?(COURSE.min||3)*6e4:S.t.slice().sort((a,b)=>a-b)[S.t.length>>1];
const left=t=>ALL.filter(s=>s.track===t&&!S.done[s.id]).length;
const mins=n=>{const m=Math.max(5,Math.round(n*per()/3e5)*5);return m<60?m+' min':Math.floor(m/60)+' h'+(m%60?' '+m%60+' min':'')};
function pace(){const t=byId[S.cur?.id]?.track||TK.find(left)||TK[0],n=left(t);$('#pace').textContent=n?`${n} step${n>1?'s':''} left, done by ${new Date(Date.now()+n*per()).toTimeString().slice(0,5)}`:'This part is done'}

/* ---------- figures: a state F and a pure draw(F); taps and sliders change F, the figure redraws and animates ---------- */
function morph(a,b){ // patch old nodes in place so CSS transitions run and focus stays
  if(a.nodeName!==b.nodeName||a.dataset?.n!==b.dataset?.n){a.replaceWith(b);return}
  if(a.nodeType!==1){if(a.data!==b.data)a.data=b.data;return}
  for(const x of [...a.attributes])if(!b.hasAttribute(x.name))a.removeAttribute(x.name);
  for(const x of b.attributes)if(a.getAttribute(x.name)!==x.value)a.setAttribute(x.name,x.value);
  const p=[...a.childNodes],q=[...b.childNodes];q.forEach((n,i)=>p[i]?morph(p[i],n):a.append(n));p.slice(q.length).forEach(n=>n.remove());
}
const paint=(el,html)=>{const t=document.createElement('div');t.innerHTML=html;if(!el.childNodes.length)el.append(...t.childNodes);else{const p=[...el.childNodes],q=[...t.childNodes];q.forEach((n,i)=>p[i]?morph(p[i],n):el.append(n));p.slice(q.length).forEach(n=>n.remove())}};
function asFig(f){
  if(!f)return null;if(typeof f==='function')return{draw:f};if(typeof f==='string')return{draw:()=>f};
  if(f.frames){const fr=STEPS[f.frames]();return{s:{i:0},ctl:[{k:'i',n:fr.length}],free:'i',draw:F=>`${fr[F.i].svg}<figcaption>${fr[F.i].say}</figcaption>`}}return f;
}
const apply=(F,p)=>{for(const q of [].concat(p??[]))if(typeof q==='function')q(F);else Object.assign(F,structuredClone(q));return F};
function stateAt(step,i,fig){const F=structuredClone(fig.s||{});
  for(let k=0;k<=i;k++){const b=step.beats[k];if((b.fig===undefined?step.fig:b.fig)!==fig.src)continue;apply(F,b.s);if(k<i)apply(F,b.then)}return F}

/* ---------- one screen ---------- */
let X=null; // what is on screen now
function screen(o){
  document.title=COURSE.title;
  $('#v').innerHTML=`<div class="step ${o.o&&long(o.o)?'tall':''}"><div class="wrap">${o.segs?`<ol class="beats" aria-label="Screen ${o.segs[0]+1} of ${o.segs[1]}">${Array.from({length:o.segs[1]},(_,k)=>`<li class="${k<=o.segs[0]?'on':''}"></li>`).join('')}</ol>`:'<div class="beats"></div>'}
  <div class="where">${o.where}<span class="end"><button class="link" id="stuck" aria-expanded="false">I'm stuck, explain</button></span></div></div>
  <div class="wrap"><h1 id="ask">${o.ask}</h1></div>
  <div class="field"><div class="wrap"><div class="stage" id="stage"><div class="pane"><div id="left"></div><div class="ctl" id="ctl"></div></div><div class="pane" id="right"></div>
  <aside class="help" id="help" hidden aria-label="Ask about this step"><div class="chips"><button data-q="Explain this more simply.">Simpler</button><button data-q="Give me a hint, not the answer.">Just a hint</button><button data-q="Walk me through one more small example.">Another example</button></div>
  <form id="helpf"><input id="helpq" aria-label="Your question" placeholder="Ask about this step" autocomplete="off"><button>Ask</button></form><p class="reply" id="reply" aria-live="polite"></p></aside></div></div></div>
  <div class="act"><div class="wrap"><div class="opts" id="opts"></div><p class="say quiet" id="say" aria-live="polite"></p><button class="link" id="alt" hidden></button><button class="go" id="go" hidden>Continue</button></div></div></div>`;
  X=o;$('#stuck').onclick=()=>help($('#help').hidden);
  $$('.chips button',$('#help')).forEach(b=>b.onclick=()=>askClaude(b.dataset.q));$('#helpf').onsubmit=e=>{e.preventDefault();const q=$('#helpq').value.trim();if(q)askClaude(q)};
  $('#go').onclick=()=>X.go?.();
}
const long=o=>{const n=o.map(t=>strip(t).replace(/[\[\]]/g,'').length);return n.length>2&&n.reduce((a,b)=>a+b)>44||n.some(x=>x>26)};
const say=(h,quiet)=>{const s=$('#say');s.innerHTML=h;s.classList.toggle('quiet',!!quiet)};
const go=(t,fn,focus=true)=>{const b=$('#go');b.textContent=t;b.hidden=false;X.go=fn;if(focus)b.focus({preventScroll:true})};
const verdict=(ok,h)=>say((ok?'<strong class="g">✓ Right.</strong> ':'<strong>Not this time.</strong> ')+h);

/* plays beat i of a step. done(ok) is called once when a question is answered; next() on Continue */
function beat(step,i,where,segs,done,next){
  if(step.beats[i].learn||step.beats[i].sketch)return essay(step,step.beats[i],where,segs,done,next);
  if(step.beats[i].write)return write({...ESSAYS.find(e=>e.id===step.beats[i].write),title:step.beats[i].ask},where,done,next,segs);
  const b=step.beats[i],src=b.fig===undefined?step.fig:b.fig,fig=asFig(src);if(fig)fig.src=src;
  const col=step.c||{},ck=Object.keys(col).sort((x,y)=>y.length-x.length);
  const tint=t=>String(t??'').replace(/\[([^\]\[]+)\]/g,(m,k)=>col[k]?`<b class="t${CK[col[k]]}">${k}</b>`:m);
  const o=b.o?b.o.map((t,k)=>({t:tint(t),k})):null,sorted=o&&(b.keep||b.o.every(t=>!isNaN(strip(t)))),order=o&&(sorted?o.slice().sort((x,y)=>strip(x.t).localeCompare(strip(y.t),'en',{numeric:true})):shuffle(o));
  screen({o:o&&o.map(x=>x.t),where,segs,ask:tint(b.ask),lec:step.lec||step.beats.map(q=>strip((q.say||'')+' '+(q.x||''))).join(' '),title:step.t,open:!isQ(b)});
  const st=$('#stage'),L=$('#left'),R=$('#right');let F=fig?stateAt(step,i,fig):{},answered=false,touched=false,free=new Set((b.free??(isQ(b)?'':fig?.free)??'').split(' ').filter(Boolean));
  X.F=()=>F;
  const text=(b.say?`<div class="txt">${tint(b.say)}</div>`:'')+(b.hook?`<p class="hook">${HOOKSRC[b.hookId]?`<img src="${HOOKSRC[b.hookId]}" alt="${esc(HOOKIMG[b.hookId]||'')}">`:''}${tint(b.hook)}</p>`:'')+(b.more&&!isQ(b)?`<details class="more"><summary>More</summary><div class="txt">${tint(b.more)}</div></details>`:'');
  const own=b.gaps?gapsHTML(b,col):b.num?numHTML(b.num):b.order?'<p class="cap">Your order. Tap a line to take it back.</p><div id="built"></div>':'';
  function draw(){
    if(!fig)return;const p=[].concat(fig.draw(F,{done:answered,i}));paint(L,p[0]);
    if(p[1]&&!own&&!text)paint(R,p[1]);
    $$('[data-tap],[data-set],[data-do]',st).forEach(g=>{const k=g.dataset.tap||g.dataset.do||g.dataset.set.split(':')[0],on=free.has(k);g.classList.toggle('locked',!on);g.classList.toggle('nudge',on&&!touched);on?g.setAttribute('tabindex',0):g.removeAttribute('tabindex')});ctl()}
  function change(k){touched=true;fig.on?.(F,k);draw()}
  function hit(g){if(!g||g.classList.contains('locked'))return;const d=g.dataset;
    if(d.tap){F[d.tap]=F[d.tap]?0:1;change(d.tap)}else if(d.do){fig.act[d.do](F);touched=true;draw()}else{const [k,v]=d.set.split(':');F[k]=isNaN(v)?v:+v;change(k)}}
  st.onclick=e=>hit(e.target.closest('[data-tap],[data-set],[data-do]'));
  st.onkeydown=e=>{const g=e.target.closest?.('[data-tap],[data-set],[data-do]');if(g&&(e.key==='Enter'||e.key===' ')){e.preventDefault();e.stopPropagation();hit(g)}};
  let timer=null;
  function ctl(){const C=$('#ctl'),cs=(fig.ctl||[]).filter(c=>free.has(c.k));if(!cs.length){C.textContent='';return}
    if(!C.childElementCount){C.innerHTML=cs.map(c=>c.n?`<button data-s="-1">Back</button><button data-s="1">Next</button><button data-s="0">Play</button><span class="small" data-o="${c.k}"></span>`:`<label>${c.l||c.k}<input type="range" data-r="${c.k}" min="${c.min}" max="${c.max}" step="${c.step||1}"><output data-o="${c.k}"></output></label>`).join('');
      $$('[data-r]',C).forEach(r=>r.oninput=()=>{st.classList.add('live');F[r.dataset.r]=+r.value;change(r.dataset.r);st.classList.remove('live')});
      const c=cs.find(c=>c.n),stop=()=>{clearInterval(timer);timer=null};
      if(c)$$('[data-s]',C).forEach(q=>q.onclick=()=>{const d=+q.dataset.s,n=typeof c.n==='function'?c.n(F):c.n,was=timer;stop();if(d)F[c.k]=Math.max(0,Math.min(n-1,F[c.k]+d));else if(!was){if(F[c.k]>=n-1)F[c.k]=0;timer=setInterval(()=>{if(!C.isConnected||F[c.k]>=n-1){stop();if(C.isConnected)draw();return}F[c.k]++;change(c.k)},c.ms||1300)}change(c.k)})}
    cs.forEach(c=>{const out=$(`[data-o="${c.k}"]`,C);if(c.n){const n=typeof c.n==='function'?c.n(F):c.n;out.textContent=`${F[c.k]+1} of ${n}`;$('[data-s="-1"]',C).disabled=F[c.k]<=0;$('[data-s="1"]',C).disabled=F[c.k]>=n-1;$('[data-s="0"]',C).textContent=timer?'Pause':'Play'}else{out.textContent=c.f?c.f(F[c.k]):F[c.k];$(`[data-r="${c.k}"]`,C).value=F[c.k]}})}

  if(b.order){L.innerHTML='<p class="cap">Tap the lines in order.</p><div id="bank"></div>'}
  else if(fig)draw();
  if(own)R.innerHTML=own;else if(text)R.innerHTML=text;
  if(b.pre&&!fig){L.innerHTML=b.pre}
  const vb=(L.querySelector('svg')?.getAttribute('viewBox')||'').split(' '),wide=vb.length>3&&vb[2]/vb[3]>2.1;
  st.className='stage '+(!L.innerHTML||!R.innerHTML&&!sample?'solo':'')+(L.innerHTML&&wide&&R.innerHTML&&!own?' stack':'')+(own&&!fig||b.order||fig?.even?' even':'');
  if(!L.innerHTML)L.parentElement.hidden=true;X.side=own||b.order?'left':'right';

  const bare=!fig&&!own&&!text&&!b.pre&&!b.order; // nothing to look at: the answers or a writing area take the space
  if(bare){L.parentElement.hidden=false;if(o)L.append($('#opts'));else if(b.rec!==undefined&&!PAPER)L.innerHTML='<textarea id="ans" aria-label="Your answer" placeholder="Write it here, on paper, or say it out loud"></textarea>'}
  const finish=(ok,h)=>{answered=true;X.open=true;done?.(ok);
    const ps=[].concat(b.then??[]);if(b.unlock)free=new Set(b.unlock.split(' '));
    if(fig&&!own)ps.length?ps.forEach((p,k)=>setTimeout(()=>{if(L.isConnected){apply(F,p);draw()}},k*(b.ms||650))):draw();
    else if(fig&&ps.length){apply(F,ps);draw()}
    if(own&&b.hook)R.insertAdjacentHTML('beforeend',text);
    verdict(ok,tint(h||''));if(b.more)moreLink(b.more,tint);go(next?.label||'Continue',next)};
  if(o){$('#opts').className='opts '+(long(b.o)?'long':'');const digits=o.every(x=>/^\d$/.test(strip(x.t)));
    $('#opts').innerHTML=order.map((x,k)=>`<button data-k="${x.k}" data-key="${digits?strip(x.t):k+1}"><span>${x.t}</span>${digits?'':` <kbd>${k+1}</kbd>`}</button>`).join('');
    say(b.hint?tint(b.hint):`Pick one, or press ${digits?order.map(x=>strip(x.t)).join(' or '):o.length>2?'1 to '+o.length:'1 or 2'}.`,true);
    $('#opts').onclick=e=>{const q=e.target.closest('button');if(!q||answered)return;const ok=q.dataset.k==='0';$$('#opts button').forEach(z=>{z.disabled=true;z.classList.toggle('ok',z.dataset.k==='0');z.classList.toggle('mine',z===q)});finish(ok,b.x)}}
  else if(b.gaps&&PAPER){const f=$$('.blank',R);say('Write the missing parts on paper, by number. '+tint(b.hint||''),true);
    go('Check',()=>{answered=X.open=true;f.forEach((q,k)=>{q.innerHTML=`<small>${k+1}</small> ${esc(q.dataset.a.split('|')[0])}`;q.classList.add('ok')});
      if(fig&&b.then){apply(F,b.then);draw()}if(b.hook)R.insertAdjacentHTML('beforeend',text);if(b.more)moreLink(b.more,tint);tapMissed(f,'part',tint(b.x),done,next)})}
  else if(b.gaps||b.num){const f=$$('input',R);say(b.hint?tint(b.hint):b.num?'Fractions like 3/8 are fine.':'Type what is missing. Enter moves to the next one.',true);
    f.forEach((q,k)=>q.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();e.stopPropagation();(answered||!f[k+1]?$('#go'):f[k+1])[answered||!f[k+1]?'click':'focus']()}});f[0].focus({preventScroll:true});
    go('Check',()=>{const n=b.gaps?markGaps(f):markNum(f,b.num);finish(n===f.length,(n===f.length?'':`${n} of ${f.length}. `)+(b.x||(n===f.length?'You can write this one.':'The missing parts are shown in green.')))},false)}
  else if(b.order)orderDrill(b,(ok,h)=>finish(ok,h));
  else if(b.rec!==undefined){say(b.hint?tint(b.hint):'Answer from memory first, then compare.',true);
    go('Show the answer',()=>{X.open=true;const mine=$('#ans')?.value.trim();if(bare)L.innerHTML=mine?`<p class="cap">Yours</p><div class="yours">${esc(mine)}</div>`:'';R.innerHTML=`${mine?'<p class="cap">Model answer</p>':''}<div class="txt">${tint(b.rec)}</div>`;L.parentElement.hidden=!L.innerHTML;if(mine)st.className='stage even';$('#go').hidden=true;say('Did you have it?',true);$('#opts').className='opts';$('#opts').innerHTML='<button data-key="1">I had it <kbd>1</kbd></button><button data-key="2">I missed it <kbd>2</kbd></button>';
      $('#opts').onclick=e=>{const q=e.target.closest('button');if(!q||answered)return;answered=true;done?.(q.dataset.key==='1');$('#opts').innerHTML='';next()}},false)}
  else{if(b.hint)say(tint(b.hint),true);go(next?.label||'Continue',next)}
}
/* paper: the answer is on screen, the student taps every part that is not on the paper. Nothing tapped counts as right */
function tapMissed(els,what,x,done,next,allow=0){
  const n=()=>els.filter(e=>e.getAttribute('aria-pressed')==='true').length,upd=first=>{const k=n();say(`<strong>${k?k+' missed.':`Tap every ${what} you missed.`}</strong> ${x||''}`);go(k?'Continue':'I had it all',()=>{done?.(n()<=els.length*allow);next()},first)};
  els.forEach(e=>{e.setAttribute('role','button');e.tabIndex=0;e.setAttribute('aria-pressed','false');const t=()=>{e.setAttribute('aria-pressed',e.getAttribute('aria-pressed')!=='true');upd(false)};
    e.onclick=t;e.onkeydown=v=>{if(v.key==='Enter'||v.key===' '){v.preventDefault();v.stopPropagation();t()}}});upd(true)}
function moreLink(h,tint){const a=$('#alt');a.textContent='More';a.hidden=false;a.onclick=()=>{a.hidden=true;$('#stage').insertAdjacentHTML('beforeend',`<div class="txt" style="grid-column:1/-1">${tint(h)}</div>`)}}

/* ---------- answers you type ---------- */
function gapsHTML(b,col){const g=[];const t=b.gaps.replace(/\{\{(.+?)\}\}/g,(_,a)=>{g.push(a);return'\u0001'+(g.length-1)+'\u0002'});
  const h=b.plain?`<p class="fill">${esc(t)}</p>`:code(t,{c:col});
  return(b.cap?`<p class="cap">${b.cap}</p>`:'')+h.replace(/\u0001(\d+)\u0002/g,(_,k)=>PAPER?`<span class="gap blank" data-a="${esc(g[k]).replace(/"/g,'&quot;')}" style="min-width:${Math.max(5,g[k].split('|')[0].length+3)}ch"><small>${+k+1}</small></span>`:`<input class="gap" data-a="${esc(g[k]).replace(/"/g,'&quot;')}" style="width:${Math.max(4,Math.max(...g[k].split('|').map(x=>x.length))+2.5)}ch" aria-label="Gap ${+k+1}" autocomplete="off" autocapitalize="off" spellcheck="false">`)}
const flat=s=>String(s).toLowerCase().replace(/["“”]/g,"'").replace(/\s+/g,'').replace(/;$/,'');
function markGaps(f){let n=0;f.forEach(q=>{const a=q.dataset.a.split('|'),ok=a.some(x=>flat(x)===flat(q.value));n+=ok;q.readOnly=true;q.classList.add(ok?'ok':'no');if(!ok)q.insertAdjacentHTML('afterend',` <i class="fix">${esc(a[0])}</i>`)});return n}
const num=s=>{s=String(s).trim().replace(/,/g,'.').replace(/%$/,'');const m=s.match(/^(-?[\d.]+)\s*\/\s*([\d.]+)$/);return s===''?NaN:m?m[1]/m[2]:Number(s)};
const near=(v,a,tol)=>Math.abs(v-a)<=(tol??Math.max(.011,Math.abs(a)*.01));
const numHTML=f=>`<div class="nums">${f.map((q,k)=>`<label><span>${q[0]}</span><input class="num" data-k="${k}" inputmode="decimal" autocomplete="off"></label>`).join('')}</div>`;
function markNum(f,a){let n=0;f.forEach((q,k)=>{const ok=near(num(q.value),a[k][1],a[k][2]);n+=ok;q.readOnly=true;q.classList.add(ok?'ok':'no');if(!ok)q.insertAdjacentHTML('afterend',`<i class="fix">${f3(a[k][1])}</i>`)});return n}
function orderDrill(b,done){const cl='pl'+(b.text?' txtl':''),bank=shuffle(b.order.map(t=>({t,in:1})).concat((b.dis||[]).map(t=>({t}))));let mine=[],end=false;
  const d=()=>{$('#bank').innerHTML=bank.map((l,k)=>l.used?'':`<button class="${cl}" data-k="${k}">${esc(l.t.trim())}</button>`).join('');$('#built').innerHTML=mine.map((l,k)=>`<button class="${cl} ${l.m||''}" data-k="${k}">${esc(l.t)}</button>`).join('');say(`${mine.length} of ${b.order.length} lines.${b.dis?.length?` ${b.dis.length} extra line${b.dis.length>1?'s do':' does'} not belong.`:''}`,true)};d();
  $('#bank').onclick=e=>{const q=e.target.closest('button');if(q&&!end){const l=bank[q.dataset.k];l.used=1;mine.push(l);mine.forEach(z=>z.m='');d()}};
  $('#built').onclick=e=>{const q=e.target.closest('button');if(q&&!end){const l=mine.splice(q.dataset.k,1)[0];l.used=0;mine.forEach(z=>z.m='');d()}};
  let tries=0;const check=()=>{const bad=mine.findIndex((l,k)=>l.t.trim()!==b.order[k]?.trim()),full=bad<0&&mine.length===b.order.length;mine.forEach((l,k)=>l.m=bad<0||k<bad?'good':k===bad?'bad':'');tries++;d();
    if(full){end=true;mine=b.order.map(t=>({t,m:'good'}));d();done(tries===1,b.x||(tries===1?'Every line in place.':'Every line is in place now.'))}
    else{say(bad<0?`Good so far: ${mine.length} of ${b.order.length} lines.`:`Line ${bad+1} is not right: ${mine[bad].in?'it belongs somewhere else':'it does not belong in this design'}. Tap it to take it back.`);const a=$('#alt');if(tries>1){a.textContent='Show the order';a.hidden=false;a.onclick=()=>{a.hidden=true;end=true;mine=b.order.map(t=>({t,m:'good'}));bank.forEach(l=>l.used=1);d();done(false,'This is the full order. It comes back in Practice.')}}}};
  go('Check',check,false)}

/* ---------- Learn ---------- */
const tagBtn=s=>`<button class="tag" id="map">${TRACKS[s.track]}</button><span>${s.src||s.mod.lec+', '+s.mod.title}</span>${s.asked?`<span class="asked">${esc(s.asked)}</span>`:''}`;
function learn(){
  const s=byId[S.cur?.id];if(!s||S.cur.map)return map();
  const i=Math.min(S.cur.i||0,s.beats.length-1);let miss=S.cur.miss||0;
  const next=()=>{if(i<s.beats.length-1){S.cur={id:s.id,i:i+1,miss};save();return learn()}
    if(!S.done[s.id])lap();S.done[s.id]=Date.now();if(s.beats.some(isQ))grade(s.id,!miss);const seq=ALL.filter(x=>x.track===s.track),n=seq[seq.indexOf(s)+1];
    if(!n||n.mod!==s.mod){save();return modEnd(s,n)}S.cur={id:n.id,i:0};save();learn()};
  beat(s,i,tagBtn(s),[i,s.beats.length],ok=>{if(!ok)miss++;S.cur.miss=miss;save()},next);
  $('#map').onclick=()=>{S.cur.map=1;save();learn()};
  if(i||ALL.indexOf(s)){$('.where .end').insertAdjacentHTML('afterbegin','<button class="link" id="back">Back</button>');$('#back').onclick=()=>{const seq=ALL.filter(x=>x.track===s.track),p=i?s:seq[seq.indexOf(s)-1]||s;S.cur={id:p.id,i:i?i-1:p.beats.length-1};save();learn()}}
  pace();scrollTo(0,0);
}
function modEnd(s,n){
  const st=ALL.filter(x=>x.mod===s.mod),bad=st.filter(x=>card(x.id).box===0&&card(x.id).last);
  screen({where:tagBtn(s),ask:`${s.mod.lec}, ${s.mod.title}: done.`});$('#stage').className='stage solo';
  $('#left').innerHTML=`<div class="txt"><p>${st.length} step${st.length>1?'s':''}. ${bad.length?`${bad.length} to look at again: ${bad.map(x=>esc(x.t)).join(', ')}.`:'You got every one right.'}</p>${n?`<p>Next: ${n.mod.lec}, ${n.mod.title}.</p>`:`<p>That was the last step of this part. Practice and a mock exam are the best use of the time you have left.</p>`}</div>`;
  $('#map').onclick=()=>{S.cur={id:s.id,i:0,map:1};save();learn()};
  if(bad.length){const a=$('#alt');a.textContent='Go over those now';a.hidden=false;a.onclick=()=>{S.cur=n?{id:n.id,i:0}:{id:s.id,i:0,map:1};S.prac.ids=bad.map(x=>x.id);save();tab('practice')}}
  go(n?'Next part':'Practice',()=>{S.cur=n?{id:n.id,i:0}:{id:s.id,i:0,map:1};save();n?learn():tab('practice')});
}
function map(){
  X=null;$('#v').innerHTML=`<div class="wrap page"><h1>${COURSE.title}</h1><p class="small">${COURSE.about||''}</p><div class="two">${TK.map(t=>{const st=ALL.filter(s=>s.track===t),d=st.filter(s=>S.done[s.id]).length;
    return`<section class="track"><h2>${TRACKS[t]}</h2><div class="small">${d?d+' of ':''}${st.length} steps${d<st.length?', about '+mins(st.length-d)+' left':', done'}</div>${st.length?`<button class="go" data-t="${t}">${d?d<st.length?'Continue':'Start again':'Start'}</button>`:''}${M.filter(m=>trackOf(m)===t).map(m=>`<details><summary><span class="small">${m.lec}</span><span>${m.title}</span><span>${m.steps.filter(s=>S.done[s.id]).length} of ${m.steps.length}</span></summary>${m.steps.map(s=>`<button class="lf ${S.done[s.id]?'done':''}" data-s="${s.id}">${esc(s.t)}</button>`).join('')}</details>`).join('')}</section>`}).join('')}</div>
    <div class="row small"><span>Progress saves ${db?'to your account':'in this browser'}.</span>${db?'':'<button class="link" id="exp">Save progress to a file</button><button class="link" id="imp">Load a progress file</button><input type="file" id="file" accept=".json" hidden>'}</div></div>`;
  $$('[data-t]').forEach(b=>b.onclick=()=>{const st=ALL.filter(s=>s.track===b.dataset.t);S.cur={id:(st.find(s=>!S.done[s.id])||st[0]).id,i:0};clock=Date.now();save();learn()});
  $$('[data-s]').forEach(b=>b.onclick=()=>{S.cur={id:b.dataset.s,i:0};clock=Date.now();save();learn()});
  if($('#exp')){$('#exp').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(S)],{type:'application/json'}));a.download=KEY+'.json';a.click()};
    $('#imp').onclick=()=>$('#file').click();$('#file').onchange=async e=>{try{S=Object.assign(blank(),JSON.parse(await e.target.files[0].text()));save();render()}catch{alert('That file is not a progress file from this trainer.')}}}
  pace();
}

/* ---------- Practice: one mixed queue of learned steps, calculations and written drills ---------- */
const KINDS={mixed:'Mixed',calc:'Calculations',write:'Written',miss:'My mistakes'};
function queue(){
  const p=S.prac,inT=x=>!p.tr||x.track===p.tr,q=[];
  if(p.ids?.length)return p.ids.map(id=>({kind:'step',id,x:byId[id]})).filter(i=>i.x);
  if(p.f==='mixed'||p.f==='miss')ALL.filter(s=>S.done[s.id]&&inT(s)&&s.beats.some(isQ)).forEach(x=>q.push({kind:'step',id:x.id,x}));
  if(p.f!=='write')LAB.map(x=>({...x,track:trackOf(x)})).filter(inT).forEach(x=>q.push({kind:'calc',id:'lab:'+x.id,x}));
  if(p.f!=='calc')ESSAYS.map(x=>({...x,track:trackOf(x)})).filter(inT).forEach(x=>q.push({kind:'write',id:'dr:'+x.id,x}));
  return p.f==='miss'?q.filter(i=>{const c=S.cards[i.id];return c&&c.last&&c.box<2&&c.wrong}):q;
}
let lastP=null;
function practice(want){
  const q=queue(),score=i=>{const c=S.cards[i.id];return c?c.box*1e13+c.last:Math.random()*1e3},pool=q.length>1?q.filter(i=>i.id!==lastP):q;
  const kinds=[...new Set(pool.map(i=>i.kind))],w={step:6,calc:2,write:2};let r=Math.random()*kinds.reduce((n,k)=>n+w[k],0),k=kinds.find(k=>(r-=w[k])<0);
  const it=q.find(i=>i.id===want)||pool.filter(i=>S.prac.ids?.length||i.kind===k).sort((a,b)=>score(a)-score(b))[0];
  const where=`<span class="chips">${Object.entries(KINDS).filter(([k])=>k!=='calc'||LAB.length).map(([k,t])=>`<button data-f="${k}" aria-pressed="${!S.prac.ids&&S.prac.f===k}">${t}</button>`).join('')}</span>${TK.length>1?`<span class="chips"><button data-r="" aria-pressed="${!S.prac.tr}">${TK.length>2?'All':'Both'} parts</button>${TK.map(t=>`<button data-r="${t}" aria-pressed="${S.prac.tr===t}">${TRACKS[t]}</button>`).join('')}</span>`:''}${S.prac.f==='write'&&!S.prac.ids&&q.length>1?`<select id="pick" aria-label="Choose a question">${q.map(i=>`<option value="${i.id}"${i===it?' selected':''}>${esc(i.x.title)}</option>`).join('')}</select>`:''}`;
  const wire=()=>{if($('#pick'))$('#pick').onchange=e=>practice(e.target.value);$$('[data-f]').forEach(b=>b.onclick=()=>{S.prac={...S.prac,f:b.dataset.f,ids:null};save();practice()});$$('[data-r]').forEach(b=>b.onclick=()=>{S.prac={...S.prac,tr:b.dataset.r,ids:null};save();practice()})};
  if(!it){screen({where,ask:S.prac.f==='miss'?'No mistakes to fix.':'Nothing here yet.'});$('#stage').className='stage solo';$('#left').innerHTML='<div class="txt">Finish a few steps in Learn, or pick another kind above. Steps you miss come back here first.</div>';wire();go('Back to Learn',()=>tab('learn'));return}
  lastP=it.id;const next=()=>{if(S.prac.ids){S.prac.ids=S.prac.ids.filter(x=>x!==it.id);if(!S.prac.ids.length){S.prac.ids=null;save();return tab('learn')}save()}practice()};next.label='Next';const done=ok=>{grade(it.id,ok);save()};
  if(it.kind==='step'){const qs=it.x.beats.map((b,i)=>i).filter(i=>isQ(it.x.beats[i]));beat(it.x,qs[Math.max(0,qs.length-1-Math.floor(Math.random()**2*qs.length))],where,null,done,next)}
  else if(it.kind==='calc'){const p=it.x.make();beat({t:it.x.t,lec:strip(p.p+' '+p.sol),beats:[{ask:it.x.t,fig:p.fig||`<div class="txt"><p>${p.p}</p></div>`,num:p.f,x:' '}]},0,where,null,ok=>{done(ok);moreLink(p.sol,t=>t);$('#alt').textContent='Show working';if(!ok)$('#alt').click()},next)}
  else write(it.x,where,done,next);
  wire();scrollTo(0,0);
}
const lineDiff=(want,got)=>{const n=s=>flat(s).replace(/;/g,'');const g=n(got);return want.split('\n').filter(l=>l.trim()&&!l.trim().startsWith('--')).filter(l=>!g.includes(n(l)))};
/* a written answer with its drawing: `learn` shows all of it once, `sketch` asks for the drawing from memory */
const ptsHTML=l=>`<ul class="pts">${l.map(t=>`<li class="pt">${esc(t)}</li>`).join('')}</ul>`,answerHTML=e=>[e.sketch||`<div class="txt">${e.model}</div>`,ptsHTML(e.points)];
function essay(step,b,where,segs,done,next){
  const e=ESSAYS.find(x=>x.id===(b.learn||b.sketch));screen({where,segs,ask:esc(b.ask),lec:step.lec,title:step.t,open:!!b.learn});X.side='right';
  const show=(l,r)=>{$('#stage').className='stage even essay'+(r?'':' solo');$('#left').innerHTML=l;$('#right').innerHTML=r};
  if(b.learn){show(...answerHTML(e));return go(next?.label||'Continue',next)}
  show(`<div class="txt"><p>${esc(b.say||'Boxes, arrows and names. It does not have to be pretty.')}</p></div>`,'');say('Draw it on paper, then check.',true);
  go('Check',()=>{X.open=true;show(e.sketch,ptsHTML(e.parts));tapMissed($$('.pt'),'part','',done,next)});
}
/* paper: the question alone, then the whole model beside the student's sheet, in two columns so that nothing scrolls */
function writePaper(e,done,next){
  const fg=e.fig?asFig(e.fig).draw({}):'';$('#stage').className='stage '+(fg?'even mid':'solo');X.side='left';
  $('#left').innerHTML=`<div class="txt"><p>${e.html||esc(e.prompt)}</p>${e.pre||''}</div>`;$('#right').innerHTML=fg;
  say('Write it on paper, then check.',true);if(e.hint){const a=$('#alt');a.textContent='Hint';a.hidden=false;a.onclick=()=>{a.hidden=true;say(esc(e.hint),true)}}
  if(!e.code)return go('Check',()=>{X.open=true;$('#alt').hidden=true;$('#ask').textContent='Compare with your paper, point by point.';$('#stage').className='stage even essay';const [l,r]=answerHTML(e);$('#left').innerHTML=l;$('#right').innerHTML=r;tapMissed($$('.pt'),'point','',done,next,.3);scrollTo(0,0)});
  go('Check',()=>{X.open=true;$('#alt').hidden=true;$('#ask').textContent='Compare with your paper, line by line.';$('#stage').className='stage solo sheet';$('#right').innerHTML='';
    $('#left').innerHTML=code(e.code);const l=$$('.ln',$('#left'));const pr=$('.code',$('#left'));if(l.length>18){pr.classList.add('cols');pr.style.setProperty('--fs',Math.max(14,Math.min(17,455/(Math.ceil(l.length/2)*1.28),495/(Math.max(...e.code.split('\n').map(t=>t.length))*.6))).toFixed(1)+'px')}l.forEach(q=>q.classList.toggle('nil',!q.textContent.trim()));
    tapMissed(l.filter(q=>q.textContent.trim()),'line','',done,next);scrollTo(0,0)});
}
function write(e,where,done,next,segs){
  if(e.lines)return beat({t:e.title,lec:e.lines.join('\n'),beats:[{ask:esc(e.prompt||e.title),order:e.lines,dis:e.dis,text:e.text}]},0,where,null,done,next);
  screen({where,segs,ask:esc(e.title),lec:strip(e.model)||e.code,title:e.title,open:false});if(PAPER)return writePaper(e,done,next);$('#stage').className='stage even';X.side='left';
  $('#left').innerHTML=`<div class="txt"><p>${e.html||esc(e.prompt)}</p>${e.pre||''}${e.fig?asFig(e.fig).draw({}):''}</div>`;const id='d:'+e.id;
  $('#right').innerHTML=`<textarea id="ans" class="${e.code?'mono':''}" spellcheck="false" aria-label="Your answer" placeholder="${e.code?'Write the code here, or on paper':'Write here, or on paper'}"></textarea>`;const a=$('#ans');a.value=S.drills[id]||'';a.oninput=()=>{S.drills[id]=a.value;save()};
  say(e.hint?esc(e.hint):'Write first, then compare.',true);
  go('Compare',()=>{X.open=true;if(e.code)$('#stage').className='stage model';const mine=a.value;delete S.drills[id];
    if(e.code&&mine.trim()){const miss=lineDiff(e.code,mine),n=e.code.split('\n').filter(l=>l.trim()&&!l.trim().startsWith('--')).length,hi=e.code.split('\n').map((l,k)=>miss.includes(l)?k+1:0).filter(Boolean);
      $('#left').innerHTML=`<p class="cap">Yours</p><pre class="code">${esc(mine)}</pre>`;$('#right').innerHTML=`<p class="cap">Model${miss.length?', shaded lines are missing or different in yours':''}</p>${code(e.code,{hi})}`;
      done(!miss.length);say(miss.length?`<strong>${n-miss.length} of ${n} lines match.</strong>`:'<strong class="g">✓ Every line matches.</strong>');return go('Next',next)}
    const pts=e.points||['My code has every line of the model, in the right order.'];
    $('#left').innerHTML=`<p class="cap">Tick what your answer had</p><div class="checks">${pts.map((t,k)=>`<label><input type="checkbox" data-p="${k}"><span>${esc(t)}</span></label>`).join('')}</div>${mine.trim()?`<p class="cap">Yours</p><div class="yours">${esc(mine)}</div>`:''}`;
    $('#right').innerHTML=`<p class="cap">Model answer</p>${e.code?code(e.code):`<div class="txt">${e.model}</div>`}`;const c=()=>$$('[data-p]:checked').length;
    const upd=()=>say(`<strong>${c()} of ${pts.length} points.</strong>`);upd();$$('[data-p]').forEach(b=>b.onchange=upd);go('Next',()=>{done(c()/pts.length>=.7);next()},false)},false);
}

/* ---------- Mock exam ---------- */
let mSel=null,mTick=null,mT=null;
const mst=id=>S.mock[id]||(S.mock[id]={phase:'brief',ans:{},ticks:{},hist:[]}),total=e=>e.qs.reduce((n,q)=>n+q.marks,0),qsc=(q,i,st)=>f3(q.rub.reduce((n,r,j)=>n+(st.ticks[i+'-'+j]?r[1]:0),0)),msc=(e,st)=>+f3(e.qs.reduce((n,q,i)=>n+ +qsc(q,i,st),0));
function mock(){
  clearInterval(mTick);X=null;const e=MOCK.find(x=>x.id===mSel);
  if(!e){$('#v').innerHTML=`<div class="wrap page"><h1>Mock exam</h1><p class="small">${MOCK.length?`Real time, real marks. Answer on paper${PAPER?'':' or here'}, then mark yourself against the rubric.`:'No mock exam in this trainer yet.'}</p>${COURSE.prof?`<section class="prof"><h2>What this professor does</h2><ul>${COURSE.prof.map(l=>`<li>${l}</li>`).join('')}</ul></section>`:''}<div class="two">${MOCK.map(x=>{const st=mst(x.id),h=st.hist.map(z=>z.s);return`<section class="track"><h2>${x.title}</h2><div class="small">${x.qs.length} questions, ${total(x)} marks, ${x.mins} min${x.track?', '+TRACKS[x.track].toLowerCase():''}${h.length?'. Your scores: '+h.join(', '):''}</div><p>${x.desc||''}</p><button class="go" data-x="${x.id}">${st.phase==='sit'?'Continue':st.phase==='mark'?'Finish marking':h.length?'Take it again':'Open'}</button></section>`}).join('')}</div></div>`;
    $$('[data-x]').forEach(b=>b.onclick=()=>{mSel=b.dataset.x;const st=mst(mSel);if(st.phase==='done'){st.phase='brief';st.ans={};st.ticks={}}mock();scrollTo(0,0)});return}
  const st=mst(e.id),head=(q,i)=>`<h3>Question ${i+1} <span>${q.type?q.type+', ':''}${q.marks} marks</span></h3>`;let h='';
  if(st.phase==='brief')h=`<h1>${e.title}</h1><p>${e.desc||''}</p><p>${e.qs.length} questions, ${total(e)} marks, ${e.mins} minutes. Get paper and a pen, and close your notes.</p><div class="row"><button class="go" id="mgo" style="margin:0">Start the timer</button><button class="link" id="mgo0">Without a timer</button><button class="link" id="mback">All mocks</button></div>`;
  else if(st.phase==='sit')h=`<div class="sticky">${e.title}<span id="mtimer">${st.mins?'':'No timer'}</span></div>${e.qs.map((q,i)=>`<div class="mq">${head(q,i)}${q.mcq?`<p>${q.intro}</p>`+q.mcq.map((t,n)=>`<fieldset class="mcq"><legend>${n+1}. ${t[0]}</legend>${t[1].map((o,k)=>`<label><input type="radio" name="q${i}-${n}" data-q="${i}" data-n="${n}" value="${'abcd'[k]}" ${(st.ans[i]||{})[n]==='abcd'[k]?'checked':''}><span>${o}</span></label>`).join('')}</fieldset>`).join(''):`<div>${q.q}</div>${q.fig?asFig(q.fig).draw({}):''}${PAPER?'':`<textarea data-i="${i}" aria-label="Answer to question ${i+1}" placeholder="Write here, or on paper" spellcheck="false">${esc(st.ans[i]||'')}</textarea>`}`}</div>`).join('')}<div class="row"><button class="go" id="mfin" style="margin:0">Finish and mark it</button><button class="link" id="mquit">Give up this attempt</button></div>`;
  else if(st.phase==='mark')h=`<div class="sticky">Marking: ${e.title}<span><b id="ms">${msc(e,st)}</b> of ${total(e)}</span></div>${e.qs.map((q,i)=>`<div class="mq">${head(q,i)}<details class="more"><summary>Show the question</summary>${q.q}</details>${q.mcq?'':st.ans[i]?`<p class="cap">Yours</p><div class="yours">${esc(st.ans[i])}</div>`:''}<p class="cap">Tick what your answer earned</p><div class="checks">${q.rub.map((r,j)=>`<label><input type="checkbox" data-k="${i}-${j}" ${st.ticks[i+'-'+j]?'checked':''}><span>${esc(r[0])}</span><span class="mk">${f3(r[1])}</span></label>`).join('')}</div><p class="cap">Model answer</p><div>${q.model}</div></div>`).join('')}<div class="row"><button class="go" id="msave" style="margin:0">Save this score</button></div>`;
  else{const s=st.last,weak=e.qs.map((q,i)=>({i,q,f:qsc(q,i,st)/q.marks})).filter(x=>x.f<.7).sort((a,b)=>a.f-b.f);
    h=`<h1>${s} of ${total(e)}</h1><p>${weak.length?`Look again at ${weak.map(x=>`question ${x.i+1}${x.q.type?' ('+x.q.type+')':''}`).join(', ')}, then redo them on paper.`:'A strong paper. Try the next one.'}</p>${tb(['Question','Marks'],e.qs.map((q,i)=>[`${i+1}${q.type?', '+q.type:''}`,`${qsc(q,i,st)} of ${q.marks}`]))}<div class="row"><button class="go" id="mback" style="margin:0">All mocks</button><button class="link" id="mrev">See the marking again</button></div>`}
  $('#v').innerHTML=`<div class="wrap page"><div class="paper">${h}</div></div>`;
  const on=(id,f)=>{const b=$('#'+id);if(b)b.onclick=()=>{f();save();mock();scrollTo(0,0)}},start=t=>{Object.assign(st,{phase:'sit',start:Date.now(),mins:t,ans:{},ticks:{}})};
  on('mgo',()=>start(e.mins));on('mgo0',()=>start(0));on('mback',()=>mSel=null);on('mquit',()=>{st.phase='brief';st.ans={}});on('mrev',()=>st.phase='mark');
  on('mfin',()=>{e.qs.forEach((q,i)=>q.mcq?.forEach((t,n)=>{if((st.ans[i]||{})[n]===t[2])st.ticks[i+'-'+n]=1}));st.phase='mark'});on('msave',()=>{st.last=msc(e,st);st.hist.push({d:Date.now(),s:st.last});st.phase='done'});
  $$('.mcq input').forEach(r=>r.onchange=()=>{const a=st.ans[r.dataset.q]||(st.ans[r.dataset.q]={});a[r.dataset.n]=r.value;save()});
  $$('textarea[data-i]').forEach(t=>t.oninput=()=>{st.ans[t.dataset.i]=t.value;clearTimeout(mT);mT=setTimeout(save,800)});
  $$('.checks input').forEach(c=>c.onchange=()=>{if(c.checked)st.ticks[c.dataset.k]=1;else delete st.ticks[c.dataset.k];save();$('#ms').textContent=msc(e,st)});
  if(st.phase==='sit'&&st.mins){const t=()=>{const el=$('#mtimer');if(!el)return clearInterval(mTick);const l=st.start+st.mins*6e4-Date.now();el.textContent=l>0?`${Math.floor(l/6e4)}:${String(Math.floor(l%6e4/1e3)).padStart(2,'0')} left`:'Time is up. Finish your sentence.'};t();mTick=setInterval(t,1000)}
}

/* ---------- Cheat sheet ---------- */
function cheat(){X=null;$('#v').innerHTML=`<div class="wrap page"><h1>Cheat sheet</h1>${TK.map(t=>{const c=CHEAT.filter(x=>(x[2]||TK[0])===t);return c.length?`<h2 style="margin-top:26px">${TRACKS[t]}</h2><div class="cheat" style="margin-top:8px">${c.map(x=>`<section><h3>${x[0]}</h3>${x[1]}</section>`).join('')}</div>`:''}).join('')}</div>`}

/* ---------- I'm stuck: on claude.ai Claude answers from this step's lecture text. Elsewhere the same question is copied, to paste into any assistant ---------- */
let sample=null,ctlA=null;(async()=>{try{sample=await self.claude?.use('sample')||null}catch{}})();
const copy=async t=>{try{await navigator.clipboard.writeText(t);return true}catch{const a=document.createElement('textarea');a.value=t;document.body.append(a);a.select();const ok=document.execCommand('copy');a.remove();return ok}};
function help(on){$('#help').hidden=!on;$('#stuck').setAttribute('aria-expanded',on);$('#stuck').textContent=on?'Close help':"I'm stuck, explain";
  const l=$('#left').parentElement,r=$('#right'),st=$('#stage');if(on)X.cls=st.className;st.className=on?'stage':X.cls||st.className;const hideL=X.side==='left'||!$('#left').innerHTML;
  l.hidden=on?hideL:!$('#left').innerHTML;r.hidden=on&&!(hideL&&r.innerHTML);$('#help').style.order=hideL&&r.innerHTML?-1:0;if(on)$('#helpq').focus({preventScroll:true})}
async function askClaude(q){
  const out=$('#reply'),x=X;ctlA?.abort();const c=ctlA=new AbortController();
  const id=S.cur?.id;if(TAB==='learn'&&id)S.stuck[id]=(S.stuck[id]||0)+1;S.qs=[...S.qs,{id:TAB==='learn'?id:lastP,q,d:Date.now()}].slice(-60);save();
  const F=x.F?JSON.stringify(x.F()).slice(0,600):'';
  const p=`You are helping a student with one step of a ${COURSE.title} trainer, days before the exam. Use only the lecture text below; say so if it does not cover the question. Answer in at most 4 short sentences of plain text, no markdown. Explain any term you use.${x.open?'':' The student has not answered the question on screen yet: guide them, and do not state its answer.'}\n\nStep: ${x.title||''}\nLecture text:\n${x.lec||''}\n\nOn screen: "${strip($('#ask').innerHTML)}"${F?'\nFigure state: '+F:''}\n\nStudent: ${q}`;
  if(!sample){out.textContent=await copy(p)?'Copied, with the lecture text of this step. Paste it into Antigravity, Gemini or Claude.':'The browser did not allow copying.';return}
  out.textContent='Asking Claude...';
  try{const r=await sample(p,{signal:c.signal,onText:({text})=>{if(c===ctlA)out.textContent=text}});if(c===ctlA)out.textContent=r.text}
  catch(e){if(c===ctlA)out.textContent=e.code==='rate_limited'?'Claude is busy. Wait a moment and ask again.':e.code==='not_granted'?'Claude was not allowed on this page, so there is no answer.':'No answer came back. Ask again.'}
}

/* ---------- tabs, keys, formulas ---------- */
let TAB='learn';const VIEW={learn,practice,mock,cheat};
function tab(t){if(!VIEW[t])t='learn';TAB=t;clearInterval(mTick);$$('.top nav button').forEach(b=>b.dataset.tab===t?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current'));try{history.replaceState(null,'','#'+t)}catch{}VIEW[t]();pace()}
const render=()=>tab(TAB);
$$('.top nav button').forEach(b=>b.onclick=()=>{if(b.dataset.tab===TAB&&TAB==='learn'&&S.cur){S.cur.map=1;save()}if(b.dataset.tab==='mock')mSel=null;tab(b.dataset.tab)});
addEventListener('keydown',e=>{if(e.target.matches?.('textarea,input:not([type=range])')||e.ctrlKey||e.metaKey||e.altKey)return;$(`#opts button[data-key="${e.key}"]:not(:disabled)`)?.click()});
self.MathJax={startup:{typeset:false,ready(){MathJax.startup.defaultReady();MathJax.startup.promise.then(()=>{document.head.append(MathJax.svgStylesheet());typeset()})}},svg:{fontCache:'local'}};
function typeset(){if(!self.MathJax?.tex2svg)return;$$('.eq.tex:not([data-m])').forEach(el=>{el.dataset.m=1;const t=el.textContent;el.textContent='';el.append(MathJax.tex2svg(t,{display:true}))})}
new MutationObserver(typeset).observe(document.body,{childList:true,subtree:true});
{const hot=self.claude?.hot;hot?.snapshot?.(()=>({S,t:TAB,m:mSel}));const start=d=>{if(d?.S&&(d.S.u||0)>=(S.u||0))S=Object.assign(blank(),d.S);mSel=d?.m||null;tab(d?.t||location.hash.slice(1))};hot?.ready?hot.ready(start):start(hot?.data)}
