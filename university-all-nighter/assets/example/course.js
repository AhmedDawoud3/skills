/* Example course: one step per figure type. Copy the patterns, not the topics. */
Object.assign(COURSE,{title:'Example trainer',key:'example',lang:'vhdl',min:3,
  about:'Four sample steps that show every kind of figure and question the engine has.',
  tracks:{new:'New for the final',old:'Midterm part'},
  prof:['Three problems in 180 minutes, closed book.','One state machine in every final, drawn first and then written as code.','Repeats whole questions with the same numbers.']});

/* ---- a machine the student drives: taps, a clock button, and the same signals over time ---- */
const go=F=>F.st+'>'+(F.st==='L'?(F.card?'O':'L'):(F.shut?'L':'O')),lampOf=F=>F.st==='L'?F.card:1;
const log=(F,c)=>{F.h=[...F.h,{c,card:F.card,shut:F.shut,st:F.st,y:F.hide?'?':lampOf(F)}].slice(-14)};
const tick=F=>{F.go=go(F);F.mv++;F.st=F.go[2];log(F,1);log(F,0)};
const from=o=>F=>{Object.assign(F,{hide:0,play:0,go:'',mv:0,h:[],st:'L',card:0,shut:0});log(F,0);log(F,1);log(F,0);Object.assign(F,o);log(F,0)};
const lock={s:{st:'L',card:0,shut:0,hide:0,play:0,go:'',mv:0,known:'',h:[]},free:'card shut clk',act:{clk:tick},on(F){F.go='';log(F,0)},
  draw(F){const y=F.hide?'?':lampOf(F),L=F.st==='L',k=s=>F.known.includes(s);
    return[fsm({w:690,h:384,r:60,s:21,now:F.st,go:F.go,mv:F.mv,rst:'L',
      nodes:{L:{x:215,y:170,t:'locked',c:1,sub:k('L')?'lamp = card':'',ss:16},O:{x:475,y:170,t:'opened',c:2,sub:k('O')?'lamp = 1':'',ss:16}},
      edges:[['L','O','card = 1'],['O','L','shut = 1'],['L','L','card = 0',{dir:'left'}],['O','O','shut = 0',{dir:'right'}]],
      extra:arrow('M215 56V108',{c:1,hi:F.card,plain:1})+arrow('M475 56V108',{c:2,hi:F.shut,plain:1})+arrow('M215 232V346H312',{c:!F.hide&&L?1:0,hi:!F.hide&&L&&y,plain:1})+arrow('M475 232V346H378',{c:!F.hide&&!L?2:0,hi:!F.hide&&!L,plain:1})+
        sw('card',215,34,F.card,{c:1})+sw('shut',475,34,F.shut,{c:2})+(F.play?btn('clk',345,172,'Clock edge'):'')+lamp(345,346,y,{c:L?1:2,t:'lamp'})}),
    wave([{n:'clk',v:F.h.map(h=>h.c)},{n:'card',v:F.h.map(h=>h.card),c:1},{n:'shut',v:F.h.map(h=>h.shut),c:2},{n:'state',v:F.h.map(h=>h.st),bus:1,c:F.h.map(h=>h.st==='L'?1:2)},{n:'lamp',v:F.h.map(h=>h.y),c:F.h.map(h=>h.st==='L'?1:2)}],{slots:8})]}};

