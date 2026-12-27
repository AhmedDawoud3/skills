/* ============ KIT ============ */
/* Pure functions that return SVG or HTML strings. No DOM here, so scripts/check.js can run every figure in Node.
   Colour numbers everywhere: 0 ink, 1 blue, 2 orange, 3 magenta. One colour means one thing for the whole step. */
/* A course fills these. Each content file runs in its own block, so its helper names cannot clash. */
const COURSE={},M=[],LAB=[],ESSAYS=[],MOCK=[],CHEAT=[];
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const CK=['n','a','b','c'],CV=['var(--ink)','var(--A)','var(--B)','var(--C)'];
const f1=x=>+(+x).toFixed(1);
const svg=(w,h,label,body)=>`<svg class="fig" viewBox="0 0 ${w} ${h}" role="group" aria-label="${esc(label)}"><defs>${['line','ink','A','B','C'].map(k=>`<marker id="m-${k}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" style="fill:var(--${k})"/></marker>`).join('')}</defs>${body}</svg>`;
/* o: a anchor (start, middle, end), s size, c colour number or "dim" or "inv", b bold, m mono */
const txt=(x,y,t,o={})=>`<text x="${f1(x)}" y="${f1(y)}" text-anchor="${o.a||'middle'}" font-size="${o.s||20}"${o.b?' font-weight="700"':''} class="${o.c==='dim'||o.c==='inv'?o.c:'t'+CK[o.c||0]}${o.m?' mono':''}">${t}</text>`;
/* o: c colour, on filled, sub second line, r corner, s size, dash unknown */
const box=(x,y,w,h,t,o={})=>`<rect class="bx ${CK[o.c||0]} ${o.on?'on':''} ${o.dash?'unk':''}" x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" rx="${o.r??8}"/>`+
  `<text x="${f1(x+w/2)}" y="${f1(y+h/2+(o.sub?-3:7))}" text-anchor="middle" font-size="${o.s||20}" font-weight="700" class="${o.on?'on'+CK[o.c||0]:'t'+CK[o.c||0]}">${t}</text>`+
  (o.sub?`<text x="${f1(x+w/2)}" y="${f1(y+h/2+19)}" text-anchor="middle" font-size="${o.ss||17}" class="${o.on?'on'+CK[o.c||0]:'dim'}">${o.sub}</text>`:'');
/* o: c colour, go highlighted, hi carries a 1, plain no arrow head */
const arrow=(d,o={})=>`<path class="edge ${o.c?CK[o.c]:''} ${o.go?'go':''} ${o.hi?'hi':''}" d="${d}"${o.plain?'':` marker-end="url(#m-${o.c?'ABC'[o.c-1]:o.go?'ink':'line'})"`}/>`;
/* a switch the student can tap; k is the state name it flips */
const sw=(k,x,y,v,o={})=>`<g class="sw ${v?'on':''}" style="--k:${CV[o.c||0]}" transform="translate(${x} ${y})" data-tap="${k}" role="switch" aria-checked="${!!v}" aria-label="${o.t||k}"><rect class="hit" x="-76" y="-26" width="124" height="52"/><text x="-50" y="8" text-anchor="end" font-size="24" font-weight="700" style="fill:${CV[o.c||0]}">${o.t||k}</text><rect class="box" x="-40" y="-19" width="80" height="38" rx="19"/><circle class="knob" cx="${v?21:-21}" cy="0" r="12"/><text class="val" x="${v?-16:16}" y="8" text-anchor="middle" font-size="22" font-weight="700">${v?1:0}</text></g>`;
/* a button inside a figure; a is the name of an action in fig.act */
const btn=(a,x,y,t,w=116)=>`<g class="clk" data-do="${a}" role="button" transform="translate(${x} ${y})"><rect x="${-w/2}" y="-20" width="${w}" height="40" rx="9"/><text class="inv" y="7" text-anchor="middle" font-size="19" font-weight="700">${t}</text></g>`;
const lamp=(x,y,v,o={})=>`<circle class="lamp ${v==='?'?'hid':CK[o.c||0]} ${v&&v!=='?'?'hi':''}" cx="${x}" cy="${y}" r="${o.r||30}"/><text x="${x}" y="${y+9}" text-anchor="middle" font-size="26" font-weight="700" class="${v==='?'?'tn':v?'on'+CK[o.c||0]:'t'+CK[o.c||0]}">${v}</text>`+(o.t?txt(x,y-(o.r||30)-12,o.t,{b:1,s:23}):'');

