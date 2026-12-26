'use strict';
const saveKey='seven-diary-1',read=(k,f)=>{try{return JSON.parse(localStorage.getItem(k))??f}catch{return f}},write=(k,o)=>{try{localStorage.setItem(k,JSON.stringify(o))}catch{}};
const paths={
 medal:'M5 2h5l5 9h-5zM19 2h-5l-2 4 3 5zM12 10a6 6 0 1 0 .01 0M10 16l1.5 1.5L14 15',
 bond:'M10 14a4 4 0 0 1 0-6l4-4a4.25 4.25 0 0 1 6 6l-3 3M14 10a4 4 0 0 1 0 6l-4 4a4.25 4.25 0 0 1-6-6l3-3',
 map:'M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2zM9 3v16M15 5v16',
 star:'M12 2l3 7 7 1-5 5 1 7-6-4-6 4 1-7-5-5 7-1z',
 cup:'M6 3h12q0 12-6 12T6 3M6 5H2q0 7 6 7M18 5h4q0 7-6 7M12 15v6M7 21h10',
 crown:'M4 16 2 5l6 5 4-7 4 7 6-5-2 11zM5 20h14',
 book:'M12 6Q7 3 2 5v15q5-2 10 1 5-3 10-1V5q-5-2-10 1v15',
 help:'M12 2a10 10 0 1 0 .01 0M9 9a3 3 0 1 1 5 2c-1 1-2 1-2 3m0 3v.2',
 sound:'M3 9h4l5-4v14l-5-4H3zM16 8q4 4 0 8m3-11q7 7 0 14',
 mute:'M3 9h4l5-4v14l-5-4H3zM16 9l6 6m0-6-6 6',
 close:'M5 5l14 14M19 5 5 19',
 swords:'M3 3l5 1 12 15-2 2L4 8zM14 18l5-5M21 3l-5 1-3 4M21 3l-1 5-4 4M9 14l-6 6 2 2 6-6M5 13l6 6',
};
const ico=k=>'<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="'+paths[k]+'"/></svg>';
const btn=(k,t,cl='',a=t)=>'<button data-a="'+k+'" class="'+cl+'" aria-label="'+a+'">'+t+'</button>';
const ib=(k,ic,t,c='')=>btn(k,ico(ic)+(t?'<span>'+t+'</span>':''),'ib '+c,t||k);
let actx;
function tone(steps=[330,494],len=.4){
 if(muted)return;
 try{actx??=new (window.AudioContext||window.webkitAudioContext)();actx.resume();
 steps.forEach((f,i)=>{let o=actx.createOscillator(),g=actx.createGain(),t=actx.currentTime+i*.095;o.frequency.value=f;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.065,t+.025);g.gain.exponentialRampToValueAtTime(.0001,t+len);o.connect(g);g.connect(actx.destination);o.start(t);o.stop(t+len+.04)})}catch{}
}
function audioBtn(){return btn('sound',ico(muted?'mute':'sound'),'ib audiobtn',muted?'开启音效':'关闭音效')}
function pop(title,content,typ=''){
 pause();dismiss();overlay=typ;
 modal.className=typ;modal.innerHTML='<div class="pophead"><h2 id="modalTitle">'+title+'</h2>'+btn('close',ico('close'),'ib','关闭')+'</div><div class="scrollarea">'+content+'</div>';
 if(!modal.open)modal.showModal();$('.scrollarea').scrollTop=0;
}
// Reconstruct only the original seven contracts. Old 'found' caches also
// recorded candidates on the summon screen, so they cannot establish a meeting.
function collection(history,current){
 const met=new Set(current?.ids??[]),won=new Set();
 for(const r of history){
  if(!Number.isInteger(r.hero)||r.hero<0||r.hero>=heroes.length)continue;
  met.add(r.hero);
  if(r.rank===1)won.add(r.hero);
  if(met.size===heroes.length||!Number.isInteger(r.seed))continue;
  const create=r.rules>=3?begin:r.rules===2?nightfall.begin:classic.begin;
  for(const id of create(r.hero,r.seed,r.rules).ids)met.add(id)
 }
 return {met,won}
}
let catalog;
function library(){
 pop('英灵图鉴','<div class="tools"><input type="search" placeholder="搜索英灵、地区或典故" aria-label="搜索英灵"><span id="tally"></span></div><div class="key"><span>普通英灵参战后点亮，转临英灵解锁后点亮。</span><span><img alt="" src="mark.svg">曾与你赢得圣杯</span></div><div class="starFilter"></div><div class="filters"></div><div id="grid"></div>','catalog');
 let field=modal.querySelector('input');field.value=query;
 field.addEventListener('input',()=>{query=field.value;buildGrid()});refreshCatalog()
}
function refreshCatalog(){
 catalog=collection(ledger,s?.war);
 $('#tally').textContent='已相遇 '+catalog.met.size+' / '+rosterNow().length;
 const total=vault().ids.length;
 $('.starFilter').innerHTML=total?btn('filter:9','✦ 转临图鉴　'+total+' / 30','chip'+(filter===9?' checked':''))+'<small>解锁后即刻收录，参战另计</small>':'';
 buildGrid()
}
function catalogTile(id,met,won){
 const badge=won?'<img class="grailBadge" alt="" title="曾与你赢得圣杯" src="mark.svg">':'';
 const pic='<span class="medallion">'+face(id)+badge+'</span>';
 return btn('hero:'+id,pic+'<b>'+(id>=210?'✦ ':'')+nm(id)+'</b><small>'+classOf(id)+' '+rate(id)+'</small>','tile'+(id>=210?' awakened':met?'':' unseen'),nm(id)+(won?'，已夺杯':met?'，已相遇':id>=210?'，已转临，未参战':'，未相遇'))
}
function buildGrid(){
 const {met,won}=catalog;
 $('.filters').innerHTML=['全部',...CL,'已相遇','已夺杯'].map((k,i)=>btn('filter:'+(i-1),k,filter===i-1?'selected':'')).join('');
 const term=query.trim().toLowerCase();
 const ids=rosterNow().filter(id=>(filter===9?id>=210:filter===7?met.has(id):filter===8?won.has(id):filter<0||cls(id)===filter)&&(!term||[Object.values(H(id)).join(''),classOf(id),EN[cls(id)]].join(' ').toLowerCase().includes(term)));
 $('#grid').innerHTML=ids.map(id=>catalogTile(id,met.has(id),won.has(id))).join('')||'<p class="empty">'+(term?'没有匹配的英灵':filter===9?'尚未解锁转临英灵':filter===7?'加入第一场战斗，点亮七位从者。':'赢得第一场圣杯战争后，你的从者会出现在这里。')+'</p>'
}
Object.assign(paths,{refresh:'M3 10a9 9 0 0 1 15-4l3 3M21 4v5h-5M21 14a9 9 0 0 1-15 4l-3-3M3 20v-5h5',next:'M7 5l7 7-7 7M14 5l7 7-7 7',prev:'M15 5l-7 7 7 7',auto:'M6 3v18l14-9z',pause:'M6 4h4v16H6zM14 4h4v16h-4z'});
const $=x=>document.querySelector(x),story=$('#story'),modal=$('#modal'),dock=$('#dock'),contract=$('#contract');
function face(i){
 if(i>=210){const j=i-210;return '<span aria-hidden="true" class="face astral" style="--x:'+(j%5*25)+'%;--y:'+Math.floor(j/5)*20+'%"></span>'}
 const k=cls(i),t=pools[k].indexOf(i);
 return '<span aria-hidden="true" class="face" style="--pic:var(--ch'+k+');--x:'+(t%5*25)+'%;--y:'+Math.floor(t/5)*20+'%"></span>'
}
const photo=i=>btn('hero:'+i,face(i),'photo','查看'+nm(i)+'的典故');
const idTag=i=>'<div class="who"><h2>'+nm(i)+'</h2><small>'+classOf(i)+' · '+H(i).p+'</small></div>';
const cite=(...titles)=>[...new Set(titles.filter(Boolean))].join('、');
const cry=h=>'<blockquote class="cry">「'+h.chant.replace(h.np,'<em>'+h.np+'</em>')+'」</blockquote>';
// Wrap long narratives only at sentence boundaries, leaving the story intact.
function storyParagraphs(text){
 const cuts=Array.from(text.matchAll(/[。！？](?:[」”’》])?/g),m=>m.index+m[0].length).filter(i=>i>38&&i<text.length-38);
 const mid=cuts.sort((a,b)=>Math.abs(a-text.length/2)-Math.abs(b-text.length/2))[0];
 return '<p>'+(mid?text.slice(0,mid)+'</p><p>'+text.slice(mid):text)+'</p>'
}
const storyType=h=>/三国演义|封神演义|小说情节|小说演绎/.test(h.legendRef)?'文学演绎':h.k==='史'&&/相传|传说中|后世传说|仍属传说|据说/.test(h.legend)?'史传与演绎':TY[h.k];
const bookLife=h=>'<aside class="fact" id="legend"><div class="rubric">'+ico('book')+'宝具典故<span>'+storyType(h)+'</span></div><h3>'+h.np+'的来历</h3><p>'+h.origin+'</p><small>出处　'+h.originRef+'</small><h3 class="contextTitle">'+h.ask+'</h3>'+storyParagraphs(h.legend)+'<small>出处　'+h.legendRef+'</small></aside>';
const offline=document.documentElement.hasAttribute('data-offline')||location.protocol==='file:';
const prefs=read(saveKey+'prefs',{automatic:true,personal:false,speed:1});
const account=offline?'':decodeURIComponent(document.documentElement.dataset.profile||'');
const scope=offline?'local':account||'guest';
const ownerKey=t=>saveKey+':'+scope+':'+t;
const alivePanel=$('#alive');
let s,muted=read('seven-demo-v2muted',true),filter=-1,query='',clock,overlay='',auto=false,gridTop=0,observer;
let ledger=[],waiting=[],syncing=false,notice='',localOkay=true,started=false;
function remember(k,data){
 try{localStorage.setItem(k,JSON.stringify(data))}
 catch{if(localOkay){localOkay=false;flash('浏览器暂时无法存档，请保留本页。')}}
}
const visitKey=ownerKey('transcend-v1');
function vault(){
 const saved=read(visitKey,{}),ids=[...new Set((Array.isArray(saved?.ids)?saved.ids:[]).filter(i=>Number.isInteger(i)&&i>=210&&i<240))];
 return {ids,pending:ids.includes(saved?.pending)?saved.pending:null}
}
const victories=()=>ledger.filter(v=>v.rank===1).length;
const cups=()=>Math.max(0,victories()-5*vault().ids.length);
const ordinary=range(210),special=range(30).map(i=>210+i);
const rosterNow=()=>ordinary.concat(vault().ids);
function gateLink(){
 const {ids,pending}=vault();
 return btn('gate','<img alt="" src="mark.svg"><span>圣杯转临</span><small>'+(pending!=null?'待召唤':ids.length===30?'已集齐':cups()>=5?'可转临':cups()+' / 5')+'</small>','gate','圣杯转临')
}
function gate(error=''){
 const {ids,pending}=vault(),left=cups(),count=ids.length;
 const active=pending!=null,full=count===30;
 const icon=active?face(pending):'<img alt="" src="mark.svg">';
 const title=active?'转临成功 · '+nm(pending):full?'三十星齐聚':'向群星献上圣杯';
 const subtitle=active?classOf(pending)+' · 特殊五星 · '+H(pending).p:'特殊五星　✦　已解锁 '+count+' / 30';
 const head='<div class="vaultSky">'+icon+'<h3>'+title+'</h3><div>'+subtitle+'</div></div>';
 const prompt=active?'<p>图鉴已解锁。下一次召唤必定是<b>'+nm(pending)+'</b>，之后这位英灵会常驻五星池。</p>':full?'<p>所有特殊英灵都已进入五星池，无需再消耗圣杯。</p>':'<p>献上 <b>5 个圣杯</b>，从余下的 '+(30-count)+' 位特殊五星中等概率解锁一位，永不重复。下次重抽或刷新主页时必定出现。</p>';
 const result=active?btn('claim','召唤'+nm(pending),'ib major'):full?'':left>=5?btn('pledge','献上 5 个圣杯','ib major'): '<p class="shortage">还差 '+(5-left)+' 个圣杯 · 每胜一局获得 1 个</p>';
 const guide='<p class="note">特殊五星比普通五星多 2 点战力和 4 点宝具威力。转临记录保存在当前浏览器，请勿清除站点数据。</p>';
 const libraryBtn=count?btn('specialBook','查看转临图鉴','chip'):'';
 pop('圣杯转临',head+'<div class="balance">可用圣杯 <b>'+left+'</b>　·　累计获得 '+victories()+'　·　已用 '+count*5+'</div>'+prompt+(error?'<p role="alert">'+error+'</p>':'')+'<div class="gateActions">'+result+libraryBtn+'</div>'+guide,'altar')
}
function confirmGrail(){
 if(s.war||overlay!=='altar'||vault().pending!=null||vault().ids.length===30||cups()<5)return;
 pop('确认转临？','<p>消耗 5 个圣杯，随机解锁一位未拥有的特殊五星。转临后无法撤销。</p><div class="balance">可用圣杯　'+cups()+' → '+(cups()-5)+'</div><div class="gateActions">'+btn('consecrate','确认消耗 5 个圣杯','ib major')+btn('gate','先不转临','chip')+'</div>','offering')
}
// Balance and guaranteed summon both derive from this one atomic write.
function drawGrail(){
 const {ids,pending}=vault();
 const remaining=special.filter(id=>!ids.includes(id));
 if(s.war||pending!=null||!remaining.length||cups()<5)return false;
 const id=pick(remaining);
 localStorage.setItem(visitKey,JSON.stringify({ids:ids.concat(id),pending:id}));
 return true
}
async function consecrate(){
 if(overlay!=='offering'||!modal.open||s.war)return;
 overlay='paying';
 const spend=()=>{
  if(!modal.open||overlay!=='paying'||s.war)return;
  ledger=read(ownerKey('archive'),ledger);
  if(drawGrail())tone([392,523,659,784,1047],.58);
  nav();summon(s.id,true);gate()
 };
 try{
  if(globalThis.navigator?.locks)await navigator.locks.request(visitKey,spend);else spend()
 }catch{gate('浏览器无法写入转临记录，请检查存储空间后重试。')}
}
function nextRoll(last){
 const {ids,pending}=vault();
 return pending??summonRoll(last,ids)
}
function deliverStar(){
 if(s?.war)return;
 const {ids,pending}=vault();
 if(pending==null)return;
 // Persist the new candidate first. If storage is full the guarantee remains available.
 try{
  localStorage.setItem(ownerKey('now'),JSON.stringify({id:pending,war:null}));
  localStorage.setItem(visitKey,JSON.stringify({ids,pending:null}))
 }catch{flash('存档空间不足，已保留本次必得机会。');return}
 summon(pending,true);tone([440,554,659],.35)
}