M.push({lec:'Lec 3',title:'State machines',track:'new',steps:[
 {id:'fsm1',t:'A door lock with two states',src:'Invented example',asked:'Asked in 3 of 4 finals',c:{locked:1,card:1,opened:2,shut:2},fig:lock,
  lec:`A door lock with two states, locked and opened. In locked it waits for a card: card = '1' leads to opened. In opened it waits until the door is shut: shut = '1' leads back to locked. The lamp shows card while the door is locked, and is always on while it is opened. The reset state is locked. The state changes on the rising clock edge, the lamp does not wait for it.`,
  beats:[
   {ask:'The door is [locked]. Flip both switches. Which one does the lamp follow?',s:from({}),free:'card shut',o:['[card]','[shut]'],keep:1,x:'In [locked] the lamp copies [card]. The other input is not used there.',then:{known:'L'}},
   {ask:'A card is held to the door. Which state comes after the next clock edge?',s:from({card:1,go:'L>O'}),o:['[opened]','[locked]'],x:'[card] = 1 opens the door on the clock edge. With 0 it stays [locked].',then:F=>{F.hide=1;tick(F)}},
   {ask:'The door is [opened] and the card is gone. What does the lamp show?',s:F=>{from({card:1})(F);F.hide=1;tick(F);F.card=0;F.go='';log(F,0)},o:['1','0'],x:'In [opened] the lamp is always on.',then:F=>{F.hide=0;F.known='LO';F.h.forEach(h=>h.y=h.st==='L'?h.card:1)}},
   {ask:'Set [shut] to 1. Does the door lock at once?',free:'shut',o:['No, at the next clock edge','Yes, at once'],x:'The state waits for the clock. The lamp in [locked] does not: it follows an input directly, so this is a <b>Mealy machine</b>.',unlock:'shut'},
   {ask:'Write the [opened] lines from memory.',fig:null,cap:'opened, your turn',
    pre:'<p class="cap">locked, done for you</p>'+code("WHEN locked =>\n  lamp <= card;\n  IF card = '1' THEN\n    nx_state <= opened;\n  ELSE\n    nx_state <= locked;\n  END IF;",{c:{locked:1,card:1,opened:2}}),
    gaps:"WHEN opened =>\n  lamp <= {{'1'}};\n  IF {{shut}} = '1' THEN\n    nx_state <= {{locked}};\n  ELSE\n    nx_state <= {{opened}};\n  END IF;"},
   {ask:'Try anything: flip [card] and [shut], then press the clock edge.',s:F=>{from({})(F);F.play=1;F.known='LO'},free:'card shut clk'}]}
]},{lec:'Lec 2',title:'Fuzzy sets',track:'new',steps:[
 {id:'mf1',t:'Membership of a triangle',c:{warm:2,hot:1},
  lec:'A triangular membership function rises from 0 at its left foot to 1 at its peak and falls back to 0 at its right foot. Here warm has feet 15 and 35 and peak 25. hot rises from 25 to 40.',
  fig:{s:{x:20},free:'x',ctl:[{k:'x',l:'Temperature',min:10,max:40,step:1,f:v=>v+' °C'}],
   draw(F){const warm=x=>Math.max(0,1-Math.abs(x-25)/10),hot=x=>Math.min(1,Math.max(0,(x-25)/15));
    return plot({x:[10,40],y:[0,1.1],xt:[10,15,20,25,30,35,40],yt:[0,.5,1],xl:'Temperature',yl:'Membership',label:'Membership functions warm and hot',
     f:[{fn:warm,c:2,fill:1,l:'warm',lx:25},{fn:hot,c:1,l:'hot',lx:37}],v:[{x:F.x}],p:[{x:F.x,y:warm(F.x),c:2,l:f3(warm(F.x)),dx:-42},{x:F.x,y:hot(F.x),c:1,l:f3(hot(F.x)),dx:26,dy:14}]})}},
  beats:[
   {ask:'Slide the temperature. Where is it fully [warm]?',free:'x',o:['25 °C','20 °C','35 °C'],keep:1,x:'The peak is at 25 °C, so membership in [warm] is 1 there.',then:{x:25}},
   {ask:'At 20 °C, how [warm] is it?',s:{x:15},num:[['Membership in warm',.5]],x:'(20 − 15) / (25 − 15) = 5 / 10 = 0.5',then:{x:20}}]},
 {id:'reg1',t:'The state register, from memory',lec:'State register with a synchronous reset: at the rising edge the state becomes locked when rst is 1, otherwise nx_state.',beats:[{ask:'Now the whole process from memory.',write:'reg'}]},
 {id:'essay1',t:'An essay with a drawing',lec:'Two states, locked and opened. card leads to opened, shut leads back to locked.',beats:[{ask:'This is the whole answer. Read it once.',learn:'lockfsm'},{ask:'Now draw it from memory.',sketch:'lockfsm'},{ask:'Write the full answer.',write:'lockfsm'}]}
]},{lec:'Lec 1',title:'Convolution',track:'old',steps:[
 {id:'conv1',t:'A filter slides over the input',
  lec:'A 3x3 filter moves over a 5x5 input with stride 2. It stops at 2 positions across and 2 down, so the output is 2x2. (N - F) / S + 1 = (5 - 3) / 2 + 1 = 2.',
  fig:{s:{i:0},free:'i',ctl:[{k:'i',n:4,ms:900}],draw:F=>{const r=(F.i>>1)*2,c=F.i%2*2;return[
    grid(Array.from({length:5},(_,y)=>Array.from({length:5},(_,x)=>(x*y+x+y)%4)),{s:66,cl:(y,x)=>y>=r&&y<r+3&&x>=c&&x<c+3?2:0,label:'Input, 5 by 5'}),
    grid([0,1].map(y=>[0,1].map(x=>y*2+x<=F.i?'●':'')),{s:88,cl:(y,x)=>y*2+x===F.i?2:0,label:'Output, 2 by 2'})]}},
  beats:[
   {ask:'Step the filter across. How big is the output?',free:'i',o:['2 x 2','3 x 3','5 x 5'],keep:1,x:'Two stops across and two down: (5 − 3) / 2 + 1 = 2.',then:[{i:0},{i:1},{i:2},{i:3}]},
   {ask:'Put the steps of a convolution in order.',fig:null,text:1,order:['Place the filter on a corner','Multiply cell by cell and add','Write one output number','Move by the stride'],dis:['Sort the input'],x:'Then repeat until the filter has covered the input.'}]},
 {id:'old1',t:'A step in the first format',b:'<p>Old content still works: a body <b>b</b>, a hook and one question <b>q</b>.</p><p>The first short part shows, and the rest hides behind More when it is long.</p>',hook:'<b>O</b>ld <b>S</b>teps <b>W</b>ork.',
  q:{k:'rec',p:'What are the three parts of an old step?',a:'A body, a hook and a question.'}}
]});