/* Signals over time. rows: {n name, v "0110?" or array, c colour or one per slot, bus:true for named values}.
   "?" draws a dashed unknown box, " " draws nothing. Rising edges of the row named clk get a dotted line. o: slots, w */
function wave(rows,o={}){
  const W=o.w||560,L=Math.max(56,14+11*Math.max(...rows.map(r=>r.n.length))),n=Math.max(o.slots||0,...rows.map(r=>r.v.length)),w=(W-L)/n,hh=32,st=o.gap||56;let b='';
  const ck=rows.find(r=>r.n==='clk');
  if(ck)[...ck.v].forEach((v,i)=>{if(v=='1'&&i&&ck.v[i-1]=='0')b+=`<path class="tick" d="M${f1(L+i*w)} 2V${rows.length*st}"/>`;});
  rows.forEach((r,j)=>{const y=12+j*st,v=[...r.v].map(String),cc=i=>Array.isArray(r.c)?r.c[i]||0:r.c||0;
    b+=txt(0,y+23,r.n,{a:'start',s:20,b:!!r.c,c:Array.isArray(r.c)?0:r.c});
    let i=0,py=null;while(i<v.length){let k=i;while(k<v.length&&v[k]===v[i]&&cc(k)===cc(i))k++;
      const x0=L+i*w,x1=L+k*w,c=CK[cc(i)];
      if(v[i]==='?'){b+=`<rect class="unk" x="${f1(x0+2)}" y="${y}" width="${f1(x1-x0-4)}" height="${hh}" rx="6"/>`+txt((x0+x1)/2,y+23,'?',{b:1});py=null;}
      else if(v[i]===' ')py=null;
      else if(r.bus)b+=`<rect class="s${c}" x="${f1(x0+1.5)}" y="${y}" width="${f1(x1-x0-3)}" height="${hh}" rx="6"/><text class="on${c}" x="${f1((x0+x1)/2)}" y="${y+23}" text-anchor="middle" font-size="${v[i].length*11>x1-x0?14:20}" font-weight="700">${v[i]}</text>`;
      else{const hy=v[i]==='1'?y:y+hh;if(v[i]==='1')b+=`<rect class="f${c}" x="${f1(x0)}" y="${y}" width="${f1(x1-x0)}" height="${hh}"/>`;
        b+=`<path class="sig ${c}" d="${py!==null&&py!==hy?`M${f1(x0)} ${py}V${hy}`:`M${f1(x0)} ${hy}`}H${f1(x1)}"/>`;py=hy;}
      i=k;}});
  return svg(W,rows.length*st+2,'Waveform of '+rows.map(r=>r.n).join(', '),b);
}

/* State machine. nodes {id:{x,y,t,sub,c}}, edges [[from,to,label,{bend,dir}]], now = active node, go = "A>B" lit edge,
   mv = counter: change it to send a dot along the lit edge. dir (up, down, left, right) places a self loop. rst = node the reset arrow enters */
