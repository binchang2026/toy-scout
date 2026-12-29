const ST={new:'剛上市',soon:'快要爆',hot:'正在爆',cool:'別追'},CN={cn:'中國',jp:'日本',kr:'韓國',us:'歐美'},MK={buy:'想進',watch:'再看',no:'不要'};
const $=i=>document.getElementById(i),esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const score=i=>i.e*8+i.h*8+i.f*4;
const url=u=>/^https:\/\//.test(u)?esc(u):'#';
let D={items:[],sources:[]},M={},db=null,me='bro',onMarks=()=>{};
const mk=(id,w=me)=>M[id]?.[w]||'';
function invite(){const b=gate(window.sis?'現在開通的是 '+window.sis+'。要換人就輸入新的 Google 信箱。':'輸入妹妹的 Google 信箱，她就能登入。','開通'),i=document.createElement('input');i.type='email';i.id='sm';i.placeholder='name@gmail.com';i.autocomplete='off';b.before(i);const x=document.createElement('button');x.className='bk';x.textContent='返回';x.onclick=()=>$('gate').remove();b.after(x);
 b.onclick=async()=>{b.disabled=true;try{await window.addSis(i.value);$('gate').remove();say('已開通，把網址傳給她');window.redraw?.()}catch(e){b.disabled=false;$('gate').querySelector('p').textContent=e.code?'沒有存到，請再試一次。':e.message}}}
const seen=()=>D.items.filter(i=>i.ph).sort((a,b)=>score(b)-score(a));
const photo=(i,c='')=>`<img class="${c}" src="${url(i.ph)}" alt="${esc(i.n)}" referrerpolicy="no-referrer" onerror="this.style.opacity=.12">`;
let busy={},F=null,role='';
async function setMark(id,v){
 if(!db||!ready)return say('還在讀取，稍等一下');
 if(busy[id])return;const old=M[id];M[id]={bro:'',sis:'',...old,[me]:mk(id)===v?'':v};onMarks();
 busy[id]=1;try{await F.setDoc(F.doc(db,'marks',id),{[me]:M[id][me],at:new Date().toISOString()},{merge:true});say('已存，兩個人都看得到')}catch(e){M[id]=old;onMarks();say('沒有存到，請再按一次')}busy[id]=0}
let sayT;function say(t){const e=$('say');if(!e)return;e.textContent=t;clearTimeout(sayT);sayT=setTimeout(()=>e.textContent='',3500)}
let ready=false,drawn=false,stop=[];
function gate(msg,btn){let g=$('gate');if(!g){g=document.createElement('div');g.id='gate';document.body.append(g)}g.innerHTML=`<div><h1>玩具前哨</h1><p>${esc(msg)}</p>${btn?`<button class="go" id="gb">${esc(btn)}</button>`:''}</div>`;return $('gb')}
async function boot(cb){
 gate('讀取中…');
 try{
  const V='https://www.gstatic.com/firebasejs/12.4.0/firebase-';
  const [A,U,S]=await Promise.all([import(V+'app.js'),import(V+'auth.js'),import(V+'firestore.js')]);F=S;
  const app=A.initializeApp(window.FB),au=U.getAuth(app);db=S.getFirestore(app);
  const login=async()=>{const p=new U.GoogleAuthProvider();p.setCustomParameters({prompt:'select_account'});try{await U.signInWithPopup(au,p)}catch(e){gate('沒有登入成功，請再試一次。','用 Google 登入').onclick=login}};
  U.onAuthStateChanged(au,async u=>{stop.forEach(f=>f());stop=[];ready=false;
   if(!u){gate('請用你的 Google 帳號登入。','用 Google 登入').onclick=login;return}
   try{const w=(await S.getDoc(S.doc(db,'data','who'))).data()||{};role=me=w.sis===u.email?'sis':'bro';window.sis=w.sis||'';
    window.addSis=async m=>{m=m.trim().toLowerCase();if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(m))throw Error('信箱格式不對');await S.setDoc(S.doc(db,'data','who'),{sis:m});window.sis=m};
    stop.push(S.onSnapshot(S.doc(db,'data','main'),x=>{if(!x.exists()){gate('還沒有資料，等第一次更新。');return}D=JSON.parse(x.data().json);$('gate')?.remove();if(!drawn){drawn=true;cb()}else window.redraw?.()},()=>{}),
     S.onSnapshot(S.collection(db,'marks'),x=>{ready=true;const m={};x.docs.forEach(d=>m[d.id]=d.data());M=m;if(drawn)onMarks()},()=>say('選擇讀不到')))
    window.publishFiles=async(main,shop)=>{JSON.parse(main);JSON.parse(shop);const at=new Date().toISOString(),b=S.writeBatch(db);b.set(S.doc(db,'data','main'),{json:main,at});b.set(S.doc(db,'data','shop'),{json:shop,at});await b.commit();return at};
    window.publishTalk=async a=>{const b=S.writeBatch(db),at=new Date().toISOString();for(const x of a){if(!x.on||!x.t)throw Error('格式不對');b.set(S.doc(S.collection(db,'talk')),{on:x.on,by:'ai',t:String(x.t).slice(0,900),rate:x.rate||'',at});if(x.rate&&x.post)b.update(S.doc(db,'posts',x.on),{rate:x.rate})}await b.commit();return a.length};
   }catch(e){gate(e.code==='permission-denied'?`${u.email} 沒有開通。請換帳號登入。`:'讀不到資料，請重新整理。','換帳號').onclick=async()=>{await U.signOut(au);login()}}
   window.signOutNow=()=>U.signOut(au)})
 }catch(e){gate('連不上，請重新整理。')}}
let last={},lastSeen=()=>{try{return localStorage.getItem('talkSeen')||''}catch{return''}};
function markSeen(){try{localStorage.setItem('talkSeen',new Date().toISOString())}catch{}}
function watchTalk(cb){for(const c of['posts','talk'])F.onSnapshot(F.query(F.collection(db,c),F.orderBy('at','desc'),F.limit(1)),s=>{const x=s.docs[0]?.data();last[c]=x&&x.by!==me?x.at:'';cb(['posts','talk'].some(k=>(last[k]||'')>lastSeen()))},()=>{})}
const markBtns=id=>Object.entries(MK).map(([k,t])=>`<button data-m="${k}" aria-pressed="${mk(id)===k}">${t}</button>`).join('');
const other=id=>{const o=mk(id,me==='bro'?'sis':'bro');return o?`${me==='bro'?'妹妹':'哥哥'}選了「${MK[o]}」`:''};