const stamp=t=>new Date(t).toLocaleString('zh-CN',{month:'short',year:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit',hour12:false});
function save(){remember(ownerKey('now'),s)}
function nav(){
 $('nav').innerHTML=btn('history','<img src="mark.svg" alt=""><b>'+cups()+'</b> 战绩','ib account','圣杯与战绩')+ib('book','book','图鉴')+btn('help',ico('help')+'<span>玩法</span>','ib how','玩法说明')+audioBtn()
}
const rate=i=>'<span class="stars tier'+tier(i)+'" aria-label="'+tier(i)+'星">'+'★'.repeat(tier(i))+'</span>';
const modesText={破:'破阵',守:'守势',疾:'突袭',控:'牵制',阵:'合围',夺:'夺势',续:'复苏',绝:'绝境'};
function matchInfo(i){
 const k=job(i),row=beats[k],threat=CL.filter((_,j)=>beats[j].includes(k));
 return '克制'+row.map(j=>CL[j]).join('、')+'　受制于'+threat.join('、')
}
function detailNumbers(i){
 const v=stats(i),w=s.war,m=modes[i];
 const strength=(w?.id===i?w.level*2:0)+(w?.states[i]?.growth||0);
 const match=w&&!w.rules&&w.ids.includes(i)?'本局沿用旧版规则':matchInfo(i);
 return '<div class="scores">'+rate(i)+' <b>战力 '+(v.power+strength)+(strength?'（含提升 '+strength+'）':'')+'</b>　<b>宝具 '+v.art+'</b></div><p class="note matchup">'+match+'</p><p class="note">战技「'+H(i).skill+'」 · '+modesText[m]+'型宝具对阵'+modesText[modeFavors[m]]+'型时占优。</p>'
}
function profile(i){
 if(i>=210&&!vault().ids.includes(i))return;
 const h=H(i),w=s.war,back=overlay==='catalog'?ib('bookback','prev','返回图鉴'):'';
 const p=w?.states[i],here=w?.alive.includes(i);
 const live=p?'<div class="livebio">'+(here?'存活':'已退场')+(i===w.id?' · 你的从者':i===w.ally?' · 盟友':'')+'　令咒 '+p.seals+' 枚　击败 '+p.wins+' 骑'+(here&&w.rules>=2&&!w.over?'<br>宝具'+(p.rest?'休整中'+(p.seals?' · 可用令咒强放':''):'就绪')+'　战胜加成 +'+p.growth:'')+'</div>':'';
 const life='<h3 class="life">'+TY[h.k]+btn('legend','读宝具典故','jump')+'</h3><p>'+h.bio+'</p><p>'+h.chapter+'</p><p>'+h.ending+'</p><small class="citation">参考　'+cite(h.ref,h.chapterRef)+'</small>';
 const relic='<div class="np">宝具 · '+h.np+'</div>'+cry(h)+bookLife(h);
 pop('英灵小传','<div class="row">'+face(i)+idTag(i)+'</div>'+live+(i>=210?'<div class="starNotice">✦ 特殊五星 · 圣杯转临第 '+(vault().ids.indexOf(i)+1)+' 位<br>献上 5 个圣杯解锁，已常驻五星池。'+(h.k==='星'?'形象、武器和台词为天文拟人创作。':'宝具与战斗为神话改编。')+'</div>':'')+detailNumbers(i)+life+relic+'<div class="bookend">'+back+btn('lifetop','回到生平','chip')+'</div>','bio')
}
function rules(){
 const matchups=CL.map((name,k)=>'<tr><th>'+name+'</th><td>'+beats[k].map(j=>CL[j]).join('、')+'</td><td>'+CL.filter((_,j)=>beats[j].includes(k)).join('、')+'</td></tr>').join('');
 const old=s.war&&s.war.rules!==4?'<p class="livebio">本局沿用旧版探索规则，新开一局即可体验新事件。</p>':'';
 pop('怎么玩','<div class="guide"><p class="brief">随机召唤一位从者参战，每夜由你或系统选择两次行动，点「下一步」看从者自动战斗，撑到第七夜并击败最后一名对手，就能赢得圣杯。</p>'+old+
 '<h3>一　随机召唤一位英灵</h3><p>可以一直重抽，无法回选。点头像看生平和宝具，喜欢就加入战斗。</p>'+
 '<h3>二　每夜行动两次</h3><p>点「自动/手动」切换谁来选行动，加粗的一侧是当前模式。自动时系统替你选，手动时你可以选择结盟、攻击、提升或探索。无论哪种模式，战斗都由从者完成。<br>「自动播放」会连续推进剧情，遇到需要你下令时会停下。</p>'+
 '<h3>三　赢到最后，捧起圣杯</h3><p>前六夜，每晚有 70% 的机会遇袭。想主动应战，手动点「攻击」并选对手即可。每夜只打一场，再次攻击会追击同一人。其他从者每晚交锋一到两场。<br>第七夜，最后两位英灵说出心愿，一决胜负。战斗和令咒自动执行。你方退场即结束，胜者获得一只圣杯。看到结局才记录战绩。</p>'+
 '<details open><summary>行动有什么用？</summary><dl><dt>结盟</dt><dd>可选择尚存活且本夜未被你攻击的从者，对方有 32% 的机会拒绝。新盟约生效后才会替换旧盟友。盟友助战加 5 点优势，再次联络还能增援。每夜结束时有 24% 的机会解盟，决战前必定解盟。</dd><dt>攻击</dt><dd>主动出击，确保当晚交战，并让敌人更难撤退。</dd><dt>提升</dt><dd>本局战力加 2，最多四次，之后改为当夜强化。</dd><dt>探索</dt><dd>每次有 75% 的机会找到捷径、伏击点或魔力泉，10% 空手而归，10% 误入陷阱（今夜优势 −4），还有 5% 会遇到隐藏剧情。魔力泉优先恢复一枚令咒，最多三枚。</dd></dl></details>'+
 '<details><summary>宝具、令咒与成长</summary><p>放过宝具后，下次亲自参战要休整，可改用战技。消耗一枚令咒能强行再放，随后仍需休整。每位御主起初有三枚令咒，也能用于反击或撤离。</p><p>迫使对方撤离，本局战力加 1。让对方退场，战力加 2。点顶部头像可看当前战力和宝具状态。</p></details>'+
 '<details><summary>七职阶如何克制？</summary><p>克制方获得 6 点优势。盟友可以支援，但对方仍有机会反击取胜。</p><table><thead><tr><th>职阶</th><th>克制</th><th>受制于</th></tr></thead><tbody>'+matchups+'</tbody></table></details>'+
 '<details><summary>召唤概率与故事来源</summary><p>普通池有 210 位英灵。三星、四星、五星分别占召唤概率的 60%、32%、8%。星级越高，基础战力和宝具威力略高。</p><p>主页可用 5 个圣杯转临一位未解锁的特殊五星。共 30 位，未解锁前不会出现在图鉴或对局中。首次保底后，已解锁者与普通五星共享 8% 概率，同星级内等概率抽取，不会连续抽到同一位。对手来自普通池。</p><p>小传与轶闻标有出处。宝具名称可能是对史料或传说的概括。战斗、解放词、心愿和对话均为游戏创作。远方战况默认折叠，可选「只看自己」隐藏。</p></details></div>','help')
}
const publicLink=new URL(".",location.href).href;
const shareLink=()=>btn('copy','复制游戏链接','share','复制游戏链接');
let tipTimer;
function flash(msg){
 const status=$('#saveStatus');
 clearTimeout(tipTimer);
 status.textContent=msg;status.hidden=false;
 tipTimer=setTimeout(()=>{status.hidden=true},3300)
}
async function copyGameLink(){
 const fromHistory=modal.open&&overlay==='history';
 const back=fromHistory?ib('history','prev','返回战绩'):'';
 pop('分享游戏','<p id="copyResult" role="status">选中下方网址，复制给朋友即可。</p><input class="shareUrl" aria-label="游戏链接" readonly value="'+publicLink+'"><p class="note">免登录，打开就能玩。好友的战绩和进度保存在他们自己的浏览器里。</p>'+back,'shareGame');
 const url=$('.shareUrl'),tip=$('#copyResult');
 url.addEventListener('click',()=>url.select());
 try{
  await navigator.clipboard.writeText(publicLink);
  tip.textContent='链接已复制，可以发给朋友了。'
 }catch{
  tip.textContent='长按或选中下方网址，复制给朋友即可。';
  url.focus();url.select()
 }
}
function connectionNote(){
 if(!localOkay)return '浏览器未能保存进度，请检查站点存储权限和可用空间。';
 if(!account)return '本局进度、战绩和圣杯自动保存在此浏览器。清除网站数据或结束无痕浏览会丢失本地记录。';
 if(notice)return notice;
 return waiting.length||syncing?'进度已保存到本机，战绩正在同步。':'进度已保存到本机，战绩和圣杯已同步到当前账号。'
}
// Derive progress from settled receipts only. Cache compact counters, never battle logs.
const medalCache=new WeakMap();
const rarities=['普通','稀有','史诗','传说','神话'];
const trails=[
 ['完赛','完成对局',[1,10,50],[0,1,3],['初次谢幕','十夜留名','久经沙场'],'book'],
 ['契约','使用不同从者完赛',[3,20,70],[0,2,3],['三份契约','群星赴约','七十位故人'],'swords'],
 ['图鉴','在完赛对局中遇见不同普通池从者',[21,100,210],[0,2,4],['初识英灵','百人列传','群星齐聚'],'book'],
 ['盟约','成功结盟',[1,10,40],[0,1,3],['击掌为盟','八方来援','盟约见证者'],'bond'],
 ['探索','执行探索',[5,30,100],[0,1,2],['踏出城门','夜路行者','走遍秘境'],'map'],
 ['秘闻','发现不同隐藏剧情',[1,2,3],[1,2,3],['听见回声','再访旧梦','三重秘闻'],'star'],
 ['宝具','我方从者解放宝具',[3,30,150],[0,1,3],['真名初现','宝光如昼','万象解放'],'swords'],
 ['决战','闯入最终决战',[1,5,25],[0,1,2],['决战之门','五赴终夜','不落之星'],'star'],
 ['夺杯','获得圣杯',[1,5,20],[1,2,4],['得偿所愿','圣杯收藏家','愿望之主'],'cup'],
 ['职介','以不同职介获胜',[2,4,7],[1,2,4],['双星并耀','四方凯歌','七骑之冠'],'crown']
];
const collections=[
 ['圆桌重聚','亚瑟王与圆桌骑士',[2,3,75,84,85,125],4],
 ['三国群英','汉末三国人物',[13,24,37,48,73],3],
 ['特洛伊之战','交战双方的英雄',[33,40,45,106,209],3],
 ['天下布武','日本战国三杰',[19,95,94],2],
 ['不朽乐章','古典音乐名家',[56,164,165,166],3],
 ['诸神黄昏','北欧神话中的宿敌',[109,174,192,193,194],3]
];
const medalCount=trails.reduce((n,t)=>n+t[2].length,0)+collections.length;
function recordCounts(r){
 if(medalCache.has(r))return medalCache.get(r);
 const d={ids:[r.hero],allies:0,casts:0,secrets:[],searches:0};
 try{
  const w=(r.rules>=3?replay:r.rules===2?nightfall.replay:classic.replay)(r.hero,r.seed,r.steps,r.rules);
  d.ids=w.ids;
  for(const e of w.log){
   if(e.away)continue;
   if(e.type==='order'){
    if(e.result==='accept')d.allies++;
    if(e.kind===openActions[3])d.searches++;
    if(e.secret!=null)d.secrets.push(e.secret)
   }
   for(const v of e.shots||[])if(v.i===r.hero&&!v.basic)d.casts++
  }
 }catch{ /* Records without replay data still count toward finishes and wins. */ }
 medalCache.set(r,d);return d
}
function medalBook(){
 const used=new Set(),seen=new Set(),secrets=new Set(),jobs=new Set();
 let allies=0,searches=0,casts=0,finals=0,wins=0;
 for(const r of ledger){
  const d=recordCounts(r);
  used.add(r.hero);d.ids.forEach(i=>{if(i<210)seen.add(i)});d.secrets.forEach(i=>secrets.add(i));
  allies+=d.allies;searches+=d.searches;casts+=d.casts;
  if(r.rank<=2)finals++;
  if(r.rank===1){wins++;jobs.add(job(r.hero))}
 }
 const values=[ledger.length,used.size,seen.size,allies,searches,secrets.size,casts,finals,wins,jobs.size];
 return trails.flatMap(([group,label,goals,grades,names,icon],i)=>goals.map((goal,j)=>({
  group,label,goal,icon,name:names[j],grade:grades[j],step:['Ⅰ','Ⅱ','Ⅲ'][j],value:values[i],done:values[i]>=goal
 }))).concat(collections.map(([name,label,ids,grade])=>{
  const members=ids.map(id=>[id,seen.has(id)]),value=members.filter(row=>row[1]).length;
  return {name,label,group:name,grade,members,value,goal:ids.length,done:value===ids.length}
 }))
}
const medalTotal=list=>list.filter(m=>m.done).length;
const medalLink=()=>ib('medals','medal','成就 '+medalTotal(medalBook())+'/'+medalCount,'honors');
function medalPage(filter='all'){
 const all=medalBook(),total=medalTotal(all);
 const tabs=[['all','全部'],['sets','收藏'],['near','未解锁'],['done','已解锁']].map(([k,t])=>btn('medals:'+k,t,'chip'+(k===filter?' checked':''))).join('');
 const groups=new Map();
 for(const m of all){
  if(!groups.has(m.group))groups.set(m.group,[]);
  groups.get(m.group).push(m)
 }
 const rows=Array.from(groups.values()).map((items,index)=>{
  const next=items.find(m=>!m.done),last=items.filter(m=>m.done).at(-1);
  return {items,index,next,last,m:filter==='done'?last:next||last}
 }).filter(r=>r.m&&(filter!=='sets'||r.m.members)&&(filter!=='near'||r.next));
 if(filter==='near')rows.sort((a,b)=>b.m.value/b.m.goal-a.m.value/a.m.goal);
 const list=rows.map(({items,index,m,last})=>{
  const pic='<span class="awardPic" aria-hidden="true" style="background-position:'+index%4*100/3+'% '+Math.floor(index/4)*100/3+'%"></span>';
  const detail=m.members?'<div class="members">'+m.members.map(([id,met])=>'<span class="'+(met?'got':'')+'">'+(met?'✓ ':'缺 ')+nm(id)+'</span>').join('')+'</div>':
   '<div class="ladder">'+items.map(t=>'<div class="grade'+t.grade+(t.done?' got':'')+'"><b>'+(t.done?'✓ ':'')+t.goal+'</b>'+t.name+'<small>'+rarities[t.grade]+'</small></div>').join('')+'</div>';
  return '<article class="badgeRow award grade'+m.grade+'">'+pic+'<div><b>'+(m.members?m.name:m.label)+'</b> <small>'+(m.members?rarities[m.grade]:medalTotal(items)+' / '+items.length+' 阶')+'</small><p>'+(m.members?m.label:last?.goal===items.at(-1).goal?'全部达成':m.done?'已达成 · '+m.name:'下一阶 · '+m.name)+'　'+Math.min(m.value,m.goal)+' / '+m.goal+'</p><progress max="'+m.goal+'" value="'+Math.min(m.value,m.goal)+'"></progress></div>'+detail+'</article>'
 }).join('');
 pop('御主成就','<div class="medalTop">'+ico('medal')+'<div><b>已解锁 '+total+' / '+medalCount+'</b><p>10 条成长路线 · 6 组主题收藏</p></div></div><p class="note">看完结局后累计进度，往期战绩也算。跨局遇齐名单中的英灵即可完成收藏，刷新选人不计入。</p><div class="medalTabs">'+tabs+'</div>'+(list||'<p class="empty">'+(total===medalCount?'全部成就已集齐！':'还没有解锁成就，先完成一局吧。')+'</p>'),'medals')
}
function historyPage(){
 const rows=ledger.map((r,k)=>btn('review:'+k,face(r.hero)+'<div><b>'+nm(r.hero)+'</b><small>'+stamp(r.ended)+' · 第'+days[r.night]+'夜</small></div><strong class="'+(r.rank===1?'winner':'')+'">'+(r.rank===1?'胜利 +1':'失败')+'</strong>','historyRow','回看'+nm(r.hero)+'第'+(ledger.length-k)+'局')).join('');
 const underway=s.war&&!s.war.over?'<div class="underway">'+face(s.id)+'<div><b>'+nm(s.id)+'</b><small>第'+days[s.war.night]+'夜 · 进行中</small></div>'+btn('return','继续本局','chip')+'</div>':'';
 pop('圣杯与战绩','<div class="total"><img src="mark.svg" alt=""><div>持有圣杯 <b>'+cups()+'</b><br><small>共 '+ledger.length+' 局 · '+victories()+' 胜 '+(ledger.length-victories())+' 负</small></div></div><div class="recordnote"><p class="note" id="sync">'+connectionNote()+'</p>'+shareLink()+'</div><div class="collectionLinks">'+(s.war?'':gateLink())+medalLink()+'</div>'+underway+(rows||'<div class="empty">看完第一局的结局后，战绩会出现在这里。</div>'),'history')
}
function review(k){
 const r=ledger[k];if(!r)return;
 const w=(r.rules>=3?replay:r.rules===2?nightfall.replay:classic.replay)(r.hero,r.seed,r.steps,r.rules);
 pop('战绩回看',ib('history','prev','返回战绩')+'<div class="replayIntro"><b>'+nm(w.id)+' · '+(w.rank===1?'胜利':'失败')+'</b><br><small>'+stamp(r.ended)+'</small></div>'+w.log.map(e=>entry(e,w)).join('').replaceAll('data-a="hero:', 'disabled data-read="hero:'),'replay')
}
function syncUI(){
 if(!started)return;nav();
 if(overlay==='history'&&modal.open)historyPage();
 if(overlay==='catalog'&&modal.open)refreshCatalog();
 if(!s?.war&&started&&s)summon(s.id,true);
 if(s?.settled&&$('#receipt'))$('#receipt').innerHTML=unlockNote()+connectionNote()
}
function cacheLedger(){
 remember(ownerKey('archive'),ledger);if(account)remember(ownerKey('queue'),waiting);
}
function mergeRecords(remote){
 const map=new Map([...ledger,...remote].map(r=>[r.run,r]));
 ledger=Array.from(map.values()).sort((a,b)=>b.ended-a.ended);
 waiting=waiting.filter(r=>!remote.some(v=>v.run===r.run));cacheLedger()
}
async function api(v){
 const res=await fetch('/api/ledger',v?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...v,scope})}:{cache:'no-store',signal:AbortSignal.timeout(5500)});
 if(!res.ok)throw Error('unavailable');
 const data=await res.json();
 if(!data.scope||!Array.isArray(data.results))throw Error('data');
 return data
}
async function sync(refresh=false){
 if(!account||syncing)return;
 syncing=true;
 try{
  if(refresh||notice){
   const latest=await api();
   if(scope!==latest.scope){notice='账号已变化。请刷新后查看该账号的战绩。';return}
   mergeRecords(latest.results);notice=''
  }
  while(waiting.length){
   const item=waiting[0],res=await api(item);
   if(res.scope!==scope||!res.results.some(r=>r.run===item.run))throw Error('conflict');
   mergeRecords(res.results)
  }
 }catch{notice='进度和战绩已保存在本浏览器，稍后会重新同步。'}
 finally{syncing=false;syncUI()}
}
function settle(){
 const w=s.war;if(!w?.over||s.settled||document.hidden)return;
 observer?.disconnect();
 if(!ledger.some(v=>v.run===s.run)){
  const before=medalBook();
  const receipt={hero:s.id,run:s.run,seed:w.seed,steps:w.orders,ended:Date.now(),night:w.night,rank:w.rank,rules:w.rules??1};
  ledger.unshift(receipt);
  s.unlocked=medalBook().filter((m,i)=>m.done&&!before[i].done).map(m=>m.name);
  if(account)waiting.push(receipt);
  cacheLedger()
 }
 s.settled=true;s.pendingPrize=true;save();syncUI();dockView();sync();showTrophyWhenReady()
}
function watchEnding(){
 observer?.disconnect();
 if(!s.war?.over||s.settled)return;
 const end=story.lastElementChild;
 if(!end?.matches('.win,.loss'))return;
 if(!('IntersectionObserver' in window)){settle();return}
 observer=new IntersectionObserver((entries)=>{
  if(entries.some(v=>v.isIntersecting&&v.target===story.lastElementChild))settle()
 },{rootMargin:'0px 0px -110px 0px',threshold:.22});
 observer.observe(end)
}
function choiceSwitch(){
 const on=prefs.automatic;
 const content=(on?'<strong>自动</strong>':'<span>自动</span>')+'/'+(on?'<span>手动</span>':'<strong>手动</strong>');
 return btn('mode',content,'chip mode','自动/手动，当前'+(on?'自动，点击切换为手动':'手动，点击切换为自动'))
}
function summon(id,restored=false){
 if(id==null)id=nextRoll(s?.id);
 s={id,war:null};if(!restored)save();
 const h=H(id),promised=vault().pending;
 contract.innerHTML='<div class="invitation">'+(promised!=null?'✦ 下次必得 · '+nm(promised):id>=210?'✦ 圣杯转临 · 特殊五星':'七位御主，各召一骑。最后的契约者将捧起圣杯。')+'</div><div class="summon"><div class="portrait">'+photo(id)+'</div><div class="desc"><div class="meta"><b>'+classOf(id)+'</b>'+rate(id)+'<span>'+h.p+'</span></div><h2>'+h.n+'</h2><div class="weapon"><i>✦</i> 宝具 · '+h.np+'</div><p>'+h.ask+'</p></div></div><p class="intro">'+h.bio+' '+btn('hero:'+id,'读完整小传','readmore','阅读'+h.n+'完整小传')+'</p><div class="modeLine"><small>每晚两次行动</small>'+choiceSwitch()+'</div><div class="actions">'+ib('reroll','refresh',promised==null?'再抽一次':'召唤必得')+ib('join','swords','加入战斗','major')+'</div><div class="social"><small>仅随机召唤 · 本机自动存档</small>'+shareLink()+'</div><div class="collectionLinks">'+gateLink()+medalLink()+'</div>'
}
function join(){
 if(s.war)return;
 s.run=crypto.randomUUID?.()||'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g,c=>(c==='x'?roll(16):8+roll(4)).toString(16));
 s.war=begin(s.id,crypto.getRandomValues(new Uint32Array(1))[0]);
 save();launch(true);panel("night",s.war);tone([440,554,659])
}
function launch(fresh){
 const w=s.war;
 contract.innerHTML='';
 document.body.classList.add('playing');
 document.body.classList.toggle('personal',prefs.personal);
 story.innerHTML=w.log.map(e=>entry(e,w)).join('');
 updateBoard();dockView();if(!fresh)bottom(false);else window.scrollTo(0,0);
 if(w.over){watchEnding();syncUI();showTrophyWhenReady()}
}
function fitBoard(){
 if(!alivePanel.hidden)document.documentElement.style.setProperty('--board',Math.ceil(alivePanel.getBoundingClientRect().height)+'px')
}
if(typeof ResizeObserver!=='undefined')new ResizeObserver(fitBoard).observe(alivePanel);
function updateBoard(){
 const w=s.war;
 alivePanel.hidden=!w;if(!w)return;
 const order=[w.id,...w.ids.filter(i=>i!==w.id)];
 alivePanel.innerHTML=order.map(i=>{
  const mine=i===w.id,dead=!w.alive.includes(i),ally=i===w.ally;
  return btn('hero:'+i,face(i)+'<span>'+nm(i)+'</span><small>'+(dead?'退场':mine?'我方':ally?'盟友':'存活')+'</small>','fighter '+(dead?'dead':mine?'self':ally?'friend':''),nm(i)+(dead?'已退场':'存活')+'，查看小传')
 }).join('');fitBoard()
}

