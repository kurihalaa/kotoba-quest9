/* ことばクエスト アプリ本体
 * 問題データは questions.js、ふりがなの辞書は furigana.js にあります。 */
const CATI={proverb:0,idiom:1,yoji:2};
const D=(window.QUESTIONS||[]).map(x=>({id:x.id,t:x.term,c:CATI[x.category],s:x.stage,k:x.type==='similar'?1:x.type==='opposite'?2:0,q:x.question,o:x.choices,a:x.answer-1,n:x.reasons,e:x.explanation,f:x.answerMeaning,x:x.example||''}));
const note=(q,k)=>q.n[k];
const T=s=>rb(s);

const PIC=['<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M24 12c-4-3-10-4-16-3v27c6-1 12 0 16 3 4-3 10-4 16-3V9c-6-1-12 0-16 3z"/><path d="M24 12v27"/><path d="M13 17h6M13 23h6M29 17h6M29 23h6"/></svg>','<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M9 37l2-8L29 11l8 8-18 18z"/><path d="M25 15l8 8"/><path d="M9 37l8-2"/><path d="M24 42h16"/></svg>','<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><rect x="8" y="8" width="32" height="32" rx="3"/><path d="M24 8v32M8 24h32"/><path d="M8 8l32 32M40 8L8 40" stroke-dasharray="2 5"/></svg>'].map((s,i)=>`<span class="pic p${i}">${s}</span>`);
const CATS=[['ことわざ',PIC[0]],['慣用句',PIC[1]],['四字熟語',PIC[2]]];
const $=document.getElementById('app'),K='kokugo-quest-v1';
let S={xp:0,clear:[0,0,0],wrong:[],log:{},streak:0,last:'',cs:[[0,0],[0,0],[0,0]]};
try{const v=JSON.parse(localStorage.getItem(K));if(v)S=Object.assign(S,v)}catch(e){}
S.seen=S.seen||{};S.wrong=S.wrong.filter(i=>D[i]&&D[i].k!=2);if(S.v!=2){S.clear=S.clear.map(x=>Math.min(x,3));S.v=2}
const save=()=>{try{localStorage.setItem(K,JSON.stringify(S))}catch(e){}};
const day=(d=new Date())=>d.toLocaleDateString('sv');
const LVMAX=999,lv=()=>Math.min(LVMAX,Math.floor(S.xp/50)+1);
const shuf=a=>a.map(x=>[Math.random(),x]).sort((p,q)=>p[0]-q[0]).map(p=>p[1]);
const dd=a=>{const u=new Set(),r=[];for(const i of a){const q=D[i],ks=q.k?[q.t,q.o[q.a]]:[q.t];if(ks.some(x=>u.has(x)))continue;ks.forEach(x=>u.add(x));r.push(i)}return r};
const mix=a=>{const K=shuf(a.filter(i=>D[i].k)),R=shuf(a.filter(i=>!D[i].k));return K.slice(0,6).concat(R,K.slice(6))};
const BS={};
const stg=c=>BS[c]||(BS[c]=(()=>{const A=D.map((q,i)=>i).filter(i=>D[i].c==c&&D[i].k!=2).sort((x,y)=>D[x].s-D[y].s||x-y);
  const K=A.filter(i=>D[i].k),R=A.filter(i=>!D[i].k),n=Math.floor(A.length/10),out=[];
  for(let j=0;j<n;j++){const kc=Math.round((j+1)*K.length/n)-Math.round(j*K.length/n),ch=[],u=new Set();
    const take=(P,m)=>{for(let x=0;x<P.length&&m>0;){const i=P[x],q=D[i],ks=q.k?[q.t,q.o[q.a]]:[q.t];if(ks.some(y=>u.has(y))){x++;continue}ks.forEach(y=>u.add(y));ch.push(i);P.splice(x,1);m--}};
    take(K,kc);take(R,10-ch.length);take(K,10-ch.length);take(R,10-ch.length);
    if(ch.length<10)break;
    out.push({ids:ch,lv:Math.max(1,Math.min(5,Math.round(ch.reduce((t,i)=>t+D[i].s,0)/10)))})}
  return out})());
