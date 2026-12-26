const modes="控疾守绝疾疾续阵续守破疾阵疾夺破破阵控阵夺破疾绝守续绝控破守疾疾守绝守阵控疾破疾疾续阵疾夺控续夺控阵控阵控夺疾控阵续阵控破夺疾守夺绝破控破阵控绝绝破续绝疾破续绝守阵控绝守续绝控破阵守阵夺守控疾夺疾破阵守破阵疾控续破破控绝阵绝疾阵控疾阵守破疾守破绝绝控续破阵阵阵疾阵破守疾破守阵绝疾控疾破疾控破续疾破疾续阵疾守阵续控破续守控控破阵绝阵疾夺破阵阵续守控破疾夺控控绝控绝疾疾续控夺疾控疾控绝绝破守阵续守续绝阵控续破疾破疾绝夺阵破阵破续控破绝守疾夺疾控破阵疾守破控守绝阵破续疾阵夺疾绝破控";
const links=[[0,60],[36,72],[24,48],[37,48],[2,75],[2,50],[7,69],[7,64],[14,32],[16,28],[33,40],[4,62],[34,43],[38,128],[38,162],[87,39],[88,82],[109,193],[45,178],[45,199],[20,58],[5,79],[107,202],[24,37],[24,73],[37,73],[37,13],[13,48],[48,73],[3,75],[84,75],[84,50],[84,125],[2,125],[99,64],[99,69],[19,94],[19,95],[19,134],[94,135],[95,134],[94,151],[95,136],[93,44],[93,55],[18,145],[18,164],[93,190],[38,170],[40,105],[40,106],[33,106],[33,102],[40,120],[45,120],[45,121],[45,175],[39,121],[87,120],[74,120],[74,105],[74,176],[176,200],[102,175],[102,195],[120,195],[121,195],[176,195],[109,192],[109,174],[174,192],[174,193],[28,108],[16,203],[28,203]];
// Stable rules for both the browser and the settlement endpoint. Only revealed
// events are created. Replaying the seed and two orders per night recreates them.
const five=[0,1,2,6,7,12,14,18,24,25,37,38,39,40,48,54,55,56,60,64,72,73,74,109,116,120,139,156,164,195];
const four=[4,5,8,9,10,11,13,15,16,19,20,23,26,28,29,32,33,36,41,42,43,45,47,49,50,51,52,53,57,58,61,63,69,75,76,78,82,87,88,91,92,93,94,95,96,99,100,102,103,104,107,108,113,114,121,122,127,136,140,141,142,147,148,157,158,159,160,161,162,165,166,167,168,169,170,171,172,174,176,177,179,180,187,188,189,192,196,197,198,202];
const celestialJobs=[0, 1, 2, 3, 4, 0, 6, 4, 5, 6, 3, 1, 0, 6, 5, 3, 2, 5, 0, 1, 3, 0, 4, 2, 1, 5, 1, 6, 2, 4];
const tier=i=>i>=210||five.includes(i)?5:four.includes(i)?4:3;
const stats=i=>({star:tier(i),power:(i>=210?74:72)+1*(tier(i)-3),art:(i>=210?94:90)+4*(tier(i)-3),edge:tier(i)+2});
const job=i=>i>=210?celestialJobs[i-210]:i<84?i/12|0:(i-84)/18|0;
const ids210=Array.from({length:210},(_,i)=>i);
const classList=Array.from({length:7},(_,i)=>ids210.filter(id=>job(id)===i));
const stars=[3,4,5].map(v=>ids210.filter(i=>tier(i)===v));
function summonRoll(last=-1,unlocked=[]){
 const r=Math.random(),pool=(r<.08?stars[2].concat(unlocked):stars[r<.40?1:0]).filter(i=>i!==last);
 return pool[Math.floor(Math.random()*pool.length)]
}
function random(w,n){
 w.rng=(Math.imul(w.rng,1664525)+1013904223)>>>0;
 return Math.floor(w.rng/4294967296*n)
}
const one=(w,list)=>list[random(w,list.length)];
const openActions=['盟','攻','练','探'];
function add(w,event){
 event.night=w.night;
 w.log.push(event);return event
}
function begin(id,seed,rules=4){
 const w={rules,id,seed,rng:seed,orders:'',night:1,log:[],over:false,stage:'orders',level:0,ally:null,turn:0,effects:0,attacks:0,duels:0,used:[],routes:[]};
 const ids=classList.map((p,i)=>job(id)===i?id:one(w,p));
 // A chance of resonance boosts naturally scarce cross-class stories.
 const mine=links.filter(r=>r.includes(id));
 if(random(w,100)<55){
  const pair=one(w,mine.length&&random(w,100)<75?mine:links.filter(p=>p.every(i=>job(i)!==job(id))));
  for(const i of pair)ids[job(i)]=i;
 }
 w.ids=ids;w.alive=ids.slice();w.states=Object.fromEntries(ids.map(i=>[i,{seals:3,casts:0,rest:0,growth:0,wins:0,memories:[]}]));
 add(w,{type:'bond',a:id});
 links.forEach(([a,b],index)=>{if(ids.includes(a)&&ids.includes(b))add(w,{type:'link',a,b,index,away:a!==id&&b!==id})});
 plan(w);return w
}
function plan(w){
 w.turn=0;w.effects=0;w.attacks=0;w.stage='orders';w.used=[];
 if(!w.alive.includes(w.ally)||w.alive.length<=2)w.ally=null;
 const options=w.alive.filter(i=>i!==w.id&&i!==w.ally);
 w.target=one(w,options);
 w.candidate=w.ally??(w.alive.length>2?one(w,options.filter(i=>i!==w.target)):null);
 w.zone=w.alive.length===2?9:one(w,Array.from({length:9},(_,i)=>i).filter(k=>!w.routes.includes(k)));
 w.routes.push(w.zone);
 w.incoming=w.night===7||random(w,100)<70;w.extra=false;w.scouts=[];
}
function available(w){
 return w.over||w.stage!=='orders'?[]:openActions.filter(x=>x!=='盟'||(w.candidate!=null&&!w.used.includes('盟')))
}
// A targeted order is one letter, encoding the action and the stable class
// slot in this war. Old untargeted orders keep their original meaning.
function choicesFor(w,kind){
 if(!available(w).includes(kind))return [];
 const others=w.alive.filter(i=>i!==w.id);
 if(kind==='攻')return others.filter(i=>i!==w.ally&&(!w.attacks||i===w.target));
 if(kind==='盟')return others.filter(i=>!w.attacks||i!==w.target);
 return []
}
const targetCode=(kind,i)=>String.fromCharCode((kind==='攻'?65:97)+job(i));
function orderKind(code){
 if(typeof code!=='string'||code.length!==1)return '';
 return /^[A-G]$/.test(code)?'攻':/^[a-g]$/.test(code)?'盟':code
}
function applyChoice(w,code){
 const kind=orderKind(code);
 if(code===kind)return act(w,kind);
 const slot=code.charCodeAt(0)-(kind==='攻'?65:97),id=w.ids[slot];
 if(!choicesFor(w,kind).includes(id))throw Error('unavailable target');
 const prior=w.ally;
 if(kind==='攻'){
  w.target=id;
  if(w.candidate===id)w.candidate=w.alive.find(i=>i!==w.id&&i!==id)??null
 }else{
  w.candidate=id;
  if(prior!==id)w.ally=null
 }
 const e=act(w,kind);
 w.orders=w.orders.slice(0,-1)+code;
 if(kind==='盟'){
  if(e.result==='decline')w.ally=prior;
  if(e.result==='accept'&&prior!=null)e.previous=prior;
  if(w.target===w.ally)w.target=w.alive.find(i=>i!==w.id&&i!==w.ally)
 }
 return e
}