const actions={盟:'试图结盟',攻:'攻击',练:'提升自己',探:'探索'};
const talk=(i,line)=>'<div class="speech">'+photo(i)+'<div><b>'+nm(i)+'</b><p>「'+line+'」</p></div></div>';
function relation(e){
 const [a,b,title,info,src,x,y]=meetings[e.index];
 return '<article class="event pair"><h3>旧识相逢 · '+title+'</h3>'+talk(a,x)+talk(b,y)+'<div class="past"><b>典故</b> '+info+'<small>'+src+' · 对话为创作</small></div></article>'
}
function memory(i,n){
 if(n==null)return '';
 const h=H(i);
 return '<div class="past"><b>'+nm(i)+'的往事 · '+['灯下旧闻','临战追忆','契约轶事'][n]+'</b><p>'+h['m'+(n+1)]+'</p><small>'+TY[h.k]+'　'+(n===2?h.source2:h.ref)+'</small></div>'
}
const discoveries={route:'隐秘小径',trap:'魔力陷阱',fog:'迷雾回廊',seal:'找回令咒',spring:'魔力泉',ambush:'抢占高地'};
const secretTitles=['第八盏灯','未寄出的信','无名铸匠'];
const fieldNotes={
 "trap": [
  "你们循着敌方从者的气息追进小巷，转过弯却只见一件披风挂在墙头。甲立刻掉头，巷口已经被结界封死。等你们合力打破结界，原先留着备战的魔力已用去不少。",
  "你刚按下门把手，就听见锁孔里传来烧纸的声音。甲一把将你拽到身后，门板随即炸得四分五裂。敌人把引爆符卷进了锁芯，害得甲耗去不少魔力才挡住碎片。",
  "经过一堆碎石时，甲忽然停住了脚步。「御主，先别过来，底下有吸魔阵！」你拿长棍拨开石子，挑出钉在阵眼上的符钉，可契约里传过去的魔力已经被吸走了不少。",
  "巷子深处传来孩子的哭声。你赶去救人，掀开盖在竹篮上的布，里面却只有一张传声符。几只埋伏的使魔趁机扑了上来，甲只得耗费魔力，强行带你冲出包围。",
  "你揭下门口的警戒符，手指忽然失去知觉。翻过符纸一看，背面竟用和纸张同色的墨水写着咒文。甲帮你一点点解开咒术，等手能活动时，已经错过了布防的时机。",
  "一只折了翅膀的使魔倒在墙边，腿上绑着信筒。你想先施法稳住它的伤势，再取信查看，没想到魔力刚注进去，它就炸开了。甲仓促撑起的护盾几乎耗光了储备。",
  "据点外的魔力反应很强，周围却连个放哨的都没有。你靠近泉眼，手背上忽然一阵刺痛。甲连忙把你拉回来，原来泉边刻着咒文，专门抽取御主供给从者的魔力。",
  "看门的使魔一见你们就逃，甲担心它回去报信，追了几步却被藏在草丛里的咒绳缠住双腿。绳结越解越紧，甲只好用魔力烧断绳索，眼看着使魔逃进了据点。",
  "你认出墙上写着半句通行口令，试着念了出来。话音刚落，四周的警铃一齐响起。敌方留了个圈套，专等人开口。甲只好临时撑起结界，耗费魔力掩护你从原路撤走。",
  "木箱上刻着上一届御主的徽记，甲以为里面存着礼装，便撬开了箱盖。箱内的符纸一见风就烧了起来，火苗顺着你的衣袖往上蹿。你们费了不少魔力才把咒火扑灭。"
 ],
 "fog": [
  "你派使魔往雾里探路，没多久，它便从你背后飞了回来。甲又在它脚上系了根细线，这才看清它一直在绕圈。再走下去两人恐怕也会失散，你只好把使魔收了回来。",
  "雾里有人小声商量今晚的布防，你和甲一路跟着，想听清御主躲在哪儿。等第三次听到同一声咳嗽，你们才觉得不对劲。拨开草丛一看，底下压着一张传声符。",
  "你们原想趁换岗时数清敌人有几处暗哨，没想到雾越来越浓。甲只能靠脚步声判断方位，偏偏巡逻队还来回折返了几趟。直到脚步声消失，你们也没能摸清岗哨的位置。",
  "雾里并排立着三扇一模一样的大门。你让使魔挑了一扇飞进去，它却从旁边那扇飞了出来。甲又试了剩下的一扇，门后还是原来那条街。你们没能找到据点的入口。",
  "你的罗盘猛地转了半圈，雾中四处同时出现了同一个从者的气息。甲捡起石子朝其中一处掷去，其余几处也跟着动了。分不清真身在哪儿，你们只好先退出浓雾。",
  "甲在湿土里发现一串刚留下的鞋印。你们跟到岔路口，前面却换成了干燥的石板路，脚印就此断了。雾里连人影都看不清，谁也说不准该往哪儿追，只得原路返回。",
  "浓雾挡住了敌人的营地，只有几盏帐灯还亮着。你和甲商量好，等能看清守卫再接近。天快亮时雾终于散了，灯下却早就没了人，连帐篷也被敌人悄悄拆走了。",
  "守在高处的使魔传回一片白雾，你让它贴着地面再找一遍。甲从它衔回的符纸上闻到了烧焦的气味。这些符早就用过了，连上面的字都烧没了，查不出是谁留下的。",
  "你认出雾里那件外套，正是敌方御主常穿的那件。甲绕到身后，等对方转身才好看清面孔。可那人一动也不动，走近了才知道，衣服底下只扎着一捆撑在木杆上的稻草。",
  "浓雾一起，你就在每个岔口用粉笔画下编号。走了许久，甲忽然叫你停下，伸手擦了擦墙上的白印。那是你亲手写下的第一个号码，敌人的据点到现在还没找到。"
 ],
 "seal": [
  "甲在废弃的召唤阵里找到半枚令咒，另一半随碎砖滚进了墙角。你照着手背上褪去的纹路把两块砖拼好，再借契约引出残存的魔力。一枚完整的令咒重新浮在手背上。",
  "魔术工房已经搬空了，墙上的储魔装置却还在运转。甲站在门口替你把风，你将导管接到工作台上，照着台面的刻痕慢慢注入魔力，终于修复了一枚用过的令咒。",
  "每当你举起右手，祭坛底下就会透出一线红光。甲掀开石板，发现里面刻着和你手背上相同的纹路。你把手贴上去，那道光顺着旧痕走了一圈，补全了一枚令咒。",
  "甲发现石台下封着一枚令咒，旁边的契约书上却没人签名。你翻到末页，读完转让条款，才在空白处写下自己的名字。纸上的红纹随之消退，你手背上多了一枚令咒。",
  "你在一本旧契约书的页边看见几行手写的小字，记着如何收回散在召唤阵里的魔力。甲按图摆好七颗石子，你在阵心念出契约双方的名字，一枚用过的令咒恢复了。",
  "甲从一堆废弃礼装里翻出一只银盒，盒盖上刻着「留给仍在战斗的御主」。你用契约打开盒锁，藏在夹层里的备用令咒移到了你的手背。你们又多了一次紧急撤离的机会。",
  "上一届御主的密室里挂着一幅肖像，画中人的右手泛着红光。甲把画取下来，背面果然贴着一道保存令咒的符纸。你解开符纸上的封印，取回了一枚仍能使用的令咒。",
  "一只白鸽落在你的手背上，啄了啄令咒，转身飞向一扇封住的铁门。你和甲各按住门上的一处契约纹，铁门这才开启。门后的小匣里，存着一枚供御主领取的令咒。",
  "甲拨开地上的碎瓦，发现旧召唤阵还缺一角就能运转。你们照着另一边的纹路补完缺口，再把手按在阵心。存下来的魔力刚好够你把一枚已经用掉的令咒补回来。",
  "地下室里摆着一排空水晶，甲把灯移近，最里面那颗还有一点红光。你照着桌上的手记把它嵌进凹槽，念完最后一句咒文，水晶彻底暗了，手背上却亮起了一枚令咒。"
 ],
 "spring": [
  "石阶底下渗出一股泉水，沾湿了你手上的符纸。原本要念咒才能用的符竟自己亮了起来。三枚令咒都还在，你便让甲坐在泉边，把这股魔力留作今夜交手时的补给。",
  "甲听见地板下有水声，顺着声音找到了一处通往灵泉的石梯。你在梯口设好警戒，自己也坐下来守着。等甲吸收了足够的魔力，你才撤掉警戒，带着从者离开。",
  "敌人搬走了装满泉水的木桶，没顾上封住泉眼。甲看出桶底渗出的水带着魔力，赶紧循着湿痕找到源头。趁运水的人还没折返，你们就地补足了今夜需要的魔力。",
  "泉水里存着的魔力比你预想的还多，随身的护符刚浸进去，符上的刻痕就亮了。你请甲在泉洞入口守上一会儿，把剩下几张也一并浸好，等今晚交手时再取出来用。",
  "甲挪开堵住水道的乱石，干涸的泉池里很快就积了半池水。你用指尖蘸了点泉水，在两人的衣领内侧各画下一道防护符。灵泉里的魔力足够让符咒维持到天亮。",
  "你循着地下的魔力找到一口老井，井绳却早就断了。甲解下腰带，接在剩下的半截绳子上，终于打上来一桶水。你拿泉水调好施法用的墨汁，省下了不少魔力。",
  "敌方御主在泉边拴了一串用细线连起来的铃铛，谁去取水都会惊动守卫。你让甲托住铃身，自己顺着石缝把水引到墙外。等巡逻队回来时，你们早已在另一头补足了魔力。",
  "旧地图上画着一座祭坛，如今只剩石柱间的一汪清泉。甲把捡来的礼装残片浸进水里，残片上的咒文竟还能发动。你也把随身的礼装泡了进去，很快就蓄满了魔力。",
  "甲在池底发现几颗晶石，碰到水流时就会微微发亮。你试着取出一颗，才发现泉水里的魔力都存进了石头里。你把晶石缝进外衣的袖口，随时可以取用里面的魔力。",
  "灵泉旁的石台上有座法阵，水槽里的落叶却堵住了进水口。你让甲站到阵心，俯身捞净落叶。泉水沿着刻槽流满一圈，积蓄了一整夜的魔力也送到了从者身上。"
 ],
 "ambush": [
  "你们爬上附近最高的屋顶，才看清通往据点的三条路都要经过同一个拐角。甲选了烟囱旁边的位置藏身，你负责盯住拐角。只要敌人一露头，你们就有机会抢先出手。",
  "使魔在路口上方找到一座空哨楼。甲抢先登楼，朝你招手，叫你也来看看。原来敌方专门留了条能避开正门的退路，从哨楼这扇窗望下去，整条路都看得一清二楚。",
  "甲找到一处背光的平台，让你先留在下面，试试看能不能发现藏在上面的人。你找了好久都没瞧见。等你也上了平台，才发现连守卫交班时递的纸条都看得清。",
  "你们沿石阶爬上高墙时，巡逻队正往回走。甲数着他们的脚步，等了足足半刻钟，下一班守卫才出现。你把这段空当记了下来，今晚可以趁换岗从上方发起突袭。",
  "甲注意到坡顶有座废弃岗亭，里面的地板已经烂得站不住人，倒适合放只使魔。你让它停在窗沿上，盯住下方的岔路。敌人还没爬到半山腰，你们就能收到警报。",
  "你们绕到敌人哨所上方的山坡，伏在草丛里等送饭的人过来。甲每看见对方放下一份饭，就在地图上添一个圈。饭盒送完，藏在路边的几处暗哨也全找出来了。",
  "街对面那栋楼比周围高出一层，甲带你从外墙的铁梯爬了上去。敌人把正门守得很紧，侧面的露台却空无一人。你们选好落脚点，随时可以从这里跳下去突袭。",
  "你们刚上高台就看见敌人在路面铺设陷阱。甲小声提醒你留意对方落脚的位置。等最后一张符埋好，你也在图上画出了一条穿过陷阱、直通对方身后的安全路线。",
  "甲带你登上钟楼，从百叶窗往下看。几名守卫每次接到命令，都要先跑去同一扇窗下等回话。你把望远镜对准那扇窗，正好看见敌方御主伸出右手，手背上的令咒清晰可见。",
  "你们在楼顶找到一处刚刚撤走的观测哨，连望远镜都还架着。甲凑近镜筒，发现镜头正对你们的藏身处。你立刻通知使魔转移，自己留在楼顶，反过来监视敌人的动向。"
 ],
 "echo": [
  "「圣杯战争只有七位从者，怎么会有第八盏灯？」甲绕到灯架后面，敲碎了唯一一盏没添油的灯。一只偷听的使魔仓皇逃走。你派使魔悄悄跟上，顺藤摸瓜找到了敌人的指挥所。",
  "敌方御主匆忙撤走，留下桌上一封没来得及寄出的信。甲捡起这封信，指着最后一行给你看。敌方御主要在正门设伏，特意留了条撤退的小路。你们沿着这条路绕到了伏兵背后。",
  "老匠人一眼认出你手背上的令咒。「上一回，也是我替御主修的礼装。」甲问起城里的暗哨，老人翻出旧图，点了点屋后的高塔。你们登塔一看，值班簿上正写着今夜的布防。"
 ]
};
function expedition(e,w={seed:e.variant,log:[e]}){
 const title=e.secret!=null?'隐藏剧情 · '+secretTitles[e.secret]:discoveries[e.discovery];
 const score=e.gain>0?'+'+e.gain:e.gain<0?'−'+Math.abs(e.gain):'不变';
 return '<article class="event order '+(e.secret!=null?'secret':e.gain<0?'snare':'')+'"><div class="ord"><b>'+days[e.number]+' · 探索</b><small>今夜优势 '+score+'</small></div><h3>'+title+'</h3><p>'+passage(e,w)+'</p>'+(e.recover?resultNote('令咒 +1'):'')+memory(e.a,e.mem)+'</article>'
}
const storyBank={
 "攻": [
  "你让使魔远远跟着乙的御主。那人走几步就蹲下来，在石缝里塞进一张符纸。「等他画完这圈，咱们可就进不去了。」甲数了数还空着的几处，挑了最近的一处抢先闯了进去。",
  "地上有一行新鲜的泥脚印，左脚跟缺了个角。甲记得乙的靴子恰好破在那儿。你们没再沿着脚印追，抄近路赶到前面，藏进一处门洞，打算等乙走过拐角再动手。",
  "「御主，把灯灭了。」你依言吹熄了手里的灯，才看清对面墙上有个人影正朝这边张望。甲趁乙的眼睛还没适应黑暗，悄悄贴近，一直走到离对方只有几步远才出声挑战。",
  "你故意撤去遮掩气息的魔术，没过多久，一只使魔就飞到你头顶。你装作毫无察觉，让它看了个够。等它掉头去给乙报信，埋伏在高处的甲立刻跟了上去，准备发动突袭。",
  "乙正在逐张检查沿路的警戒符。你悄悄朝最远的一张送去一丝魔力，符纸果然烧了起来。等乙转身去查看时，甲从你们藏身的那段矮墙后跃出，直奔对方身后。",
  "守在入口的乙始终不肯挪步。你让一只负责探路的使魔在远处掀翻一排木桶，连你自己都被那阵巨响吓了一跳。甲倒是一刻没耽搁，趁对方转头的工夫抢到了门前。",
  "你原想等乙走近些再出手，甲却指了指远处一盏忽明忽暗的灯。「那边有人在接应。等他们会合，咱们还得提防御主的魔术。」你点点头，示意甲赶在他们会合前拦住对手。",
  "甲在你肩头捉到一只小飞蛾，翅膀上有乙的御主留下的术式。你示意甲放走它，故意大声吩咐撤退。刚走出几步，身后便传来追赶声，你立刻下令回击。",
  "你望见乙的御主蹲在地上勾画召唤使魔的法阵，旁边还放着一笼小鸟。等他把这些鸟都变成使魔放出去，附近就再也藏不住人了。你当即让甲上前，设法打断施法。",
  "你对照两只使魔带回的情报，发现乙巡逻时虽然常换路线，却总要经过同一个路口。甲赶去那里埋伏，你守着另一头。再看见乙时，你举手给了进攻的信号。",
  "甲托使魔给乙送了封战书，把交手的时间和地点都写得清清楚楚。你们先到一步，发现对面有一排很适合藏人的高窗。你逐扇挂上警戒符，才放心让甲上前叫阵。",
  "乙把通往据点的几条近路都设了岗。你在地图上找到一条绕远却能直通后门的小道，甲愿意多跑这一趟。等你们摸到后门，果然只剩一只看守的使魔挡在前头。",
  "「听见了吗？脚步又近了。」你屏住呼吸，听出乙走到半路又折了回来。甲贴墙站好，朝你摆摆手，示意你退远一些，准备等对方走到身边，打个措手不及。",
  "你施法消去了甲的脚步声，却忘了脚下还有一层碎石。眼看石子被踢得滚向乙，你赶紧把石子滚过的那段路也罩进法术里。甲回头朝你一笑，随即俯身冲向对手。",
  "你们正四处寻找乙，忽然听见有人在附近喊甲的名字。「这倒省事了。」甲请你守在原处，自己走到亮处，朝声音传来的方向喊道「找我？出来比一场吧！」",
  "你在乙的必经之路上横拉了两根细线，一根齐膝，一根齐肩。下头那根先断了，甲没动。等上头那根也断了，你才确定来的不是野猫，当即下令让甲冲出去拦人。",
  "甲发现乙每到一处，总要先查一遍屋顶，生怕有人从上面偷袭。你便放出一只长着黑色羽毛的使魔在高处盘旋，故意让它露出行踪，掩护甲沿地面接近对方。",
  "你截下了一封送往乙驻地的信，信里还写着今夜守卫换岗的准确时辰。甲算准了时间，等新来的人忙着核对口令，便从岗哨旁边绕了过去，准备直取敌方从者。",
  "你从掩体后探头望去，乙正守在远处，面前连一处能躲的地方都没有。甲低声说「这么冲过去，正好给宝具当靶子，连躲都没处躲。」你们决定沿墙根绕近些再打。",
  "乙设在外围的结界只要碰到活人就会报警。你收回迈出去的脚，让甲先以灵体穿过结界，等接近对方再现身。你留在结界外，透过契约感应甲的位置，随时准备提供魔力。",
  "一只白鸽落在高处，脚上系着乙用来传信的红绳。你认出它，正想动手截信，甲却拦住你。「让它带路，送信的总得去找收信的人。」你们随即动身追击。",
  "甲把你的外衣披在一只木箱上，又在箱顶扣了顶帽子，从远处看，倒真像有人蹲在那里。乙放慢脚步，朝木箱靠了过去。你躲在暗处，瞧准时机让甲从另一侧进攻。",
  "你回头一看，才发现鞋底沾了白灰，沿途留下了一长串脚印。甲索性叫你多走一截，自己躲在拐角，等你一声令下。果然，乙正低着头，一步步顺着脚印追了上来。",
  "乙身边的两只使魔轮流在两侧放哨，你们等了许久，始终找不到靠近的机会。你假装要闯进对方御主的藏身处，等使魔全被调走，甲立刻朝空出来的一侧发起突袭。",
  "甲拾起一块碎石，朝乙脚边掷去。对方连头也没低，只往右挪了半步，正好让出身后那条窄路。甲立刻招呼你「看见了吗？从那儿绕过去，我正面上！」",
  "「还有多远？」甲藏在墙后，看不到乙，只能听你报数，估算出手的距离。二十步，十五步，十步。你刚数到八，身边就刮过一阵风，甲已经朝对方冲了过去。",
  "乙似乎察觉了身后的动静，突然拐进岔路。你刚想跟上，甲一把拉住你，指着墙上那张旧地图。「这两条道通到一处。咱们赶在前头，去出口堵住这家伙。」",
  "「快把手藏好。」甲替你扯下袖口，遮住手背上的令咒。乙正在逐个打量经过的行人。你趁机混进人群，等你从人群里发出约定的信号，甲便现身向对方宣战。",
  "你在门外发现一排相连的警戒符，揭掉一张，其余的就会同时报警。你用自己的魔力把两边连起来，悄悄揭开中间一张，给甲腾出一个缺口，好让甲悄悄进去找乙。",
  "乙一路走走停停，生怕你们跟丢似的。甲叫住你，捡了根树枝往前一探，枝头立刻烧了起来。你们退到结界外，等到对方按捺不住探出头，立刻朝乙的藏身处发起进攻。"
 ],
 "盟": [
  "你把甲记下的使魔巡逻时辰写给乙看。只要弄清这些使魔替谁探路，就能顺藤摸瓜找到背后的御主。「你们帮忙盯着回去的路，我们来动手抓，怎么样？」",
  "甲请乙想想，两个人各守一处据点，要是敌人只围攻其中一处，等另一队赶来就太迟了。「不如把两位御主安置在一起。咱们轮流出去侦察，总有一个人留下保护他们。」",
  "甲把钥匙放在桌上，推到乙面前。「这栋房子靠街有一道铁门，院子里还有个后门。你们守前门，我们守后门。哪一头先遇上敌人，另一头就绕过去帮忙，怎么样？」",
  "你和甲约乙在两个据点中间碰头，特意让使魔带着信在两地飞了一个来回。「看见了吧？送个口信都要这么久。咱们要是肯驻扎在一处，往后遇袭就能当场有个照应。」",
  "甲把两张布防图拼起来，指给乙看。对方的哨兵看不到围墙外的动静，你们却刚好能从楼上看清这一段。「我们帮你盯着墙根，你们替我们守住楼梯，行不行？」",
  "你把甲刚截到的密信交给乙。信里提议先把从者引出据点，再派人去暗杀落单的御主。你指着最后一段说，「他们连我们的住处都摸清了。与其等他们上门，不如今夜就联手。」",
  "乙的御主还没找到安全的落脚点。甲告诉对方，据点里正好空出一间带门锁的屋子，住进去就能用现成的结界。「我只求一件事，万一有人闯进来，咱们得一起应战。」",
  "「到了争圣杯的那一天，咱们再各凭本事。」甲从地图上圈出还在附近活动的敌人，问乙，「要是眼下就打得两败俱伤，你猜他们会先冲谁来？不如咱俩先合力对付他们。」",
  "甲托使魔给乙送去一封信，信封里还装着一枚窄窄的银哨。「只有佩戴同款银哨的人才能听见哨音。如果你愿意结盟，今后无论哪一方吹响哨子，另一方都赶去救人。」",
  "甲带乙来到据点外唯一的出口，抬手就能摸到门楣。「你瞧，这么窄的通道，放一道火就能把你们全堵在里面。今夜我替你守住这里，轮到我出战时，你也来帮我一把，如何？」",
  "你和甲、乙几乎同时登上高处。正当双方都在等御主下令时，你指了指脚下两条通往山顶的小路。「咱们一人守住一条路，就能安心在这儿观察敌情。总比先打一场划算吧？」",
  "甲示意你别跟上来，独自走到离乙几步远的地方，摊开双手让对方看清来意。「我来找你商量件事。有人盯上了我们的御主，我想请你和我一起把他们安全送出这里。」",
  "甲把破解结界的方法分成两步写在纸上，请乙过目。「两个阵眼得同时破坏，相隔这么远，靠我们自己实在办不到。你们负责东边，等结界一破，我们就赶过去和你们会合。」",
  "乙担心结盟后被人从背后捅刀。甲拿出两张警戒符，先往自己身上贴了一张。「只要我们靠近你，另一张就会发热。你要是愿意把这张也贴上，今晚就能放心并肩作战了。」",
  "甲在乙的地图上补了一条通往河岸的小路，告诉对方遇上埋伏时可以从那里撤退。「我们愿意替你们守住路口。万一有人从侧面绕过来，你能不能帮我们把人拦下来？」",
  "甲把捉到的使魔交给乙辨认，对方一眼就认出了翅膀上的花纹。原来两队都在被同一位御主监视。你提议一队负责跟踪使魔，一队绕去前面，联手揪出幕后那个人。",
  "甲问乙愿不愿意交换两队的侦察记录。见对方犹豫，你先把自己那份递了过去。「我连敌人藏在哪儿都写明了。遇上咱们单独对付不了的，你看能不能一起想个办法？」",
  "甲在地上摆了三颗棋子，先把代表自己的那颗推到敌人面前，接着把另一颗递给乙。「我从正面挑战，等他们把人手都调来对付我，你敢不敢绕到背后，咱们打个夹击？」",
  "你和甲请乙把御主也叫来，四个人围坐在一张小桌旁。你先提了最担心的事。「要是有一队打输了，另一队得留下掩护，等人撤干净了再走。这个条件，你们能接受吗？」",
  "甲试过附近的魔力泉，发现泉水足够供两名从者使用。你给乙带去一小瓶泉水，请对方亲自验一验。「地方我可以告诉你。以后泉水咱们平分，有人来抢也得一起守。」",
  "「你想拿圣杯，我也想。」甲朝乙伸出了手，「可咱们脚底下这座法阵随时会启动。你替我看着周围，我去拆了它。等大家都平安出去，再一起找布阵的人算账，如何？」",
  "你和甲在给乙的信上写下结盟的条件。两位御主各自指挥自己的从者，谁也不能要求另一方动用令咒。唯独有一条你画了圈，若是并肩上阵，就绝不能丢下同伴独自逃走。",
  "乙说话时一直回头张望。甲顺着视线看过去，才发现对方的御主正独自守在远处。「你放心不下那边吧？咱们结伴走一段，遇上埋伏我来开路，你负责护住两位御主。」",
  "甲把截获的作战计划翻到最后一页，让乙看清敌人准备撤退的时间。「他们打算趁换岗的空当溜走。咱们要是能在这个时候一起出手，兴许能逼他们交出据点。」",
  "你们和乙的据点只隔一道墙，墙两边却各设了十几道陷阱。你算了算每晚维持它们要花的魔力，让甲敲响对方的门。「要不要把这些都撤了，省下来的魔力够咱们合建一道结界。」",
  "甲看出乙不信任你们选的埋伏地点，干脆把地图翻到背面，递过去一支笔。「地方你来挑，画条路给我就行。我负责把敌人引过去，你带人守在那儿接应，怎么样？」",
  "你得专心维持防护结界，甲又要随时准备出战，实在腾不出人来守望。你找到乙商量，能否请对方派使魔到外围放哨，作为交换，你愿意把对方的御主也护进结界里。",
  "你指给乙看，后面追上来的几只使魔里，只有一只认得两位御主的长相。「我让甲引开那只，剩下的就好对付了。你愿不愿意护送我们两个御主先走，出了包围再会合？」",
  "隔着两层结界，甲和乙连对方说什么都听不清。你索性找来纸笔，写下一条最简单的盟约，举高给对面看。「谁先发现敌人就通知另一队，交手时彼此照应。你意下如何？」",
  "甲注意到高处停着几只敌方的使魔，正等着把交战结果带回去。你压低声音劝乙，「咱们要是现在打光了令咒，正好让它们的主人捡便宜。先联手把看热闹的赶走，怎么样？」"
 ],
 "练": [
  "甲几次冲出据点，你送去的魔力总在同一个地方中断。沿街查过去，原来结界刚好止于巷口。你把阵眼往外挪了十来步，这回甲跑到街对面，仍能顺利调动魔力。",
  "你和甲在院子里练习遇袭时换位。警铃一响，你下意识往后退，差点踩到同伴的脚。再来一遍，你就地伏低身子，甲从你头顶跃过，正好拦住冲进院门的使魔。",
  "「换作敌人的话，你已经死了三回了。」甲收回抵在你眉心的手指，又退到十步开外。这次你提前把护符扣在掌心，对面的脚步声刚响，防护结界就把你们隔开了。",
  "巷口车声嘈杂，你连喊两声，走在前面的甲都没回头。「试试用契约叫我。」你照着指点送出一股短促的魔力，指尖才刚放下，身边就多了一位赶来护驾的从者。",
  "你让几只使魔轮流从屋顶扑下来，甲闭着眼，一一指出它们的来路。最后你故意让两只同时出动。甲侧身避开迎面那只，反手就捉住了从背后悄悄凑近的另一只。",
  "甲把解放宝具的动作放慢，示意你留意脚下。原来在念出真名前的一瞬，从者得站稳脚跟，没法闪避。你算准时机竖起一道屏障，恰好挡下使魔射来的练习弹。",
  "你们假定正门已被攻破，限时从后院撤走。甲留在门口断后，你刚翻过院墙，契约传来的声音便断了。第二回你先在墙头贴了传讯符，隔着两条街也能听清撤退的口令。",
  "你绕到甲背后拍了拍左肩，人却从右边钻了过去。头两次都让你得了手，第三次手刚抬起来，手腕就被扣住了。「这招挺管用。再来，这次换我猜你从哪边下手。」",
  "甲让你守在窗边，猜猜巷子里哪道气息属于从者。你挑了最显眼的一道，跟过去才发现是挂着护符的使魔。听完讲解，你循着另一道时隐时现的气息找到了甲。",
  "你照着常见的御主护身术做了几道符，贴在木桩上让甲试招。正面挨了一击，符纸纹丝不动。你指了指两道符相接的地方，甲换个角度再试，木桩应声裂开。",
  "甲接连三次扑向守在门边的使魔，你却有两次被抓住了衣领。「别光看我的手，看看脚尖朝哪儿。」你照着做，果然赶在甲突然变向之前，先一步护住了自己。",
  "你用粉笔在地上圈出几处陷阱，让甲全速冲向院门。头一回你喊停时，白线里已经多了半个脚印。你们又试了几遍，终于摸清该提前多远提醒，才来得及收脚。",
  "「要是这只手受了伤呢？」甲递来一枚硬币，让你紧紧攥住，单用另一只手施放护身术。起初你顾着结印，硬币掉了好几次。等到屏障稳稳撑开，硬币还在手心。",
  "你和甲轮流当追兵，看看谁能悄悄撤出小巷。你抹去了地上的脚印，还是被一路追到藏身处。甲指着沿街微微发亮的警戒符提醒你，下次走之前记得把魔力也收回来。",
  "甲在沙地上划出一道长长的扇面，问你遇到这样的宝具该往哪儿躲。你往后跑了十几步还在圈里，换到侧面只花了三步。你们又换了几个起点，挨个试过逃生的方向。",
  "使魔刚一靠近，你就把大股魔力送给了甲。「只挡这一下，用不了这么多。要是接着还有人来呢？」这次你等到甲出手时才补上魔力，连练几回也没觉得吃力。",
  "甲拿两块石头压住地图上的路口，叫你挑一条路穿过广场。你选了最近的小路，走到半途才发现两边都能看见你。跟着甲改走长廊，整段路都有石柱遮挡身形。",
  "你在院墙内侧布下警戒线，请甲试着潜进来。前门和树梢都响过铃，偏偏后窗一直没动静。等你过去查看，甲已经坐在屋里，还给你指出了窗台下那一小段空隙。",
  "甲让你盯着挥舞木棍的使魔，等有把握时再下令反击。你几次刚喊出口，木棍就折了回来。这回你耐心等到棍头砸在地上，甲趁它还没抬手就夺下了木棍。",
  "楼梯间只容得下两人并肩，甲往后退了一步，你们就撞了个满怀。你索性把每层的转角都走了一遍，记住哪里能让路。再练时你一侧身，甲就能退到你身前接战。",
  "你用幻术变出几个一模一样的自己，分头跑进人群。甲跟着喊声追出去，接回来的却是个幻影。第二回你故意一声不吭，甲顺着契约传来的魔力，径直找到了你。",
  "你撑开结界护住整座院子，没多久就累得手臂发酸。甲走到你身旁，叫你把范围一点点往回收。等屏障刚好罩住两个人，同样一发练习弹打上来，只晃了一下。",
  "你和甲约好用手势传令，握拳进攻，平举掩护，向后挥手就撤。隔着一条街再试，甲却把握拳看成了招手。你们干脆把进攻改成向前直指，远远就能看清。",
  "你把一盏油灯放在身后，让使魔从高处往下抛石子。甲闪开第一轮，灯罩却挨了一下。「看来还得顾着后头。」再来时，甲只拦那些会打中你和油灯的石子，省了不少力气。",
  "甲在空地上摆出几座小型魔法阵，叫你找出维持结界的那一座。最亮的阵纹引你绕了好大一圈，你蹲下仔细看，才发现所有魔力都从墙根那枚不起眼的石子流出来。",
  "你和甲商量好假装败退，把追兵引进窄巷。第一次使魔追到巷口就停了，原来地上还露着伏兵的影子。甲换到背光的一侧，你再跑过拐角，身后的使魔果然跟了进来。",
  "为了演练在浓雾中脱身，甲蒙住双眼，让你站在高处指路。你喊了声「往左」，险些让同伴撞上墙。你们约好一律以走路的人为准，这次一路绕过木箱，顺利出了院门。",
  "你一边给甲输送魔力，一边维持门口的警戒符。每逢甲突然发力，符上的光就跟着熄灭。你试着先留出供警戒符用的那一份，这回连偷偷溜进门的使魔也没能躲过警报。",
  "你还没念完咒，甲就猜出了你要封住哪扇门。「从刚才起，你一直盯着那儿。」你索性望向正门，手指藏在袖子里悄悄结印。等甲回头，后门已经被你封得严严实实。",
  "你们练习从强敌手下撤走，头一回你忙着设路障，差点把负责断后的甲也关在外面。你改把术式提前画在退路上，等甲越过身边才念出最后一个字，石墙随即升起。"
 ],
 "探": [
  "一只送信的使魔飞到围墙边，忽然收起翅膀钻进了石缝。甲搬开堵在洞口的碎砖，里面竟有一排向下的台阶。你们弯腰走了百来步，从敌方据点背后的水井里爬了出来。",
  "你盯着门口看了两轮，发现每逢换岗，守卫总要离开一小会儿。甲跟到值班室背后，才看清他们都从小门进去交班。趁门还没锁，你们溜进了通往内院的走廊。",
  "甲蹲下来摸了摸地上的车辙。「这么重的一车货，肯定过不了正门那道台阶。」你们顺着车辙拐进小巷，果然找到了卸货的斜坡，沿坡上去就能绕过正门的守卫。",
  "你数了数路口的警戒符，连路边的排水沟里都贴了两张。甲抬头看了一眼，指着对面的屋檐笑道「倒是给咱们留了条好路。」你们顺着几户人家相连的屋顶越过了封锁线。",
  "你从旧地图上查到，街底下有一条废弃的排水渠。甲先下去探路，过了一会儿才回来接你。「出口就在岗亭后头，最后几步可得轻点走。」你们借这条水道躲过了盘查。",
  "墙的另一边明明是条死巷，甲却听见有两拨人先后走了过去。你们沿墙摸到拐角，拨开一幅褪色的招贴画，才看见供守卫换岗的夹道。下一班人过来前，足够走个来回。",
  "岔路口的路牌全被拔走了，你正想挨条路去查，甲拦住了你。「看天上，那几只送信的鸟都往哪儿飞？」你们跟到一处院墙外，亲眼看见结界为使魔打开了一道侧门。",
  "一堵断墙拦住了去路，墙根的野草却在随风摇动。你捡起石子扔了过去，听见它落在墙后的小路上。甲试着伸手穿过墙面，确认只是障眼法，便带你从这里抄了近路。",
  "几串泥脚印到了地毯边便没了下文。甲掀开毯子，底下有个装了拉环的铁盖。你们沿检修梯爬下去，头顶很快传来守卫的说话声，原来这条地道正好穿过了敌方哨所。",
  "敌方的巡逻队堵住了仓房两头，你在门后找到一张疏散图，图上还标着第三个出口。甲挪开挡路的货架，推开一扇窄门。等巡逻队进屋，你们已经绕到了隔壁街上。",
  "库房里堆满了旧箱子，只有靠墙那只箱子底下的灰被蹭得干干净净。甲顺着地上的拖痕推开箱子，露出一扇矮门。你们从门缝朝外一看，敌人的岗哨已在身后。",
  "你趁守卫出去点灯，瞥见岗亭里的巡逻表。两队人马在整点交班，中间有半刻钟都要留在东门听令。你和甲耐心等到钟响，赶在西门重新有人看守前穿过了院子。",
  "甲沿着结界走了一圈，回来问你「两位魔术师各守半边，谁管中间呢？」你在交界处撒了把细砂，果然有一线砂粒没被弹开。你们收好随身的礼装，侧身挤了过去。",
  "听见脚下有流水声，你掀开井盖，借着灯光看见水边还砌了条石道。甲替你拉紧绳索，等你落地再跳下来。两人沿石道走出涵洞，前面已经看不到敌人设的路障了。",
  "使魔传回的画面里，两名守卫径直走进了一堵石墙。你让它飞低些，终于看清领头的人碰了一下墙砖。等脚步声远去，甲替你按下那块砖，石门朝里开了一道缝。",
  "甲在岗亭后面的草丛里捡到一小片铁锈，顺着草叶倒伏的方向找过去，发现有一段围栏早被风刮倒了。你们贴着草地爬过缺口，等到岗哨的灯光照向别处才起身赶路。",
  "敌人留下的笔记里，有一句话在每页开头都写了一遍。你猜那是通行口令，便让甲在旁边戒备，自己凑到门边低声念了一回。门闩应声滑开，连警铃都没惊动。",
  "你们守在据点外许久，始终没看见有人从正门送粮进去。甲循着饭菜香找到后厨，顺手接住了送货人刚放开的门。趁厨工忙着清点物资，你们从灶房旁边溜了进去。",
  "巡逻队每次走到后院都会原地折返，偏偏不进旁边那条窄巷。你起初担心巷子里有埋伏，甲探过一遍才发现，守卫嫌那里堆的柴火碍事，倒让你们捡了条近路。",
  "你派三只使魔分头探路，只有往东飞的那只回来了。甲把它带回的几幅街景拼到一起，认出了同一座水塔。你收起使魔，以水塔为路标，你们借着小巷避开了路上两处盘查。",
  "通往敌营的路口堆满了拒马，再往前就得惊动守卫。甲爬上墙头，发现路障后面有段通往河滩的石阶。你们沿河滩绕了半圈，再从石阶上来，正好到了敌方防线背后。",
  "刚下过一阵雨，墙上的警戒符全都湿透了。你试着碰了碰最下面那张，符纸竟顺着墙皮掉了下来。甲趁守卫还在另一头更换符纸，带你从这处缺口悄悄穿过了结界。",
  "看门的使魔一听见脚步声就往大路上扑。你算准距离，朝远处扔了块碎瓦。趁它循声追去，甲托着你翻过后墙。落地时，你们离敌方御主的住处只隔着一座小院。",
  "楼上传来一阵开门声，甲守在楼梯口，却始终没见有人下来。等声音再次响起，你察觉脚边有风。原来楼梯下还藏着一道暗门，敌方御主一直走这条路进出据点。",
  "木窗上钉着两排铁钉，甲轻轻一推，整扇窗却向外打开了。你凑近才看出，那些钉帽都是粘上去的。窗下有条踩得很实的小路，一直通到敌方岗哨看不见的街角。",
  "一只信鸽在原地盘旋了好几圈，甲伸出胳膊让它落脚。你从鸽腿上的竹筒里取出一张撤离草图，照原样抄了一份再放走信鸽。按图走过两条小巷，果然避开了所有岗哨。",
  "你丢下一颗石子，地上的警戒纹立刻亮了，头顶跑过的野猫却没事。甲顺着猫走的旧管道爬到对面，再放下绳子接你。守卫赶来察看时，你们已经越过了警戒线。",
  "封路的石堆旁露出半截绳梯。甲拽了两下，确认另一端还系在上方的平台上，便让你先爬。平台背面有座供工人搬运石料的斜坡，你们沿坡走下去就到了街口。",
  "你在墙角认出了先前侦察时见过的敌方御主的记号，告诉甲「短线指的是换岗地点，长线才是回营的路。」两人顺着长线连过两道岔口，正好和出来巡逻的守卫错开了。",
  "最后一道铁栅栏锈得厉害，锁孔周围却很干净。甲说守卫每天都得开门，钥匙应该藏得不远。你翻开门边唯一没长青苔的石块，底下果然压着一把正好能开锁的铜钥匙。"
 ],
 "胜": [
  "交手几次，你发现甲每次出击都要回头确认御主是否安全。「别追，直接拦在他们中间。」乙依言绕到了两人中间。甲急着回去护主，仓促间连正面的攻击都没挡住。",
  "甲盯上了你藏身的地方，想绕开乙直接向你下手。你照着事先的约定往旁边挪了两步。甲果然跟着转身，把整个侧腰都露给了一直等在那里的乙。",
  "你从一开始就盯着对面那位御主。每次对方抬起左手，甲都会往右扑。「这次也是右边！」乙闻声让过来势，趁甲扑空还没收住脚，从侧面打了个正着。",
  "乙站到空地上，朝甲招了招手。「想找我的御主？先过我这关。」对手径直冲来。直到两人几乎要撞在一起，乙才侧身跨出半步，顺势把甲掀翻在地。",
  "甲刚把迎面的一击挡开，就听见你喊了一声「别让开」。乙索性贴着对方的手臂挤了进去。甲再想抬手格挡，手肘却被死死抵住，只能硬挨了这一击。",
  "你放出几只使魔，装作要偷袭对面的御主。对方急忙把结界缩到自己身边，把守在最前面的甲独自留在外面。乙抓住这个机会猛攻，等结界重新张开，胜负已经分晓。",
  "甲打了几轮就改成只守不攻，想拖到你耗尽魔力。乙悄声让你暂时停下供给，自己也跟着踉跄了一步。对手以为时机已到，刚离开掩体，你们蓄谋已久的反击就到了。",
  "先前甲每次后跳都能拉开好几步，这回却只退了半步。「别让对方歇过劲来！」你赶紧喊乙追上去。果然，对手那条受了伤的腿已经使不上力，刚一转身就被追了个正着。",
  "甲的一击直奔你而来。乙挡在前面，脚下硬是滑出了两道长印。你还没来得及伸手去扶，乙已经借着你撑起的结界蹬地折返，打了对手一个措手不及。",
  "你让使魔反复冲撞正门，甲只好把两侧的守卫全调过去。等最后一只负责警戒的使魔飞远，乙从侧门悄悄摸了进去。敌方御主刚喊出「身后」，这场较量就结束了。",
  "「我在下面看不清，你替我盯着。」乙把甲引到你脚下的空地。你从高处看见对手右手一直护着肋下，立刻报出方位。乙转攻那处旧伤，果然一击奏效。",
  "甲周身的护盾每次都会在出手前暗下去，看来进攻和防守用的是同一股魔力。乙盯住那层微光，等它再一次熄灭，便迎着甲的攻势冲了上去，抢先得手。",
  "甲一脚踢起大片尘土，想趁你们看不清时绕到身后。乙忽然抬手示意你噤声。片刻之后，右后方传来碎石滚动的轻响，乙循声出手，尘雾里立刻传来一声闷哼。",
  "两名从者隔着几步对峙，谁都不愿先露出破绽。乙忽然转头问你「御主，现在几点？」甲趁机扑了过来。你这才看清，乙的脚早就摆好了反击的架势。",
  "乙和甲僵持了许久，两人脚下的石板都开始开裂。「再给我一点魔力，就一点。」你撤去护着自己的结界，把余力全送过去。下一刻，先撑不住的是甲。",
  "甲接连两次变向都甩开了乙，你却看清了一个小动作。「看眼睛，往哪儿跳就先看哪儿。」第三回甲刚瞥向左侧，乙便抢先一步赶到落脚处，截住了对手。",
  "正面连攻几次，甲的防守依旧严密。乙又一次抬手，对手照旧把双臂护在胸前。不料这回乙忽然俯身，抬腿贴地一扫。甲双脚离地，直到摔倒也没来得及还手。",
  "一阵劲风擦过你的肩膀，你赶紧就地一滚，躲进石墙后面。甲以为已经得手，探身过来查看。乙一直在等对手背过身去，见状立刻出击，彻底打断了追击。",
  "甲边打边退，乙追出几步，忽然停了下来。几乎就在同时，甲回身使出全力，却只打中了面前的空气。趁对方还没收住这股力道，乙上前拿下了这一阵。",
  "你抛出去试探的石块穿过甲的身体，竟没遇到半点阻力。你立刻明白那是幻影，看见另一个人影正捂着被碎石擦伤的肩膀。「左边，捂着肩膀的那个！」这次乙没有打偏。",
  "你们都听见了对面御主那声急切的「回来」。甲立刻调头，乙却径直奔向发出喊声的地方。为了赶在乙前面，甲顾不上防守，一头撞进了对手的攻势里。",
  "甲身法灵活，几次都从乙身侧滑了过去。你指了指两堵矮墙之间的窄道，乙会意，一步步把对手逼进那里。等甲发觉没地方侧身闪躲，攻势已经到了。",
  "甲的结界刚挨了一击，角落里便裂开了一道细缝。你赶紧让使魔落在裂口旁，用翅膀指给乙看。接连几次攻击都落在同一个点上，整面屏障终于从那里碎开。",
  "乙每次换气，甲就会趁机往前抢上几步。这回乙故意大声喘了口气，脚下却站得很稳。对手照旧冲了过来，正好被乙借力一带，整个人摔出了掩体。",
  "甲始终护着胸腹，乙很难找到出手的机会。你让两只使魔一前一后掠过甲的头顶，对方下意识抬起双臂护住脸。乙等的就是这一下，立刻从下方攻进了空当。",
  "你在地上画的束缚阵只差最后一笔，乙便假装不敌往你这边退来。甲追得太急，根本没留意脚下。你补完阵纹，乙同时回身，对手再想躲也迈不开步了。",
  "你让使魔叼走敌方御主的护符，果然引来一声惊呼。甲急忙回头查看，乙趁机越过两人之间的矮墙。等甲转回来，乙已经近在眼前，这一击再也躲不开了。",
  "乙先前每次都追得很紧，这回却故意慢了一步。甲以为反击的机会来了，立刻往前跨出一大步。乙侧身避过锋芒，趁对方重心还在前脚，一下将其绊倒。",
  "甲接连朝你脚边投来两块碎石，想逼你离开掩体。你把外套扔出去试探，衣服还没落地就被击穿了。趁甲分神，乙已经绕到对手身后，一举攻破了对方的防守。",
  "你数着结界还能撑几次，数到最后一下时，乙突然叫你撤去防护。你这才注意到甲双手都在发抖。乙跨过散开的结界，一举击溃了已无力招架的对手。"
 ],
 "败": [
  "你只顾着看乙的动向，没发现一只使魔绕到了头顶。甲抬手替你挡开偷袭，露出毫无防备的侧身。乙等了这么久，等的就是甲不得不救你的时候。",
  "乙摆出一副要和甲正面较量的架势。你把魔力都送了过去，自己身边只留了一道薄薄的屏障。谁知乙半途转向，甲回身护你时，已来不及顾及背后。",
  "甲一路追着敌方御主，转眼就跑出了你能看见的范围。你派去传令的使魔还在半路上寻找甲的踪迹，乙便从矮墙后面翻了出来，把落单的甲堵在两道结界之间。",
  "你在地图上量过两队的距离，估计还得再走一段才会交手。你刚想收起地图，甲忽然把你推向一旁。石板在甲脚下应声碎裂，远处的乙竟然从那个位置就能击中你们。",
  "甲刚挡住左边的攻击，你赶紧在那一侧补了一道防护咒。乙看得分明，立刻绕到相反的方向。你才念出第二道咒语的开头，对方就已经打穿了甲的最后一道屏障。",
  "每逢你抬手握拳，甲便会立刻发动攻击。乙记住了你们的暗号，这次一直盯着你的手腕。你的指尖刚离开袖口，对手便先一步出击，打乱了甲准备好的攻势。",
  "你们看见敌方御主独自站在空地上，甲绕到背后伸手一抓，披风下面居然只有几捆稻草。你刚喊出「有诈」，乙已从草堆后杀出，迎面击中了来不及躲闪的甲。",
  "你们本打算从侧面绕过去，靠近乙再动手。谁知对方早把两边的通道封住，只留中间一条路。甲急着冲过去，迎面撞上了守在出口的乙，还没来得及抬手就被击倒了。",
  "乙的第一击直取面门。甲抬手格挡，接触时却几乎没感到什么力道。等你们明白那只是佯攻，乙已经俯身逼近，紧贴地面的一记横扫让甲当场摔倒。",
  "「御主，往后退！」你听见甲的喊声，才看见乙正从头顶扑下来。甲明明已经避开，却又折回来把你推了出去。你躲过了这一击，甲却没能躲开。",
  "为了把你挡在身后，甲不得不跟着乙一再变换位置。等你发现脚下的符文已经连成一圈，敌方御主当即发动术式，把甲困在了原地，任由乙出手。",
  "你早早在路口留下一只使魔，准备在撤离时给甲带路。乙顺着使魔飞来的方向找到了出口，抄近道赶过去。甲以为前面是自己人，毫无防备地撞了上去。",
  "甲紧盯着乙的动作，没注意对面的御主正把一枚枚符钉打进地面。等最后一枚落定，甲的双脚就像被钉住一样，再也挪不开半步，只得硬接迎面一击。",
  "你察觉身后有强烈的魔力反应，连忙叫甲转身迎敌。甲应声扑了过去，撞碎的却只是一只灌满魔力的使魔。真正的对手乙一直藏在正前方，趁甲背过身时发动了攻击。",
  "你以为这一下足够把乙逼退，便让甲回身接应。谁知乙硬挨了一击，脚下半步也没停。甲刚听见你的指令，便被迎面撞翻，连重新站起来的机会都没有。",
  "「等对手收招，我们再动。」甲照你的意思专心防守。谁知乙每次出手都只用一半力气，始终有余力接着追击。直到防线被打穿，你也没等到下令的机会。",
  "甲接连避开了好几次正面攻击，落脚的地方却越来越少。你这才发现乙故意把地上的石板打碎，只留一块完整的。甲刚踩上去，对方的下一击就到了。",
  "先前几次进攻，你都指挥甲从左边绕过去，那边有堵墙可以遮挡视线。乙记住了这条路，索性贴着墙根等在拐角。甲刚一露头，就被打了个措手不及。",
  "乙躲在石柱后，甲看不见对手何时出招，只能听脚步声判断。左边刚传来动静，甲便转身迎击。滚出来的只有一块碎石，乙却已经从右侧逼到了身边。",
  "眼看甲就要抓住对方御主，你却听见远处有人用你的声音喊了一声「救我」。你立刻想起敌人的传声符，可还没来得及提醒，甲已经转身，正中乙的埋伏。",
  "你把几道防护符都贴在了前面的矮墙上。乙试探了两次，突然借墙一蹬，从你们头顶跃了过去。甲回身冲过去把你护在怀里，没了符纸保护的后背结结实实挨了一击。",
  "你们想把乙引到空地上，甲故意边打边退，乙每次追赶却都悄悄把你们往另一侧逼。你忍不住回头看了一眼，身后只剩一堵高墙，甲再也没地方躲了。",
  "你看见甲的防护结界裂开一道细缝，赶紧伸手去补。乙也看见你伸手的地方，接连几次攻击全落在同一处。裂缝越补越大，最后整道结界都碎在了你面前。",
  "敌方御主踉跄着跑向出口，连随身的礼装都丢了。甲以为对方已经无力再战，便上前追赶。刚追到那件礼装旁，一道闪光刺得人睁不开眼，乙趁机从侧面袭来。",
  "乙的御主忽然把一面小镜子转向你们，强光正好照进甲的眼睛。甲凭记忆往旁边闪开，等视线恢复，才看见乙早已换了位置，已经抬手攻到了自己面前。",
  "乙站在原地聚集魔力，你担心对手要解放宝具，催甲过去打断。等两人靠近，那团魔力却自行散开了。原来乙早就准备好了近身反击，只等你们送上门。",
  "甲两次试图冲出结界，乙都守在外面，专挑甲分神破阵时出手。第三次，结界终于被撕开一道口子，可甲用尽了力气，再也挡不住守在缺口的对手。",
  "你让甲从侧面包抄，自己留在原处观察。乙一发现你落了单，立刻朝你冲来。甲只得沿原路折返，连气都没喘匀就挡在你面前，仓促张开的护盾当场碎裂。",
  "前两轮，乙每出三招都会停下来换气。你算准时机，叫甲在第三招后抢攻。谁知这回对手故意慢了半拍，甲以为已经躲开的那一击，恰好在此时落下。",
  "乙一步步往后退，每次都只差一点就被追上。甲为了赶上这点距离，步子越迈越大。等甲整个身体都向前倾时，乙突然回身一击，正中毫无防备的对手。"
 ],
 "援": [
  "据点外接连传来几声异响，甲第三次停下手里的活，起身去看。乙索性带着使魔接了这班岗，连屋顶也派了一只上去。你关好门，总算能和从者好好商量今晚的战术了。",
  "你请乙沿着敌人来时的路走一趟，看看从哪儿能截住他们。回来时，盟友在地图上圈了两个路口。甲一眼就认出，不管敌人从哪扇门出来，回据点都得经过其中一处。",
  "「我一离开，谁来护着你？」甲迟迟不肯走远。乙听见这话，搬了张椅子坐到你身旁，正好挡住对街望过来的视线。「有我在，想动你的御主，得先过我这一关。」",
  "乙在敌方据点外蹲守了半夜，发现每到整点，巡逻的使魔就会飞回院里换班。你原打算趁天黑动身，听完便叫住甲，决定多等一刻钟，赶在下一班飞出来前穿过院墙下的小路。",
  "刚拐过街角，甲一把将你拉回屋檐下。几只使魔贴着路面飞来，眼看就要搜到这里。隔街忽然有人大声叫阵，是乙！趁使魔掉头追过去的工夫，你们赶紧穿过路口。",
  "甲随身带的护符裂了道缝，修补时又最忌有人打扰。乙接过你手里的钥匙，替你守在据点门外。等你把断开的咒文一笔笔接好，护符上那层熟悉的微光终于又亮了起来。",
  "你请乙检查据点的防线，自己守在门口等回音。没过多久，盟友竟从你背后拍了拍你的肩膀。原来墙边那棵老树正好能绕过结界，甲赶紧在树梢补了一道警戒术。",
  "甲打算守在桥头迎敌，乙却指了指桥下，那里有条能绕到对岸的石阶。你们当场分好两路，约定等敌人走过桥中央的灯柱，再一前一后夹击，免得过早惊动对方。",
  "上回听到敌方御主低声念咒，你险些把侦察术当成了进攻的信号。乙凭记忆念了两遍，让你留意最后几个音节。等甲再与你演练时，你已经能听出哪一句才需要立刻防守。",
  "雨后的泥地上，两行脚印一直通到你们藏身的院子。乙沿原路折回，用树枝扫掉巷口那一段，又特意踩出一串通往河滩的脚印。甲探头看了看，连自己都差点认错了路。",
  "乙送来一只传信的使魔，嘱咐你试着对它说句话。你随口报了个街名，片刻后它就带回了那条街的布防情况。甲笑着把它放上肩头，这下两队分头行动也能互通消息了。",
  "要去广场，得先穿过两条相交的长街。甲顾得了前面，却看不见身后的岔口。乙登上附近的钟楼，试吹了一声短哨。你听得很清楚，约好若有追兵，就连吹两声示警。",
  "甲想佯装失手，引对方上前抢攻，谁知连试两遍，乙都停在三步开外。「你每次都先看一眼埋伏的地方。」听了这话，甲再试时一直盯着对手，这回盟友果然上了当。",
  "你捡起敌人遗落的半张符纸，乙只看了一眼，就让你把外衣脱下来。衣摆内侧果然还粘着另一半，两张合在一起正是一道追踪符。甲当即停下脚步，等你拆完术式才继续赶路。",
  "前面三条岔道里，只有一条能绕开敌方的巡逻队。眼看甲就要挨个去探，你向乙借来几只使魔，分头放了出去。很快，西边飞回来一只，嘴里还衔着约好的平安信物。",
  "乙把一张描图纸覆在你的地图上，几座结界的范围立刻清清楚楚。甲原先相中的那条近路，恰好夹在两道结界之间。你们顺着边界另画了一条路，多走半条街就能避开两处守卫。",
  "甲想在回程路上找人接应，乙挑中了旧车站的候车室。两条退路都通向这里，后门还直对着小巷。你们约好，万一有人跟来，就由盟友守住前门，掩护你们从后门脱身。",
  "你试着让甲走远些，刚过第二盏路灯，手里的警戒铃就没了动静。乙取来几道符，沿街贴到下一处拐角。等甲再从街尾走回来，你隔着两排房子就听见了铃声。",
  "乙见过对手出招，特意把那一招慢慢演给甲看。往后躲总会慢上半拍，往前挪一步，反倒能从对方抬臂的空当穿过去。两人换了几次位置，才把这一步的时机摸准。",
  "转移据点时，最怕结界一撤就被人察觉。乙自告奋勇留下断后，让你和甲先带着行李走。直到新据点的传信符亮起，盟友才撤下旧宅门口的结界，悄悄从后院离开。",
  "敌人的使魔能循着魔力找到御主，乙便把自己的斗篷借给了你。「披好，千万别念咒。」你依言站在街边，任那只使魔从头顶掠过。它转了两圈，竟没朝你这边瞧上一眼。",
  "你担心一交手，四周的声响就会盖过呼救声。乙让你站到街对面，试着举起右手。你刚把手抬过头顶，盟友已经赶到身边。甲也记下了这个暗号，免得混战时误会你的意思。",
  "你们查到一处灯火通明的宅子，正打算摸进去，乙却翻出前几晚的侦察记录。每晚窗前走过的人影，连停步的时辰都分毫不差。甲这才意识到那是诱饵，带你绕开了正门。",
  "敌方使魔守在仓库门口，甲试了两次都没能靠近。乙绕到河对岸，故意放出一阵强烈的魔力。几只使魔争先恐后地飞去查探，等它们回来，你们已经藏到了仓库外墙下。",
  "据点原先只有一道结界，等你察觉有人闯入，对方已经到了门前。乙请自己的御主在院墙外又加了一道。甲扮作来敌试走一趟，这回警报响起时，离大门还足足有三十步。",
  "乙带着甲照地图走了一趟，回来便在路线上打了三个叉。你凑近一看，全是两旁有高楼的窄巷，万一被人堵住就很难脱身。三个人商量了一番，决定改走河边的开阔地。",
  "乙从废弃的岗哨里找来一张传声符，边角虽已烧焦，正中的咒文却还完整。你照着纹路接通术式，恰好听见敌方御主吩咐守卫封住南门。甲随即把地图翻到北面，另找入口。",
  "广场四面都是高楼，甲担心有人躲在窗口放冷箭。乙挑了一处视野最好的屋顶，答应替你们盯住那几排窗子。若有谁探身出来瞄准，盟友就先从侧面逼他离开窗口。",
  "据点后面有条小路，窄得只容一人通过，偏偏能绕到你藏身的房间。乙搬来一张长凳，横在路口坐下。「这边交给我。」甲听了这话，终于放心地把注意力转向前门。",
  "乙送来几枚防护符，见你要往袖口贴，赶忙拦住了你。「露在外面，敌人一眼就知道该往哪儿打。」你照着示范把符藏进衣襟，遇上近身偷袭，至少能替你挡住头一下。"
 ]
};
// The prose has its own deterministic draw. Reading an old log or opening
// a profile never advances combat RNG. Each stride is coprime to 30.
function narration(e,w){
 if(e.type==='order')return e.result==='support'?'援':e.kind;
 if(['escape','out','win','loss'].includes(e.type))return e.b===w.id?'胜':'败';
 return ''
}
function passage(e,w){
 const key=narration(e,w);
 const pool=fieldNotes[e.discovery]||(key==='探'&&e.recover?fieldNotes.seal:storyBank[key]);
 let draw=0;
 for(const old of w.log){
  if(old===e)break;
  if(narration(old,w)===key&&old.discovery===e.discovery)draw++
 }
 let x=(w.seed^Math.imul(key.charCodeAt(0),0x9e3779b1))>>>0;
 x=Math.imul(x^(x>>>16),0x7feb352d);
 x=Math.imul(x^(x>>>15),0x846ca68b);
 x=(x^(x>>>16))>>>0;
 const idx=e.secret??(x%pool.length+draw*[1,7,11,13,17,19,23,29][x>>>29])%pool.length;
 return pool[idx].replace(/[甲乙]/g,t=>nm(t==='甲'?e.a:e.b))
}
const resultNote=text=>'<div class="resultNote">'+text+'</div>';
const responses={
 accept:['好，就照你说的办。','成交，我去通知御主。','有事就叫我，我会赶到。','好，我们一起行动。','我信你这一次。','那就说定了，分头准备吧。'],
 decline:['抱歉，我不想和争夺圣杯的人结盟。','我习惯独自行动，还是算了。','我还不清楚你的实力，不能答应。','我的御主另有打算。','等你能守住自己的据点再来找我吧。','我们的作战计划合不到一起。']
};
function orderText(e,w){
 const line=passage(e,w);
 if(e.kind!=='盟'||e.result==='support')return line;
 return line+'<br>'+nm(e.b)+'答道「'+responses[e.result][(e.night+e.variant)%6]+'」'
}
function actionSummary(e){
 if(e.kind==='练')return resultNote(e.raised?'本局战力 +2':'战力已练满，本次强化仅限今夜');
 if(e.kind==='盟'){
  if(e.result==='support')return resultNote(nm(e.b)+'已提供支援');
  const changed=e.previous!=null?' · 已解除与'+nm(e.previous)+'的盟约':'';
  return resultNote(e.result==='accept'?'与'+nm(e.b)+'结盟'+changed:nm(e.b)+'拒绝结盟')
 }
 if(e.kind==='探'&&e.recover)return resultNote('令咒 +1');
 return ''
}