const NS=c=>stg(c).length;
const ids=(c,s)=>{const g=stg(c)[s-1],r=g?g.ids.slice():[];r.sn=[];return r};
let Q=null;
const SIM={馬の耳に念仏:'ぬかに釘',ぬかに釘:'馬の耳に念仏',手を焼く:'骨が折れる',骨が折れる:'手を焼く'};
function mk(id){const q=D[id];if(q.k)return q;const w=shuf([0,1,2,3].filter(i=>i!=q.a))[0],used=[q.o[q.a],q.o[w]],P=[];shuf(D.filter(x=>!x.k&&x.c==q.c&&x.t!=q.t&&SIM[q.t]!=x.t)).forEach(x=>{const m=x.o[x.a];if(P.length<2&&used.indexOf(m)<0){used.push(m);P.push(x)}});return {c:q.c,t:q.t,q:q.q,a:0,o:[q.o[q.a]].concat(P.map(x=>x.o[x.a]),[q.o[w]]),n:[q.n[q.a]].concat(P.map(x=>`これは「${x.t}」の意味です。「${q.t}」とはちがいます。`),[q.n[w]])}}

const CHK="<svg viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='4' stroke-linecap='round' stroke-linejoin='round'><path d='M5 12l5 5 9-10'/></svg>";
const LOCK="<svg viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2.6' stroke-linecap='round' stroke-linejoin='round'><rect x='5' y='11' width='14' height='9' rx='2'/><path d='M8 11V8a4 4 0 018 0v3'/></svg>";
const STN=['基礎','標準','発展','応用','難関','総合テスト'];
function logo(){const cs=['#ffd23f','#ff9ecb','#8fdcff','#9ff0cf','#ffd23f','#ffb26b','#c9b6ff'],rs=[-6,4,-3,5,-5,3,-4];return `<div class="logo" role="img" aria-label="ことばクエスト">${[...'ことばクエスト'].map((ch,i)=>`<i style="background:${cs[i]};--r:${rs[i]}deg;animation-delay:${(i*.12).toFixed(2)}s">${ch}</i>`).join('')}</div><div class="logo-sub">中学受験 国語の冒険</div>`}
function goBtn(cont,nt){const nx=nt?'つぎは「'+CATS[nt.c][0]+' ステージ'+nt.s+'」':'ぜんぶクリア! ふくしゅうに挑戦';
  if(S.wrong.length>=10)return `<button class="go rv" onclick="startReview()"><span class="go-t">先に復習にちょうせん!</span><span class="go-s">復習リストに${S.wrong.length}問たまっているよ</span></button><button class="btn sub" onclick="goNext()">つづきから学習する(${nx})</button>`;
  return `<button class="go" onclick="goNext()"><span class="go-t">${cont?'つづきから学習する':'今日の冒険をはじめる'}</span><span class="go-s">${nx}</span></button>`}
function nextTarget(){const c0=(S.cont&&S.cont.c>=0)?S.cont.c:0;for(let k=0;k<3;k++){const c=(c0+k)%3;if(S.clear[c]<NS(c))return{c:c,s:S.clear[c]+1}}return null}
function goNext(){const t=nextTarget();if(t)start(t.c,t.s);else if(S.wrong.length)startReview();else start(0,6)}
/* ===== 進捗の自動送信(Googleフォーム) : config.js に事前入力URLを貼ると有効になります ===== */
const KQ=(()=>{try{if(!window.KQ_PREFILL)return null;const u=new URL(window.KQ_PREFILL),m={};u.searchParams.forEach((v,k)=>{if(k.indexOf('entry.')==0)m[v]=k});return{url:u.origin+u.pathname.replace('viewform','formResponse'),m}}catch(e){return null}})();
let kqBusy=false;
function send(ev,detail){
  if(!KQ||!S.name)return;const t=S.log[day()]||{n:0};
  S.q=S.q||[];S.q.push({name:S.name,ev:ev,detail:detail||'',prog:CATS.map((c,i)=>c[0]+S.clear[i]+'/'+NS(i)).join(' '),lvxp:'Lv'+lv()+' / '+S.xp+'XP',today:t.n+'問'});
  if(S.q.length>60)S.q=S.q.slice(-60);save();flush();
}
function flush(){
  if(!KQ||kqBusy||!S.q||!S.q.length||typeof fetch==='undefined')return;
  kqBusy=true;const r=S.q[0],b=new URLSearchParams();
  Object.keys(KQ.m).forEach(k=>{if(r[k]!==undefined)b.append(KQ.m[k],r[k])});
  fetch(KQ.url,{method:'POST',mode:'no-cors',body:b}).then(()=>{S.q.shift();save();kqBusy=false;flush()}).catch(()=>{kqBusy=false});
}
function setName(){const v=(document.getElementById('nm').value||'').trim().slice(0,20);if(!v)return;const first=!S.name;S.name=v;save();send(first?'名前登録':'名前変更','');home()}
function nameCard(){if(!KQ)return'';return S.name?`<div class="card"><div class="row"><span class="note">なまえ: <b>${S.name.replace(/[<>&]/g,'')}</b></span><button class="btn sub" style="flex:none;width:auto;margin:0;white-space:nowrap;padding:6px 14px" onclick="S.name='';save();home()">へんこう</button></div></div>`:`<div class="card"><b>なまえを入れてね</b><div class="note">先生に進み具合が届くよ(ニックネームでOK)</div><div class="row" style="margin-top:8px;gap:8px"><input id="nm" maxlength="20" placeholder="なまえ" style="flex:1 1 0;min-width:0;box-sizing:border-box;padding:10px;border:3px solid #1b1f4b;border-radius:12px;font-size:16px;font-family:inherit"><button class="btn mint" style="flex:none;width:auto;margin:0;white-space:nowrap;padding:10px 16px" onclick="setName()">保存</button></div></div>`}
window.addEventListener&&window.addEventListener('online',()=>flush());
/* ===== みんなのランキング(スプレッドシートを「ウェブに公開」したCSVを読む) ===== */
let RK=null;try{RK=JSON.parse(localStorage.getItem('kq-rank')||'null')}catch(e){}
function csvRows(t){const R=[];let r=[],f='',q=false;for(let i=0;i<t.length;i++){const c=t[i];if(q){if(c=='"'){if(t[i+1]=='"'){f+='"';i++}else q=false}else f+=c}else if(c=='"')q=true;else if(c==','){r.push(f);f=''}else if(c=='\n'){r.push(f);R.push(r);r=[];f=''}else if(c!='\r')f+=c}if(f||r.length){r.push(f);R.push(r)}return R}
function calcRank(t){const R=csvRows(t);if(R.length<2)return [];const h=R[0],ni=h.indexOf('名前')>=0?h.indexOf('名前'):1,li=h.indexOf('レベル')>=0?h.indexOf('レベル'):5,m={};
  R.slice(1).forEach(r=>{const n=(r[ni]||'').trim(),x=/Lv\s*(\d+)\s*\/\s*(\d+)\s*XP/.exec(r[li]||'');if(n&&x)m[n]={n:n,lv:+x[1],xp:+x[2]}});
  return Object.keys(m).map(k=>m[k]).sort((a,b)=>b.xp-a.xp||b.lv-a.lv).slice(0,3).map(o=>({n:o.n,lv:o.lv}))}