function fsm(o){
  const r=o.r||54,N=o.nodes,D={up:-90,down:90,left:180,right:0},rad=a=>a*Math.PI/180,pt=(c,d,a)=>[f1(c.x+d*Math.cos(rad(a))),f1(c.y+d*Math.sin(rad(a)))];let e='',s='',dot='';
  (o.edges||[]).forEach(([a,b,l,q={}])=>{const A=N[a],B=N[b],on=o.go===a+'>'+b;let d,lx,ly,an='middle';
    if(a===b){const u=D[q.dir||'up'],p0=pt(A,r,u-28),p1=pt(A,r+4,u+28),c0=pt(A,r+74,u-34),c1=pt(A,r+74,u+34),k=pt(A,r+(/left|right/.test(q.dir)?64:72),u);
      d=`M${p0}C${c0} ${c1} ${p1}`;[lx,ly]=k;if(q.dir==='left')an='end';if(q.dir==='right')an='start';ly+=7;}
    else{const back=o.edges.some(z=>z[0]===b&&z[1]===a),bend=q.bend??(back?42:0),dx=B.x-A.x,dy=B.y-A.y,z=Math.hypot(dx,dy),nx=dy/z,ny=-dx/z,cx=(A.x+B.x)/2+nx*bend*2,cy=(A.y+B.y)/2+ny*bend*2;
      const un=(P,R)=>{const h=Math.hypot(cx-P.x,cy-P.y);return[f1(P.x+R*(cx-P.x)/h),f1(P.y+R*(cy-P.y)/h)];};
      const p=un(A,r),e1=un(B,r+5),m=i=>.25*p[i]+.5*(i?cy:cx)+.25*e1[i];d=`M${p}Q${f1(cx)} ${f1(cy)} ${e1}`;an=nx>.35?'start':nx<-.35?'end':'middle';lx=m(0)+nx*(an==='middle'?20:11);ly=m(1)+ny*18+7;}
    e+=arrow(d,{go:on})+(l?txt(lx,ly,l,{s:o.ls||19,a:q.a||an,c:on?0:'dim'}):'');
    if(on&&o.mv)dot=`<circle class="mv" data-n="${o.mv}" r="10" style="offset-path:path('${d}')"/>`;});
  if(o.rst){const A=N[o.rst],p=pt(A,r+48,215),q=pt(A,r+4,215);e+=arrow(`M${p}L${q}`)+txt(p[0]-4,p[1]-8,o.rstT||'rst',{s:18,c:'dim'});}
  for(const k in N){const c=N[k],on=o.now===k,cl=CK[c.c||0];s+=`<circle class="bx ${cl} ${on?'on':''}" cx="${c.x}" cy="${c.y}" r="${r}"/><text class="${on?'on':'t'}${cl}" x="${c.x}" y="${c.y+(c.sub?-3:8)}" text-anchor="middle" font-size="${o.s||23}" font-weight="700">${c.t||k}</text>`+(c.sub?`<text class="${on?'on':'t'}${cl}" x="${c.x}" y="${c.y+22}" text-anchor="middle" font-size="${o.ss||19}">${c.sub}</text>`:'');}
  return svg(o.w||600,o.h||360,'State machine'+(o.now?', now in '+(N[o.now].t||o.now):''),e+s+dot+(o.extra||''));
}

/* Function plot. x [min,max], y [min,max], f [{fn,c,fill,dash,l,lx}], p points [{x,y,c,l,dx,dy}], v vertical lines [{x,c,l}], hl horizontal lines [{y,c,l}], xt/yt ticks */
function plot(o){
  const W=o.w||600,H=o.h||380,L=o.yl||o.yt?58:20,B=52,T=26,Rr=20,X=v=>f1(L+(v-o.x[0])/(o.x[1]-o.x[0])*(W-L-Rr)),Y=v=>f1(H-B-(v-o.y[0])/(o.y[1]-o.y[0])*(H-B-T));let b='';
  (o.yt||[]).forEach(t=>{b+=`<path class="gl" d="M${L} ${Y(t)}H${W-Rr}"/>`+txt(L-9,Y(t)+6,t,{a:'end',s:16,c:'dim'});});
  (o.xt||[]).forEach(t=>{b+=`<path class="gl" d="M${X(t)} ${H-B}v7"/>`+txt(X(t),H-B+25,t,{s:16,c:'dim'});});
  b+=`<path class="ax" d="M${L} ${T-8}V${H-B}H${W-Rr}"/>`;if(o.xl)b+=txt((L+W-Rr)/2,H-6,o.xl,{s:17,c:'dim'});if(o.yl)b+=txt(L+8,T-8,o.yl,{s:17,c:'dim',a:'start'});
  (o.f||[]).forEach(q=>{const c=CK[q.c||0],a=[];for(let i=0;i<=120;i++){const x=o.x[0]+(o.x[1]-o.x[0])*i/120,v=q.fn(x);if(Number.isFinite(v))a.push(X(x)+' '+Y(Math.max(o.y[0],Math.min(o.y[1],v))));}
    if(q.fill)b+=`<path class="f${c}" d="M${a.join('L')}L${X(o.x[1])} ${Y(Math.max(0,o.y[0]))}L${X(o.x[0])} ${Y(Math.max(0,o.y[0]))}z"/>`;
    b+=`<path class="sig ${c} ${q.dash?'dash':''}" d="M${a.join('L')}"/>`;if(q.l)b+=txt(X(q.lx??o.x[1]),Y(q.fn(q.lx??o.x[1]))-12,q.l,{c:q.c,b:1,s:19});});
  (o.v||[]).forEach(q=>{b+=`<path class="sig ${CK[q.c||0]} dash" d="M${X(q.x)} ${T}V${H-B}"/>`+(q.l?txt(X(q.x),T-6,q.l,{c:q.c,b:1,s:18}):'');});
  (o.hl||[]).forEach(q=>{b+=`<path class="sig ${CK[q.c||0]} dash" d="M${L} ${Y(q.y)}H${W-Rr}"/>`+(q.l?txt(W-Rr-4,Y(q.y)-8,q.l,{c:q.c,b:1,s:18,a:'end'}):'');});
  (o.p||[]).forEach(q=>{b+=`<circle class="pt ${CK[q.c||0]}" cx="${X(q.x)}" cy="${Y(q.y)}" r="${q.r||8}"/>`+(q.l?txt(+X(q.x)+(q.dx||0),+Y(q.y)-14+(q.dy||0),q.l,{c:q.c,b:1,s:18}):'');});
  return svg(W,H,o.label||'Plot',b+(o.extra||''));
}