let cutTimer;
const card=$('#cutin');
function dismiss(){
 clearTimeout(cutTimer);
 card.hidden=true;
}
function panel(kind,w){
 dismiss();void card.offsetWidth;
 const night='第'+days[w.night]+'夜';
 const labels={
  night:[night,w.night===1?'契约成立':w.alive.length===2?'最后的决战':places[w.zone][0]],
  duel:[w.alive.length===2?'决战！':'开战！',classOf(w.id)+' 对 '+classOf(w.target)],
  win:['夺得圣杯！',night+' · 胜利'],
  loss:['契约终止',night+' · 第 '+w.rank+' 名']
 };
 const [title,tag]=labels[kind];
 card.className='frame-'+kind;
 if(w.night===7&&(kind==='night'||kind==='duel'))card.classList.add('showdown');
 if(kind==='night'||(kind==='duel'&&w.night===7)){
  const n=kind==='duel'?7:w.night-1;
  card.classList.add(n<4?'dawn':'eclipse');
  card.style.setProperty('--col',n%2*100+'%');
  card.style.setProperty('--row',Math.floor(n%4/2)*100+'%')
 }
 card.innerHTML='<span class="manga" aria-hidden="true"></span><span class="issue">'+tag+'</span><b>'+title+'</b>';
 card.setAttribute('aria-label',tag+'，'+title+'，轻触收起');
 card.hidden=false;
 const duration=card.classList.contains('showdown')?2450:(kind==='win'||kind==='loss'?2200:kind==='duel'?1450:1820)/(auto?Math.sqrt(prefs.speed):1);
 card.style.setProperty('--showtime',duration+'ms');
 cutTimer=setTimeout(dismiss,duration);
}
function boon(i,g){
 return g?'<div class="gain">'+nm(i)+' · 本局战力 +'+g+'</div>':''
}
function part(e){
 const lines=['我的御主要转移据点了。我们得分开走，从下一夜起，我不能再赶来支援你们了。','上次说好互相掩护，如今大家都安全了。往后若在战场上碰到，我会为自己的御主而战。','你们要守在这里，我们却得去追查圣杯的下落。两队离得太远，还是趁现在解除盟约吧。'];
 return '<article class="event split"><b>盟约解除</b>'+(e.cause==='fallen'?'<p>你接连发出两次联络信号，都没等到回应。侦察的使魔回来报信，盟友'+nm(e.a)+'已经战败退场。</p>':talk(e.a,e.cause==='final'?'只剩下我们两队了。谢谢你一路上的照应，等进了圣杯大殿，我可不会再手下留情。':lines[e.variant]))+'</article>'
}
function spell(shot,counter,w,far=false){
 const i=shot.i,h=H(i);
 const label=shot.basic?'战技出击':shot.force?'令咒强放':counter?'令咒反击':'宝具解放';
 const detail=shot.basic?nm(i)+['的宝具还不能再次解放，便趁对手忙着准备咒术，抢到近处发动突袭。','刚用过宝具，决定改用战技。趁对方还在防备远处的攻击，直接冲到跟前。','的宝具还在休整。为了不给对方留下出招的时间，立刻从侧翼发动进攻。'][shot.times%3]:h.fx;
 const cost=(shot.seal||counter)?(i===w.id?'你':nm(i)+'的御主')+'消耗一枚令咒，'+(shot.force?(counter?'让休整中的宝具再度发动，迎击对手。':'强行唤醒休整中的宝具。'):'抓住机会反击。'):'';

 return '<article class="art'+(shot.basic?' normal':'')+'"><div class="row">'+photo(i)+'<div><div class="caster">'+nm(i)+(i===w.id?' · 你的从者':'')+'</div><h2>「'+(shot.basic?h.skill:h.np)+'」</h2></div><strong>'+label+'</strong></div>'+(shot.basic?'':cry(h))+'<p>'+cost+'<b>'+detail+'</b></p></article>'
}
function advantage(e){
 if(e.adv==null)return '';
 return '<small class="edge">'+classOf(e.adv)+'克制'+classOf(e.adv===e.a?e.b:e.a)+' · '+nm(e.adv)+'占优</small>'
}
function clashIntro(e,w){
 const cause=e.init==='incoming'?'敌方来袭':e.init==='attack'?'主动出击':e.zone===9?'最终决战':'遭遇战';
 const ally=e.ally!=null?resultNote('盟友'+nm(e.ally)+'从侧面牵制'+nm(e.b)):'';
 return '<div class="clash"><div class="duelist">'+photo(e.a)+'<b>'+nm(e.a)+'</b>'+ico('swords')+'<b>'+nm(e.b)+'</b>'+photo(e.b)+'</div>'+advantage(e)+'<small class="edge">'+cause+' · '+places[e.zone][0]+'</small><p>'+places[e.zone][1]+'</p>'+ally+'</div>'
}
const nightWatch=[
 "你和甲在钟楼守了一夜。敌方的巡逻队两次经过街口，都没发现你们藏在钟楼里。",
 "你们躲在桥拱下，等追兵过桥后才上岸。甲检查过附近的脚印，确认没人跟着你们。",
 "你把使魔留在星象台顶上放哨。直到天亮，它也没发现有其他从者朝你们的据点靠近。",
 "敌方御主放出使魔搜查花房。甲带你躲到花架底下，等使魔飞远了才从后门撤走。",
 "敌人搜查剧院时，你和甲藏进了舞台下的升降台。等楼上的脚步声走远，你们才出来。",
 "甲发现港口有敌人巡逻，带你躲进一艘废船的底舱。追兵只查了码头，很快就离开了。",
 "你从镜子里看见拐角有人埋伏，赶紧叫住甲。你们退回入口，趁对方没发现时换了条路。",
 "你们借着石碑遮挡，在林子里绕了几圈。甲回头确认追兵已经跟丢，才带你返回据点。",
 "末班车进站时，你和甲混在人群里换了站台。等敌方御主追上来，你们早已离开车站。"
];
function calm(e){
 return '<article class="event calm"><h3>今夜平安 · '+places[e.zone][0]+'</h3><p>'+nightWatch[e.zone].replaceAll('甲',nm(e.a))+'</p></article>'
}
function pledge(i,mine){
 const h=H(i),key=h.motive;
 const source=key==='life'?h.src:['bio','m1','m2'].includes(key)?h.ref:h.source2;
 return '<section class="resolve"><div>'+photo(i)+'</div><div><b>'+nm(i)+'</b> <small>'+(mine?'我方':'对手')+' · '+classOf(i)+'</small><p>「'+h.wish+'」</p><details><summary>为何许下这个愿望？</summary><p>'+h[key]+'</p><small>'+TY[h.k]+'　'+source+'</small></details></div></section>'
}
function wishScene(a,b){
 return '<article class="vows"><h2>圣杯前的心愿</h2><p>若能捧起圣杯，你最想许下什么愿望？</p>'+pledge(a,true)+pledge(b,false)+'<small>心愿为创作，展开可读相关史迹与传说。</small></article>'
}
function sparks(){
 const bursts=[[16,30,'#ffdf67'],[81,24,'#ff927c'],[9,68,'#8df4ff'],[89,61,'#ffde65'],[46,18,'#f6b1f5']];
 return '<div class="sparks" aria-hidden="true">'+bursts.map(([x,y,c],j)=>
  '<div style="left:'+x+'%;top:'+y+'%;color:'+c+';--wait:'+(j*.31)+'s">'+
  range(16).map(k=>'<i style="--a:'+(k*22.5)+'deg;--travel:'+(k%2?45:70)+'px"></i>').join('')+'</div>').join('')+'</div>'
}
function unlockNote(){
 return s.unlocked?.length?btn('medals',ico('medal')+'新成就 · '+s.unlocked.join('、'),'earnedNote','查看新成就'):''
}
const goodbye=[
 "朕遣人出海求过长生，到头来连这几夜也留不住。御主，扶朕坐起，再看一眼这天下。",
 "我该卸下这身戎装了。你也早点回家，别让爹娘一直在门口等着。",
 "请替我把剑送回湖中。这回我想空着手，和并肩作战的朋友好好道个别。",
 "别跟我提什么王位了。刚才你冲回来喊我名字的时候，我就知道跟对人了。",
 "方才那一招，我若用短刀去接，长刀便能还击。可惜啊，没机会演给你看了。",
 "清光就交给你保管了。要是有人问起，就说一番队队长直到最后都没离开岗位。",
 "把旗收起来吧，御主。围城总有解开的一天，我会为你平安回家祈祷。",
 "渡过卢比孔河时，我也没把握能赢。这一回，我很高兴河对岸还有你在等我。",
 "观众都散了？那便只唱给你听。御主，等我谢过幕，你再走，好吗？",
 "我的骑士们还在等我赴宴。今晚席间，我要给他们讲一讲你的勇气。",
 "沐过龙血的身躯也有弱点。御主，你已经替我守了这么久的背后，辛苦了。",
 "狮心王也有打不下的城。把伤员带走，这道撤军令由我来下。",
 "最后一支箭留在你手里吧。天亮以后，替我去看看人间的庄稼长得可好。",
 "老夫这张弓，还以为能再开几回。莫来搀我，先把你自己护好！",
 "乌鲁克的城墙比王活得久。御主，若还记得这场败仗，就把它也刻上泥板吧。",
 "沿着林子里的小路走，我给你留了记号。见到伙伴们，替我讨杯酒喝。",
 "甘提婆弓已经安静下来了。方才我有一瞬迟疑，那是我的选择，别怪自己。",
 "今夜的猎物跑掉了。往后若想寻我，抬头找那三颗排成一线的星便是。",
 "把地图留下。我想再看一眼，我们究竟从哪一步开始错过了胜机。",
 "好一场突袭！我倒想请对面那家伙喝杯酒，听听他是怎么瞒过我的铁炮队的。",
 "线圈已经冷了。替我记下最后一次放电的读数，我们差一点就能做到了。",
 "你平安走出射程，我才好放下这张弩。去吧，别回头。",
 "这回输了，我认。可别学我在冲线前分心，前面还有你的路要跑。",
 "牧羊袋里还剩一颗石子，送给你吧。再遇上巨人时，记得先看看他头盔的缝隙。",
 "子龙未能替你夺杯，好在还护得你周全。趁追兵未至，快上马！",
 "风火轮还转得动，你踩上去，我送你回家。别怕烫，我教你怎么站稳。",
 "来，搭把手，把我绑在那块石头上。让他们瞧瞧，阿尔斯特的猎犬还站着呢。",
 "刚才那一枪是怎么被破的，看清了吗？记牢了，影之国的最后一课就到这里。",
 "我曾把护身的铠甲送给旁人。今天若还能送出什么，就把余下的时间都留给你逃生吧。",
 "回去告诉他们，你亲眼见过我们守住这条路。现在，听我的命令，撤退！",
 "这次我倒下时，有人肯向我伸手。御主，能在你麾下使枪，我心满意足。",
 "越过那排木桩就是退路。让敌人记恨我的手段吧，你只管活着回去。",
 "我又要回到泥土里去了。朋友，坐到我身边来，陪我说说话吧。",
 "城门关上以前快进去。等见到我的孩子，告诉他，他父亲也会害怕，可还是出战了。",
 "衣川的桥，我守过一回。今日再替你守这条路，直到听不见你的脚步为止。",
 "城墙倒了，还能重新划出城界。去吧，带上愿意跟随你的人，另建一座城。",
 "这一仗，错在我把退路堵得太早。背水列阵也得看地势，回去替我把图改了。",
 "关某当初答应护你周全，这句话仍算数。上马，我再替你挡他们一阵。",
 "地图先别卷起来。再往东一点，对，就是那儿。原想下次带你去看看的。",
 "终于可以请你看着我的眼睛了。放心，魔眼的力量已经散了。谢谢你肯留下来。",
 "我选过短暂而光荣的一生。如今要道别，才知道多留这么一会儿也好。",
 "刻碑的人若问起今日战况，就照实说吧。法老亲眼见过你的忠勇。",
 "连阿尔卑斯山都拦不住我们，偏在这里栽了跟头。去清点人马，一个也别落下。",
 "险路走得太多，竟忘了替你留一条平坦的归途。牵好我的马，它认得路。",
 "金鹿号该返航了。海图归你，船长的帽子可得让我戴到最后！",
 "你还记得回家的路吗？我花了十年才走完自己的那条，愿你的归途短些。",
 "要是你去月亮上找回了我丢掉的理智，顺便替我瞧瞧，那里有没有第二次机会。",
 "把船上的小艇放下去，趁烟还没散赶紧划！船长留下，这是海上的规矩。",
 "此番失利，亮自当担责。案上尚有一卷未完的兵书，烦请你替我收好。",
 "鱼没上钩，倒叫它拖走了钓竿。走吧，陪老夫回渭水边歇歇脚。",
 "我看见过许多种结局。真到了这一刻，竟也和寻常人一样，舍不得说再会。",
 "返程的船票我替你备好了。这一次，至少有一个人能平安回到故乡。",
 "圣杯只得一只，哪里能分给两个人？幸好与你共度的这些夜晚，我们都能带走。",
 "尾巴都藏不住了，你还肯叫我一声伙伴。真好，这次不用化作别人的模样告别。",
 "把手稿翻到背面，我画了另一种弩机。答应我，回去以后替我试试看。",
 "轮到我退场了。你还得留在台上，亲爱的御主，下一幕由你来写。",
 "别急着鼓掌，最后一个音还没散呢。听，连对面的脚步声都正好踩在拍子上。",
 "若要把我们的故事讲给孩子听，请记得写上那只丑小鸭后来飞去了哪里。",
 "灯丝断了就换一根。抽屉里还有好几种材料，我都写好了名字，劳你接着试。",
 "今夜的事我已替你写下。最后一页留着，等你回到家，再添上归来的那一段。",
 "图已尽，匕首也落了地。御主，若还记得易水边那支歌，就送我最后一程吧。",
 "若能再选一次，我倒想邀你去溪边坐坐。只听捣衣声，不必再打听哪国赢了。",
 "刚才那只燕子躲开了我的刀。真想再看它飞一遭，看看我究竟慢在哪儿。",
 "我把足迹引向了西边。你从东门走，过桥之前，千万别叫我的名字。",
 "我已失去过一个王国。今天还能亲自安排你的归船，倒也算得上一点安慰。",
 "枪响过后，许多事就由不得开枪的人了。御主，往后请把决定看得再远一点。",
 "山堡里还有一条密道，只有你我知道。把灯熄了，摸着左边的石壁走。",
 "密电用过就烧掉吧。至于我最后那支舞，希望你能替我记得久一些。",
 "把刀放下吧。我曾以为除掉一个人便能结束争斗，如今只盼你别再为我涉险。",
 "若有人追问是谁作了这个决定，报上我的名字。你已经为我承担得够多了。",
 "我的战象终究没能冲破他们的防线。带上工匠们撤吧，有他们就还有再建城池的一天。",
 "这回连火药桶都用不上了。御主，回去过你的篝火夜吧，离火堆远些。",
 "乌骓还能渡江，你骑它走。至于我，能得你一路相随，也算没有白来这一遭。",
 "这杆戟今日折在此处，我认了。赤兔还跑得动，快上马，别叫它陪我一同倒下。",
 "十二桩苦役我都做完了，偏偏答应你的这一桩没做成。让我最后再送你一程吧。",
 "这柄剑曾辜负过我的王。幸而今日直到折断，它始终守在你的身前。",
 "别替我捡回那把角斗士的剑了。门已经打开，你能自由走出去，我就放心了。",
 "老战士也有举不起剑的时候。坐近些，跟我讲讲，宴会厅里的人都平安吗？",
 "先让我看看你的伤口。好，已经止血了。提灯交给你，把它带去还有伤员的地方。",
 "把队旗叠好，别沾上地上的血。新选组副长的最后一道命令，是让你活着回去。",
 "我的斧头太沉，你就别搬了。替我去足柄山看看，老朋友们还在不在那棵树下。",
 "刀刃缺了一角，得送去重磨了。你也回去歇一歇，今夜不用再守着我了。",
 "线头在你手里。走吧，沿着它就能出去。谢谢你肯进迷宫里来找我。",
 "别站在柱子旁边，御主。我知道屋顶塌下来的滋味，这一次，你得先出去。",
 "我曾戴着一条绿腰带去赴死，因为我也怕。御主，你刚才肯站在这里，已经足够勇敢。",
 "剑上缺的那一片，就别再找了。趁我的手还能动，让我为你拨几下琴弦吧。",
 "号角这回吹得太迟了。下次再听到求援声，请替我早一点赶到他们身边。",
 "飞鞋留给你，系紧脚踝上的带子。往海边飞，别让身后的追兵摸到你的影子。",
 "回港时可别忘了换上白帆。让岸上等你的人，远远就知道你平安归来了。",
 "这一仗没能替你夺下王冠。牵马来吧，哪怕撤退，也得让士兵们认得出他们的公爵。",
 "把我也记在今晚的伤亡名单里。名单上那些同我并肩站过的人，都是我的兄弟。",
 "船坞里的木料还够造一条新船。你替我看着他们下第一根龙骨，好吗？",
 "今天的觐见就到此为止。御主，你可以留下，我想有一次不用国王的身份和你告别。",
 "叫船队回港吧。等你踏上岸，替我向每一个守着海岸的人致意。",
 "连我也有等不到时机的一天。御主，先保全自己，往后的日子还长得很。",
 "当年替人提鞋也能一步步走到天下人。输这一回，何妨再从城下町起步？",
 "去给伤员送些水，敌我两边都要。你若能替我做完这件事，我便安心了。",
 "王道上的驿站会给你备好快马。把战报送回去，连同我犯的错，一字也别删。",
 "打开城门，让离乡的人都回家吧。御主，你也在其中。",
 "戏演到这里，该由我先退场了。若你觉得我还算个称职的同伴，就握一下我的手吧。",
 "把军旗从这里带出去。还有人望着它找归队的方向，别让他们走散。",
 "斩过八岐大蛇的剑，今天竟也钝了。走，趁海上风小，送你一程。",
 "银弓先搁在这儿吧。你想听预言，还是想听琴？这回我宁愿替你弹琴。",
 "顺着鹿群留下的小径下山。我的猎犬会跟着你，一直到林子尽头。",
 "金箭铅箭都射完啦。可我还有个愿望，希望你下次喜欢谁，就亲口告诉对方。",
 "来，最后一道题。倘若对手再使这一招，你该把脚往哪里挪？很好，记住它。",
 "当初一个金苹果就够让我为难了。如今圣杯归了别人，我反倒能好好送你回家。",
 "我走过漫长的流放之路，知道独自归去有多难。把弓带上，当我仍在你身边。",
 "这一程战车就停在这里。往后没有我替你执缰，你也知道该往哪条路走了。",
 "我曾用一只眼睛换取智慧。今天这场败仗换来的教训，也请你替我记着。",
 "日车要落到大洋彼岸了。你回家好好睡一觉，明天我还会经过你的窗前。",
 "替我看清箭落在了哪里。若能让两边的人都放下兵器，我这一箭就没白射。",
 "刚才那一枪偏了，我自己知道。把靶纸拿来吧，下次可得从这一处练起。",
 "替我把望远镜架好。今晚木星旁那几个小亮点又换了位置，可别漏记了。",
 "等天亮，你会觉得太阳又绕我们转了一圈。答应我，偶尔也换个位置想想今天的事。",
 "我把观测值都留给你了。最不合算式的那几个，千万别擦掉，答案或许就在里面。",
 "把窗关上，留一道窄缝给阳光。明早让光穿过棱镜，你会看见我最喜欢的实验。",
 "清点撤下来的士兵，再把名单交给我。只要少一个人，今晚就还不能收队。",
 "顺着我的脚印走，雪底下的路我探过了。走出林子以后，你就可以站直了。",
 "先把断掉的翼梁带回车间。我和威尔伯摔过好几回，飞起来之前总得先学会修。",
 "我的盾还能护你走到城门。进城以后，记得把这场战斗从敌人的角度再想一遍。",
 "三叉戟要沉回海底了。趁我还握得住它，给你的归船留一条平静的航道。",
 "他们赢了，打得痛快！下次再上战场，记得把我排在最前面。",
 "这回不用谁来穿过火墙救我。你能在火熄灭前陪我说说话，就够了。",
 "智慧之鲑的滋味我还记得，偏偏没能早点看出这一招。御主，替我向勇士团问好。",
 "我曾经错过向圣杯发问的机会。这次一定得问出口，御主，你的伤还疼吗？",
 "把盾拿去挡住火焰。快走，我答应过要护送你出城，总得把这件事做完。",
 "这一支舞该停了。等灰烬冷下来，再回来看看这里长出了什么。",
 "方阵侧翼的空当，我看得太晚了。带着剩下的长矛手回去，下一次把那里补上。",
 "海峡那边还留着归路。传令下去，先让步卒过桥，王的车驾可以等。",
 "把今天的战况刻进神庙吧。连那条没能走通的小路，也替我记在远征录里。",
 "牛角阵这一次没能合拢。吹响召回的号角，让追得最远的年轻人也能回家。",
 "收好这把剑。等你能自由选择为谁而战的时候，再把它拔出来。",
 "看见墙角那只蜘蛛了吗？那根丝断了好几回，它还在往上爬。你也再试一次吧。",
 "枪之又左今天没替你打开城门。好在城外还有马，快骑上去，别错过退路。",
 "蜻蛉切还握在我手里，敌人就不敢贸然追来。主公，请趁现在先行一步。",
 "擂鼓，掩护后队归港。等最后一艘船靠岸，再把我的消息告诉将士们。",
 "雾里最容易走散。叫骑兵认准军旗，把掉队的人带回去，别再来寻我了。",
 "把战车掉个头，先送孩子们离开。御主，你肯陪我向强敌举枪，我会记住的。",
 "把马放回草场，让它们养足脚力。安答，草原这么大，总有我们再见的一天。",
 "等你写下这段见闻，恐怕也有人不信。随他们去吧，你我都亲眼见过。",
 "把航海日志收进油布里。风把我们送到了意料之外的地方，回去还得重画海图。",
 "船队还有人能掌舵。把海峡的位置告诉他们，替我把余下的航程走完。",
 "把领航员请到舵边，等季风转向就启航。归途很长，淡水要留够。",
 "海图边上还有几处空白。往后若有人去测，记得提醒他们，当地人早已熟悉那片海。",
 "把信号旗升起来，让各舰知道该往哪里撤。御主，你已经尽了自己的责任。",
 "雪橇上还有口粮，我把沿路的补给点都标给你了。答应我，一定要走回营地。",
 "从上面看，地球真漂亮。等你回到地面，替我再闻闻刚翻过的泥土吧。",
 "鹰号得留在这里了。回家的舱门还开着，御主，轮到你迈出那一步了。",
 "如果电台里只剩下杂音，别一直守着。照我教过你的，自己认准航向。",
 "越过大西洋那一夜，座舱里只有我一个人。这一回有人陪着，真好。",
 "军配交给你了。敌人若追上来，就把我的旗立在山口，看谁敢先过来。",
 "这场仗我输得心服。若有机会再见，替我备一杯越后的好酒。",
 "当年我赢下羯陵伽，却见万家痛哭。如今输了圣杯，幸好还能送你平安回家。",
 "撒马尔罕城里还缺一座穹顶。我本想赢了圣杯，请你来挑琉璃的颜色。",
 "游记里这一夜该怎么写呢？就说我在异乡遇见了一位舍不得道别的朋友。",
 "要是能坐在一束光上追上昨天，我真想和你再算一遍，究竟哪一步出了错。",
 "把实验记录收好，别用手碰那支试管。回去睡一觉，剩下的数据明早再看。",
 "回去再翻翻那本观察笔记吧。那些险些被我们忽略的差异，也许正是对手活下来的缘故。",
 "先别擦掉地上的圆！把他们最后站的位置标上去……啊，原来如此。",
 "临别前，我还有一问。倘若早知得不到圣杯，你还愿意召唤我吗？",
 "走出洞口时，日光会刺得人睁不开眼。拉着我的手，再往前走几步就好。",
 "我们边走边谈吧。从这里到城门，正好够我们把这场败仗从头想一遍。",
 "你听，两根弦又和谐了。临别前能把这架琴调好，我也就安心了。",
 "把手放在琴盖上。听不见的时候，我就这样感受最后一个和弦。你也试试。",
 "我的声部到此为止。轮到你接过那段旋律了，别怕，照自己的速度来。",
 "回到故乡时，替我捧一抔泥土吧。我离开华沙以后，一直把它带在身边。",
 "颜料箱里还剩一点黄。趁太阳没落下，我想再画一幅你站在麦田里的样子。",
 "那块大理石里还有一尊没刻完的像。看来，得劳你替我凿掉最后一点石屑了。",
 "陪你走过这片幽林，我就该停下了。抬头看，前面已经看得见星星了。",
 "今晚的歌该从哪儿唱起呢？就从你伸手把我扶起来的那一刻吧。",
 "你来送我，手里还捏着那朵花。把它带回去吧，明早放在你的窗前。",
 "假如有人问起这场战争，请记得讲讲那些没能捧起圣杯的人。我也想听他们的故事。",
 "窗边那只乌鸦又来了。今晚别问它我还会不会回来，开窗放它走吧。",
 "我还藏着最后一个把戏。你闭上眼，数到三……可别在数到二的时候偷看啊。",
 "平常都是我给亡魂引路，今天倒让你来送我了。就送到岔路口吧。",
 "冥府的大门已经开了。把那枚渡资收起来，你要走的路还在阳光底下。",
 "我称过无数颗心。御主，别把这一败也压在心上，叫它比羽毛还沉。",
 "给你备了一壶顺风，解开绳结就能起航。怎么，还舍不得离开我的岛？",
 "等等，罐底还有一样东西。你把手伸进来……摸到了吗？把希望带走吧。",
 "最后一道谜，什么人在失去圣杯后仍能挺身而立？瞧，你已经答出来了。",
 "我曾在宫门前等了十年。你回去吧，别让盼你归家的人也等上那么久。",
 "认得北极星吗？跟着它走。我守在这儿，等你走远了再动身。",
 "最后一封电报只发两个字，平安。发完就关机，别让他们循着信号找到你。",
 "他们总爱把我的死讲得离奇。你亲眼看见了，这一次我只是有些困了。",
 "今天的败仗，够我给《君主论》添上一章。至于你的名字，我会替你保密。",
 "把密信烧掉。今夜所有命令都出自我一人，你尽管从正门堂堂正正地走出去。",
 "这副脚镣我倒是能打开。可谢幕的钟都响了，好歹让我听一回你的掌声吧？",
 "线索我早就写在开头了。回去再读一遍，看看你能不能比我先猜中结局。",
 "记下那串脚印，两行去，一行回。以后写起这桩案子，就用它开头吧。",
 "把没奏效的办法也记下来。下一个翻开这本笔记的人，可以少走一段弯路了。",
 "把刀藏进袋里，趁守卫换班时出营。城门那头，还有人在等你报平安。",
 "锤子每次扔出去都会回来。这回它要是落在你脚边，就替我好好收着。",
 "终于听不见锁链声了。走吧，趁我还能认出你的气味，让我再送你一程。",
 "我的左手还空着呢。来，握个手吧，能和你并肩作战，我很高兴。",
 "这道雷落下去，他们就不敢再追了。你走吧，我会在云上看着你。",
 "拿稳这根茴香秆。里面还藏着一点火，足够你回去点亮整座城。",
 "别来帮我，这片天我还撑得住。趁我腾得出一只手，让我跟你挥个别吧。",
 "瞧，石头又滚下去了。你笑什么？好吧，这一次我也觉得有点好笑。",
 "抓牢那头公羊的长毛，它认得出洞的路。放心，这回我知道藏在下面的是你。",
 "汪！……呜。三颗脑袋都蹭过你的手了，快走吧，冥府的门要关了。",
 "我还得赶回太阳船，夜里那条大蛇可不会等人。沙暴一起，你就往东走。",
 "我能把整座药山搬回来，却留不住这副身体。别担心，我还有力气送你过河。",
 "这一棍下去，谁也别想再追你。回去替我多吃一碗饭，打了半天，真饿啊！",
 "把我的马牵走，缰绳松些。它知道哪条路能绕过敌营，带你回到草原。",
 "这顶金冠戴久了，连低头都难。如今摘下来，总算能好好向你行个礼了。",
 "被逐出故土那年，我扬帆找到了格陵兰。谁说败走的船就到不了新地方？",
 "屠蛇的长矛断了，可这故事还有人讲。记得把你救我的那一段也讲给他们听。",
 "盾上的狮子被砍去了一半，好在盾后的人安然无恙。我可以向你交还这面盾了。",
 "把战斧送回我的姐妹手里。告诉她们，亚马孙的女王直到最后都没有背对敌人。",
 "岩户合上以后，你还会再见到日出。那时，记得把镜子朝向东方。",
 "四风之网已经破了。趁风还听我号令，让我替你吹开回巴比伦的路。",
 "雷声停了，困在山里的水也该流出来了。沿河往下走，就能找到人家。",
 "太阳舟要驶入冥界了。你在岸上等着，明早我会从河的另一头向你问好。",
 "朕还有最后一道旨意。今夜随朕出征的这位凡人，须得好生护送回家。",
 "我松手以后，天地也不会再合上了。你放心往前走，脚下的山路由我来铺。",
 "累了就躺下吧，孩子。只要你还踏着大地，我就能这样抱一抱你。",
 "我俯身的时候，你总爱数我身上的星星。今晚数得慢些，让我多陪你一会儿。",
 "我把夜色留在你肩头。披着它走过城门，守卫只会听见一阵风声。",
 "天地初开时，我独自待在这道裂隙里。如今再回去，倒有些怕静了。",
 "我绕太阳跑得快。你才翻过三个月的日历，我就又来探望你了。",
 "傍晚若没在西边见到我，过些日子，试试在天亮前朝东边看一眼。",
 "赤沙下面还留着河床。往后你若来找我，就沿着那条干涸的河走吧。",
 "大红斑里的风还得刮上好些年。你留给我的那声道别，我就藏在风里了。",
 "看见光环里那道缝了吗？下次你举起望远镜，我就在那儿向你挥手。",
 "我习惯侧着身子走，连告别都像在打滚。想笑就笑吧，我喜欢听你笑。",
 "从这么远的地方赶来，能遇见你已很难得。归途再长，我也有故事可想了。",
 "你隔着那么远都认出了我身上那颗心。我会一直把这一面留给你。",
 "今晚只剩一弯细月，照不到你家门口了。等我再圆起来，去你窗前坐坐吧。",
 "太阳太亮时，你总看不清我。等下一次日全食，那圈银白的光就是我了。",
 "回去找一处没有灯火的山坡吧。等眼睛习惯黑暗，你就会看见我铺开的长路。",
 "我出发时的光还在半路上。你今夜望见的我，甚至还不知道这场离别。",
 "我得回摇篮边去了。那里还有许多刚刚点亮的小星星，等着听我讲你的故事。",
 "当年人们把我记作一颗客星。今夜借宿在你的记忆里，我又当了一回客人。",
 "姐妹们来接我了。下次若只数出六颗星，别急，最暗的那颗也在。",
 "就送到这里吧。再往前一步，连替你捎信的光也找不到回去的路了。",
 "听见了吗？我每转一圈，就朝你的方向闪一次。往后你可以拿它来对表。",
 "等这阵强光散去，我的碎片会飘向很远的地方。也许有一粒，会落在你掌心。",
 "两颗星相遇时，我就动身了。经过你身旁的这一瞬，足够我记住你的声音。",
 "在第一颗星亮起以前，我就已经在路上了。谢谢你，让我在这里停了一晚。"
];
function farewell(i){
 const w=s.war;
 if(!s.settled||!w?.over||!(w.rank>1)||i!==w.id)return;
 pause();dismiss();overlay='farewell';modal.className='triumph farewell';
 modal.innerHTML='<div class="prize-scroll"><div class="festival"><h2 id="modalTitle">英灵告别</h2><div class="champion">'+face(i)+'</div><b>'+nm(i)+'</b></div><div class="congrats"><p>「'+goodbye[i]+'」</p><div class="trophyLine">止步第'+days[w.night]+'夜　·　第 '+w.rank+' 名</div>'+unlockNote()+btn('close','回看战报','ib major')+btn('home','返回主页','chip')+'</div></div>';
 if(!modal.open)modal.showModal()
}
function celebrate(i){
 if(!s.settled||s.war?.rank!==1||i!==s.war.id)return;
 pause();dismiss();overlay='triumph';modal.className='triumph';
 modal.innerHTML='<div class="prize-scroll"><div class="festival">'+sparks()+'<h2 id="modalTitle">夺得圣杯！</h2><div class="champion">'+face(i)+'<img src="mark.svg" alt=""></div><b>'+nm(i)+'</b></div><div class="congrats"><p>「'+H(i).cheer+'」</p><div class="trophyLine">圣杯 +1　·　当前持有 '+cups()+' 只</div>'+unlockNote()+btn('close','收下祝贺','ib major')+btn('home','返回主页','chip')+'</div></div>';
 if(!modal.open)modal.showModal();
 tone([523,659,784,1047,1319,1568],.55)
}
function showTrophyWhenReady(){
 if(!s?.pendingPrize||!s.settled||document.hidden||modal.open)return;
 s.pendingPrize=false;save();if(s.war.rank===1)celebrate(s.id);else farewell(s.id)
}
function distantResult(e){
 const winner=nm(e.winner),loser=nm(e.loser);
 const endings=e.knockout?[
  loser+'的御主赶来救援时已经太迟。'+winner+'击破了最后一道防御，'+loser+'就此退场。',
  winner+'追上了正在撤退的'+loser+'。两人又交手一轮，'+loser+'战败退场，御主独自离开了战场。',
  loser+'已经无力再战。'+winner+'的最后一击让这名从者失去了形体，与御主的契约也随之解除。'
 ]:[
  winner+'占了上风。'+loser+'的御主趁双方拉开距离，下令撤退，保住了继续争夺圣杯的机会。',
  loser+'没能突破'+winner+'的防守，只好带着御主先行撤离。两队都还留在这场圣杯战争里。',
  winner+'击退了'+loser+'，但没有追上去。为了保护自己的御主，胜方也在交手后撤离了现场。'
 ];
 return endings[(e.night+(e.round||0)+e.winner)%endings.length]
}
function entry(e,w){
 const a=nm(e.a),b=e.b!=null?nm(e.b):'';
 const summary=html=>e.away?'<details class="afar"><summary>'+(e.type==='link'?'远方旧识 · '+a+'与'+b:'第'+days[e.night]+'夜 · 远方战况'+(e.round?' '+days[e.round]+'　'+a+'与'+b:''))+'</summary>'+html+'</details>':html;
 if(e.type==='bond')return '<article class="joinNote"><div class="row">'+photo(e.a)+'<div><small>契约成立 · '+classOf(e.a)+'</small><h2>'+a+' '+rate(e.a)+'</h2></div></div><p class="pledge">「御主，从今夜起，我的宝具『'+H(e.a).np+'』为你而战。」</p>'+memory(e.a,2)+(w.rules>=4?'':'<small>本局沿用旧版规则，下一局启用新规则。</small>')+'</article>';
 if(e.type==='part')return part(e);
 if(e.type==='quiet')return calm(e);
 if(e.type==='vows')return '<div class="finalArt" role="img" aria-label="决战之夜，两位英灵争夺圣杯"></div>'+wishScene(e.a,e.b);
 if(e.type==='link')return summary(relation(e));
 if(e.type==='order')return (e.number===1?'<div class="night"><span>第'+days[e.night]+'夜</span>'+places[e.zone][0]+'</div>':'')+(e.discovery?expedition(e,w):'<article class="event order"><div class="ord"><b>'+days[e.number]+' · '+actions[e.kind]+'</b><small>今夜优势 +'+e.gain+'</small></div><p>'+orderText(e,w)+'</p>'+actionSummary(e)+memory(e.a,e.mem)+'</article>');
 if(e.type==='duel')return (!(w.rules>=3)&&e.zone===9?wishScene(e.a,e.b):'')+clashIntro(e,w)+spell(e.shots[0],false,w);
 if(e.type==='counter')return spell(e.shots[0],true,w);
 if(e.type==='away')return summary('<div class="distant"><b>'+a+' 与 '+b+' · '+places[e.zone][0]+'</b>'+advantage(e)+'<p>'+places[e.zone][1]+'</p>'+e.shots.map((v,n)=>spell(v,n===1,w,true)).join('')+memory(e.winner,e.mem)+'<p class="fate">'+distantResult(e)+'</p>'+boon(e.winner,e.gain)+'</div>');
 const won=e.type==='win',lost=e.type==='loss',end=won||lost;
 const title=won?'你与'+b+'捧起圣杯':lost?a+'退场 · 契约终止':e.type==='escape'?a+'撤离':a+'退场';
 const detail=passage(e,w);
 const ending=e.type==='escape'?(e.a===w.id?'你':a+'的御主')+'消耗一枚令咒，召回了'+a+'。':b+'以「'+(e.basic?H(e.b).skill:H(e.b).np)+'」击败了'+a+'。';
 return '<article class="out '+e.type+'"><div class="row">'+photo(won?e.b:e.a)+'<div>'+(end?'<small>本局结束 · '+(won?'胜利':'失败')+'</small>':'')+'<h2>'+title+'</h2></div></div><p>'+detail+'</p>'+resultNote(ending)+boon(e.b,e.gain)+(won?'<p class="cheer">「'+H(e.b).cheer+'」</p><div class="prize"><img src="mark.svg" alt="">圣杯 +1'+(w===s.war?btn('prize','再看烟花','chip'):'')+'</div>':'')+(lost?(w===s.war?btn('farewell','再听告别','chip'):'<p class="cheer">「'+goodbye[e.a]+'」</p>'):'')+(end&&w===s.war?'<small id="receipt"></small>':'')+'</article>'
}
function chooseOrder(kind){
 const w=s.war;
 if(!w||w.over||prefs.automatic||!available(w).includes(kind))return;
 if(w.rules!==4||!['攻','盟'].includes(kind)){step(kind);return}
 const attack=kind==='攻',ids=choicesFor(w,kind);
 const hint=attack?(w.attacks?'本夜已锁定对手，再次攻击将加强追击。':'本夜只交战一次。选定后，再次攻击会追击同一人。'):(w.ally!=null?'点现有盟友请求支援。新盟友接受后才会解除原盟约。':'对方可能拒绝。已被你攻击的从者本夜无法结盟。');
 const rows=ids.map(id=>{
  const support=!attack&&id===w.ally;
  const label=support?'请求支援':attack?(w.attacks?'追击':'攻击'):'邀请结盟';
  const edge=beats[job(w.id)].includes(job(id))?'我方克制':beats[job(id)].includes(job(w.id))?'对方克制':'无克制';
  return btn('aim:'+targetCode(kind,id),face(id)+'<span><b>'+nm(id)+'</b><small>'+classOf(id)+' · 令咒 '+w.states[id].seals+' · '+(support?'现有盟友':edge)+'</small></span><strong>'+label+'</strong>','aimRow',label+nm(id))
 }).join('');
 pop(attack?'选择攻击目标':'选择结盟对象','<p class="aimHint">'+hint+'</p>'+rows+btn('close','取消，不消耗行动','chip'),'aim')
}
function confirmOrder(code){
 const w=s.war;
 if(!modal.open||overlay!=='aim'||!w||prefs.automatic)return;
 if(!choicesFor(w,orderKind(code)).some(id=>targetCode(orderKind(code),id)===code))return;
 modal.close();step(code)
}