function rankHtml(){if(!window.KQ_RANK_CSV||!RK||!RK.length)return'';const esc=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),cl=['#ffd23f','#d9dee8','#ffb26b'];
  return `<div class="card"><b>みんなのランキング</b><div class="note">レベルが高い人 トップ3</div>${RK.map((o,i)=>`<div class="row" style="margin-top:8px"><span style="flex:none;width:32px;height:32px;border-radius:50%;background:${cl[i]};border:3px solid #1b1f4b;font-weight:900;display:flex;align-items:center;justify-content:center">${i+1}</span><b style="flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;text-align:left;padding-left:8px">${esc(o.n)}</b><span style="flex:none;font-weight:900">Lv.${o.lv}</span></div>`).join('')}</div>`}
let rkAt=0;
function loadRank(){if(!window.KQ_RANK_CSV||typeof fetch==='undefined'||Date.now()-rkAt<18e4)return;rkAt=Date.now();const u=window.KQ_RANK_CSV;
  fetch(u+(u.indexOf('?')<0?'?':'&')+'t='+Date.now()).then(r=>r.text()).then(t=>{RK=calcRank(t);try{localStorage.setItem('kq-rank',JSON.stringify(RK))}catch(e){}const el=document.getElementById('rk');if(el)el.innerHTML=rankHtml()}).catch(()=>{rkAt=0})}
const GOALS=[5,10,20,30,50,75,100,150,200,300,400,500,700,999];
function nextCard(){const L=lv(),g=GOALS.find(x=>x>L);
  if(!g)return `<div class="card mission"><div class="row"><b>NEXT</b><span class="pill">Lv.${L} MAX</span></div><div class="note">レベルMAX! ぜんぶ達成したよ。おめでとう!</div></div>`;
  const pv=[1].concat(GOALS).filter(x=>x<=L).pop(),xa=x=>(x-1)*50,p=Math.max(0,Math.min(100,(S.xp-xa(pv))/(xa(g)-xa(pv))*100)),left=xa(g)-S.xp;
  return `<div class="card mission"><div class="row"><b>NEXT</b><span class="pill">Lv.${L} → Lv.${g}</span></div>
  <div style="position:relative;margin-top:26px"><span style="position:absolute;bottom:20px;left:clamp(34px,${p}%,calc(100% - 34px));transform:translateX(-50%);background:#ff4f6d;color:#fff;border:2px solid #1b1f4b;border-radius:10px;padding:1px 8px;font-size:12px;font-weight:900;white-space:nowrap">いま Lv.${L}</span>
  <div class="bar"><i style="width:${p}%"></i></div></div>
  <div class="row" style="margin-top:4px"><span class="note">Lv.${pv}</span><span class="note"><b>目標 Lv.${g}</b></span></div>
  <div class="note">あと ${g-L} レベル(あと ${left}XP)。正解すると10XPもらえるよ</div></div>`}