/* Number grid. m rows of values, o: s cell size, cl(r,c,v) colour number (negative = filled), rh/ch heads, tap(r,c) = "key:value" set on tap */
function grid(m,o={}){
  const s=o.s||48,lx=o.rh?o.rw||16+11*Math.max(...o.rh.map(x=>String(x).length)):2,ty=o.ch?32:2;let b='';
  if(o.ch)o.ch.forEach((t,c)=>b+=txt(lx+c*s+s/2,22,t,{s:17,c:'dim'}));
  m.forEach((row,r)=>{if(o.rh)b+=txt(lx-10,ty+r*s+s/2+6,o.rh[r],{s:17,c:'dim',a:'end'});
    row.forEach((v,c)=>{const k=o.cl?o.cl(r,c,v)||0:0,a=CK[Math.abs(k)],t=o.tap&&o.tap(r,c);b+=`<g${t?` data-set="${t}" role="button" aria-label="${esc(v)}"`:''}><rect class="cell ${a} ${k<0?'on':''}" x="${lx+c*s}" y="${ty+r*s}" width="${s}" height="${s}"/><text x="${lx+c*s+s/2}" y="${ty+r*s+s/2+7}" text-anchor="middle" font-size="${o.fs||19}" class="${k<0?'on':'t'}${a}">${v??''}</text></g>`;});});
  return svg(lx+Math.max(...m.map(r=>r.length))*s+2,ty+m.length*s+2,o.label||'Grid of values',b);
}
/* Table in HTML. o: hi [row numbers], c {column: colour} */
const table=(head,rows,o={})=>`<div class="tbl"><table>${head?`<tr>${head.map(h=>`<th>${h}</th>`).join('')}</tr>`:''}${rows.map((r,i)=>`<tr${(o.hi||[]).includes(i)?' class="hi"':''}>${r.map((x,j)=>`<td${o.c&&o.c[j]?` class="t${CK[o.c[j]]}"`:''}>${x}</td>`).join('')}</tr>`).join('')}</table></div>`;

/* Code block. Reserved words are bold, never coloured: colour is kept for the step's own code. o: hi [line numbers from 1], dim [..], c {word: colour} */
const KW={vhdl:'library use all entity is port in out inout buffer end architecture of begin process if then elsif else when with select others case signal variable constant type and or not nand nor xor for loop to downto generate generic map component wait until on range array function return package body procedure while exit next null event',
  py:'def return if elif else for in while import from as class with not and or None True False lambda yield try except'};
let LANG='vhdl';
function code(t,o={}){
  const c=o.c||{},kw=new Set(KW[LANG].split(' ')),low=LANG==='vhdl';
  const paint=s=>{const cm=s.search(low?/--/:/#/),tail=cm<0?'':`<span class="cm">${esc(s.slice(cm))}</span>`;
    return esc(cm<0?s:s.slice(0,cm)).replace(/&\w+;|[A-Za-z_]\w*/g,m=>c[m]?`<b class="t${CK[c[m]]}">${m}</b>`:kw.has(low?m.toLowerCase():m)?`<b>${m}</b>`:m)+tail};
  return `<pre class="code">${t.replace(/^\n/,'').split('\n').map((l,i)=>`<span class="ln ${(o.hi||[]).includes(i+1)?'hi':''} ${(o.dim||[]).includes(i+1)?'off':''}">${paint(l)||' '}</span>`).join('')}</pre>`;
}
const CODE=t=>code(t);

/* ---- random numbers and mock-paper builders ---- */
const ri=(a,b)=>a+Math.floor(Math.random()*(b-a+1)),pick1=a=>a[ri(0,a.length-1)],f3=x=>(Math.round(x*1000)/1000).toString(),cm=n=>Math.round(n).toLocaleString('en-US');
const rngf=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
const gaus=r=>{const u=r()||1e-9,v=r();return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v);};
const tb=(h,r)=>table(h,r);
/* items = [stem, [a,b,c,d], correct letter] */
const MCQB=(intro,items,each)=>({type:'MCQ',marks:items.length*each,mcq:items,intro,q:`<p>${intro}</p><ol>${items.map(t=>`<li><b>${t[0]}</b><br>${t[1].map((o,i)=>'abcd'[i]+') '+o).join('<br>')}</li>`).join('')}</ol>`,
  rub:items.map((t,i)=>[(i+1)+': '+t[2]+') '+t[1]['abcd'.indexOf(t[2])],each]),model:`<p>${items.map((t,i)=>`${i+1} <b>${t[2]}</b>`).join(', ')}</p>`});
