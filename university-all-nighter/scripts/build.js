// Checks a course and builds its trainer.  Usage:  node build.js <course_dir> [out.html]
// course_dir holds course.js plus any other .js content files. Nothing is written if a check fails,
// unless --draft is given: that is for looking at unfinished work, never for handing it over.
const fs=require('fs'),path=require('path'),vm=require('vm');
const draft=process.argv.includes('--draft'),[dir,outArg]=process.argv.slice(2).filter(x=>x!=='--draft');if(!dir){console.log('usage: node build.js <course_dir> [out.html] [--draft]');process.exit(1)}
const eng=path.join(__dirname,'..','assets','engine'),read=f=>fs.readFileSync(f,'utf8').replace(/\r\n/g,'\n');
const files=fs.readdirSync(dir).filter(f=>f.endsWith('.js')).sort((a,b)=>(b==='course.js')-(a==='course.js')||a.localeCompare(b,'en',{numeric:true}));
if(files[0]!=='course.js'){console.log('FAIL course.js is missing in '+dir);process.exit(1)}
const kit=read(path.join(eng,'kit.js')),content=files.map(f=>[f,`{\n${read(path.join(dir,f))}\n}`]);
const F=[],W=[],I=[],ctx=vm.createContext({console,structuredClone});
const run=(src,name)=>{try{vm.runInContext(src,ctx,{filename:name,timeout:20000})}catch(e){console.log(`FAIL ${name}: ${e.message}\n${String(e.stack).split('\n').slice(0,3).join('\n')}`);process.exit(1)}};
run(kit,'kit.js');content.forEach(([f,s])=>run(s,f));
const {COURSE,M,LAB,ESSAYS,MOCK,CHEAT,STEPFIG,STEPS}=vm.runInContext('({COURSE,M,LAB,ESSAYS,MOCK,CHEAT,STEPFIG,STEPS})',ctx);
const strip=h=>String(h??'').replace(/<[^>]+>/g,' ').replace(/&[a-z]+;/g,'x').replace(/\s+/g,' ').trim(),bad=/\bNaN\b|\bundefined\b|\[object /,badT=/\bundefined\b|\[object /; // NaN is a real word in some lessons

for(const k of ['title','key','tracks','about'])if(!COURSE[k])F.push('course.js: COURSE.'+k+' is missing');
const tracks=Object.keys(COURSE.tracks||{}),okT=(x,n)=>{if(x.track&&!tracks.includes(x.track))F.push(`${n}: unknown track "${x.track}"`)};

/* draws a figure in every state a student can reach with one move, then returns what it drew */
function figure(id,f,states,beats){
  if(!f)return;let n=0;const draw=(F0,why)=>{let h;try{h=[].concat(f.draw?f.draw(F0,{done:false,i:0}):f(F0)).join('')}catch(e){F.push(`${id}: figure throws ${why}: ${e.message}`);return}n++;if(!h||bad.test(h))F.push(`${id}: figure shows NaN, undefined or nothing ${why}`)};
  if(typeof f==='string')return;
  if(f.frames){let fr;try{fr=STEPS[f.frames]()}catch(e){return F.push(`${id}: stepper ${f.frames} throws: ${e.message}`)}fr.forEach((x,i)=>{if(!x.svg||!x.say||bad.test(x.svg+x.say))F.push(`${id}: stepper frame ${i+1} is broken`)});return}
  if(typeof f==='function')return draw({},'');
  states.forEach((s,i)=>{draw(s,`on screen ${i+1}`);const free=String(beats[i]?.free??'').split(' ').filter(Boolean);
    free.forEach(k=>{const c=(f.ctl||[]).find(c=>c.k===k),go=(p,w)=>{const q=structuredClone(s);p(q);draw(q,`on screen ${i+1} after ${w}`)};
      if(c?.n){const m=typeof c.n==='function'?c.n(s):c.n;for(let j=0;j<m;j++)go(q=>{q[k]=j;f.on?.(q,k)},`${k}=${j}`)}
      else if(c)[c.min,(c.min+c.max)/2,c.max].forEach(v=>go(q=>{q[k]=v;f.on?.(q,k)},`${k}=${v}`));
      else if(f.act?.[k])go(q=>{f.act[k](q);f.act[k](q)},'action '+k);
      else if(!(k in s))F.push(`${id}: screen ${i+1} frees "${k}", which is not in the figure's state, controls or actions`);
      else go(q=>{q[k]=q[k]?0:1;f.on?.(q,k)},'tapping '+k)})});
}
const apply=(s,p)=>{for(const q of [].concat(p??[]))if(typeof q==='function')q(s);else Object.assign(s,structuredClone(q));return s};
const WHY=/\b(because|since|so that|which means|that is why|due to)\b/i;let mcq=0;const longest=[];
function options(id,o){
  if(!Array.isArray(o)||o.length<2)return F.push(id+': needs at least 2 options');const t=o.map(strip);if(new Set(t).size!==t.length)F.push(id+': repeated option');if(o.length<3)return;
  mcq++;const c=t[0],w=t.slice(1),mx=Math.max(...w.map(x=>x.length));if(c.length>mx)longest.push(id.replace(/^step /,''));
  if(c.length>1.5*mx&&c.length-mx>15)F.push(id+': gives itself away, the right option is much longer than the rest');
  if(WHY.test(c)&&!w.some(x=>WHY.test(x)))F.push(id+': gives itself away, only the right option explains itself');
  if(/[(:]/.test(c)&&!w.some(x=>/[(:]/.test(x)))F.push(id+': gives itself away, only the right option has a bracket or detail');
}
const ids=new Set(),count={};let figs=0,neu=0;
M.forEach(m=>{okT(m,'module '+m.title);if(!m.lec||!m.title||!m.steps?.length)F.push('module '+(m.title||m.id)+': needs lec, title and steps');
  (m.steps||[]).forEach(s=>{const id='step '+s.id;if(!s.id||ids.has(s.id))F.push(id+': missing or repeated id');ids.add(s.id);const t=m.track||tracks[0];count[t]=(count[t]||0)+1;
    if(!s.beats){const q=s.q;if(!q)return F.push(id+': has no question');if(q.k==='mcq')options(id,q.o);else if(!q.a)F.push(id+': recall question has no answer');if(badT.test(s.b+q.p))F.push(id+': text shows undefined');figure(id,STEPFIG[s.id],[{}],[]);return}
    neu++;const B=s.beats,isQ=b=>b.sketch||b.o||b.gaps||b.num||b.order||b.write||b.rec!==undefined;if(!s.t)F.push(id+': has no title (t)');if(!s.lec)F.push(id+': has no lecture text (lec), so "I\'m stuck" has nothing to answer from');
    if(!B.some(isQ))F.push(id+': asks nothing');if(Object.keys(s.c||{}).length&&Math.max(...Object.values(s.c))>3)F.push(id+': colour codes go from 1 to 3');
    if(s.fig||B.some(b=>b.fig))figs++;
    const by=new Map();B.forEach((b,i)=>{if(b.write&&!ESSAYS.some(e=>e.id===b.write&&!e.lines))F.push(`${id} screen ${i+1}: write names "${b.write}", which is not a written drill`);if(b.learn&&!ESSAYS.some(e=>e.id===b.learn&&e.points))F.push(`${id} screen ${i+1}: learn names "${b.learn}", which has no points`);if(b.sketch&&!ESSAYS.some(e=>e.id===b.sketch&&e.sketch&&e.parts))F.push(`${id} screen ${i+1}: sketch names "${b.sketch}", which has no sketch and parts`)});B.forEach((b,i)=>{const n=`${id} screen ${i+1}`,f=b.fig===undefined?s.fig:b.fig;
      if(!b.ask)F.push(n+': has no ask');else if(strip(b.ask).length>130)W.push(`${n}: the question is ${strip(b.ask).length} characters, aim for one short sentence`);
      if(strip(b.say).length>330)W.push(`${n}: ${strip(b.say).length} characters of text, move some to more`);if(b.o)options(n,b.o);if(b.say&&(b.gaps||b.num||b.order||b.rec!==undefined))F.push(n+': say is not shown beside inputs, use pre');if(b.pre&&f)F.push(n+': pre is not shown when there is a figure');if(b.gaps&&!/\{\{.+?\}\}/.test(b.gaps))F.push(n+': gaps has no {{answer}}');
      if(b.num&&!b.num.every(x=>Number.isFinite(x[1])))F.push(n+': a number answer is not a number');if(isQ(b)&&b.rec===undefined&&!b.x&&!b.gaps&&!b.order&&!b.write&&!b.sketch)W.push(n+': no explanation (x)');
      if(s.c)(strip([b.ask,b.say,b.x].join(' ')).match(/\[(\w+)\]/g)||[]).forEach(k=>{if(!s.c[k.slice(1,-1)])W.push(`${n}: ${k} has no colour code`)});if(badT.test([b.ask,b.say,b.x,b.more,b.rec].join(' ')))F.push(n+': text shows undefined');
      if(f){if(!by.has(f))by.set(f,{s:structuredClone(f.s||{}),st:[],b:[]});const g=by.get(f);try{apply(g.s,b.s);g.st.push(structuredClone(g.s));g.b.push({...b,free:b.free??(isQ(b)?'':f.free)});apply(g.s,b.then);g.st.push(structuredClone(g.s));g.b.push({free:b.unlock})}catch(e){F.push(`${n}: state change throws: ${e.message}`)}}});
    by.forEach((g,f)=>figure(id,f,g.st,g.b))})});
I.push(`${M.length} modules, ${ids.size} steps (${tracks.map(t=>`${COURSE.tracks[t]}: ${count[t]||0}`).join(', ')})`);if(neu)I.push(`${figs} of ${neu} new-style steps have a figure`);
const asked=M.flatMap(m=>m.steps).filter(s=>s.asked);for(const s of asked)if(typeof s.asked!=='string'||s.asked.length>34)F.push(`step ${s.id}: asked is one short text, 34 characters at most`);
if(COURSE.prof&&(!Array.isArray(COURSE.prof)||COURSE.prof.length>6))F.push('course.js: prof is a list of at most 6 lines');
if(COURSE.prof||asked.length)I.push(`${asked.length} steps carry an exam tag, ${(COURSE.prof||[]).length} lines about the professor. Tell the student that a shared copy shows them`);
if(mcq>7&&longest.length/mcq>.4)F.push(`the right option is the longest in ${longest.length} of ${mcq} questions, aim for about 1 in 4. Lengthen a wrong option in some of: ${longest.join(', ')}`);else I.push(`right option longest in ${longest.length} of ${mcq} questions`);
LAB.forEach(l=>{okT(l,'calculation '+l.id);for(let i=0;i<300;i++){let r;try{r=l.make()}catch(e){F.push(`calculation ${l.id} throws: ${e.message}`);break}if(!r.p||!r.sol||!r.f?.length||!r.f.every(f=>Number.isFinite(f[1]))||bad.test(r.p+r.sol)){F.push(`calculation ${l.id}: bad answer or missing text`);break}}});
const dr=new Set();ESSAYS.forEach(e=>{okT(e,'drill '+e.id);if(dr.has(e.id))F.push('drill '+e.id+': repeated id');dr.add(e.id);if(!e.title||!(e.lines||e.code||(e.points?.length&&e.model)))F.push(`drill ${e.id}: needs a title and lines, code, or points with a model answer`)});
MOCK.forEach(x=>{okT(x,'mock '+x.id);if(!x.mins||!x.title)F.push(`mock ${x.id}: needs title and mins`);x.qs.forEach((q,i)=>{const s=q.rub.reduce((a,r)=>a+r[1],0);if(Math.abs(s-q.marks)>1e-6)F.push(`mock ${x.id} question ${i+1}: rubric adds to ${s}, marks say ${q.marks}`);if(!q.model)F.push(`mock ${x.id} question ${i+1}: no model answer`);if(badT.test(q.q+q.model))F.push(`mock ${x.id} question ${i+1}: shows undefined`)})});
CHEAT.forEach(c=>{if(!c[0]||!c[1]||badT.test(c[1]))F.push('cheat sheet section "'+c[0]+'" is empty or broken');if(c[2]&&!tracks.includes(c[2]))F.push('cheat sheet: unknown track '+c[2])});
I.push(`${LAB.length} calculations, ${ESSAYS.length} written drills, ${CHEAT.length} cheat sheet sections`,'mocks: '+(MOCK.map(x=>`${x.title} (${x.qs.reduce((a,q)=>a+q.marks,0)} marks, ${x.mins} min)`).join('; ')||'none'));
I.forEach(x=>console.log('ok   '+x));W.forEach(x=>console.log('warn '+x));F.forEach(x=>console.log('FAIL '+x));
if(F.length&&!draft){console.log(`\n${F.length} problem(s), nothing written.`);process.exit(1)}

const script=[kit,...content.map(([f,s])=>`/* ============ ${f} ============ */\n${s}`),read(path.join(eng,'app.js'))].join('\n').replace(/<\/script/gi,'<\\/script').replace(/<!--/g,'<\\!--');
try{new vm.Script(script)}catch(e){console.log('FAIL the page script does not parse: '+e.message);process.exit(1)}
const at=s=>esc(s).replace(/"/g,'&quot;'),esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const fill={title:at(COURSE.title),about:at(COURSE.about),style:read(path.join(eng,'style.css')),script,math:content.some(c=>c[1].includes('eq tex'))?'\n<script src="https://cdn.jsdelivr.net/npm/mathjax@3.2.2/es5/tex-svg.js" async></script>':''};
const out=outArg||path.join(dir,'..',COURSE.key+'-trainer.html');
fs.writeFileSync(out,read(path.join(eng,'page.html')).replace(/\{\{(\w+)\}\}/g,(_,k)=>fill[k]));
console.log(`\n${F.length?`DRAFT with ${F.length} problem(s), do not hand over. `:''}Built ${path.resolve(out)} (${Math.round(fs.statSync(out).size/1024)} KB). ${W.length} warning(s).`);