function home(){
  flush();loadRank();
  if(Q&&Q.t)clearInterval(Q.t);
  const t=S.log[day()]||{n:0,ok:0,xp:0},p=Math.min(100,t.n/30*100),r=lv()>=LVMAX?100:S.xp%50*2,nt=nextTarget(),cont=S.xp>0||!!S.last;
  $.innerHTML=`<div class="hero-card">${logo()}
  <div class="hero-row"><div class="mini">${hero(true)}</div><div class="hero-say">${S.wrong.length>=10?'復習リストがたまってるよ! 先にやっつけよう!':cont?'おかえり! つづきをやろう!':'さあ、ことばの冒険に出かけよう!'}</div></div>
  ${goBtn(cont,nt)}</div>
  <div class="stats"><div class="stat s-lv"><small>レベル</small><b>${lv()}</b></div>
  <div class="stat s-xp"><small>経験値</small><b>${S.xp}<i>XP</i></b><div class="bar mini-bar"><i style="width:${r}%"></i></div><em>${lv()>=LVMAX?'レベルMAX!':'あと'+(50-S.xp%50)+'XPでレベルアップ'}</em></div></div>
  ${nextCard()}
  <h2>単元をえらぶ</h2>${CATS.map((c,i)=>`<button class="cat" onclick="stages(${i})"><span class="emo">${c[1]}</span><span class="cat-b"><b>${c[0]}</b><div class="bar" style="margin:6px 0"><i style="width:${Math.min(100,S.clear[i]/NS(i)*100)}%"></i></div><span class="note">クリア ${S.clear[i]} / ${NS(i)} ステージ</span></span></button>`).join('')}
  ${weakCard()}
  ${nameCard()}
  <div id="rk">${rankHtml()}</div>
  <div class="grid2"><button class="btn mint" onclick="startReview()">復習する(${S.wrong.length}問)</button><button class="btn sky" onclick="record()">学習きろく</button><button class="btn pink" onclick="rtest(true)">復習テストを印刷</button><button class="btn sub" onclick="bk()">バックアップ</button></div>${S.rt?'<button class="btn sub" onclick="rtest()">前回の復習テストをひらく</button>':''}`;
}
function stages(c){const done=S.clear[c];
  $.innerHTML=`<button class="back" onclick="home()">← もどる</button><h1 class="ttl2">${CATS[c][1]} ${CATS[c][0]}</h1><div class="note">10問中8問せいかいでクリア!</div>`+stg(c).map((g,i)=>{const x=STN[g.lv-1];
    const st=i+1,dn=done>=st,lk=done<st-1,state=dn?'done':lk?'lock':'open',lab=dn?'クリア済み':lk?'ロック中':'挑戦できる!';
    return `<button class="node ${state}" ${lk?'disabled':`onclick="start(${c},${st})"`}><span class="c">${dn?CHK:lk?LOCK:st}</span><span class="nb"><b>ステージ${st}:${x}</b><span class="note">${ids(c,st).length}問</span></span><span class="tag ${state}">${lab}</span></button>`}).join('');
}

const WEAK="<svg viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2.4' stroke-linecap='round'><circle cx='12' cy='12' r='9'/><circle cx='12' cy='12' r='5'/><circle cx='12' cy='12' r='1.2' fill='currentColor'/></svg>";
function ewList(){const wc=Object.keys(S.wc||{}).map(Number).filter(i=>S.wc[i]>0);S.ew=Array.from(new Set((S.ew||[]).concat(S.wrong,wc))).filter(i=>D[i]&&D[i].k!=2);return S.ew}
function startWeak(){const w=dd(shuf(ewList()).sort((x,y)=>((S.wc||{})[y]||1)-((S.wc||{})[x]||1)));if(!w.length)return;Q={list:w.slice(0,10),i:0,ok:0,xp:0,c:-1,s:0,rev:true,weak:true,lv0:lv()};ask()}
function weakCard(){const w=ewList(),n=w.length,dn=w.filter(i=>!S.wrong.includes(i)).length;
  return n?`<h2>弱点克服</h2><button class="node open weak" onclick="startWeak()"><span class="c">${WEAK}</span><span class="nb"><b>弱点こくふくチャレンジ</b><span class="note">復習リストに入った問題から、まちがいが多い順に10問</span><span class="bar mini-bar" style="display:block"><i style="width:${(dn/n*100).toFixed(0)}%"></i></span><span class="note">対象 ${n}問(いま復習リストにあるのは ${S.wrong.length}問)</span><span class="note">こくふく済み ${dn}問</span></span><span class="tag open">挑戦!</span></button>`
  :`<h2>弱点克服</h2><div class="node lock weak"><span class="c">${WEAK}</span><span class="nb"><b>弱点こくふくチャレンジ</b><span class="note">まちがえた問題がたまると遊べるよ</span></span><span class="tag lock">ロック中</span></div>`}
