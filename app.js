(function(){
'use strict';
var KEY='',DATA=null,WEB=true,ID='',ask=null,S=null,tab='book',month='',who='',mode='month',anchor='',showTable=false,pace='month',vs='m',noSp=false,allCats=false,loadedAt=0,loading=false,snackT=0,Q=[],busy=false,again=false,stuck=false,deep=false;
var $=function(id){return document.getElementById(id)};
// 가게 이름 같은 바깥 글은 항상 글자로만 넣음
function h(tag,attrs){var e=document.createElement(tag),i;attrs=attrs||{};
  Object.keys(attrs).forEach(function(k){var v=attrs[k];if(v===null||v===undefined||v===false)return;if(k==='on')Object.keys(v).forEach(function(n){e.addEventListener(n,v[n])});else if(k==='css')e.style.cssText=v;else e.setAttribute(k,v===true?'':v)});
  for(i=2;i<arguments.length;i++)[].concat(arguments[i]).forEach(function(c){if(c!==null&&c!==undefined&&c!==false&&c!=='')e.append(c)});return e}
var NS='http://www.w3.org/2000/svg';
function sv(tag,attrs){var e=document.createElementNS(NS,tag),i;Object.keys(attrs||{}).forEach(function(k){if(k==='on')e.addEventListener('click',attrs.on);else e.setAttribute(k,attrs[k])});for(i=2;i<arguments.length;i++)e.append(arguments[i]);return e}
var P={left:'M15 5l-7 7 7 7',right:'M9 5l7 7-7 7',book:'M5 4h14v16H5zM9 9h6M9 13h6',wait:'M5 12l5 5 9-10',stat:'M5 20V11M12 20V4M19 20v-6',memo:'M6 3h8l4 4v14H6zM9 11h6M9 15h6',cal:'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4',close:'M6 6l12 12M18 6L6 18',plus:'M12 5v14M5 12h14',refresh:'M19 12a7 7 0 1 1-2-5M19 3v5h-5'};
function icon(n){return sv('svg',{viewBox:'0 0 24 24','aria-hidden':'true'},sv('path',{d:P[n]}))}
function ib(n,label,fn,off){return h('button',{type:'button','class':'ib','aria-label':label,disabled:off,on:{click:fn}},icon(n))}
function won(n){return (n<0?'-':'')+Math.abs(n).toLocaleString('ko-KR')+'원'}
function short(n){var a=Math.abs(n),s=n<0?'-':'';return a>=1e8?s+(a/1e8).toFixed(1).replace('.0','')+'억':a>=1e4?s+Math.round(a/1e4).toLocaleString('ko-KR')+'만':s+a.toLocaleString('ko-KR')}
function two(n){return ('0'+n).slice(-2)}
function utc(s){return new Date(s.slice(0,10)+'T00:00:00Z')}
function iso(d){return d.toISOString().slice(0,10)}
function addDay(s,n){var d=utc(s);d.setUTCDate(d.getUTCDate()+n);return iso(d)}
function addMonth(m,n){var x=+m.slice(0,4)*12+ +m.slice(5,7)-1+n;return Math.floor(x/12)+'-'+two(x%12+1)}
function monday(s){return addDay(s,-((utc(s).getUTCDay()+6)%7))}
function md(s){return +s.slice(5,7)+'/'+ +s.slice(8,10)}
function dayName(s){return +s.slice(5,7)+'월 '+ +s.slice(8,10)+'일 '+'일월화수목금토'.charAt(utc(s).getUTCDay())+'요일'}
function monthName(m){return m.slice(0,4)+'년 '+ +m.slice(5,7)+'월'}
function sum(rows,kind){return rows.reduce(function(a,r){return a+(r.k===kind?r.a||0:0)},0)}
function today(){return S.now.slice(0,10)}

// 구글 밖에 둔 화면(WEB)은 주소의 # 뒤에 있는 값으로 가계부에 연결함. # 뒤의 값은 웹 서버로 보내지지 않음
function read(k){try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}}
function write(k,v){try{if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
function parse(t){var m=String(t||'').match(/#s=([\w-]{20,200})&a=([0-9a-f]{64})(?![0-9a-f])/);return m?{s:m[1],a:m[2]}:null}
function connect(){var c=parse(location.hash)||read('ledgerKey');if(!c||!/^[\w-]{20,200}$/.test(c.s)||!/^[0-9a-f]{64}$/.test(c.a))return false;
  ID=c.s;KEY=c.a;write('ledgerKey',c);var d=read('ledgerData');if(d&&d.k===KEY&&d.s&&d.s.book){DATA=d.s;DATA.cached=true;DATA.now=clock()}return true}
function save(){if(WEB&&S)write('ledgerData',{k:KEY,s:S})}
function door(text){S=null;$('foot').hidden=true;$('sync').hidden=true;if($('dlg').open)$('dlg').close();
  var i=h('input',{'class':'inp','aria-label':'가계부 주소',autocomplete:'off',placeholder:'https://'}),e=h('p',{'class':'err',role:'alert',hidden:true},'가계부 주소가 아닙니다. 버튼을 길게 눌러 복사한 주소를 붙여넣어 주세요.');
  $('main').replaceChildren(h('div',{'class':'card',css:'margin-top:24px'},h('h2',{},'가계부 연결'),h('p',{},text||'텔레그램 단체방에 /app 을 보내고, 본인 이름의 버튼으로 열어 주세요.'),h('p',{'class':'muted'},'버튼을 길게 눌러 주소를 복사했다면 여기에 붙여넣으셔도 됩니다.'),i,e,
    h('button',{type:'button','class':'save',on:{click:function(){var c=parse(i.value);if(!c){e.hidden=false;return}write('ledgerKey',c);location.hash='s='+c.s+'&a='+c.a;location.reload()}}},'연결')))}
function net(action,q){var c=new AbortController(),t=setTimeout(function(){c.abort()},45000);
  return fetch('https://script.google.com/macros/s/'+ID+'/exec',{method:'POST',credentials:'omit',referrerPolicy:'no-referrer',signal:c.signal,body:JSON.stringify({app:KEY,act:action,q:q||{}})}).then(function(x){return x.text()})
    .then(function(x){clearTimeout(t);return x},function(){clearTimeout(t);throw new Error('연결하지 못했습니다. 인터넷을 확인하고 다시 눌러 주세요.')})
    .then(function(x){var o;try{o=JSON.parse(x)}catch(e){throw new Error('가계부의 답을 읽지 못했습니다. 잠시 뒤 다시 해 주세요.')}
      if(o.badKey){write('ledgerData',null);write('ledgerKey',null);if(location.hash)history.replaceState(null,'',location.pathname);door(o.error)}if(o.error){var e2=new Error(o.error);e2.bad=o.badKey;throw e2}return o})}
function call(action,q){if(WEB)return net(action,q);return new Promise(function(ok,no){
  google.script.run.withSuccessHandler(function(t){var r;try{r=JSON.parse(t)}catch(e){return no(new Error('응답을 읽지 못했습니다.'))}r.error?no(new Error(r.error)):ok(r)})
    .withFailureHandler(function(){no(new Error('연결하지 못했습니다. 인터넷을 확인하고 다시 눌러 주세요.'))}).appCall(KEY,action,JSON.stringify(q||{}))})}
function sync(){var t=stuck?'저장하지 못한 기록 '+Q.length+'건':Q.length?'저장하는 중':loading&&!deep&&S?'새 기록 확인 중':'';$('sync').textContent=t;$('sync').hidden=!t}
function take(r){var first=!S,same=S&&JSON.stringify([S.book,S.wait,S.cats,S.splits,S.limits,S.fixed,S.old,S.first,S.memos,S.events])===JSON.stringify([r.book,r.wait,r.cats,r.splits,r.limits,r.fixed,r.old,r.first,r.memos,r.events])&&S.now.slice(0,10)===r.now.slice(0,10);S=r;loadedAt=Date.now();
  if(first){month=r.now.slice(0,7);anchor=today();if(r.wait.length)tab='wait';$('foot').hidden=false}if(!same)render();save()}
// 저장할 것이 남아 있으면 옛 자료가 화면을 덮지 않도록 저장이 끝난 뒤에 불러옴
// 먼저 바뀐 것이 있는지만 빨리 묻고(quick), 시트를 읽은 지 오래된 답이면 조용히 시트를 한 번 더 확인함(full)
function load(tell,full){if(loading||(WEB&&!KEY))return;if(Q.length&&S){again=true;return}loading=true;deep=!!full;sync();var t0=performance.now(),more=false;
  call('load',full||tell?{}:{quick:true,tag:S&&S.events&&S.tag}).then(function(r){loading=false;more=r.age>20;if(!full)took=performance.now()-t0;
    if(Q.length&&S){again=true;more=false}else if(r.same){S.now=clock();S.ms=r.ms;loadedAt=Date.now();save();times()}else{if(full&&S)r.ms=S.ms;take(r);times();if(tell)snack('새로고침했습니다.')}})
  .catch(function(e){loading=false;if((e.bad&&WEB)||(full&&S))return;if(S)snack(e.message);else $('main').replaceChildren(h('div',{'class':'empty'},e.message,h('div',{},h('button',{'class':'link',on:{click:function(){load()}}},'다시 시도'))))})
  .then(function(){sync();pump();if(more)load(false,true)})}
var took=0;
function timeText(){var f=function(n){return (n/1000).toFixed(1)+'초'};return (took?'새 기록 확인 '+f(took)+' · ':'')+'서버 처리 '+f(S.ms||0)}
function times(){var e=$('times');if(e)e.textContent=timeText()}
document.addEventListener('visibilitychange',function(){if(document.hidden||!S)return;if(Q.length)pump();else if(Date.now()-loadedAt>60000&&!$('dlg').open)load()});
window.addEventListener('online',function(){pump()});

// 화면을 먼저 바꾸고 저장은 뒤에서 차례로 보냄. 보내지 못한 것은 휴대폰에 남겨 다음에 다시 보냄
function keep(){try{localStorage.setItem('ledgerQ',JSON.stringify(Q))}catch(e){}}
function send(act,q){delete S.tag;Q.push({act:act,q:q});keep();save();sync();pump()}
function pump(){if(busy||!Q.length||!S)return;busy=true;stuck=false;sync();var ops=Q.slice(0,20);
  call('batch',{ops:ops}).then(function(o){busy=false;Q.splice(0,ops.length);keep();var bad='',note='',changed=false;o.r.forEach(function(x){['memos','events'].forEach(function(k){(x[k]||[]).forEach(function(m){if(S[k]&&!Q.some(function(y){return y.q.id===m.id})&&JSON.stringify(S[k].filter(function(z){return z.id===m.id})[0])!==JSON.stringify(m)){S[k]=S[k].filter(function(z){return z.id!==m.id}).concat([m]);changed=true}})});if(x.fixed&&!Q.some(function(y){return /fix/.test(y.act)})){S.fixed=x.fixed;changed=true}});
    o.r.forEach(function(x){if(x.error)bad=x.error;if(x.note)note=x.note;
      if(x.item&&!Q.some(function(y){return y.q.id===x.item.id})){var old=find(x.item.id);if(JSON.stringify(old)!==JSON.stringify(x.item)){put(x.item);changed=true}}});
    if(o.splits){if(Q.length)again=true;else{(o.items||[]).forEach(function(x){if(JSON.stringify(find(x.id))!==JSON.stringify(x)){put(x);changed=true}});if(JSON.stringify(S.splits)!==JSON.stringify(o.splits)){S.splits=o.splits;changed=true}}}
    if(changed)render();save();sync();
    if(bad){snack('저장하지 못했습니다. '+bad);again=true}else if(note)snack(note);
    if(Q.length)pump();else if(again){again=false;load()}})
  .catch(function(e){busy=false;if(e.bad&&WEB)return;stuck=true;sync();snack(e.message,'다시 보내기',pump)})}
// ---- 나눠 낸 돈: 화면에서도 서버와 같은 셈을 해서 바로 보여 줌
var BACK='나눠 낸 돈';
function spOf(id){return (S.splits||[]).filter(function(s){return s.id===id})[0]}
function open(){return (S.splits||[]).filter(function(s){return !s.done&&find(s.id)})}
function fit(s,change,done){s.share=Math.round(s.total*s.ours/s.all);s.got=S.book.reduce(function(a,r){return a+(r.g===s.id?r.a||0:0)},0);
  var left=Math.max(0,s.total-s.share-s.got);if(done!==undefined)s.done=done;else if(change>0&&left<s.all)s.done=true;else if(change<0)s.done=false;
  s.left=s.done?0:left;var r=find(s.id);if(r)put(Object.assign({},r,{a:s.done?s.total-s.got:s.share}))}
function refit(id,change){var s=id&&spOf(id);if(s)fit(s,change)}
function near(r,s){var p=find(s.id),d=p&&r.d&&(utc(r.d)-utc(p.d))/864e5;return p&&r.k==='수입'&&r.a>0&&d>-2&&d<60&&r.a<=s.left+1000}
function link(r,s){put(Object.assign({},r,{at:'내역',k:'이체',c:BACK,m:'',g:s.id}));fit(s,1);render();send('link',{id:r.id,to:s.id});snack(s.done?'모두 받아 정산을 끝냈습니다.':'묶었습니다. 남은 받을 돈 '+won(s.left))}
function unlink(r,s){put(Object.assign({},r,{at:'확인대기',k:'수입',c:'',m:'',g:''}));fit(s,-1);render();send('unlink',{id:r.id})}
function find(id){return S.book.concat(S.wait).filter(function(x){return x.id===id})[0]}
function clock(){return new Date(Date.now()+324e5).toISOString().slice(0,16).replace('T',' ')}

// ---- 푸시 알림: 구글 밖에 둔 화면에서만 됨. 종류는 기기마다 고름
var WANT={pay:true,both:true,budget:true,night:true,memo:true,cal:true};
function canPush(){return WEB&&'serviceWorker' in navigator&&'PushManager' in window&&'Notification' in window}
function pushOn(){var p=read('ledgerPush');return canPush()&&Notification.permission==='granted'&&p&&p.e?p:null}
function subOf(s){var j=s.toJSON();return {e:s.endpoint,k:j.keys.p256dh,a:j.keys.auth}}
function bytes(t){var b=atob(t.replace(/-/g,'+').replace(/_/g,'/')),a=new Uint8Array(b.length),i;for(i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return a}
function subscribe(key,want){return navigator.serviceWorker.ready.then(function(r){return r.pushManager.getSubscription().then(function(s){
    var old=s&&s.options&&s.options.applicationServerKey;if(s&&old&&String(new Uint8Array(old))!==String(bytes(key)))return s.unsubscribe().then(function(){return null});return s})
  .then(function(s){return s||r.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:bytes(key)})})})
  .then(function(s){var q=subOf(s);return call('push',{op:'on',sub:q,want:want}).then(function(){write('ledgerPush',{e:q.e,want:want,key:key});return q})})}
// 휴대폰이 알림 주소를 바꾸면 다시 등록함
function repush(){var p=pushOn();if(!p)return;navigator.serviceWorker.ready.then(function(r){return r.pushManager.getSubscription()}).then(function(s){if(!s||s.endpoint!==p.e)return subscribe(p.key,p.want)}).catch(function(){})}
function alarm(){
  var box=h('div'),err=h('p',{'class':'err',role:'alert',hidden:true}),key='',busyNow=false,ios=/iPhone|iPad|iPod/.test(navigator.userAgent),want=Object.assign({},WANT,(read('ledgerPush')||{}).want);
  function fail(e){busyNow=false;err.textContent=e&&/모르는 요청/.test(e.message)?'새 연동 코드(v3.9)로 교체한 뒤에 쓸 수 있습니다.':e&&e.name==='NotAllowedError'?'휴대폰에서 알림이 허용되지 않았습니다.':e&&e.message||'알림을 켜지 못했습니다.';draw();err.hidden=false}
  function p(t){return h('p',{css:'margin:4px 0 12px'},t)}
  function pick(k,label,sub,off){var c=h('input',{type:'checkbox',disabled:off||busyNow,on:{change:function(){want[k]=c.checked;if(pushOn()){busyNow=true;draw();subscribe(read('ledgerPush').key,want).then(function(){busyNow=false;draw();snack('알림 설정을 저장했습니다.')}).catch(function(e){want[k]=!want[k];fail(e)})}else draw()}}});c.checked=!!want[k]&&!off;return h('label',{'class':'chk'},c,h('span',{},label,sub?h('span',{'class':'muted',css:'display:block'},sub):''))}
  function main(label,fn,off){return h('button',{type:'button','class':'save',disabled:off||busyNow,on:{click:fn}},busyNow?'잠시만 기다려 주세요':label)}
  function draw(){err.hidden=true;var on=pushOn(),other=S.users.filter(function(u){return u!==S.me})[0];
    if(!canPush())return box.replaceChildren(p(ios?'아이폰은 홈 화면에 추가한 가계부 아이콘으로 열어야 알림을 켤 수 있습니다.':'이 화면에서는 알림을 켤 수 없습니다. 홈 화면에 설치한 가계부로 열어 주세요.'),ios?h('p',{'class':'muted'},'이미 홈 화면 아이콘으로 열었는데도 이 글이 보이면 알려 주세요.'):'');
    if(Notification.permission==='denied')return box.replaceChildren(p('휴대폰에서 이 앱의 알림이 막혀 있습니다.'),h('p',{'class':'muted'},ios?'설정 > 알림 > 우리 가계부에서 알림 허용을 켠 뒤 앱을 다시 열어 주세요.':'앱 아이콘을 길게 눌러 앱 정보 > 알림을 켠 뒤 앱을 다시 열어 주세요.'));
    box.replaceChildren(p(on?'이 휴대폰에서 알림을 받고 있습니다.':'앱을 닫아 두어도 휴대폰에 알림이 뜹니다. 받을 것을 고르고 켜 주세요.'),
      pick('pay','새 결제','기록된 결제와 카테고리를 골라야 할 결제'),pick('both',other+' 님의 결제도 받기','',!want.pay),pick('budget','예산','한도의 80%에 닿을 때와 넘을 때'),pick('night','밤 하루 정리','매일 밤 오늘 쓴 돈과 확인할 것'),pick('memo','메모',other+' 님이 메모를 등록했을 때'),pick('cal','일정','일정마다 정해 둔 미리 알림'),err,
      on?main('시험 알림 보내기',function(){busyNow=true;draw();navigator.serviceWorker.ready.then(function(r){return r.pushManager.getSubscription()}).then(function(s){if(!s)throw new Error('알림을 껐다가 다시 켜 주세요.');return call('push',{op:'test',sub:subOf(s)})}).then(function(r){busyNow=false;draw();snack(r.full?'보냈습니다. 곧 알림이 뜹니다.':'보냈습니다. 내용 없이 짧은 알림으로 뜹니다.')}).catch(fail)})
        :main(key?'알림 켜기':'준비하는 중',function(){busyNow=true;draw();Notification.requestPermission().then(function(x){if(x!=='granted'){var e=new Error('');e.name='NotAllowedError';throw e}return subscribe(key,want)}).then(function(){busyNow=false;draw();render();snack('알림을 켰습니다.')}).catch(fail)},!key),
      on?h('button',{type:'button','class':'btn2',disabled:busyNow,on:{click:function(){busyNow=true;draw();navigator.serviceWorker.ready.then(function(r){return r.pushManager.getSubscription()}).then(function(s){var q=s?subOf(s):{e:on.e};return call('push',{op:'off',sub:q}).then(function(){return s&&s.unsubscribe()})}).then(function(){write('ledgerPush',null);busyNow=false;prep();draw();render();snack('알림을 껐습니다.')}).catch(fail)}}},'이 휴대폰 알림 끄기'):'')}
  function prep(){if(canPush()&&!pushOn()&&Notification.permission!=='denied'&&!key)call('push',{op:'key'}).then(function(r){key=r.key;draw()}).catch(fail)}
  draw();sheet('휴대폰 알림',[box]);prep()}
function goTab(t){if(!S||!/^(book|wait|stat|memo|cal)$/.test(t))return;if($('dlg').open)$('dlg').close();tab=t;month=S.now.slice(0,7);render();window.scrollTo(0,0);load()}

// ---- 메모장: 둘이 함께 씀. 창을 닫거나 앱을 벗어나면 저장함
var leave=null;
function norm(t){return t.replace(/\r\n?/g,'\n').trim()}
function when(m){return m.d?+m.d.slice(5,7)+'월 '+ +m.d.slice(8,10)+'일 '+m.d.slice(11):''}
function viewMemo(){var out=[h('div',{'class':'nav'},h('h1',{css:'padding-left:4px'},'메모장'),ib('refresh','새로고침',function(){load('tell')}))];
  if(!S.memos){out.push(h('div',{'class':'empty'},loading?'메모를 불러오는 중입니다.':'새 연동 코드(v3.10)로 교체한 뒤에 쓸 수 있습니다.'));return out}
  out.push(h('button',{type:'button','class':'btn2',css:'background:var(--act-soft);margin:4px 0 16px',on:{click:function(){memo(null)}}},'새 메모'));
  if(!S.memos.length)out.push(h('div',{'class':'empty'},'아직 메모가 없습니다. 적은 메모는 두 사람 모두에게 보입니다.'));
  S.memos.slice().sort(function(a,b){return (b.p?1:0)-(a.p?1:0)||(a.d<b.d?1:a.d>b.d?-1:0)}).forEach(function(m){var i=m.t.indexOf('\n'),rest=i<0?'':m.t.slice(i+1).trim();
    out.push(h('button',{type:'button','class':'card memo',on:{click:function(){memo(m)}}},h('b',{},i<0?m.t:m.t.slice(0,i)),rest?h('span',{'class':'more'},rest):'',h('span',{'class':'muted'},[m.p?'위에 고정':'',m.u,when(m)].filter(Boolean).join(' · '))))});
  return out}
function memo(m){var id=m?m.id:newId(),alt=newId(),base=m?m.t:'',first=base,pin=m?m.p:false,gone=false;
  var area=h('textarea',{'class':'inp area','aria-label':'메모 내용',maxlength:3000,placeholder:'첫 줄은 제목으로 보입니다.'}),c=h('input',{type:'checkbox'}),err=h('p',{'class':'err',role:'alert',hidden:true},'메모에 글을 적어 주세요.');area.value=base;c.checked=pin;area.addEventListener('input',function(){err.hidden=true});
  function commit(say){if(gone||!S||!S.memos)return;var t=norm(area.value);if(!t){if(base&&!$('dlg').open)snack('빈 메모는 저장하지 않아 전의 글이 남아 있습니다.');return}say=say===true&&t!==first;if(t===base&&c.checked===pin&&!say)return;
    var old=S.memos.filter(function(x){return x.id===id})[0],same=old&&t===old.t;
    S.memos=S.memos.filter(function(x){return x.id!==id}).concat([{id:id,t:t,p:c.checked,u:same?old.u:S.me,d:same?old.d:clock()}]);
    send('memo',{id:id,t:t,o:base,p:c.checked,alt:alt,say:say});base=t;pin=c.checked;if(tab==='memo'){var y=window.scrollY;render();window.scrollTo(0,y)}}
  sheet(m?'메모':'새 메모',[area,h('label',{'class':'chk'},c,'위에 고정'),err,m?h('div',{'class':'muted'},[m.u,when(m)].filter(Boolean).join(' · ')):'',
    h('button',{type:'button','class':'save',on:{click:function(){if(!norm(area.value)){err.hidden=false;return area.focus()}leave=null;commit(true);$('dlg').close()}}},'등록'),h('p',{'class':'muted',css:'text-align:center;margin:8px 0 0'},'등록을 누르면 '+S.users.filter(function(u){return u!==S.me})[0]+' 님에게 알림이 갑니다.'),
    m?h('button',{type:'button','class':'link bad',css:'display:block;margin:8px auto 0',on:{click:function(){gone=true;var was=S.memos.filter(function(x){return x.id===id})[0];S.memos=S.memos.filter(function(x){return x.id!==id});$('dlg').close();render();send('unmemo',{id:id});
      snack('메모를 지웠습니다.','되돌리기',function(){if(was&&!S.memos.some(function(x){return x.id===id}))S.memos.push(was);render();send('rememo',{id:id})})}}},'삭제'):'']);
  leave=commit;if(!m)area.focus()}
$('dlg').addEventListener('close',function(){var f=leave;leave=null;if(f)f()});
document.addEventListener('visibilitychange',function(){if(document.hidden&&leave)leave(false)});

// ---- 캘린더: 둘이 함께 씀. 시각은 모두 한국 시각이고, 반복 일정은 한 줄로 두고 볼 때 펼침
var cv='m',cd='',gridTop=-1,REP={'':'반복 안 함',d:'매일',w:'매주',m:'매달',y:'매년'};
function gap(a,b){return Math.round((utc(b)-utc(a))/864e5)}
function lastDay(v){return !v.a&&v.e.slice(11)==='00:00'&&v.e.slice(0,10)>v.s.slice(0,10)?addDay(v.e,-1):v.e.slice(0,10)}
function starts(v,from,to){var first=v.s.slice(0,10),out=[],x=v.x||[],end=v.r&&v.q&&v.q<to?v.q:to,d,step,i,k,a,num=function(s){return +s.slice(0,4)*12+ +s.slice(5,7)-1};
  if(!v.r)return first>=from&&first<=to?[first]:[];
  if(v.r==='d'||v.r==='w'){step=v.r==='w'?7:1;for(d=addDay(first,Math.max(0,Math.ceil(gap(first,from)/step))*step);d<=end;d=addDay(d,step))out.push(d)}
  else{step=v.r==='y'?12:1;a=num(first);for(i=Math.max(0,Math.floor((num(from)-a)/step));a+i*step<=num(end);i++){k=a+i*step;d=Math.floor(k/12)+'-'+two(k%12+1)+first.slice(7);if(addDay(d.slice(0,8)+'01',+first.slice(8)-1)===d&&d>=from&&d<=end)out.push(d)}}
  return out.filter(function(y){return x.indexOf(y)<0})}
function spread(from,to){var out=[];S.events.forEach(function(v){var n=gap(v.s,lastDay(v));starts(v,addDay(from,-n),to).forEach(function(d){out.push({v:v,s:d,e:addDay(d,n)})})});
  return out.sort(function(a,b){return a.s<b.s?-1:a.s>b.s?1:gap(b.s,b.e)-gap(a.s,a.e)||b.v.a-a.v.a||(a.v.s.slice(11)<b.v.s.slice(11)?-1:a.v.s.slice(11)>b.v.s.slice(11)?1:0)||(a.v.id<b.v.id?-1:1)})}
function col(v){var i=S.users.indexOf(v.w);return 'ev'+(i<0?'':' w'+i%2)}
function ampm(t){var n=+t.slice(0,2);return (n<12?'오전 ':'오후 ')+(n%12||12)+t.slice(2)}
function span(o,day){var v=o.v;if(v.a)return o.s===o.e?'하루 종일':md(o.s)+' ~ '+md(o.e);var a=ampm(v.s.slice(11)),b=ampm(v.e.slice(11));return o.s===o.e||gap(o.s,o.e)===0?(v.s.slice(11)===v.e.slice(11)&&v.s===v.e?a:a+' ~ '+b):md(o.s)+' '+a+' ~ '+md(addDay(o.s,gap(v.s,v.e)))+' '+b}
function sunday(s){return addDay(s,-utc(s).getUTCDay())}
function move(n){if(cv==='m'){var m=addMonth(cd.slice(0,7),n);cd=m===today().slice(0,7)?today():m+'-01'}else cd=addDay(cd,cv==='w'?7*n:n);render()}
function viewCal(){if(!cd)cd=today();var t=today(),w0=sunday(cd),w6=addDay(w0,6);
  var name=cv==='m'?monthName(cd.slice(0,7)):cv==='w'?+w0.slice(5,7)+'월 '+ +w0.slice(8)+'일 ~ '+(w6.slice(5,7)!==w0.slice(5,7)?+w6.slice(5,7)+'월 ':'')+ +w6.slice(8)+'일':dayName(cd);
  var out=[h('div',{'class':'nav'},ib('left','이전',function(){move(-1)}),h('h1',{},name),ib('right','다음',function(){move(1)}))];
  if(!S.events){out.push(h('div',{'class':'empty'},loading?'일정을 불러오는 중입니다.':'새 연동 코드(v3.10)로 교체한 뒤에 쓸 수 있습니다.'));return out}
  var plus=ib('plus','새 일정',function(){event(null,cd)});plus.style.cssText='background:var(--act);color:var(--act-ink)';
  out.push(h('div',{css:'display:flex;gap:8px;align-items:center;margin-bottom:12px'},h('div',{'class':'seg',role:'group','aria-label':'보기',css:'flex:1'},[['m','월'],['w','주'],['d','일']].map(function(x){return h('button',{type:'button','aria-pressed':String(cv===x[0]),on:{click:function(){cv=x[0];render()}}},x[1])})),h('button',{type:'button','class':'chip',on:{click:function(){cd=t;gridTop=-1;render()}}},'오늘'),plus));
  var box=cv==='m'?monthGrid(t):timeGrid(cv==='w'?w0:cd,cv==='w'?7:1,t),x0=0,y0=0;
  box.addEventListener('touchstart',function(e){x0=e.touches[0].clientX;y0=e.touches[0].clientY},{passive:true});
  box.addEventListener('touchend',function(e){var dx=e.changedTouches[0].clientX-x0,dy=e.changedTouches[0].clientY-y0;if(Math.abs(dx)>60&&Math.abs(dx)>2*Math.abs(dy))move(dx<0?1:-1)},{passive:true});
  out.push(box);
  out.push(h('div',{'class':'legend',css:'margin:4px 0 0 4px;align-items:center'},['함께'].concat(S.users).map(function(u,i){return h('span',{},h('i',{'class':'dot',css:'background:var(--'+(i?'u'+(i-1)%2:'act')+')'}),u)}),h('span',{css:'margin-left:auto'},ib('refresh','새로고침',function(){load('tell')}))));
  return out}
function monthGrid(t){var m=cd.slice(0,7),d=sunday(m+'-01'),box=h('div',{'class':'cal'},'일월화수목금토'.split('').map(function(x,i){return h('div',{'class':'dow'+(i?'':' sun')},x)})),w,i;
  for(w=0;w<6&&(w===0||d.slice(0,7)===m);w++){var end=addDay(d,6),lanes=[],cells=[[],[],[],[],[],[],[]];
    spread(d,end).forEach(function(o){var a=o.s<d?d:o.s,b=o.e>end?end:o.e,k=0;while(lanes[k]&&lanes[k]>=a)k++;lanes[k]=b;for(var j=gap(d,a);j<=gap(d,b);j++)cells[j][k]={o:o,head:j===gap(d,a),n:gap(a,b)+1}});
    for(i=0;i<7;i++)box.append(dayCell(addDay(d,i),cells[i],m,t));d=addDay(d,7)}
  return box}
function dayCell(day,c,m,t){var all=c.filter(Boolean),many=c.length>3,out=[],k;
  for(k=0;k<Math.min(3,c.length);k++){var x=c[k];if(many&&k===2)out.push(h('div',{'class':'no'},'+'+c.slice(2).filter(Boolean).length));else if(!x)out.push(h('div',{'class':'no'}));
    else out.push(h('div',{'class':col(x.o.v)+(x.o.s===day?' s':'')+(x.o.e===day?' z':'')},x.head?h('span',{css:'width:calc('+x.n*100+'% - 3px)'},x.o.v.t):''))}
  return h('button',{type:'button','class':'cd'+(day.slice(0,7)===m?'':' out'),'aria-pressed':String(day===cd),'aria-label':dayName(day)+(all.length?', 일정 '+all.length+'건':''),on:{click:function(){cd=day;var y=window.scrollY;render();window.scrollTo(0,y);daySheet(day)}}},h('span',{'class':'n'+(day===t?' now':utc(day).getUTCDay()?'':' sun')},+day.slice(8)),out)}
function timeGrid(from,n,t){var days=[],i,cols='grid-template-columns:36px repeat('+n+',1fr)',H=46;for(i=0;i<n;i++)days.push(addDay(from,i));
  var list=spread(from,days[n-1]),whole=function(o){return o.v.a||gap(o.s,o.e)>0&&gap(o.v.s,o.v.e)>1};
  function min(s){return +s.slice(11,13)*60+ +s.slice(14,16)}
  var body=h('div',{'class':'gt',css:cols},h('div',{'class':'hr'},Array.from({length:23},function(_,k){return h('span',{css:'top:'+(k+1)*H+'px'},(k+1)+'시')})),days.map(function(day){
    var box=h('div',{'class':'gc','aria-label':dayName(day),on:{click:function(e){if(e.target!==box)return;event(null,day,Math.max(0,Math.min(23,Math.floor((e.clientY-box.getBoundingClientRect().top)/H))))}}});
    var seg=list.filter(function(o){return !whole(o)&&o.s<=day&&o.e>=day}).map(function(o){var z=min(o.v.e);return {o:o,a:o.s<day?0:min(o.v.s),b:o.e>day||(z===0&&lastDay(o.v)!==o.v.e.slice(0,10))?1440:z}}).sort(function(a,b){return a.a-b.a||b.b-a.b});
    var group=[],till=0;function lay(){var ends=[];group.forEach(function(x){var k=0;while(ends[k]>x.a)k++;ends[k]=Math.max(x.b,x.a+30);x.k=k});group.forEach(function(x){x.of=ends.length});group=[]}
    seg.forEach(function(x){if(x.a>=till)lay();group.push(x);till=Math.max(till,x.b,x.a+30)});lay();
    seg.forEach(function(x){var v=x.o.v;box.append(h('button',{type:'button','class':col(v),css:'top:'+x.a/60*H+'px;height:'+Math.max(22,(x.b-x.a)/60*H)+'px;left:'+100/x.of*x.k+'%;width:'+100/x.of+'%','aria-label':v.t+' '+span(x.o),on:{click:function(){event(v,x.o.s)}}},h('b',{},v.t),n===1?' '+[span(x.o),v.p].filter(Boolean).join(' · '):''))});
    if(day===t)box.append(h('i',{'class':'line',css:'top:'+min(clock())/60*H+'px'}));return box}));
  var s=h('div',{'class':'gs'},body);s.addEventListener('scroll',function(){gridTop=s.scrollTop});Promise.resolve().then(function(){s.scrollTop=gridTop<0?7*H-10:gridTop});
  return h('div',{'class':'card',css:'padding:4px 4px 0;overflow:hidden'},h('div',{'class':'gh',css:cols},h('span'),days.map(function(day){return h('button',{type:'button','aria-label':dayName(day),on:{click:function(){cd=day;cv='d';render()}}},h('span',{'class':utc(day).getUTCDay()?'':'sun'},'일월화수목금토'.charAt(utc(day).getUTCDay())),h('span',{'class':'n'+(day===t?' now':'')},+day.slice(8)))})),
    h('div',{'class':'ga',css:cols},h('span'),days.map(function(day){return h('div',{},list.filter(function(o){return whole(o)&&o.s<=day&&o.e>=day}).map(function(o){return h('button',{type:'button','class':col(o.v),on:{click:function(){event(o.v,o.s)}}},o.v.t)}))})),s)}
// 달력에서 날짜를 누르면 뜨는 창: 그날의 일정과 쓴 돈, 일정 추가
function daySheet(day){var list=spread(day,day),recs=S.book.filter(function(r){return r.k==='지출'&&r.d.slice(0,10)===day});
  sheet(dayName(day),[list.length?h('div',{},list.map(function(o){return h('button',{type:'button','class':'row',css:'padding:12px 0',on:{click:function(){event(o.v,o.s)}}},h('i',{'class':col(o.v)}),h('span',{'class':'l'},h('span',{'class':'t'},o.v.t),h('span',{'class':'muted'},[span(o),o.v.w||'함께',o.v.p,o.v.r?REP[o.v.r]:''].filter(Boolean).join(' · ')),o.v.m?h('span',{'class':'muted'},o.v.m):''))})):h('p',{'class':'muted',css:'margin:4px 0 12px'},'일정이 없습니다.'),
    recs.length?h('div',{'class':'pair',css:'border-top:1px solid var(--line);padding:12px 0'},h('span',{},'이날 지출 '+recs.length+'건'),h('b',{'class':'num'},won(sum(recs,'지출')))):'',
    h('button',{type:'button','class':'save',css:'margin-top:8px',on:{click:function(){event(null,day)}}},'일정 추가')])}
function setEvent(v,old){S.events=S.events.filter(function(x){return x.id!==v.id}).concat([v]);render();send('cal',{id:v.id,v:v})}
// v가 있으면 고치기. day는 누른 날(반복이면 그날의 일정), hour는 시간표에서 누른 시각
function event(v,day,hour){var id=v?v.id:newId(),now=clock(),hr=hour!==undefined?hour:Math.min(23,day===today()?+now.slice(11,13)+1:10),who=v?v.w:'',s0=v?v.s:day+' '+two(hr)+':00',e0=v?v.e:hr===23?addDay(day,1)+' 00:00':day+' '+two(hr+1)+':00';
  function f(tag,a,val){var x=h(tag,Object.assign({'class':'inp'},a));if(val!==undefined)x.value=val;return x}
  var t=f('input',{'aria-label':'제목',maxlength:100,autocomplete:'off',placeholder:'제목'},v?v.t:''),all=h('input',{type:'checkbox'}),sd=f('input',{type:'date','aria-label':'시작 날짜'},s0.slice(0,10)),st=f('input',{type:'time','aria-label':'시작 시각'},s0.slice(11)||'10:00'),ed=f('input',{type:'date','aria-label':'끝 날짜'},e0.slice(0,10)),et=f('input',{type:'time','aria-label':'끝 시각'},e0.slice(11)||'11:00');all.checked=!!(v&&v.a);
  function opts(list,val,label){var x=f('select',{'aria-label':label});list.forEach(function(o){x.append(h('option',{value:o[0]},o[1]))});x.value=val;return x}
  var rep=opts(Object.keys(REP).map(function(k){return [k,REP[k]]}),v?v.r:'','반복'),until=f('input',{type:'date','aria-label':'반복 끝나는 날'},v?v.q:''),ubox=h('div',{},h('span',{'class':'lab'},'반복 끝나는 날 (비워 두면 계속)'),until),nbox=h('div'),note,wasAll=null;
  var place=f('input',{'aria-label':'장소',maxlength:100,autocomplete:'off'},v?v.p:''),memoIn=f('textarea',{'aria-label':'일정 메모',maxlength:1000,rows:3,css:'padding:12px;resize:none'},v?v.m:''),err=h('p',{'class':'err',role:'alert',hidden:true}),users=h('div',{'class':'seg',role:'group','aria-label':'누구'});
  function drawWho(){users.replaceChildren.apply(users,[''].concat(S.users).map(function(u){return h('button',{type:'button','aria-pressed':String(who===u),on:{click:function(){who=u;drawWho()}}},u||'함께')}))}
  function draw(){st.hidden=et.hidden=all.checked;ubox.hidden=!rep.value;if(wasAll!==all.checked){var list=all.checked?[['','없음'],['-540','그날 오전 9시'],['180','전날 오후 9시'],['900','전날 오전 9시']]:[['','없음'],['0','시작할 때'],['10','10분 전'],['30','30분 전'],['60','1시간 전'],['1440','하루 전']],cur=v&&wasAll===null?(v.n===null?'':String(v.n)):all.checked?'':'30';
    if(!list.some(function(x){return x[0]===cur}))list.push([cur,cur+'분 전']);note=opts(list,cur,'미리 알림');nbox.replaceChildren(h('span',{'class':'lab'},'미리 알림'),note);wasAll=all.checked}}
  var ps=sd.value+' '+st.value;
  function ms(a){return Date.parse(a.replace(' ','T')+':00Z')}
  function shift(){var s=sd.value+' '+st.value,d=ms(s)-ms(ps),e=ms(ed.value+' '+et.value)+d;if(isNaN(d)||isNaN(e))return;var x=new Date(e).toISOString();ed.value=x.slice(0,10);et.value=x.slice(11,16);ps=s}
  sd.addEventListener('change',shift);st.addEventListener('change',shift);all.addEventListener('change',draw);rep.addEventListener('change',draw);drawWho();draw();
  function fail(x){err.textContent=x;err.hidden=false;err.scrollIntoView({block:'nearest'})}
  function done(){var a=all.checked,x={id:id,t:t.value.trim(),s:sd.value+(a?'':' '+st.value),e:ed.value+(a?'':' '+et.value),a:a?1:0,w:who,r:rep.value,q:rep.value?until.value:'',x:v&&rep.value&&v.r===rep.value&&v.s.slice(0,10)===sd.value?v.x:[],n:note.value===''?null:Number(note.value),p:place.value.trim(),m:norm(memoIn.value),u:S.me};
    if(!x.t){t.focus();return fail('제목을 적어 주세요.')}if(x.s.length!==(a?10:16)||x.e.length!==(a?10:16))return fail('날짜와 시각을 적어 주세요.');if(x.e<x.s)return fail('끝이 시작보다 앞에 있습니다.');if(gap(x.s,x.e)>366)return fail('일정은 1년까지 넣을 수 있습니다.');if(x.q&&x.q<sd.value)return fail('반복이 끝나는 날이 시작보다 앞에 있습니다.');
    if(!v||v.s.slice(0,10)!==sd.value)cd=sd.value;$('dlg').close();setEvent(x);snack('일정을 저장했습니다.')}
  function wipe(){S.events=S.events.filter(function(x){return x.id!==id});$('dlg').close();render();send('uncal',{id:id});snack('일정을 지웠습니다.','되돌리기',function(){if(!S.events.some(function(x){return x.id===id}))S.events.push(v);render();send('recal',{id:id})})}
  function skip(){$('dlg').close();setEvent(Object.assign({},v,{x:v.x.concat([day]),u:S.me}));snack(md(day)+' 일정만 지웠습니다.','되돌리기',function(){setEvent(v)})}
  sheet(v?'일정':'새 일정',[v&&v.r?h('p',{'class':'warn'},REP[v.r]+' 반복하는 일정입니다. 고치면 모든 날에 바뀝니다.'):'',t,h('span',{'class':'lab'},'누구'),users,h('label',{'class':'chk'},all,'하루 종일'),h('span',{'class':'lab',css:'margin-top:8px'},'시작'),h('div',{'class':'two'},sd,st),h('span',{'class':'lab'},'끝'),h('div',{'class':'two'},ed,et),
    h('div',{'class':'two'},h('div',{},h('span',{'class':'lab'},'반복'),rep),nbox),ubox,h('span',{'class':'lab'},'장소'),place,h('span',{'class':'lab'},'메모'),memoIn,err,h('button',{type:'button','class':'save',on:{click:done}},'저장'),
    v&&v.r?h('button',{type:'button','class':'link bad',css:'display:block;margin:8px auto 0',on:{click:skip}},md(day)+' 일정만 삭제'):'',v?h('button',{type:'button','class':'link bad',css:'display:block;margin:8px auto 0',on:{click:wipe}},v.r?'반복 일정 모두 삭제':'삭제'):'']);
  if(!v)t.focus()}

// ---- 배달 구분과 예산: 서버와 같은 셈. b는 가게 이름이나 알림 글에 배달 앱 이름이 있다는 표시
var DINE='외식·카페',SPECIAL='특별지출',EAT=/배달|배민|우아한\s?형제|요기요|쿠팡\s?이츠|땡겨요/;
function eats(x,b){return !/배달\s*아님/.test(x||'')&&(!!b||EAT.test(x||''))}
function deliv(r){return r.c===DINE&&eats(r.x,r.b)}
function setEat(x,on,b){if(eats(x,b)===on)return x;x=x.replace(/배달\s*아님|배달/g,' ').replace(/\s+/g,' ').trim();return on?(eats(x,b)?x:('배달 '+x).trim()):eats(x,b)?(x+' 배달 아님').trim():x}
function limits(){return S.limits||S.cats.filter(function(c){return c.kind==='지출'&&c.budget>0}).map(function(c){return {name:c.name,per:'월',max:c.budget,cat:c.name,only:0}})}
function usage(per,g){return limits().filter(function(l){return l.per===per}).map(function(l){return {l:l,g:g,used:sum(within(g).filter(function(r){return r.c===l.cat&&(!l.only||deliv(r)===(l.only>0))}),'지출')}})}
function budget(name,list,label){return list.length?h('section',{'class':'card',id:'budget'},h('h2',{},name),list.map(function(u){var l=u.l,left=l.max-u.used;
  return h('button',{type:'button','class':'cat go',on:{click:function(){budgetSheet(u)}}},h('div',{css:'display:flex;justify-content:space-between;gap:12px'},h('span',{},l.name,label?h('span',{'class':'muted'},l.per==='주'?' 이번 주':' 이번 달'):''),h('span',{'class':'num'},won(u.used),icon('right'))),
    h('div',{'class':'bar','aria-hidden':'true',css:'background:var(--fill);border-radius:4px;overflow:hidden'},u.used>0?h('i',{css:'width:'+Math.min(100,u.used/l.max*100)+'%'+(left<0?';background:var(--bad)':'')}):''),h('div',{'class':'muted'},'한도 '+won(l.max)+' 중 ',left<0?h('b',{css:'color:var(--bad)'},won(-left)+' 넘음'):won(left)+' 남음'))})):''}

// 한도를 누르면 그 한도로 셈한 기록만 보여 줌
function budgetSheet(u){var l=u.l,left=l.max-u.used,rows=within(u.g).filter(function(r){return r.k==='지출'&&r.c===l.cat&&(!l.only||deliv(r)===(l.only>0))}).sort(function(a,b){return a.d<b.d?1:-1});
  sheet(l.name,[h('div',{'class':'muted'},l.per==='주'?md(u.g[0])+' ~ '+md(u.g[1]):monthName(u.g[0].slice(0,7))),h('div',{'class':'big num'},won(u.used)),h('div',{'class':'muted',css:'margin-bottom:12px'},'한도 '+won(l.max)+' 중 '+(left<0?won(-left)+' 넘음':won(left)+' 남음')),
    rows.length?h('div',{},rows.map(recItem)):h('div',{'class':'empty'},'아직 지출한 내역이 없습니다.')])}
function recItem(r){return h('button',{type:'button','class':'item',css:'width:100%;text-align:left',on:{click:function(){edit(r)}}},h('span',{},title(r)+(deliv(r)?' (배달)':''),h('span',{'class':'muted',css:'display:block'},[md(r.d),r.u,r.x!==title(r)?r.x:''].filter(Boolean).join(' · '))),h('span',{'class':'num'},won(r.a||0)))}

function snack(text,label,fn){clearTimeout(snackT);var s=$('snack');s.replaceChildren(h('span',{},text),label?h('button',{type:'button',on:{click:function(){s.hidden=true;fn()}}},label):'');s.hidden=false;snackT=setTimeout(function(){s.hidden=true},label?7000:3500)}
function drop(id){['book','wait'].forEach(function(k){S[k]=S[k].filter(function(x){return x.id!==id})})}
function put(x){drop(x.id);S[x.at==='내역'?'book':'wait'].push(x)}

function render(){var n=S.wait.length;
  $('tabs').replaceChildren.apply($('tabs'),[['book','내역'],['wait','확인'],['stat','정산'],['cal','일정'],['memo','메모']].map(function(t){
    return h('button',{type:'button','class':'tab','aria-current':tab===t[0]?'page':null,'aria-label':t[0]==='wait'&&n?'확인 '+n+'건':null,on:{click:function(){tab=t[0];render();window.scrollTo(0,0)}}},h('span',{},icon(t[0]),t[0]==='wait'&&n?h('b',{'class':'badge'},n>99?'99+':n):''),t[1])}));
  $('main').replaceChildren.apply($('main'),({book:viewBook,wait:viewWait,stat:viewStat,memo:viewMemo,cal:viewCal})[tab]())}

function viewBook(){
  var cur=S.now.slice(0,7),last=S.book.reduce(function(a,r){var m=r.d.slice(0,7);return m>a?m:a},cur);
  var all=S.book.filter(function(r){return r.d.slice(0,7)===month}),rows=all.filter(function(r){return !who||r.u===who}).sort(function(a,b){return a.d<b.d?1:a.d>b.d?-1:0});
  var out=[h('div',{'class':'nav'},ib('left','이전 달',function(){month=addMonth(month,-1);render()},month<=S.from),h('h1',{},monthName(month)),ib('right','다음 달',function(){month=addMonth(month,1);render()},month>=last)),
    h('div',{css:'padding:4px 4px 16px;display:flex;justify-content:space-between;align-items:flex-end'},h('div',{},h('div',{'class':'muted'},(who?who+' ':'')+'지출'),h('div',{'class':'big num'},won(sum(rows,'지출'))),h('div',{'class':'muted'},'수입 '+won(sum(rows,'수입')))),ib('refresh','새로고침',function(){load('tell')})),
    h('div',{'class':'chips'},['' ].concat(S.users).map(function(u){return h('button',{type:'button','class':'chip','aria-pressed':String(who===u),on:{click:function(){who=u;render()}}},u||'전체')}))];
  var due=open().filter(function(s){return s.left>0});
  if(due.length)out.splice(2,0,h('button',{type:'button','class':'owe',css:'margin:0 0 16px',on:{click:owed}},h('span',{},'남은 받을 돈 '+due.length+'건'),h('span',{'class':'num'},won(due.reduce(function(a,s){return a+s.left},0)))));
  if(month===cur&&!who&&limits().length)out.splice(2,0,budget('예산',usage('주',[monday(today()),addDay(monday(today()),6)]).concat(usage('월',[cur+'-01',cur+'-31'])),true));
  if(!rows.length)out.push(h('div',{'class':'empty'},'이 달에 확정된 기록이 없습니다.',S.wait.length?h('div',{},h('button',{'class':'link',on:{click:function(){tab='wait';render()}}},'확인할 것 '+S.wait.length+'건 보기')):''));
  var day='',box;
  rows.forEach(function(r){var d=r.d.slice(0,10);
    if(d!==day){day=d;var t=sum(rows.filter(function(x){return x.d.slice(0,10)===d}),'지출');out.push(h('div',{'class':'day'},h('span',{},dayName(d)),h('span',{'class':'num'},t?won(t):'')));box=h('div',{'class':'list'});out.push(box)}
    box.append(h('button',{type:'button','class':'row',on:{click:function(){if(r.g&&spOf(r.g)&&find(r.g))group(r.g);else edit(r)}}},h('span',{'class':'l'},h('span',{'class':'t'},title(r)),h('span',{'class':'muted'},[(r.c||'미정')+(deliv(r)?' (배달)':''),r.u,share(r),r.x!==title(r)?r.x:''].filter(Boolean).join(' · '))),h('span',{'class':'num'},(r.k==='수입'?'+':'')+won(r.a||0),r.k==='이체'?h('span',{'class':'muted',css:'text-align:right;font-weight:400'},'이체'):'')))});
  if(ask)out.push(h('button',{type:'button','class':'btn2',css:'background:var(--act-soft);margin-top:20px',on:{click:function(){var a=ask;ask=null;a.prompt();render()}}},'홈 화면에 앱으로 설치'));
  if(WEB&&!pushOn())out.push(h('button',{type:'button','class':'btn2',css:'margin-top:20px',on:{click:alarm}},'휴대폰 알림 켜기'));
  out.push(h('div',{css:'text-align:center;margin-top:20px'},pushOn()?h('button',{type:'button','class':'link',on:{click:alarm}},'알림 설정'):'',h('a',{'class':'link',css:'display:inline-block;line-height:44px;text-decoration:none',href:S.url,target:'_blank',rel:'noopener noreferrer'},'구글 시트 열기'),h('div',{'class':'muted'},h('span',{id:'times'},timeText()))));
  return out}
function share(r){var s=spOf(r.id),p=r.g&&find(r.g);return s?(s.done?won(s.total)+' 정산 끝':won(s.total)+'의 '+s.ours+'/'+s.all):p?title(p):''}
function title(r){return r.s||(r.p==='직접 입력'&&!r.x?(r.c||'직접 입력'):r.t)}

function viewWait(){
  var out=[h('div',{'class':'nav'},h('h1',{css:'padding-left:4px'},'확인할 것 '+(S.wait.length?S.wait.length+'건':'')),ib('refresh','새로고침',function(){load('tell')})),h('button',{type:'button','class':'addbtn',on:{click:function(){edit(null)}}},'+ 적기')];
  if(!S.wait.length){out.push(h('div',{'class':'empty'},'모두 확인했습니다.'));return out}
  out.push(h('p',{'class':'muted',css:'margin:0 4px 12px'},'카테고리를 누르면 내역에 기록됩니다.'));
  S.wait.slice().sort(function(a,b){return a.d<b.d?1:-1}).forEach(function(r){
    var hint=(r.m.match(/(?:후보|제안)\s*[:：]\s*([^)]+)/)||['',''])[1].split(/[,、]/).map(function(x){return x.trim()});
    var note=/중복 의심/.test(r.m)?'앞서 같은 금액의 알림이 있었습니다. 같은 결제면 삭제해 주세요.':/받기 전/.test(r.m)?'송금을 받으셨으면 카테고리를 골라 주세요.':r.a===null?'금액을 읽지 못했습니다. 카테고리를 누르고 금액을 적어 주세요.':'';
    var kind=r.k||'지출',list=S.cats.filter(function(c){return c.name!==BACK&&(c.kind===kind||hint.indexOf(c.name)>=0)}).sort(function(a,b){return hint.indexOf(b.name)-hint.indexOf(a.name)});
    var groups=open().filter(function(s){return near(r,s)}).slice(0,3);
    var card=h('section',{'class':'card'},h('div',{'class':'whead'},h('span',{},title(r)),h('span',{'class':'num'},r.a===null?'금액 모름':(r.k==='수입'?'+':'')+won(r.a))),h('p',{'class':'muted',css:'margin:2px 0 12px'},[r.d?dayName(r.d).split(' ').slice(0,2).join(' ')+' '+r.d.slice(11):'',r.u,r.p,r.x!==title(r)?r.x:''].filter(Boolean).join(' · ')),note?h('p',{'class':'warn'},note):'',
      groups.length?h('div',{css:'margin-bottom:14px'},h('p',{'class':'muted',css:'margin:0 0 8px'},'나눠 낸 돈을 받은 건가요?'),h('div',{'class':'chips'},groups.map(function(s){return h('button',{type:'button','class':'chip hint',on:{click:function(){link(r,s)}}},title(find(s.id))+' (남은 '+won(s.left)+')')}))):'',
      h('div',{'class':'chips'},list.reduce(function(a,c){return a.concat(c.name===DINE?[c,{kind:c.kind,name:c.name,eat:true}]:[c])},[]).map(function(c){return h('button',{type:'button','class':'chip'+(hint.indexOf(c.name)>=0?' hint':''),on:{click:function(){if(r.a===null)return edit(r,c);pick(r,c)}}},c.eat?'배달':c.name)})),
      h('div',{'class':'wfoot'},h('button',{type:'button','class':'link bad',on:{click:function(){remove(r)}}},'삭제'),h('button',{type:'button','class':'link',on:{click:function(){edit(r)}}},'자세히 고치기')));
    out.push(card)});
  return out}
function pick(r,c){var x=Object.assign({},r,{at:'내역',k:c.kind,c:c.name,m:'',x:c.eat?setEat(r.x,true,r.b):r.x}),q={id:r.id,cat:c.name,kind:c.kind};if(x.x!==r.x)q.detail=x.x;put(x);render();send('edit',q);snack('기록했습니다: '+c.name+(deliv(x)?' (배달)':''),'고치기',function(){edit(find(r.id)||x)})}
function remove(r){r=find(r.id)||r;drop(r.id);refit(r.g,-1);render();send('del',{id:r.id});snack('삭제했습니다.','되돌리기',function(){put(r);refit(r.g,1);render();send('undo',{id:r.id})})}

function newId(){var a=new Uint8Array(9),s='k';crypto.getRandomValues(a);a.forEach(function(x){s+=(x%36).toString(36)});return s}
function edit(r,preset){
  var d=$('dlg'),f=r?{kind:preset?preset.kind:r.k||'지출',cat:preset?preset.name:r.c,user:r.u}:{kind:'지출',cat:'',user:S.me},id=r?r.id:newId(),sp=r&&spOf(r.id),div=sp?{all:sp.all,ours:sp.ours}:null;
  var amt=h('input',{'class':'inp amt num',inputmode:'numeric',autocomplete:'off',id:'f-a',placeholder:'0'}),date=h('input',{'class':'inp',type:'date',id:'f-d'}),det=h('input',{'class':'inp',id:'f-x',maxlength:300,autocomplete:'off',placeholder:'예: 점심 김밥'}),neg=h('input',{type:'checkbox'}),rule=h('input',{type:'checkbox'});
  if(r){if(r.a!==null)amt.value=Math.abs(sp?sp.total:r.a).toLocaleString('ko-KR');neg.checked=!sp&&r.a<0;det.value=r.x}date.value=r&&r.d?r.d.slice(0,10):today();
  amt.addEventListener('input',function(){var v=amt.value.replace(/\D/g,'').slice(0,11);amt.value=v?Number(v).toLocaleString('ko-KR'):'';drawDiv()});neg.addEventListener('change',function(){drawDiv()});
  var kinds=h('div',{'class':'seg',role:'group','aria-label':'구분'}),cats=h('div',{'class':'chips'}),users=h('div',{'class':'seg',role:'group','aria-label':'누구'}),err=h('p',{'class':'err',role:'alert',hidden:true}),save=h('button',{'class':'save',type:'submit'},'저장');
  function btn(cls,label,on,fn){return h('button',{type:'button','class':cls,'aria-pressed':String(on),on:{click:fn}},label)}
  var eat=h('input',{type:'checkbox'}),eatSet=!!(preset&&preset.eat),eatBox=h('label',{'class':'chk'},eat,'배달 (배달 한도로 계산)');
  function drawEat(){eatBox.hidden=f.kind!=='지출'||f.cat!==DINE;if(!eatSet)eat.checked=eats(det.value,r&&r.b)}
  eat.addEventListener('change',function(){eatSet=true});det.addEventListener('input',drawEat);
  var divBox=h('div'),amtLab=h('label',{'class':'lab','for':'f-a'});
  function drawDiv(){var ok=f.kind==='지출'&&!neg.checked,n=Number(amt.value.replace(/\D/g,'')),mine=div?Math.round(n*div.ours/div.all):0;divBox.hidden=!ok;amtLab.textContent=ok&&div?'카드로 낸 금액 (원)':'금액 (원)';
    var c=h('input',{type:'checkbox',on:{change:function(){if(!c.checked&&sp&&sp.got){c.checked=true;return fail('묶어 둔 받은 돈을 먼저 풀어 주세요.')}div=c.checked?{all:2,ours:1}:null;drawDiv()}}});c.checked=!!div;
    function stp(label,k,lo,hi){return h('div',{'class':'step'},h('span',{},label),h('div',{},h('button',{type:'button','aria-label':label+' 줄이기',disabled:div[k]<=lo,on:{click:function(){div[k]--;div.ours=Math.min(div.ours,div.all-1);drawDiv()}}},'−'),h('b',{'class':'num'},div[k]+'명'),h('button',{type:'button','aria-label':label+' 늘리기',disabled:div[k]>=hi,on:{click:function(){div[k]++;drawDiv()}}},'+')))}
    divBox.replaceChildren(h('label',{'class':'chk'},c,'여럿이 나눠 낼 결제'),div?h('div',{'class':'box'},stp('우리를 포함해 모두','all',2,50),stp('그중 우리','ours',1,div.all-1),h('div',{css:'font-weight:600'},'우리 몫 '+won(mine)),h('div',{'class':'muted'},'받을 돈 '+won(n-mine)+' · 지출에는 우리 몫만 잡힙니다.')):'')}
  function draw(){err.hidden=true;drawDiv();drawEat();
    kinds.replaceChildren.apply(kinds,['지출','수입','이체'].map(function(k){return btn('',k,f.kind===k,function(){if(f.kind!==k){f.kind=k;f.cat=''}draw()})}));
    cats.replaceChildren.apply(cats,S.cats.filter(function(c){return c.kind===f.kind&&c.name!==BACK}).map(function(c){return btn('chip',c.name,f.cat===c.name,function(){f.cat=c.name;draw()})}));
    users.replaceChildren.apply(users,S.users.map(function(u){return btn('',u,f.user===u,function(){f.user=u;draw()})}))}
  eat.checked=eatSet;draw();
  function fail(t){err.textContent=t;err.hidden=false;err.scrollIntoView({block:'nearest'})}
  d.replaceChildren(h('form',{novalidate:true,on:{submit:function(ev){ev.preventDefault();if(!d.open)return;
      var n=Number(amt.value.replace(/\D/g,''));if(!n){fail('금액을 적어 주세요.');amt.focus();return}if(!f.cat)return fail('카테고리를 골라 주세요.');if(!date.value)return fail('날짜를 골라 주세요.');
      var x=det.value.replace(/\s+/g,' ').trim();if(f.kind==='지출'&&f.cat===DINE&&eatSet)x=setEat(x,eat.checked,r&&r.b);var old=r&&(find(id)||r),n2=neg.checked?-n:n,now=clock();
      var item=Object.assign(old?{}:{s:'',p:'직접 입력'},old||{},{at:'내역',id:id,u:f.user,k:f.kind,c:f.cat,a:n2,x:x,m:old&&old.at==='내역'?old.m:'',d:old&&old.d.slice(0,10)===date.value?old.d:!old&&date.value===now.slice(0,10)?now:date.value+' 12:00'});
      if(item.p==='직접 입력'&&!item.s)item.t=x||'직접 입력:';
      var use=f.kind==='지출'&&!neg.checked?div:null,cur=spOf(id);if(cur&&cur.got&&!use)return fail('묶어 둔 받은 돈을 먼저 풀어 주세요.');
      var was=old&&old.g;if(was&&f.cat!==BACK)item.g='';
      put(item);S.splits=S.splits||[];
      if(use){if(!cur){cur={id:id,done:false};S.splits.push(cur)}var same=cur.all===use.all&&cur.ours===use.ours;cur.total=n;cur.all=use.all;cur.ours=use.ours;if(!same)cur.done=false;fit(cur,cur.got?1:0)}else if(cur)S.splits=S.splits.filter(function(s){return s!==cur});
      if(was)refit(was,-1);
      if(!r){month=item.d.slice(0,7)>=S.from?item.d.slice(0,7):month;tab='book'}d.close();render();snack('기록했습니다: '+f.cat+(deliv(item)?' (배달)':''));
      send(r?'edit':'add',{id:id,amount:n2,cat:f.cat,kind:f.kind,user:f.user,date:date.value,detail:x,rule:rule.checked,split:use?{all:use.all,ours:use.ours}:r&&sp?0:undefined})}}},
    h('div',{'class':'nav'},h('h1',{},r?'기록 고치기':'새로 적기'),ib('close','닫기',function(){d.close()})),
    r?h('p',{'class':'muted',css:'margin:0'},[title(r),r.p].filter(Boolean).join(' · ')):'',
    amtLab,amt,h('label',{'class':'chk'},neg,'취소나 환불이라 빼는 금액'),
    kinds,divBox,sp?h('button',{type:'button','class':'link',on:{click:function(){group(id)}}},'받은 돈 보기'):'',h('div',{'class':'lab'},'카테고리'),cats,eatBox,
    h('label',{'class':'lab','for':'f-x'},'상세 내역 (선택)'),det,
    h('div',{'class':'two'},h('div',{},h('label',{'class':'lab','for':'f-d'},'날짜'),date),h('div',{},h('div',{'class':'lab'},'누구'),users)),
    r&&r.s?h('label',{'class':'chk'},rule,h('span',{},'다음부터 "'+r.s+'"은(는) 이 카테고리로 자동 분류')):'',err,save,
    r?h('div',{css:'text-align:center;margin-top:8px'},h('button',{type:'button','class':'link bad',on:{click:function(){d.close();remove(r)}}},'삭제')):''));
  if(!d.open)d.showModal();d.scrollTop=0;if(!r||preset)amt.focus()}
$('dlg').addEventListener('click',function(e){if(e.target===this)this.close()});

function sheet(name,kids){var d=$('dlg');d.replaceChildren(h('div',{'class':'pad'},h('div',{'class':'nav'},h('h1',{},name),ib('close','닫기',function(){d.close()})),kids));if(!d.open)d.showModal();d.scrollTop=0}
function owed(){sheet('남은 받을 돈',open().filter(function(s){return s.left>0}).sort(function(a,b){return find(a.id).d<find(b.id).d?1:-1}).map(function(s){var r=find(s.id);
  return h('button',{type:'button','class':'item',css:'width:100%;text-align:left',on:{click:function(){group(s.id)}}},h('span',{},title(r),h('span',{'class':'muted',css:'display:block'},md(r.d)+' · '+r.u+' · '+won(s.total)+'을 '+s.all+'명이')),h('span',{'class':'num'},won(s.left)))}))}
function group(id){var s=spOf(id),r=find(id);if(!s||!r)return $('dlg').close();
  var got=S.book.filter(function(x){return x.g===id}),can=s.done?[]:S.wait.concat(S.book).filter(function(x){return near(x,s)}).sort(function(a,b){return a.d<b.d?1:-1}).slice(0,10);
  function line(l,v){return h('div',{'class':'pair'},h('span',{},l),h('span',{'class':'num',css:'font-weight:600'},v))}
  function list(name,rows,label,fn){return rows.length?[h('div',{'class':'lab'},name)].concat(rows.map(function(x){return h('div',{'class':'item'},h('span',{},title(x),h('span',{'class':'muted',css:'display:block'},md(x.d)+' · '+x.u)),h('span',{'class':'num'},won(x.a)),h('button',{type:'button','class':'link',on:{click:function(){fn(x);group(id)}}},label))})):[]}
  sheet(title(r),[line('카드로 낸 금액',won(s.total)),line('우리 몫 ('+s.all+'명 중 '+s.ours+'명)',won(s.share)),line('받은 돈',won(s.got)),s.done?line('지출로 잡힌 금액',won(r.a)):line('남은 받을 돈',won(s.left))].concat(
    list('받은 돈',got,'풀기',function(x){unlink(x,s)}),list('이 모임의 돈인가요?',can,'묶기',function(x){link(x,s)}),
    s.done?h('button',{type:'button','class':'btn2',on:{click:function(){fit(s,0,false);render();send('end',{id:id,on:false});group(id)}}},'정산 끝 취소하고 다시 받기'):[h('button',{type:'button','class':'save',on:{click:function(){fit(s,0,true);render();send('end',{id:id,on:true});$('dlg').close();snack('정산을 끝냈습니다.')}}},'정산 끝'),s.left>0?h('p',{'class':'muted',css:'margin:8px 0 0'},'지금 끝내면 못 받은 '+won(s.left)+'이 우리 지출에 더해집니다.'):''],
    h('button',{type:'button','class':'btn2',on:{click:function(){edit(r)}}},'인원이나 금액 고치기')))}

function range(a){if(mode==='month'){var m=a.slice(0,7);return [m+'-01',addDay(addMonth(m,1)+'-01',-1)]}var s=monday(a);return [s,addDay(s,6)]}
function step(a,n){return mode==='month'?addMonth(a.slice(0,7),n)+'-01':addDay(monday(a),7*n)}
function within(g){return S.book.filter(function(r){var d=r.d.slice(0,10);return d>=g[0]&&d<=g[1]})}
function viewStat(){
  var g=range(anchor),rows=within(g),prev=within(range(step(anchor,-1))),sp=sum(rows,'지출'),inc=sum(rows,'수입'),diff=sp-sum(prev,'지출'),nowG=range(today()),pl=mode==='month'?'지난달':'지난주';
  function tile(l,v,s){return h('div',{},h('div',{'class':'muted'},l),h('div',{'class':'v num'},v),s?h('div',{'class':'muted'},s):'')}
  var out=[h('div',{'class':'seg',css:'margin-top:8px'},[['week','주간'],['month','월간']].map(function(m){return h('button',{type:'button','aria-pressed':String(mode===m[0]),on:{click:function(){mode=m[0];anchor=today();render()}}},m[1])})),
    h('div',{'class':'nav'},ib('left','이전',function(){anchor=step(anchor,-1);render()},range(step(anchor,-1))[0]<S.from+'-01'),h('h1',{},mode==='month'?monthName(anchor):md(g[0])+' ~ '+md(g[1])),ib('right','다음',function(){anchor=step(anchor,1);render()},g[0]>=nowG[0])),
    h('section',{'class':'card'},h('div',{'class':'muted'},'지출'),h('div',{'class':'big num'},won(sp)),h('div',{'class':'muted',css:'margin-bottom:16px'},diff===0?(mode==='month'?'지난달과':'지난주와')+' 같음':'직전 '+(mode==='month'?'달':'주')+(g[0]===nowG[0]?' 전체보다 ':'보다 ')+won(Math.abs(diff))+(diff>0?' 늘어남':' 줄어듦')),
      h('div',{'class':'tiles'},tile('수입',won(inc)),tile('남은 돈',won(inc-sp)),tile('저축률',inc>0?Math.round((inc-sp)/inc*100)+'%':'수입 없음')))];
  if(S.wait.length)out.push(h('p',{'class':'muted',css:'margin:0 4px 12px'},'확인할 것 '+S.wait.length+'건은 아직 합계에 없습니다.'));
  out.push(budget('예산',usage(mode==='month'?'월':'주',g)));
  if(mode==='month')out.push(speed(anchor.slice(0,7)));
  out.push(share2(rows,sp,g));if(mode==='month')out.push(fixCard(anchor.slice(0,7)));
  var us=S.users.map(function(u){return sum(rows.filter(function(r){return r.u===u}),'지출')}),pos=us.reduce(function(a,b){return a+Math.max(0,b)},0);
  if(pos>0)out.push(h('section',{'class':'card'},h('h2',{},'누가 썼나'),h('div',{'class':'split','aria-hidden':'true'},us.map(function(v,i){return v>0?h('i',{css:'flex:'+v+' 0 0;background:var(--u'+i%2+')'}):''})),S.users.map(function(u,i){return h('div',{'class':'pair'},h('span',{},h('i',{'class':'dot',css:'background:var(--u'+i%2+')'}),u+' '+Math.round(Math.max(0,us[i])/pos*100)+'%'),h('span',{'class':'num'},won(us[i])))})));
  out.push(trend(g));return out}
// ---- 지출 속도: 한 달을 지난달이나 작년 같은 달과 견줌. 기록을 시작하기 전은 0원이 아니라 '기록 없음'으로 봄
function nice(v){v=Math.max(1e4,v);var e=Math.pow(10,Math.floor(Math.log10(v)));return [1,2,4,5,10].map(function(k){return k*e}).filter(function(x){return x>=v})[0]}
function monthName2(m){return m.slice(0,4)===anchor.slice(0,4)||m===addMonth(anchor.slice(0,7),-1)?+m.slice(5,7)+'월':monthName(m)}
function speed(m){
  var by={},cur=today().slice(0,7),fst=S.book.reduce(function(a,r){return r.d&&r.d.slice(0,10)<a?r.d.slice(0,10):a},S.first||today());
  Object.keys(S.old||{}).forEach(function(d){by[d]=S.old[d].slice()});
  S.book.forEach(function(r){if(r.k!=='지출'||!r.d)return;var d=r.d.slice(0,10),o=by[d]||(by[d]=[0,0]);o[0]+=r.a||0;if(r.c===SPECIAL)o[1]+=r.a||0});
  function mon(m){var n=+addDay(addMonth(m,1)+'-01',-1).slice(8),x={m:m,n:n,v:[],sp:false,off:(utc(m+'-01').getUTCDay()+6)%7},i,o,late=0;
    for(i=1;i<=n;i++){o=by[m+'-'+two(i)]||[0,0];if(o[1])x.sp=true;if(o[0])late=i;x.v.push(noSp?o[0]-o[1]:o[0])}
    x.from=fst.slice(0,7)===m?+fst.slice(8,10):fst.slice(0,7)<m?1:99;x.to=m<cur?n:m===cur?Math.max(late,+today().slice(8)):0;x.has=x.from<=x.to;x.name=monthName2(m);
    x.sum=function(a,b){return x.v.slice(a-1,b).reduce(function(p,q){return p+q},0)};
    x.weeks=[];for(i=1;i<=n;i++){var k=Math.floor((i-1+x.off)/7);if(!x.weeks[k])x.weeks[k]={a:i,b:i};x.weeks[k].b=i}
    x.weeks.forEach(function(w){w.v=x.sum(w.a,w.b);w.on=w.a<=x.to&&w.b>=x.from});return x}
  var A=mon(m),B=mon(addMonth(m,vs==='m'?-1:-12)),out=[],W=330,H=180,L=40,F=22,T=14,N,xs,read,draw,cross=sv('line',{y1:T,y2:H-F,stroke:'var(--sub)','stroke-width':1,visibility:'hidden'}),info=h('div',{'class':'muted',id:'read','aria-live':'polite',css:'min-height:42px;margin-top:4px'});
  var g=sv('svg',{'class':'tr',viewBox:'0 0 '+W+' '+H,role:'group',tabindex:0,css:'','aria-label':A.name+' 지출 속도. 좌우 화살표로 날짜를 옮길 수 있습니다.'});g.style.touchAction='pan-y';
  function axis(top){var y=function(v){return T+(H-F-T)*(1-Math.max(0,v)/top)};[0,.5,1].forEach(function(k){g.append(sv('line',{x1:L,x2:W,y1:y(top*k),y2:y(top*k),stroke:'var(--line)'}),sv('text',{x:L-6,y:y(top*k)+4,'text-anchor':'end'},short(top*k)))});return y}
  function label(x,t,a){g.append(sv('text',{x:x,y:H-6,'text-anchor':a||'middle'},t))}
  function say(who,t){return h('div',{},h('i',{'class':'dot',css:'background:var(--'+(who===A?'spend':'cmp')+')'}),t)}
  var avg=0,first,y;
  if(pace==='month'){
    N=31;xs=function(i){return L+4+(W-L-10)*i/30};y=axis(nice(Math.max(A.sum(1,A.n),B.has?B.sum(1,B.n):0)));
    [B,A].forEach(function(X){if(!X.has)return;var c=X===A?'spend':'cmp',t=0,p=[],i;for(i=1;i<=X.to;i++){t+=X.v[i-1];if(i>=X.from)p.push([xs(i-1),y(t)])}
      g.append(sv('path',{d:'M'+p.map(function(q){return q[0].toFixed(1)+' '+q[1].toFixed(1)}).join('L'),fill:'none',stroke:'var(--'+c+')','stroke-width':2,'stroke-linejoin':'round','stroke-linecap':'round'}),sv('circle',{cx:p[p.length-1][0],cy:p[p.length-1][1],r:4.5,fill:'var(--'+c+')',stroke:'var(--card)','stroke-width':2}))});
    label(xs(0),'1일','start');label(xs(14),'15일');label(xs(30),'31일','end');first=A.has?A.to-1:0;
    read=function(i){return [A,B].filter(function(X){return X.has}).map(function(X){var d=Math.min(i+1,X.n);return say(X,X.name+' '+d+'일까지 '+(d<X.from?'기록 없음':d>X.to?'아직 안 온 날':won(X.sum(1,d))))})}
  }else{
    var wk=pace==='week',list=function(X){return wk?X.weeks:X.v.map(function(v,i){return {a:i+1,b:i+1,v:v,on:i+1>=X.from&&i+1<=X.to}})},a=list(A),b=B.has?list(B):[],on=a.filter(function(q){return q.on});
    N=Math.max(a.length,b.length);avg=on.length?A.sum(1,A.n)/on.length:0;var bw=(W-L)/N,w=Math.min(wk?16:7,(bw-(wk?10:2))/(b.length?2:1));xs=function(i){return L+bw*(i+.5)};
    y=axis(nice(Math.max.apply(null,a.concat(b).map(function(q){return q.v}).concat([avg]))));
    var bar=function(x,v,c){if(v<=0)return;var t=y(v),z=H-F,r=Math.min(4,w/2,z-t);g.append(sv('path',{fill:'var(--'+c+')',d:'M'+x+' '+z+'V'+(t+r)+'q0 '+-r+' '+r+' '+-r+'h'+(w-2*r)+'q'+r+' 0 '+r+' '+r+'V'+z+'z'}))};
    for(var i=0;i<N;i++){if(b.length){if(b[i]&&b[i].on)bar(xs(i)-w-.5,b[i].v,'cmp');if(a[i])bar(xs(i)+.5,a[i].v,'spend')}else if(a[i])bar(xs(i)-w/2,a[i].v,'spend');
      if(wk)label(xs(i),(i+1)+'주');else if([1,8,15,22,29].indexOf(i+1)>=0)label(xs(i),(i+1)+'일')}
    if(avg>0)g.append(sv('line',{x1:L,x2:W,y1:y(avg),y2:y(avg),stroke:'var(--ink)','stroke-dasharray':'4 3','stroke-width':1}),sv('text',{x:W,y:y(avg)-4,'text-anchor':'end','class':'on',style:'paint-order:stroke;stroke:var(--card);stroke-width:3px'},'평균'));
    first=0;a.forEach(function(q,i){if(q.on&&q.a<=A.to)first=i});
    read=function(i){return [[A,a],[B,b]].filter(function(p){return p[0].has&&p[1][i]}).map(function(p){var q=p[1][i],X=p[0];return say(X,X.name+' '+(wk?(i+1)+'주('+(q.a===q.b?q.a:q.a+'~'+q.b)+'일) ':q.a+'일 ')+(q.on?won(q.v):q.a>X.to?'아직 안 온 날':'기록 없음'))})}
  }
  g.append(cross);var at=first;
  function move(i,show){at=Math.max(0,Math.min(N-1,i));cross.setAttribute('x1',xs(at));cross.setAttribute('x2',xs(at));if(show)cross.setAttribute('visibility','visible');info.replaceChildren.apply(info,read(at))}
  function point(e){var r=g.getBoundingClientRect(),x=(e.clientX-r.left)*W/r.width;move(pace==='month'?Math.round((x-L-4)/(W-L-10)*30):Math.floor((x-L)/((W-L)/N)),true)}
  g.addEventListener('pointerdown',point);g.addEventListener('pointermove',point);g.addEventListener('keydown',function(e){var d={ArrowLeft:-1,ArrowRight:1}[e.key];if(d){e.preventDefault();move(at+d,true)}});move(first);
  function pair(l,v,sub){return h('div',{'class':'pair'},h('span',{},l,sub?h('span',{'class':'muted',css:'display:block'},sub):''),h('span',{'class':'num',css:'font-weight:600'},v))}
  function seg(list,now,fn,name){return h('div',{'class':'seg',role:'group','aria-label':name,css:'margin-bottom:10px'},list.map(function(q){return h('button',{type:'button','aria-pressed':String(now===q[0]),on:{click:function(){var t=window.scrollY;fn(q[0]);render();window.scrollTo(0,t)}}},q[1])}))}
  out.push(h('h2',{},'지출 속도'),seg([['month','월별'],['week','주별'],['day','일별']],pace,function(v){pace=v},'지출 속도 단위'),seg([['m','지난달과 비교'],['y','작년 같은 달과 비교']],vs,function(v){vs=v},'비교할 달'),
    h('div',{'class':'legend'},[A,B].map(function(X){return h('span',{},h('i',{'class':'dot',css:'background:var(--'+(X===A?'spend':'cmp')+')'}),X.name+(X.has?'':' (기록 없음)'))})),g,info);
  if(pace==='month'){out.push(pair(A.name+' 지출',A.has?won(A.sum(1,A.n)):'기록 없음'),pair(B.name+' 지출',B.has?won(B.sum(1,B.n)):'기록 없음'));
    if(A.has&&B.has&&B.from===1&&A.from===1){var d=Math.min(A.to,B.n),z=A.sum(1,A.to)-B.sum(1,A.m<cur?B.n:d);out.push(h('p',{id:'pace',css:'margin:8px 0 0;font-weight:600'},B.name+(A.m<cur?'보다 ':' '+d+'일까지보다 ')+(z===0?'같게 썼습니다.':won(Math.abs(z))+(z>0?' 더 썼습니다.':' 덜 썼습니다.'))))}
  }else{out.push(pair(pace==='week'?'주 평균 지출':'하루 평균 지출',won(Math.round(avg)),A.name));
    if(B.has){var bl=(pace==='week'?B.weeks:B.v.map(function(v,i){return {on:i+1>=B.from&&i+1<=B.to}})).filter(function(q){return q.on}).length;out.push(pair(pace==='week'?'주 평균 지출':'하루 평균 지출',won(Math.round(B.sum(1,B.n)/bl)),B.name))}
    if(pace==='day'){var no=0;for(var j=A.from;j<=A.to&&A.has;j++){var ds=m+'-'+two(j);if(ds<today()&&!(by[ds]&&by[ds][0]))no++}out.push(pair('무지출',no+'일',A.name+', 오늘은 빼고 셈'))}}
  [A,B].forEach(function(X){if(X.has&&X.from>1)out.push(h('p',{'class':'muted',css:'margin:8px 0 0'},X.name+'은 '+X.from+'일부터의 기록만 있습니다.'))});
  if(!B.has)out.push(h('p',{'class':'muted',css:'margin:8px 0 0'},monthName(B.m)+'에는 가계부 기록이 없어 아직 비교할 수 없습니다.'));
  if(A.sp||B.sp){var c=h('input',{type:'checkbox',on:{change:function(){noSp=c.checked;var t=window.scrollY;render();window.scrollTo(0,t)}}});c.checked=noSp;out.push(h('label',{'class':'chk'},c,'특별지출 빼고 보기'))}
  return h('section',{'class':'card',id:'speed'},out)}

// ---- 카테고리별 지출: 큰 것 다섯 가지와 나머지
var HUE=['c0','c1','c2','c3','c4'];
function share2(rows,sp,g){
  var by={};rows.forEach(function(r){if(r.k==='지출')by[r.c||'미정']=(by[r.c||'미정']||0)+(r.a||0)});
  var names=Object.keys(by).filter(function(c){return by[c]!==0}).sort(function(a,b){return by[b]-by[a]});
  if(!names.length)return h('div',{'class':'empty',css:'padding:24px'},'이 기간에 확정된 지출이 없습니다.');
  var good=names.filter(function(c){return by[c]>0}),all=good.reduce(function(a,c){return a+by[c]},0),part=good.slice(0,5).map(function(c,i){return [by[c],HUE[i]]}),rest=good.slice(5).reduce(function(a,c){return a+by[c]},0),kids=[];
  if(rest)part.push([rest,'cmp']);
  if(all>0){var C=2*Math.PI*62,s=sv('svg',{viewBox:'0 0 180 180','aria-hidden':'true',style:'display:block;width:180px;margin:0 auto 12px'}),done=0;
    part.forEach(function(p){var len=C*p[0]/all,gap=part.length>1?Math.min(2,len/2):0;s.append(sv('circle',{cx:90,cy:90,r:62,fill:'none',stroke:'var(--'+p[1]+')','stroke-width':34,'stroke-dasharray':(len-gap).toFixed(2)+' '+(C-len+gap).toFixed(2),'stroke-dashoffset':(-done).toFixed(2),transform:'rotate(-90 90 90)'}));done+=len});
    s.append(sv('text',{x:90,y:86,'text-anchor':'middle',style:'font-size:13px;fill:var(--sub)'},good[0]),sv('text',{x:90,y:106,'text-anchor':'middle',style:'font-size:18px;font-weight:700;fill:var(--ink)'},Math.round(by[good[0]]/all*100)+'%'));kids.push(s)}
  (allCats?names:names.slice(0,5)).forEach(function(c,i){kids.push(h('button',{type:'button','class':'item go',css:'width:100%;text-align:left',on:{click:function(){catSheet(c,g)}}},
    h('span',{},h('i',{'class':'dot',css:'background:var(--'+(i<5&&by[c]>0?HUE[i]:'cmp')+')'}),c+' ',h('span',{'class':'muted'},all>0&&by[c]>0?Math.round(by[c]/all*100)+'%':'')),h('span',{'class':'num',css:'font-weight:600'},won(by[c])),icon('right')))});
  if(names.length>5)kids.push(h('button',{type:'button','class':'btn2',on:{click:function(){allCats=!allCats;var t=window.scrollY;render();window.scrollTo(0,t)}}},allCats?'다섯 가지만 보기':'전체 보기 ('+names.length+'가지)'));
  return h('section',{'class':'card',id:'cats'},h('h2',{},'카테고리별 지출'),kids)}
function catSheet(c,g){
  var m=g[1].slice(0,7),start=S.book.reduce(function(a,r){var x=r.d.slice(0,7);return x<a?x:a},today().slice(0,7)),ms=[],i;for(i=5;i>=0;i--){var x=addMonth(m,-i);if(x>=start&&x>=S.from)ms.push([x,S.book.reduce(function(a,r){return a+(r.k==='지출'&&(r.c||'미정')===c&&r.d.slice(0,7)===x?r.a||0:0)},0)])}
  var max=ms.reduce(function(a,q){return Math.max(a,q[1])},1),rows=within(g).filter(function(r){return r.k==='지출'&&(r.c||'미정')===c}).sort(function(a,b){return a.d<b.d?1:-1});
  sheet(c,[h('div',{'class':'lab'},'월별 지출'),ms.map(function(q){return h('div',{'class':'cat'},h('div',{css:'display:flex;justify-content:space-between'},h('span',{},monthName(q[0])),h('span',{'class':'num'},won(q[1]))),h('div',{'class':'bar','aria-hidden':'true'},q[1]>0?h('i',{css:'width:'+q[1]/max*100+'%'}):''))}),
    h('div',{'class':'lab'},(mode==='month'?monthName(m):md(g[0])+' ~ '+md(g[1]))+' 기록 '+rows.length+'건'),rows.map(recItem)].reduce(function(a,b){return a.concat(b)},[]))}

// ---- 고정 지출: 시트의 고정지출 탭과 같은 자료
function fixIn(f,m){ // 그 달에 해당하면 { n: 회차, paid: 나간 금액 또는 null }
  var n=f.start?(+m.slice(0,4)-f.start.slice(0,4))*12+ +m.slice(5,7)-f.start.slice(5,7)+1:0,cur=today().slice(0,7);if(f.start&&(n<1||(f.total&&n>f.total)))return null;
  var rs=S.book.filter(function(r){return r.d.slice(0,7)===m&&r.u===f.user&&r.k===f.kind&&(r.s===f.name||r.x===f.name)}),paid=rs.length?rs.reduce(function(a,r){return a+(r.a||0)},0):f.last===m?f.amount||0:null;
  if(paid===null&&m<cur&&!f.start)return null;return {f:f,n:n,paid:paid}}
function dayText(f){return f.day===31?'매달 말일':'매달 '+f.day+'일'}
function fixCard(m){
  if(!S.fixed)return '';var past=m<today().slice(0,7),list=S.fixed.filter(function(f){return f.kind==='지출'}).map(function(f){return fixIn(f,m)}).filter(Boolean).sort(function(a,b){return a.f.day-b.f.day});
  var paid=list.reduce(function(a,x){return a+(x.paid||0)},0),left=list.filter(function(x){return x.paid===null}),rest=left.reduce(function(a,x){return a+(x.f.amount||0)},0);
  return h('section',{'class':'card',id:'fixed'},h('div',{css:'display:flex;justify-content:space-between;gap:12px;align-items:baseline'},h('h2',{},'고정 지출'),list.length?h('span',{'class':'muted num'},'총 '+won(paid+rest)+(past?'':' 예상')):''),
    list.length?[h('div',{'class':'pair'},h('span',{},'나간 고정 지출'),h('span',{'class':'num',css:'font-weight:600'},won(paid))),h('div',{'class':'pair'},h('span',{},past?'기록이 없는 고정 지출':'남은 고정 지출'),h('span',{'class':'num',css:'font-weight:600'},won(rest)))].concat(list.map(function(x){
      return h('div',{'class':'item'},h('span',{},x.f.name,h('span',{'class':'muted',css:'display:block'},[dayText(x.f),x.f.user,x.f.total?'할부 '+x.n+'/'+x.f.total+'회':''].filter(Boolean).join(' · '))),h('span',{css:'text-align:right'},h('span',{'class':'num'},x.paid!==null?won(x.paid):x.f.amount?won(x.f.amount):'금액 미정'),h('span',{'class':'muted',css:'display:block'},x.paid!==null?'나감':past?'기록 없음':'예정')))}))
      :h('p',{'class':'muted',css:'margin:0'},past?'이 달의 고정 지출 기록이 없습니다.':'월세, 구독료, 할부처럼 매달 나가는 돈을 등록하면 여기에 모아 보여 줍니다.'),
    h('button',{type:'button','class':'btn2',on:{click:fixSheet}},S.fixed.length?'고정 지출 관리':'고정 지출 등록하기'))}
function fixSheet(){if(!S.fixed.length)return fixEdit(null);sheet('고정 지출 관리',S.fixed.slice().sort(function(a,b){return a.day-b.day}).map(function(f){var x=f.total&&(+today().slice(0,4)-f.start.slice(0,4))*12+ +today().slice(5,7)-f.start.slice(5,7)+1;
  return h('button',{type:'button','class':'item go',css:'width:100%;text-align:left',on:{click:function(){fixEdit(f)}}},h('span',{},f.name,h('span',{'class':'muted',css:'display:block'},[dayText(f),f.user,f.cat,f.kind==='지출'?'':f.kind,x?(x>f.total?'할부 끝남':x<1?f.start.replace('-','년 ')+'월 시작':'할부 '+x+'/'+f.total+'회'):''].filter(Boolean).join(' · '))),h('span',{'class':'num'},f.amount?won(f.amount):'금액 미정'),icon('right'))}).concat([h('button',{type:'button','class':'save',on:{click:function(){fixEdit(null)}}},'새로 등록')]))}
function fixEdit(f){
  var v={cat:f?f.cat:'',user:f?f.user:S.me},id=function(n,a){return h('input',Object.assign({'class':'inp',id:'x-'+n,autocomplete:'off'},a))};
  var name=id('n',{maxlength:40,placeholder:'예: 월세'}),amt=id('a',{inputmode:'numeric',placeholder:'매달 다르면 비워 두기'}),day=h('select',{'class':'inp',id:'x-d'}),tot=id('t',{inputmode:'numeric',maxlength:3,placeholder:'할부만 적기'}),st=id('s',{type:'month'}),word=id('w',{maxlength:60,placeholder:'예: 임대인 이름'}),paid=h('input',{type:'checkbox'});
  for(var i=1;i<=31;i++)day.append(h('option',{value:i},i===31?'말일':i+'일'));
  name.value=f?f.name:'';amt.value=f&&f.amount?f.amount.toLocaleString('ko-KR'):'';day.value=f?f.day:+today().slice(8);tot.value=f&&f.total?f.total:'';st.value=f&&f.start?f.start:today().slice(0,7);word.value=f?f.word:'';
  amt.addEventListener('input',function(){var n=amt.value.replace(/\D/g,'').slice(0,11);amt.value=n?Number(n).toLocaleString('ko-KR'):''});tot.addEventListener('input',function(){tot.value=tot.value.replace(/\D/g,'');see()});day.addEventListener('change',see);
  var cats=h('div',{'class':'chips'}),users=h('div',{'class':'seg',role:'group','aria-label':'누구'}),err=h('p',{'class':'err',role:'alert',hidden:true}),stBox=h('div',{},h('label',{'class':'lab','for':'x-s'},'첫 달'),st),paidBox=h('label',{'class':'chk'},paid,'이번 달 것은 이미 나가서 내역에 있음');
  function see(){stBox.hidden=!tot.value;paidBox.hidden=!!f||+day.value>+today().slice(8)}
  function draw(){cats.replaceChildren.apply(cats,S.cats.filter(function(c){return c.kind!=='수입'&&c.name!==BACK}).map(function(c){return h('button',{type:'button','class':'chip','aria-pressed':String(v.cat===c.name),on:{click:function(){v.cat=c.name;draw()}}},c.name)}));
    users.replaceChildren.apply(users,S.users.map(function(u){return h('button',{type:'button','aria-pressed':String(v.user===u),on:{click:function(){v.user=u;draw()}}},u)}))}
  function fail(t){err.textContent=t;err.hidden=false;err.scrollIntoView({block:'nearest'})}
  function go(list,act,q,text){S.fixed=list;$('dlg').close();var t=window.scrollY;render();window.scrollTo(0,t);send(act,q);snack(text)}
  see();draw();
  sheet(f?'고정 지출 고치기':'고정 지출 등록',[h('label',{'class':'lab','for':'x-n'},'이름'),name,h('label',{'class':'lab','for':'x-a'},'한 달 금액 (원)'),amt,h('label',{'class':'lab','for':'x-d'},'매달 나가는 날'),day,paidBox,h('div',{'class':'lab'},'카테고리'),cats,h('div',{'class':'lab'},'누구'),users,
    h('label',{'class':'lab','for':'x-t'},'할부 개월 수 (선택)'),tot,stBox,h('label',{'class':'lab','for':'x-w'},'알림에 나오는 글 (선택)'),word,h('p',{'class':'muted',css:'margin:6px 0 0'},'나갈 때 휴대폰 알림이 오는 항목이면 적어 주세요. 알림이 오면 그 알림으로 한 번만 기록합니다. 비워 두면 그 날짜의 밤 정리 때 저절로 기록합니다.'),err,
    h('button',{type:'button','class':'save',on:{click:function(){
      var n=name.value.replace(/\s+/g,' ').trim(),a=Number(amt.value.replace(/\D/g,''))||null,t=Number(tot.value)||0;if(!n)return fail('이름을 적어 주세요.');if(!v.cat)return fail('카테고리를 골라 주세요.');if(t&&!/^20\d\d-\d\d$/.test(st.value))return fail('첫 달을 2027-01처럼 적어 주세요.');
      if(!a&&!word.value.trim())return fail('금액이 매달 다르면 알림에 나오는 글을 적어 주세요.');
      if(S.fixed.some(function(x){return x!==f&&x.name===n&&x.user===v.user}))return fail('같은 이름의 고정 지출이 이미 있습니다.');
      var c=S.cats.filter(function(x){return x.name===v.cat})[0],q={name:n,user:v.user,amount:a,cat:v.cat,day:+day.value,start:t?st.value:f&&!f.total?f.start:'',total:t,word:word.value.trim(),paid:!paidBox.hidden&&paid.checked},x=Object.assign({},q,{kind:c.kind,last:f?f.last:q.paid?today().slice(0,7):''});delete x.paid;
      if(f)q.old={name:f.name,user:f.user};go(S.fixed.filter(function(y){return y!==f}).concat([x]),'fix',q,f?'고쳤습니다.':'등록했습니다: '+n)}}},'저장'),
    f?h('div',{css:'text-align:center;margin-top:8px'},h('button',{type:'button','class':'link bad',on:{click:function(){go(S.fixed.filter(function(y){return y!==f}),'unfix',{name:f.name,user:f.user},'고정 지출에서 뺐습니다. 이미 적힌 내역은 그대로 있습니다.')}}},'등록 지우기')):''])}
function trend(g){
  var n=mode==='month'?12:8,base=range(today())[0],pts=[],i;
  for(i=n-1;i>=0;i--){var a=step(base,-i),q=range(a),rs=within(q);pts.push({a:a,g:q,sp:sum(rs,'지출'),inc:sum(rs,'수입')})}
  // 월평균은 기록이 시작된 달부터 지난달까지로 셈하고, 특별지출은 뺌
  var done=pts.slice(0,-1),k0=done.findIndex(function(p){return p.sp||p.inc}),avg=k0<0||mode!=='month'?null:(done=done.slice(k0),Math.round(done.reduce(function(a,p){return a+p.sp-sum(within(p.g).filter(function(r){return r.c===SPECIAL}),'지출')},0)/done.length));
  var peak=Math.max.apply(null,pts.map(function(p){return Math.max(p.sp,p.inc)}).concat([1])),e=Math.pow(10,Math.floor(Math.log10(peak))),top=[1,2,4,5,10].map(function(k){return k*e}).filter(function(v){return v>=peak})[0];
  var W=330,H=170,L=40,B=22,T=8,bw=(W-L)/n,w=Math.min(12,(bw-6)/2),y=function(v){return T+(H-B-T)*(1-Math.max(0,v)/top)};
  function col(x,v,c){if(v<=0)return '';var t=y(v),b=H-B,r=Math.min(4,w/2,b-t);return sv('path',{fill:'var(--'+c+')',d:'M'+x+' '+b+'V'+(t+r)+'q0 '+-r+' '+r+' '+-r+'h'+(w-2*r)+'q'+r+' 0 '+r+' '+r+'V'+b+'z'})}
  var s=sv('svg',{'class':'tr',viewBox:'0 0 '+W+' '+H,role:'group','aria-label':'기간별 수입과 지출'});
  [0,.5,1].forEach(function(k){s.append(sv('line',{x1:L,x2:W,y1:y(top*k),y2:y(top*k),stroke:'var(--line)'}),sv('text',{x:L-6,y:y(top*k)+4,'text-anchor':'end'},short(top*k)))});
  pts.forEach(function(p,i){var x=L+bw*i,on=p.g[0]===g[0],lab=mode==='month'?+p.a.slice(5,7)+(n>8?'':'월'):md(p.g[0]);
    s.append(sv('g',{role:'button',tabindex:0,'aria-label':(mode==='month'?monthName(p.a):md(p.g[0])+' 주')+' 수입 '+won(p.inc)+', 지출 '+won(p.sp),on:function(){anchor=p.a;var t=window.scrollY;render();window.scrollTo(0,t)}},sv('title',{},'수입 '+won(p.inc)+' / 지출 '+won(p.sp)),sv('rect',{x:x,y:0,width:bw,height:H,rx:6,fill:on?'var(--fill)':'transparent'}),col(x+bw/2-w-1,p.inc,'income'),col(x+bw/2+1,p.sp,'spend'),sv('text',{x:x+bw/2,y:H-6,'text-anchor':'middle','class':on?'on':''},lab)))});
  s.addEventListener('keydown',function(ev){if(ev.key==='Enter'||ev.key===' '){ev.preventDefault();ev.target.dispatchEvent(new MouseEvent('click',{bubbles:true}))}});
  var tb=h('table',{},h('thead',{},h('tr',{},['기간','수입','지출','남은 돈'].map(function(t){return h('th',{scope:'col'},t)}))),h('tbody',{},pts.slice().reverse().map(function(p){return h('tr',{},h('td',{},mode==='month'?p.a.slice(2,4)+'년 '+ +p.a.slice(5,7)+'월':md(p.g[0])+'~'+md(p.g[1])),[p.inc,p.sp,p.inc-p.sp].map(function(v){return h('td',{'class':'num'},v.toLocaleString('ko-KR'))}))})));
  return h('section',{'class':'card'},h('h2',{},mode==='month'?'최근 12개월':'최근 8주'),h('div',{'class':'legend'},h('span',{},h('i',{'class':'dot',css:'background:var(--income)'}),'수입'),h('span',{},h('i',{'class':'dot',css:'background:var(--spend)'}),'지출')),showTable?tb:s,avg===null?'':h('div',{'class':'pair',id:'avg'},h('span',{},'월평균 지출',h('span',{'class':'muted',css:'display:block'},'지난 '+done.length+'달 기준, 특별지출 제외')),h('span',{'class':'num',css:'font-weight:600'},won(avg))),
    h('div',{css:'display:flex;justify-content:space-between;align-items:center;margin-top:4px'},h('span',{'class':'muted'},showTable?'단위: 원':'막대를 누르면 그 기간을 봅니다.'),h('button',{type:'button','class':'link',css:'white-space:nowrap',on:{click:function(){showTable=!showTable;var t=window.scrollY;render();window.scrollTo(0,t)}}},showTable?'그래프로 보기':'표로 보기')))}
if(WEB){window.addEventListener('beforeinstallprompt',function(e){e.preventDefault();ask=e;if(S&&tab==='book')render()});window.addEventListener('hashchange',function(){location.reload()});if(window.top!==window.self||!connect()){door();return}}
try{Q=JSON.parse(localStorage.getItem('ledgerQ')||'[]')}catch(e){Q=[]}
if(DATA&&DATA.book){again=DATA.cached;take(DATA);if(Q.length)again=true}
if(WEB){var go0=(location.search.match(/[?&]go=(book|wait|stat|memo|cal)/)||[])[1];if(go0){history.replaceState(null,'',location.pathname);if(S){tab=go0;render()}}
  if('serviceWorker' in navigator)navigator.serviceWorker.addEventListener('message',function(e){if(e.data&&e.data.go)goTab(e.data.go)});repush()}
if(Q.length&&S){snack('지난번에 보내지 못한 기록을 저장합니다.');pump()}else if(!S||again){again=false;load()}
})();
(function(){
// 아이폰은 지금 열린 주소를 홈 화면에 그대로 담아야 하므로 manifest를 붙이지 않음
if(!/iPhone|iPad|iPod/.test(navigator.userAgent)&&!(/Macintosh/.test(navigator.userAgent)&&navigator.maxTouchPoints>1)){var l=document.createElement('link');l.rel='manifest';l.href='manifest.webmanifest';document.head.append(l)}
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(function(){});
})();