function dockView(){
 const w=s.war;dock.hidden=!w;
 if(!w)return;
 const skip=btn('personal',prefs.personal?'✓ 只看自己':'只看自己',prefs.personal?'chip checked':'chip','只看自己');
 if(w.over){
  dock.innerHTML='<div class="controls">'+skip+btn('history','战绩','ib')+(s.settled?btn('home','返回主页','ib major'):btn('end','查看结局','ib major'))+'</div>';
 }else{
  const manual=!prefs.automatic&&w.stage==='orders';
  const flip=choiceSwitch();
  const heads='<div class="state"><b>第'+days[w.night]+'夜 · '+(w.stage==='orders'?'余 '+(2-w.turn)+' 次行动':w.stage==='vows'?'心愿':w.stage==='duel'&&w.night<7?'夜巡':'交锋')+'</b>'+flip+skip+btn('quit','放弃','chip quit','放弃对战并返回主页')+'</div>';
  let controls;
  if(manual){
   controls='<div class="choices">'+openActions.map(k=>{
    const enabled=available(w).includes(k),label=actions[k];
    const desc=k==='盟'?(w.candidate==null?'决战不可结盟':!enabled?'本夜已交涉':w.rules===4?(w.ally!=null?'支援或换盟':'选择盟友'):nm(w.candidate)):k==='攻'?(w.rules===4&&!w.attacks?'选择对手':nm(w.target)):k==='练'?(w.level>=4?'临战强化':'战力 +2'):w.rules>=4?'奇遇或陷阱':'搜寻线索';
    return '<button class="ib act" aria-label="'+label+'" data-a="order:'+k+'" '+(enabled?'':'disabled')+'>'+label+'<small>'+desc+'</small></button>'
   }).join('')+'</div>'
  }else{
   controls='<div class="controls">'+btn('speed',prefs.speed+'×','speed','播放速度 '+prefs.speed+' 倍')+ib('auto',auto?'pause':'auto',auto?'暂停':'自动播放')+btn('next',w.stage==='vows'?'聆听心愿':w.stage==='duel'&&w.night===7?'开始决战':'下一步','ib major')+'</div>'
  }
  dock.innerHTML=heads+controls
 }
 dock.querySelector('[data-a="personal"]').setAttribute('aria-pressed',String(prefs.personal));
 document.documentElement.style.setProperty('--dock',dock.offsetHeight+'px')
}
function pause(){clearTimeout(clock);if(auto){auto=false;dockView()}}
function schedule(){
 clearTimeout(clock);
 if(!auto||!s.war||s.war.over||modal.open||document.hidden)return;
 const e=s.war.log.filter(v=>!v.away).at(-1);
 clock=setTimeout(()=>{if(auto)step()},(e.type==='vows'||e.secret!=null?16500:['duel','counter'].includes(e.type)?7800:e.mem!=null?15500:['order','out','escape'].includes(e.type)?11000:6500)/prefs.speed)
}
function bottom(anim=true){
 requestAnimationFrame(()=>window.scrollTo({top:document.documentElement.scrollHeight,behavior:anim&&!matchMedia('(prefers-reduced-motion: reduce)').matches?'smooth':'instant'}))
}
function step(choice){
 const w=s.war;
 if(!w||w.over)return;
 if(w.stage==='orders'&&!prefs.automatic&&!available(w).includes(orderKind(choice))){pause();return}
 dismiss();
 const old=w.log.length,night=w.night,e=(w.rules>=3?advance:w.rules===2?nightfall.advance:classic.advance)(w,choice);
 story.insertAdjacentHTML('beforeend',w.log.slice(old).map(v=>entry(v,w)).join(''));
 if(w.over||(!prefs.automatic&&w.stage==='orders')){auto=false;clearTimeout(clock)}
 save();updateBoard();dockView();bottom();watchEnding();
 if(w.over)dismiss()
 else if(e.type==='duel')panel('duel',w);
 else if(night!==w.night)panel('night',w);
 tone(({duel:[392,494,587,784],counter:[494,587,784],loss:[349,294,220],win:[392,494],vows:[440,659,880]})[e.type]||[392],.29);schedule()
}
function fresh(){
 dismiss();pause();observer?.disconnect();story.replaceChildren();document.body.classList.remove('playing','personal');s.war=null;if(vault().pending!=null)deliverStar();else summon();dockView();updateBoard();window.scrollTo(0,0)
}
document.addEventListener('click',ev=>{
 const el=ev.target.closest('[data-a]');
 if(!el){if(ev.target===modal)modal.close();return}
 const [action,value]=el.dataset.a.split(':'),n=Number(value);
 switch(action){
  case 'dismiss':dismiss();break;
  case 'copy':copyGameLink();break;
  case 'return':modal.close();bottom();break;
  case 'legend':$('.bio .np').scrollIntoView({block:'start'});break;
  case 'lifetop':$('.bio .scrollarea').scrollTop=0;break;
  case 'farewell':farewell(s.id);break;
  case 'prize':celebrate(s.id);break;
  case 'gate':if(!s.war)gate();break;
  case 'pledge':confirmGrail();break;
  case 'consecrate':consecrate();break;
  case 'claim':if(!s.war&&vault().pending!=null){modal.close();deliverStar()}break;
  case 'specialBook':query='';filter=9;library();break;
  case 'reroll':if(!s.war){if(vault().pending!=null){deliverStar();break}summon();tone([440,554,659],.28)}break;
  case 'join':join();break;
  case 'mode':
   pause();prefs.automatic=!prefs.automatic;write(saveKey+'prefs',prefs);
   if(s.war)dockView();else el.outerHTML=choiceSwitch();
   $('[data-a="mode"]').focus({preventScroll:true});break;
  case 'personal':prefs.personal=!prefs.personal;write(saveKey+'prefs',prefs);document.body.classList.toggle('personal',prefs.personal);dockView();break;
  case 'order':chooseOrder(value);break;
  case 'aim':confirmOrder(value);break;
  case 'speed':prefs.speed=({1:2,2:4,4:1})[prefs.speed]||1;write(saveKey+'prefs',prefs);dockView();schedule();break;
  case 'next':pause();step();break;
  case 'auto':if(auto)pause();else if(!s.war.over){auto=true;step()}break;
  case 'medals':medalPage(value);break;
  case 'quit':
   if(s.war&&!s.war.over)pop('放弃本局？','<p>与'+nm(s.id)+'的契约将结束，本局无法恢复。不会记为失败，也不会增加战绩、成就或圣杯。已完成的对局不受影响。</p><div class="controls">'+btn('close','继续对战','ib major')+btn('abandon','放弃并返回主页','ib quit')+'</div>','retire');
   break;
  case 'abandon':
   if(overlay==='retire'&&modal.open&&s.war&&!s.war.over){modal.close();fresh()}
   break;
  case 'home':
   if(s.war?.over&&s.settled){if(modal.open)modal.close();fresh()}
   break;
  case 'end':bottom();watchEnding();break;
  case 'history':historyPage();if(notice||waiting.length)sync();break;
  case 'review':review(n);break;
  case 'hero':if(modal.open)gridTop=$('.scrollarea').scrollTop;profile(n);break;
  case 'book':query='';filter=-1;library();break;
  case 'bookback':library();$('.scrollarea').scrollTop=gridTop;break;
  case 'help':rules();break;
  case 'filter':filter=n;refreshCatalog();break;
  case 'close':modal.close();break;
  case 'sound':muted=!muted;write('seven-demo-v2muted',muted);nav();tone();break;
 }
});
modal.addEventListener('close',()=>{overlay='';showTrophyWhenReady()});
story.addEventListener('toggle',ev=>{if(ev.target.open)pause()},true);
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();else{watchEnding();showTrophyWhenReady();if(waiting.length||notice)sync()}});
document.addEventListener('wheel',e=>{if(e.deltaY<0)pause()},{passive:true});
let touchY;
document.addEventListener('touchstart',e=>touchY=e.touches[0].clientY,{passive:true});
document.addEventListener('touchmove',e=>{if(e.touches[0].clientY>touchY+9)pause()},{passive:true});
document.addEventListener('keydown',e=>{if(modal.open)return;if(['PageUp','ArrowUp','Home'].includes(e.key))pause()});
window.addEventListener('online',()=>sync(true));
function validSave(data){
 return Number.isInteger(data?.id)&&data.id>=0&&data.id<heroes.length&&(data.id<210||vault().ids.includes(data.id))&&
  (data.war===null||(data.war?.id===data.id&&Array.isArray(data.war.log)&&data.war.states?.[data.id]&&Array.isArray(data.war.ids)))
}
function resume(data){
 pause();dismiss();observer?.disconnect();
 s=data;
 if(s.war)launch(false);
 else{
  story.replaceChildren();document.body.classList.remove('playing','personal');
  summon(data.id,true);dockView();updateBoard();window.scrollTo(0,0)
 }
}
function otherTab(){
 const disk=read(ownerKey('now'),null);
 if(!validSave(disk)||JSON.stringify(disk)===JSON.stringify(s))return;
 if(modal.open)modal.close();
 resume(disk);flash('已载入另一个标签页的最新进度。')
}
window.addEventListener('storage',ev=>{
 if(ev.key===visitKey){
  if(!s.war)summon(s.id,true);
  if(modal.open&&['offering','altar'].includes(overlay))gate();
  syncUI()
 }
 if(ev.key===ownerKey('archive')){ledger=read(ev.key,[]);syncUI()}
 if(ev.key===ownerKey('now'))otherTab();
 if(ev.key===ownerKey('queue'))waiting=read(ev.key,[]);

});
window.addEventListener('pageshow',ev=>{if(ev.persisted)otherTab()});
if('scrollRestoration' in history)history.scrollRestoration='manual';
function boot(){
 // Archived games stay separate from the single unfinished game. A guest
 // never reads the last signed-in user's records, even on a shared device.
 ledger=read(ownerKey('archive'),[]);
 waiting=account?read(ownerKey('queue'),[]):[];
 let saved=read(ownerKey('now'),null);
 if(!offline&&!account&&!saved){
  // Import only old unassigned saves left when an earlier page had no connection.
  const pending=t=>read(saveKey+':pending:'+t,null);
  if(validSave(pending('now'))){
   saved=pending('now');
   mergeRecords([...(pending('archive')||[]),...(pending('queue')||[])]);
   remember(ownerKey('now'),saved)
  }
 }
 started=true;nav();
 if(vault().pending!=null&&!saved?.war){
  summon(saved?.id??0,true);deliverStar()
 }else if(validSave(saved)){
  resume(saved);
  if(s.war&&!s.war.over)flash('已接续'+nm(s.id)+'的第'+days[s.war.night]+'夜。')
 }else summon();
 if(account)sync(true)
}
boot();