function start(c,s){const l=ids(c,s);S.seen=S.seen||{};S.seen[c+'-'+s]=(l.sn||[]).concat(l);S.cont={c,s};save();Q={list:shuf(l),i:0,ok:0,xp:0,c,s,rev:false,lv0:lv()};ask()}
function startReview(){if(!S.wrong.length){document.querySelector('.btn').insertAdjacentHTML('afterend','<div class="note">復習する問題はありません。すばらしい!</div>');return}Q={list:shuf(S.wrong.slice()),i:0,ok:0,xp:0,c:-1,s:0,rev:true,lv0:lv()};ask()}

function ask(){
  window.scrollTo(0,0);const id=Q.list[Q.i],q=mk(id);Q.id=id;Q.cur=q;Q.ord=shuf([0,1,2,3]);Q.done=false;
  $.innerHTML=`<div class="row"><button class="back" onclick="home()">× やめる</button>${Q.weak?'<span class="pill">まちがい '+((S.wc&&S.wc[id])||1)+'回</span>':''}<span class="note">${Q.i+1} / ${Q.list.length}</span></div><div class="bar"><i id="pg" style="width:${Q.i/Q.list.length*100}%"></i></div>
  <div class="row" style="margin:10px 0"><span class="pill" id="tm">⏱ 20</span><div class="bar" style="flex:1"><i id="tb" style="width:100%;background:var(--g);transition:width 1s linear"></i></div></div>
  <div class="q">${T(q.q)}</div>
  ${Q.ord.map((k,j)=>`<button class="opt" id="o${j}" onclick="pick(${j})"><span class="ab">${'ABCD'[j]}</span><span class="ot">${T(q.o[k])}</span></button>`).join('')}<div id="fb"></div>`;
  tick();
}

function tick(){clearInterval(Q.t);Q.left=20;upd();Q.t=setInterval(()=>{if(Q.done){clearInterval(Q.t);return}Q.left--;upd();if(Q.left<=0){clearInterval(Q.t);pick(-1)}},1000)}
function upd(){const a=document.getElementById('tm'),b=document.getElementById('tb');if(a)a.innerHTML='⏱ <ruby>残<rt>のこ</rt></ruby>り '+Q.left+' <ruby>秒<rt>びょう</rt></ruby>';if(b){b.style.width=(Q.left/20*100)+'%';b.style.background=Q.left>=10?'var(--g)':Q.left>=5?'var(--y)':'var(--r)'}}

function burst(el){if(typeof matchMedia!=='undefined'&&matchMedia('(prefers-reduced-motion: reduce)').matches)return;let h='';for(let i=0;i<14;i++){const a=i/14*6.283,d=60+Math.random()*50;h+=`<i class="bst" style="--dx:${Math.cos(a)*d|0}px;--dy:${Math.sin(a)*d|0}px;background:${CFC[i%7]};animation-delay:${(Math.random()*.15).toFixed(2)}s"></i>`}el.insertAdjacentHTML('afterbegin',`<div class="bw">${h}</div>`)}
function pick(j){
  if(Q.done)return;Q.done=true;clearInterval(Q.t);
  const q=Q.cur,k=Q.ord[j],ok=k==q.a,g=Q.ord.indexOf(q.a),to=j<0;
  document.getElementById('o'+g).classList.add('ok');if(!ok&&!to)document.getElementById('o'+j).classList.add('ng');
  Q.ord.forEach((kk,jj)=>{document.getElementById('o'+jj).querySelector('.ot').insertAdjacentHTML('beforeend',`<div class="note">${kk==q.a?'⭕ ':'✖ '}${T(note(q,kk))}</div>`)});
  const t=S.log[day()]||(S.log[day()]={n:0,ok:0,xp:0});t.n++;
  const cc=q.c;S.cs[cc][0]++;if(ok)S.cs[cc][1]++;
  if(ok){Q.ok++;Q.xp+=10;t.ok++;t.xp+=10;S.xp+=10;S.wrong=S.wrong.filter(x=>x!=Q.id)}
  else{if(!S.wrong.includes(Q.id))S.wrong.push(Q.id);S.ew=S.ew||[];if(!S.ew.includes(Q.id))S.ew.push(Q.id);S.wc=S.wc||{};S.wc[Q.id]=(S.wc[Q.id]||0)+1}
  save();
  const last=Q.i==Q.list.length-1,ex=D[Q.id].x;
  document.getElementById('pg').style.width=((Q.i+1)/Q.list.length*100)+'%';
  document.getElementById('fb').innerHTML=`<div class="fbk ${ok?'good':'miss'}"><div class="fbh">${ok?'<span class="mini">'+hero(true)+'</span>':''}<div><div class="fbt">${ok?'せいかい!':to?'時間切れ… おしい!':'おしい! ここを覚えよう!'}</div><span class="xpb">獲得 ${ok?'+10':'0'} XP</span></div></div>
  <div class="fbs"><b>正しい答え</b>${T(q.o[q.a])}</div>
  ${ex?`<div class="fbs ex"><b>例文</b>${T(ex)}</div>`:''}
  <button type="button" class="btn" id="nx">${last?'結果を見る':'つぎの問題へ'}</button></div>`;
  document.getElementById('nx').addEventListener('click',()=>{if(last)finish();else{Q.i++;ask()}});
  if(ok)burst(document.querySelector('.fbk'));
  document.getElementById('fb').scrollIntoView({block:'nearest'});
}