LAB.push({id:'conv',t:'Output size of a convolution',track:'old',make(){let N,F,S,P;do{N=pick1([28,32,56,64]);F=pick1([3,5,7]);S=pick1([1,2]);P=pick1([0,1,2])}while((N-F+2*P)%S);const W=(N-F+2*P)/S+1;
  return{p:`Input <b>${N} x ${N}</b>, filter <b>${F} x ${F}</b>, stride <b>${S}</b>, padding <b>${P}</b>.`,f:[['Output width',W]],sol:`(N − F + 2P) / S + 1 = (${N} − ${F} + ${2*P}) / ${S} + 1 = <b>${W}</b>`}}});
ESSAYS.push({id:'lockfsm',track:'new',title:'The door lock as a machine',prompt:'Describe the machine and draw it.',points:['Two states: locked and opened','card leads to opened, shut leads back to locked'],sketch:svg(600,120,'Door lock',box(40,30,160,60,'locked')+arrow('M200 60H394')+box(400,30,160,60,'opened')),parts:['Two boxes with names','Arrow from locked to opened'],model:'<p>Two states, locked and opened.</p>'});
ESSAYS.push({id:'mealy',track:'new',title:'What is a Mealy machine?',prompt:'Define it and say how it differs from a Moore machine.',points:['Output depends on the present state and the input','A Moore output depends on the state only'],model:'<p>In a Mealy machine the output depends on the present state and the current input. In a Moore machine it depends on the present state only.</p>'},
 {id:'reg',track:'new',title:'State register of the door lock',prompt:'Write the process only. The reset is synchronous.',code:"PROCESS (clk)\nBEGIN\n  IF rising_edge(clk) THEN\n    IF rst = '1' THEN\n      state <= locked;\n    ELSE\n      state <= nx_state;\n    END IF;\n  END IF;\nEND PROCESS;"});
MOCK.push({id:'m1',title:'Short sample paper',mins:10,track:'new',desc:'Two questions in the format of a real paper.',qs:[
 {type:'Essay',marks:4,q:'<p>Compare Mealy and Moore machines.</p>',rub:[['Mealy: state and input',2],['Moore: state only',2]],model:'<p>Mealy output depends on state and input, Moore output on state only.</p>'},
 MCQB('Choose the correct answer.',[['The reset state of the door lock is',['locked','opened','either one','none'],'a'],['The output of a Mealy machine can change',['only on the clock edge','as soon as the input changes','never','only on reset'],'b']],1)]});
CHEAT.push(['Mealy or Moore?','<p><b>Mealy</b>: output from state and input. <b>Moore</b>: output from state only.</p>','new'],['Convolution output','<div class="eq tex">W=\\frac{N-F+2P}{S}+1</div>','old']);
