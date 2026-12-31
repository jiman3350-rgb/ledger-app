(function(){
'use strict';
var KEY='',DATA=null,WEB=true,ID='',ask=null,S=null,tab='book',month='',who='',mode='month',anchor='',showTable=false,loadedAt=0,loading=false,snackT=0,Q=[],busy=false,again=false,stuck=false,deep=false;
var $=function(id){return document.getElementById(id)};
// 가게 이름 같은 바깥 글은 항상 글자로만 넣음
function h(tag,attrs){var e=document.createElement(tag),i;attrs=attrs||{};
  Object.keys(attrs).forEach(function(k){var v=attrs[k];if(v===null||v===undefined||v===false)return;if(k==='on')Object.keys(v).forEach(function(n){e.addEventListener(n,v[n])});else if(k==='css')e.style.cssText=v;else e.setAttribute(k,v===true?'':v)});
  for(i=2;i<arguments.length;i++)[].concat(arguments[i]).forEach(function(c){if(c!==null&&c!==undefined&&c!==false&&c!=='')e.append(c)});return e}
var NS='http://www.w3.org/2000/svg';
function sv(tag,attrs){var e=document.createElementNS(NS,tag),i;Object.keys(attrs||{}).forEach(function(k){if(k==='on')e.addEventListener('click',attrs.on);else e.setAttribute(k,attrs[k])});for(i=2;i<arguments.length;i++)e.append(arguments[i]);return e}
var P={left:'M15 5l-7 7 7 7',right:'M9 5l7 7-7 7',book:'M5 4h14v16H5zM9 9h6M9 13h6',wait:'M5 12l5 5 9-10',stat:'M5 20V11M12 20V4M19 20v-6',close:'M6 6l12 12M18 6L6 18',refresh:'M19 12a7 7 0 1 1-2-5M19 3v5h-5'};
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
function take(r){var first=!S,same=S&&JSON.stringify([S.book,S.wait,S.cats,S.splits,S.limits])===JSON.stringify([r.book,r.wait,r.cats,r.splits,r.limits])&&S.now.slice(0,10)===r.now.slice(0,10);S=r;loadedAt=Date.now();
  if(first){month=r.now.slice(0,7);anchor=today();if(r.wait.length)tab='wait';$('foot').hidden=false}if(!same)render();save()}
// 저장할 것이 남아 있으면 옛 자료가 화면을 덮지 않도록 저장이 끝난 뒤에 불러옴
// 먼저 바뀐 것이 있는지만 빨리 묻고(quick), 시트를 읽은 지 오래된 답이면 조용히 시트를 한 번 더 확인함(full)
function load(tell,full){if(loading||(WEB&&!KEY))return;if(Q.length&&S){again=true;return}loading=true;deep=!!full;sync();var t0=performance.now(),more=false;
  call('load',full||tell?{}:{quick:true,tag:S&&S.tag}).then(function(r){loading=false;more=r.age>20;if(!full)took=performance.now()-t0;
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
  call('batch',{ops:ops}).then(function(o){busy=false;Q.splice(0,ops.length);keep();var bad='',note='',changed=false;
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

// ---- 배달 구분과 예산: 서버와 같은 셈. b는 가게 이름이나 알림 글에 배달 앱 이름이 있다는 표시
var DINE='외식·카페',SPECIAL='특별지출',EAT=/배달|배민|우아한\s?형제|요기요|쿠팡\s?이츠|땡겨요/;
function eats(x,b){return !/배달\s*아님/.test(x||'')&&(!!b||EAT.test(x||''))}
function deliv(r){return r.c===DINE&&eats(r.x,r.b)}
function setEat(x,on,b){if(eats(x,b)===on)return x;x=x.replace(/배달\s*아님|배달/g,' ').replace(/\s+/g,' ').trim();return on?(eats(x,b)?x:('배달 '+x).trim()):eats(x,b)?(x+' 배달 아님').trim():x}
function limits(){return S.limits||S.cats.filter(function(c){return c.kind==='지출'&&c.budget>0}).map(function(c){return {name:c.name,per:'월',max:c.budget,cat:c.name,only:0}})}
function usage(per,g){return limits().filter(function(l){return l.per===per}).map(function(l){return {l:l,used:sum(within(g).filter(function(r){return r.c===l.cat&&(!l.only||deliv(r)===(l.only>0))}),'지출')}})}
function budget(name,list,label){return list.length?h('section',{'class':'card',id:'budget'},h('h2',{},name),list.map(function(u){var l=u.l,left=l.max-u.used;
  return h('div',{'class':'cat'},h('div',{css:'display:flex;justify-content:space-between;gap:12px'},h('span',{},l.name,label?h('span',{'class':'muted'},l.per==='주'?' 이번 주':' 이번 달'):''),h('span',{'class':'num'},won(u.used))),
    h('div',{'class':'bar','aria-hidden':'true',css:'background:var(--fill);border-radius:4px;overflow:hidden'},u.used>0?h('i',{css:'width:'+Math.min(100,u.used/l.max*100)+'%'+(left<0?';background:var(--bad)':'')}):''),h('div',{'class':'muted'},'한도 '+won(l.max)+' 중 ',left<0?h('b',{css:'color:var(--bad)'},won(-left)+' 넘음'):won(left)+' 남음'))})):''}

function snack(text,label,fn){clearTimeout(snackT);var s=$('snack');s.replaceChildren(h('span',{},text),label?h('button',{type:'button',on:{click:function(){s.hidden=true;fn()}}},label):'');s.hidden=false;snackT=setTimeout(function(){s.hidden=true},label?7000:3500)}
function drop(id){['book','wait'].forEach(function(k){S[k]=S[k].filter(function(x){return x.id!==id})})}
function put(x){drop(x.id);S[x.at==='내역'?'book':'wait'].push(x)}

function render(){var n=S.wait.length;
  $('tabs').replaceChildren.apply($('tabs'),[['book','내역'],['wait','확인'],['add','적기'],['stat','정산']].map(function(t){
    if(t[0]==='add')return h('button',{type:'button','class':'addbtn',on:{click:function(){edit(null)}}},'+ 적기');
    return h('button',{type:'button','class':'tab','aria-current':tab===t[0]?'page':null,'aria-label':t[0]==='wait'&&n?'확인 '+n+'건':null,on:{click:function(){tab=t[0];render();window.scrollTo(0,0)}}},h('span',{},icon(t[0]),t[0]==='wait'&&n?h('b',{'class':'badge'},n>99?'99+':n):''),t[1])}));
  $('main').replaceChildren.apply($('main'),({book:viewBook,wait:viewWait,stat:viewStat})[tab]())}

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
  out.push(h('div',{css:'text-align:center;margin-top:20px'},h('a',{'class':'link',css:'display:inline-block;line-height:44px;text-decoration:none',href:S.url,target:'_blank',rel:'noopener noreferrer'},'구글 시트 열기'),h('div',{'class':'muted'},h('span',{id:'times'},timeText()))));
  return out}
function share(r){var s=spOf(r.id),p=r.g&&find(r.g);return s?(s.done?won(s.total)+' 정산 끝':won(s.total)+'의 '+s.ours+'/'+s.all):p?title(p):''}
function title(r){return r.s||(r.p==='직접 입력'&&!r.x?(r.c||'직접 입력'):r.t)}

function viewWait(){
  var out=[h('div',{'class':'nav'},h('h1',{css:'padding-left:4px'},'확인할 것 '+(S.wait.length?S.wait.length+'건':'')),ib('refresh','새로고침',function(){load('tell')}))];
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
    h('section',{'class':'card'},h('div',{'class':'muted'},'지출'),h('div',{'class':'big num'},won(sp)),h('div',{'class':'muted',css:'margin-bottom:16px'},diff===0?(mode==='month'?'지난달과':'지난주와')+' 같음':'직전 '+(mode==='month'?'달':'주')+'보다 '+won(Math.abs(diff))+(diff>0?' 늘어남':' 줄어듦')),
      h('div',{'class':'tiles'},tile('수입',won(inc)),tile('남은 돈',won(inc-sp)),tile('저축률',inc>0?Math.round((inc-sp)/inc*100)+'%':'수입 없음')))];
  if(S.wait.length)out.push(h('p',{'class':'muted',css:'margin:0 4px 12px'},'확인할 것 '+S.wait.length+'건은 아직 합계에 없습니다.'));
  var us=S.users.map(function(u){return sum(rows.filter(function(r){return r.u===u}),'지출')}),pos=us.reduce(function(a,b){return a+Math.max(0,b)},0);
  if(pos>0)out.push(h('section',{'class':'card'},h('h2',{},'누가 썼나'),h('div',{'class':'split','aria-hidden':'true'},us.map(function(v,i){return v>0?h('i',{css:'flex:'+v+' 0 0;background:var(--u'+i%2+')'}):''})),S.users.map(function(u,i){return h('div',{'class':'pair'},h('span',{},h('i',{'class':'dot',css:'background:var(--u'+i%2+')'}),u+' '+Math.round(Math.max(0,us[i])/pos*100)+'%'),h('span',{'class':'num'},won(us[i])))})));
  out.push(budget('예산',usage(mode==='month'?'월':'주',g)));
  var by={};rows.forEach(function(r){if(r.k==='지출')by[r.c||'미정']=(by[r.c||'미정']||0)+(r.a||0)});
  var names=Object.keys(by).filter(function(c){return by[c]!==0}).sort(function(a,b){return by[b]-by[a]}),max=names.reduce(function(a,c){return Math.max(a,by[c])},0);
  if(names.length)out.push(h('section',{'class':'card'},h('h2',{},'카테고리별 지출'),names.map(function(c){
    return h('div',{'class':'cat'},h('div',{css:'display:flex;justify-content:space-between;gap:12px'},h('span',{},c+(sp>0&&by[c]>0?' '+Math.round(by[c]/sp*100)+'%':'')),h('span',{'class':'num'},won(by[c]))),h('div',{'class':'bar','aria-hidden':'true'},by[c]>0?h('i',{css:'width:'+(by[c]/max*100)+'%'}):''),'')})));
  else out.push(h('div',{'class':'empty',css:'padding:24px'},'이 기간에 확정된 지출이 없습니다.'));
  out.push(trend(g));return out}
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
if(Q.length&&S){snack('지난번에 보내지 못한 기록을 저장합니다.');pump()}else if(!S||again){again=false;load()}
})();
(function(){
// 아이폰은 지금 열린 주소를 홈 화면에 그대로 담아야 하므로 manifest를 붙이지 않음
if(!/iPhone|iPad|iPod/.test(navigator.userAgent)&&!(/Macintosh/.test(navigator.userAgent)&&navigator.maxTouchPoints>1)){var l=document.createElement('link');l.rel='manifest';l.href='manifest.webmanifest';document.head.append(l)}
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(function(){});
})();