const STAR="<svg viewBox='0 0 24 24'><path d='M12 2l3 6.5 7 .9-5.2 4.8 1.4 7-6.2-3.5-6.2 3.5 1.4-7L2 9.4l7-.9z' stroke-linejoin='round'/></svg>";
const CFC=['#ff4f6d','#ffd23f','#1fd18b','#3b8bff','#ff6fb5','#8b5cf6','#ff8a1f'];
function confetti(n){let h='';for(let i=0;i<n;i++){const w=6+Math.random()*8;h+=`<i class='cf' style='left:${(Math.random()*100).toFixed(1)}%;width:${w.toFixed(1)}px;height:${(w*1.5).toFixed(1)}px;background:${CFC[i%7]};border-radius:${Math.random()>.5?'50%':'2px'};animation-duration:${(2.6+Math.random()*2.4).toFixed(2)}s;animation-delay:${(Math.random()*1.6).toFixed(2)}s'></i>`}return `<div class='cfw'>${h}</div>`}
function hero(g){const k='#1b1f4b',e=g?"<path d='M48 46q4-6 8 0M64 46q4-6 8 0' stroke='"+k+"' stroke-width='3.5' fill='none' stroke-linecap='round'/>":"<circle cx='52' cy='46' r='3.5' fill='"+k+"'/><circle cx='68' cy='46' r='3.5' fill='"+k+"'/>",m=g?"<path d='M50 56q10 14 20 0z' fill='#ff4f6d' stroke='"+k+"' stroke-width='3' stroke-linejoin='round'/>":"<path d='M52 58q8 6 16 0' stroke='"+k+"' stroke-width='3.5' fill='none' stroke-linecap='round'/>";
return "<svg viewBox='0 0 120 150' width='160' height='190' class='"+(g?'':'calm')+"'><g class='jmp'>"
+"<path d='M40 72L30 128Q60 140 90 128L80 72z' fill='#ff8a3d' stroke='"+k+"' stroke-width='4' stroke-linejoin='round'/>"
+"<path d='M50 108v24M70 108v24' stroke='"+k+"' stroke-width='8' stroke-linecap='round'/><path d='M44 134h14M64 134h14' stroke='#7a4a2a' stroke-width='8' stroke-linecap='round'/>"
+"<rect x='38' y='70' width='44' height='42' rx='14' fill='#3fbf7f' stroke='"+k+"' stroke-width='4'/><rect x='38' y='94' width='44' height='8' fill='#ffd23f' stroke='"+k+"' stroke-width='3'/><rect x='54' y='92' width='12' height='12' rx='3' fill='#fff3b0' stroke='"+k+"' stroke-width='3'/>"
+"<g class='armL'><path d='M42 78L20 50' stroke='"+k+"' stroke-width='8' stroke-linecap='round'/><circle cx='15' cy='46' r='12' fill='#4aa8ff' stroke='"+k+"' stroke-width='4'/><path d='M15 38v16M7 46h16' stroke='#fff' stroke-width='3.5' stroke-linecap='round'/></g>"
+"<g class='armR'><path d='M78 78L100 50' stroke='"+k+"' stroke-width='8' stroke-linecap='round'/><path d='M104 44L112 10' stroke='"+k+"' stroke-width='9' stroke-linecap='round'/><path d='M104 44L112 10' stroke='#e8f1ff' stroke-width='4' stroke-linecap='round'/><path d='M96 40l16 6' stroke='#ffd23f' stroke-width='5' stroke-linecap='round'/><circle cx='102' cy='46' r='7' fill='#ffd9b0' stroke='"+k+"' stroke-width='3'/></g>"
+"<circle cx='60' cy='46' r='26' fill='#ffd9b0' stroke='"+k+"' stroke-width='4'/>"
+"<path d='M34 44c-3-22 14-32 27-32s30 10 26 32c-6-4-12-10-14-14-8 8-22 12-39 14z' fill='#7a4a2a' stroke='"+k+"' stroke-width='3' stroke-linejoin='round'/>"
+"<path d='M34 38Q60 28 86 38' stroke='"+k+"' stroke-width='11' fill='none' stroke-linecap='round'/><path d='M34 38Q60 28 86 38' stroke='#ff4f6d' stroke-width='6' fill='none' stroke-linecap='round'/><path d='M86 38l14-6-3 12z' fill='#ff4f6d' stroke='"+k+"' stroke-width='3' stroke-linejoin='round'/>"
+e+m+"<circle cx='44' cy='55' r='4' fill='#ff9ecb' opacity='.85'/><circle cx='76' cy='55' r='4' fill='#ff9ecb' opacity='.85'/></g></svg>"}
function finish(){
  window.scrollTo(0,0);
  const n=Q.list.length,pass=Q.ok>=Math.ceil(n*0.8);let msg='';
  if(!Q.rev&&pass&&S.clear[Q.c]<Q.s){S.clear[Q.c]=Q.s;msg='🎊 ステージクリア! 次のステージが開いたよ'}
  else if(!Q.rev&&!pass)msg='8問せいかいでステージクリア! もう一度チャレンジしよう。間違えた問題は復習リストに入ったよ';
  const td=day(),y=day(new Date(Date.now()-864e5));
  if(S.last!=td){S.streak=S.last==y?S.streak+1:1;S.last=td}
  save();
  const cleared=msg.indexOf('次のステージ')>=0,good=pass||Q.rev,star=!good?0:Q.ok==n?3:Q.ok>=n-1?2:1,up=!!Q.lv0&&lv()>Q.lv0;{const evn=cleared?'ステージクリア':Q.weak?'弱点チャレンジ':Q.rev?'復習':pass?'ステージ再挑戦':'ステージ未クリア';if(evn)send(evn,(Q.rev?(Q.weak?'弱点チャレンジ':'復習'):CATS[Q.c][0]+' ステージ'+Q.s)+' '+Q.ok+'/'+n+'問'+(pass?' 合格':''))}
  const ttl=cleared?'STAGE CLEAR!':Q.rev?'GOOD JOB!':pass?'NICE!':'TRY AGAIN!',sub=cleared?CATS[Q.c][0]+' ステージ'+Q.s+'をクリア!':Q.weak?'弱点こくふくチャレンジ、おつかれさま!':Q.rev?'復習おつかれさま!':pass?'もう一度クリアしたよ!':'あと少し! もう一回やってみよう';
  $.innerHTML=(good?confetti(cleared?80:36):'')+`<div class='rs'><div class='clr${good?'':' tr'}'>${ttl}</div><div class='subt'>${sub}</div><div class='stars'>${[1,2,3].map(i=>`<span class='stp${i<=star?' on':''}' style='animation-delay:${(.4+i*.35).toFixed(2)}s'>${STAR}</span>`).join('')}</div><div class='hero'>${good?"<i class='rg'></i><i class='rg r2'></i><i class='rg r3'></i><i class='spk s1'></i><i class='spk s2'></i><i class='spk s3'></i><i class='spk s4'></i>":''}${hero(good)}</div>${up?`<div class='lvup'>LEVEL UP! Lv.${lv()}</div>`:''}<h1 style="text-align:center">${Q.ok} / ${n} 問せいかい</h1>
  <div class="card" style="text-align:center">もらった <b>${Q.xp} XP</b> ・ レベル ${lv()}<div class="note">${msg}</div></div>
  <button class="btn" onclick="home()">ホームへ</button>`;
}
function record(){
  const t=S.log[day()]||{n:0,ok:0,xp:0},days=Object.keys(S.log).sort().slice(-7).reverse();
  const pc=(a)=>a[0]?Math.round(a[1]/a[0]*100)+'%':'-';
  const weak=CATS.map((c,i)=>[c[0],S.cs[i]]).filter(x=>x[1][0]>=3).sort((a,b)=>a[1][1]/a[1][0]-b[1][1]/b[1][0])[0];
  $.innerHTML=`<button class="back" onclick="home()">← もどる</button><h1>学習きろく</h1>
  <div class="card"><b>今日</b><div>${t.n}問 / 正答率 ${t.n?Math.round(t.ok/t.n*100):0}% / ${t.xp}XP</div></div>
  <div class="card"><b>単元ごとの正答率</b>${CATS.map((c,i)=>`<div class="row"><span>${c[0]}</span><span>${pc(S.cs[i])}(${S.cs[i][0]}問)</span></div>`).join('')}<div class="note">${weak?'苦手: '+weak[0]:'3問以上解くと苦手が表示されます'}</div></div>
  <div class="card"><b>最近の学習日</b>${days.length?days.map(d=>`<div class="row"><span>${d}</span><span>${S.log[d].n}問 ${S.log[d].xp}XP</span></div>`).join(''):'<div class="note">まだ記録がありません</div>'}</div>
  <div class="card"><b>復習リスト(${S.wrong.length}問)</b>${S.wrong.map(i=>`<div class="note">・${T(D[i].t)}</div>`).join('')}</div>`;
}
function bk(){const c=btoa(unescape(encodeURIComponent(JSON.stringify(S))));
  $.innerHTML=`<button class="back" onclick="home()">← もどる</button><h1>きろくのバックアップ</h1>
  <div class="card"><b>① きろくコードをコピー</b><div class="note">メモやメッセージに保存しておくと、端末が変わっても復元できます。</div><textarea id="bc" readonly rows="4">${c}</textarea><button class="btn" onclick="cp()">コピーする</button></div>
  <div class="card"><b>② きろくを復元</b><textarea id="bi" rows="4" placeholder="ここにコードを貼り付け"></textarea><button class="btn sub" onclick="rs()">復元する</button></div><div id="bm" class="note"></div>`}