function autoOrder(w){
 const options=available(w);
 const choices=options.filter(c=>!w.used.includes(c)&&(c!=='攻'||w.incoming));
 if(w.turn===0&&w.night===1)return '探';
 if(w.level<3&&!w.used.includes('练')&&w.night<=3&&((w.rng>>>11)%5<3))return '练';
 return choices[(w.rng>>>13)%choices.length]
}
function recall(w,i,slot){
 const past=w.states[i].memories;
 if(past.includes(slot))return null;
 past.push(slot);return slot
}
function act(w,kind){
 if(!available(w).includes(kind))throw Error('unavailable action');
 const id=w.id,e={type:'order',a:id,kind,number:++w.turn,zone:w.zone,variant:random(w,4),mem:null};
 w.orders+=kind;w.used.push(kind);
 if(kind==='盟'){
  e.b=w.candidate;
  if(w.ally!=null){e.result='support';e.gain=6}
  else if(random(w,100)<68){e.result='accept';w.ally=e.b;e.gain=4}
  else {e.result='decline';e.gain=2}
 }else if(kind==='攻'){
  e.b=w.target;w.attacks++;
  e.gain=random(w,100)<72?9:3;
 }else if(kind==='练'){
  e.raised=w.level<4;
  if(e.raised)w.level++;
  e.gain=e.raised?3:6;
 }else if(w.rules>=4){
  // One roll per expedition, including on a full seal gauge.
  const roll=random(w,100),hero=w.states[id];
  if(roll<5){
   const pool=[0,1,2].filter(n=>!(w.secrets||[]).includes(n));
   e.secret=one(w,pool.length?pool:[0,1,2]);
   (w.secrets??=[]).push(e.secret);
   e.discovery='echo';e.gain=12
  }else if(roll<15){
   e.discovery='trap';e.gain=-4
  }else if(roll<25){
   e.discovery='fog';e.gain=0
  }else if(roll<45){
   if(hero.seals<3){
    e.recover=true;hero.seals++;e.discovery='seal';e.gain=3
   }else{e.discovery='spring';e.gain=9}
  }else if(roll<65){
   e.discovery='ambush';e.gain=11
  }else{e.discovery='route';e.gain=6}
 }else {
  const find=random(w,4);
  e.recover=find===0&&w.states[id].seals<3;
  if(e.recover)w.states[id].seals++;
  e.gain=e.recover?3:[7,10,5,6][find];
 }
 w.effects+=e.gain;
 // Discovery and diplomacy invite quiet stories; attack and training
 // recall another part of the hero's life. Never repeat an anecdote.
 const which=(kind==='探'||kind==='盟')?0:1;
 const known=w.states[id].memories;
 if(!known.length||w.night>1)e.mem=recall(w,id,which);
 if(w.night===2&&w.turn===2&&known.length===1&&e.mem==null)e.mem=recall(w,id,1-known[0]);
 if(w.turn===2)w.stage=w.night===7?'vows':'duel';
 return add(w,e)
}
const modeFavors={破:'守',守:'疾',疾:'控',控:'阵',阵:'夺',夺:'续',续:'绝',绝:'破'};
// Each class has two favourable, two unfavourable and two neutral matchups.
const beats=[[2,3],[0,4],[1,5],[4,1],[5,6],[3,6],[0,2]];
const classEdge=(i,j)=>beats[job(i)].includes(job(j))?6:0;
function standing(w,a,b){
 const s=stats(a),p=w.states[a];
 const buff=a===w.id?w.level*2+w.effects+(w.ally==null?0:5):8+random(w,11);
 const timing=!p.rest&&modeFavors[modes[a]]===modes[b]?s.edge:0;
 return s.power+(p.rest?39:s.art/2)+p.growth+buff+timing+classEdge(a,b)
}
// A contract recovers only in a duel it participates in. A seal may
// break the lock. A counter uses a single seal for both effects.
function duel(w,a,b,away=false){
 const sa=standing(w,a,b),sb=standing(w,b,a);
 const first=!away&&w.night===1;
 const forward=first||random(w,100)<Math.min(83,Math.max(17,50+(sa-sb)*1.45+(away?0:6*w.attacks)));
 const caster=forward?a:b,target=forward?b:a;
 const lead=forward?sa-sb:sb-sa;
 const strike=(i,counter)=>{
  const p=w.states[i];
  const force=!!p.rest&&p.seals>0&&(counter||random(w,100)<(w.alive.length<=3?60:23));
  const basic=!!p.rest&&!force;
  return {i,force,basic,seal:counter||force,times:p.casts+(basic?0:1)}
 };
 const firstHit=strike(caster,false);
 const chance=Math.max(12,Math.min(69,35-lead*1.25+(firstHit.basic?9:0)+(w.states[target].casts===0?6:0)));
 const respond=!first&&w.states[target].seals>0&&random(w,100)<chance;
 const winner=respond?target:caster,loser=respond?caster:target;
 const shots=[firstHit];
 if(respond)shots.push(strike(target,true));
 return {a,b,shots,winner,loser,zone:w.zone,respond,adv:classEdge(a,b)?a:classEdge(b,a)?b:null}
}
function useShot(w,shot){
 const state=w.states[shot.i];
 if(shot.seal)state.seals--;
 if(!shot.basic){state.casts++;state.rest=1}
}
function finishCombat(w,d,knockout){
 for(const i of [d.a,d.b]){
  if(!d.shots.some(x=>x.i===i&&!x.basic))w.states[i].rest=0
 }
 const winner=w.states[d.winner];
 if(knockout)winner.wins++;
 const gain=knockout?2:1;
 winner.growth+=gain;
 return gain
}
function clash(w){
 const d=duel(w,w.id,w.target);
 w.duel=d;w.stage='result';
 useShot(w,d.shots[0]);
 return add(w,{type:'duel',init:w.night===7?'final':w.attacks?'attack':'incoming',a:d.a,b:d.b,zone:d.zone,shots:d.shots.slice(0,1),adv:d.adv,ally:w.ally,variant:random(w,3)})
}
function remove(w,who){
 w.alive=w.alive.filter(i=>i!==who)
}
// Front-load the first off-screen encounter. Even if the player falls there
// is a living city around them, but no scene runs after the loss.
function distant(w,a,b,knockout,round){
 const o=duel(w,a,b,true);
 for(const shot of o.shots)useShot(w,shot);
 o.gain=finishCombat(w,o,knockout);
 if(knockout)remove(w,o.loser);
 const mem=recall(w,o.winner,w.states[o.winner].memories.includes(0)?1:0);
 return add(w,{...o,type:'away',away:true,mem,knockout,zone:(w.zone+round*3)%9,round})
}
function finishNight(w){
 if(w.ally!=null){
  const cause=!w.alive.includes(w.ally)?'fallen':w.alive.length===2?'final':random(w,100)<24?'leave':null;
  if(cause){add(w,{type:'part',a:w.ally,cause,variant:random(w,3)});w.ally=null}
 }
 w.night++;plan(w)
}
function nightScene(w){
 if(w.night===7)return clash(w);
 const others=w.alive.filter(i=>i!==w.id&&i!==w.target);
 // Leave a distinct pair for the second bout, should the night need one.
 const engaged=w.incoming||w.attacks>0;
 const extra=others.length>=2&&random(w,100)<42;
 const lead=others.length<3?w.target:one(w,[w.target,...others]);
 const rival=one(w,others.filter(i=>i!==lead));
 const fell=!engaged&&!extra&&w.night>1;
 distant(w,lead,rival,fell,1);
 w.scouts=[lead,rival];
 w.extra=extra;
 if(engaged)return clash(w);
 if(extra)secondFight(w,w.night>1);
 const e=add(w,{type:'quiet',a:w.id,zone:w.zone});
 finishNight(w);return e
}
function secondFight(w,knockout){
 const pool=w.alive.filter(i=>i!==w.id&&i!==w.target);
 const fresh=pool.filter(i=>!w.scouts.includes(i));
 const a=one(w,fresh),b=one(w,(fresh.length>=2?fresh:pool).filter(i=>i!==a));
 return distant(w,a,b,knockout,2)
}
function resolveDuel(w){
 const d=w.duel;delete w.duel;
 const {winner,loser}=d,first=w.night===1;
 const saved=first||(w.alive.length>=4&&w.states[loser].seals>0&&random(w,100)<(loser===w.id?65:Math.max(12,47-17*w.attacks)));
 const e={type:saved?'escape':'out',a:loser,b:winner,variant:random(w,3),zone:d.zone,basic:d.shots.at(-1).basic,gain:finishCombat(w,d,!saved)};
 if(saved)w.states[loser].seals--;
 else{
  remove(w,loser);
  if(loser===w.id||w.alive.length===1){
   w.over=true;w.stage='ended';w.rank=loser===w.id?w.alive.length+1:1;
   e.type=w.rank===1?'win':'loss';return add(w,e)
  }
 }
 add(w,e);
 // One elimination on each of nights 2..6 leaves two for the seventh.
 // On night six exactly three survive, so escape is disabled.
 if((saved&&!first)||w.extra)secondFight(w,saved&&!first);
 finishNight(w);return e
}
function advance(w,order){
 if(w.over)return null;
 if(w.stage==='orders')return applyChoice(w,order??autoOrder(w));
 if(w.stage==='vows'){w.stage='duel';return add(w,{type:'vows',a:w.id,b:w.target})}
 if(w.stage==='duel')return nightScene(w);
 if(w.duel.respond&&!w.duel.revealed){
  w.duel.revealed=true;useShot(w,w.duel.shots[1]);
  return add(w,{type:'counter',a:w.duel.winner,b:w.duel.loser,shots:w.duel.shots.slice(1)})
 }
 return resolveDuel(w)
}
function replay(hero,seed,steps,rules=4){
 if(!Number.isInteger(hero)||hero<0||hero>=240||(hero>=210&&rules!==4)||!Number.isInteger(seed)||seed<0||seed>4294967295||typeof steps!=='string'||steps.length>14)throw Error('invalid game');
 const w=begin(hero,seed,rules);
 while(!w.over){
  if(w.stage==='orders'&&w.orders.length>=steps.length)throw Error('unfinished');
  advance(w,steps[w.orders.length])
 }
 if(w.orders!==steps)throw Error('excess steps');
 return w
}