const MATCHB=(terms,descs,key,each)=>({type:'Match',marks:terms.length*each,q:'<p>Match each term to its description.</p>'+tb(['Term','Description'],terms.map((t,i)=>[(i+1)+'. '+t,i<descs.length?'ABCDEFG'[i]+') '+descs[i]:''])),
  rub:terms.map((t,i)=>[(i+1)+'. '+t+': '+key[i],each]),model:`<p>${terms.map((t,i)=>`${i+1} <b>${key[i]}</b>`).join(', ')}</p>`});
const TFB=(items,each)=>({type:'True or false',marks:items.length*each,q:`<p>For each sentence: is it true or false? Give a justification.</p><ol>${items.map(t=>`<li>${t[0]}</li>`).join('')}</ol>`,
  rub:items.flatMap((t,i)=>[[(i+1)+': '+t[1],each/3],[(i+1)+' justification: '+t[2],each*2/3]]),model:`<ol>${items.map(t=>`<li><b>${t[1]}.</b> ${t[2]}</li>`).join('')}</ol>`});

/* ---- helpers used by content written for the first engine ---- */
const R=(x,y,w,h,c)=>`<rect class="${c||'bx'}" x="${x}" y="${y}" width="${w}" height="${h}" rx="6"/>`;
const T=(x,y,t,c,a)=>`<text${c?` class="${c}"`:''} x="${x}" y="${y}"${a?` text-anchor="${a}"`:''}>${t}</text>`,Tc=(x,y,t,c)=>T(x,y,t,c,'middle');
const L=(d,c,end)=>`<path class="${c||'ln'}" d="${d}"${end?` marker-end="url(#${end})"`:''}/>`;
const SV=(w,h,id,label,body)=>`<div class="dgw"><svg class="dg" viewBox="0 0 ${w} ${h}" role="img" aria-label="${label}"><defs><marker id="${id}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="currentColor"/></marker><marker id="${id}h" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path class="ah" d="M0 0L10 5L0 10z"/></marker></defs>${body}</svg></div>`;
const FIG=(title,body,cap)=>`<figure>${body}<figcaption>${cap}</figcaption></figure>`,asStep=h=>h,RM=false,TF=(b,c)=>FIG('',b,c),ST=f=>()=>f();
const Cc=(x,y,r,c)=>`<circle class="${c||'k0'}" cx="${f1(x)}" cy="${f1(y)}" r="${r}"/>`,Rq=(x,y,w,h,c,ex)=>`<rect class="${c}" x="${f1(x)}" y="${f1(y)}" width="${f1(Math.max(0,w))}" height="${f1(Math.max(0,h))}"${ex||''}/>`;
const SB=(x,y,w,h,a,b)=>Rq(x,y,w*a/(a+b),h,'f1')+Rq(x+w*a/(a+b),y,w*b/(a+b),h,'f2'),BX=(x,y,w,h,t,s,c)=>R(x,y,w,h,c)+Tc(x+w/2,y+(s?h/2-2:h/2+5),t,'b')+(s?Tc(x+w/2,y+h/2+15,s,'s'):'');
const hl=t=>code(t).replace(/^<pre class="code">|<\/pre>$/g,'');
/* frames of a stepped figure: STEPS[id] = () => [{svg, say}] */
const STEPS={},STEPFIG={},HOOKIMG={},HOOKSRC={};
const STP=(id,cap)=>({frames:id,cap});