function cp(){const t=document.getElementById('bc');t.select();let ok=false;try{ok=document.execCommand('copy')}catch(e){}
  if(!ok&&navigator.clipboard)navigator.clipboard.writeText(t.value).then(()=>{ok=true}).catch(()=>{});
  document.getElementById('bm').textContent='コピーしました。うまくいかない時は、コードを長押ししてコピーしてください。'}
function rs(){const m=document.getElementById('bm');try{const v=JSON.parse(decodeURIComponent(escape(atob(document.getElementById('bi').value.trim()))));if(typeof v.xp!='number'||!Array.isArray(v.clear))throw 0;S=Object.assign(S,v);S.v=2;save();m.textContent='復元しました!ホームにもどります。';setTimeout(home,1200)}catch(e){m.textContent='コードが正しくありません。もう一度確かめてください。'}}
function qh(q){return '「'+rb(q.t)+'」'+(q.k?'と似た意味の'+CATS[q.c][0]+'を選びなさい。':'の意味として正しいものを選びなさい。')}
function rtest(nw){
  if(!nw&&S.rt){rtSheet(S.rt);return}
  const A=D.map((q,i)=>i).filter(i=>D[i].k!=2);
  const W=dd(shuf(S.wrong.filter(i=>D[i]&&D[i].k!=2)));
  let L=W.length>=21?W.slice(0,20):W.slice();
  if(L.length<20)L=dd(L.concat(shuf(A))).slice(0,20);
  L=shuf(L);
  const items=L.map(id=>{const q=mk(id),od=shuf([0,1,2,3]);return{t:q.t,k:q.k||0,c:q.c,o:od.map(i=>q.o[i]),a:od.indexOf(q.a)}});
  S.rt={d:new Date().toLocaleDateString('ja-JP'),w:Math.min(W.length,20),items:items};save();rtSheet(S.rt)
}
function rtSheet(r){
  $.innerHTML=`<div class="noprint"><button class="back" onclick="home()">← もどる</button><h1>復習テスト</h1><div class="note">間違えた問題が${r.w}問入っています(足りない分は全体からランダム)。A4・1ページで印刷できます。答えは付けていません。</div><button class="btn" onclick="window.print()">印刷する</button><button class="btn sub" onclick="rtest(true)">べつの20問を作る</button></div><div class="shw"><div id="sheet"><div class="sh"><b>復習テスト(国語の知識)</b><span>${r.d}</span><span>名前( )</span><span>/ 20</span></div><div class="cols">${r.items.map((q,i)=>`<div class="qq"><div class="qt">${i+1}. ${qh(q)}</div>${q.o.map((x,j)=>`<div class="op">${j+1}. ${rb(x)}</div>`).join('')}</div>`).join('')}</div></div></div>`;
  fitSheet()
}
function fitSheet(){const s=document.getElementById('sheet');if(!s)return;let f=9;s.style.fontSize=f+'pt';while(s.scrollHeight>1040&&f>4.5){f-=0.25;s.style.fontSize=f+'pt'}}
window.onbeforeprint=fitSheet;
home();
