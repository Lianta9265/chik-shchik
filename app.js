const app=document.querySelector('#app'),modal=document.querySelector('#modal'),statusEl=document.querySelector('#status')
const path={
 home:'M3 10 12 3l9 7v11h-6v-7H9v7H3z',
 stages:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
 sound:'M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8M19 5q7 7 0 14',
 silent:'M3 9h4l5-5v16l-5-5H3zM16 9l6 6m0-6-6 6',
 book:'M12 6Q7 2 2 5v14q5-3 10 1 5-4 10-1V5q-5-3-10 1v14',
 log:'M6 3h15v18H6zM3 7h5M3 12h5M3 17h5M14 7v5M14 16h.01',
 close:'M5 5l14 14M19 5 5 19',up:'m5 15 7-7 7 7',down:'m5 9 7 7 7-7',
 arrow:'M3 12h18m-8-8 8 8-8 8',play:'M6 4v16l13-8z',check:'m4 12 5 5 11-11'
}
const icon=k=>'<svg viewBox="0 0 24 24" aria-hidden="true" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="'+(k==='play'?'currentColor':'none')+'"><path d="'+path[k]+'"/></svg>'
const B=(act,txt,cls='soft',title='',more='')=>`<button type="button" class="${cls}" data-do="${act}" ${title?'title="'+title+'" aria-label="'+title+'"':''} ${more}>${txt}</button>`
const empty=()=>({answers:{},journal:{},id:'0-0',sound:true,fold:false,started:false})
const storageKey='rus-chik-shchik-v1'
let state=empty(),available=true,view='home',retry=null,chosen=[],audioCtx
try{Object.assign(state,JSON.parse(localStorage.getItem(storageKey)||'{}'))}catch{available=false}
if(!book[state.id])state.id='0-0'
const save=()=>{try{localStorage.setItem(storageKey,JSON.stringify(state))}catch{available=false}}
function fx(ok){
 if(!state.sound)return
 try{
 audioCtx??=new (window.AudioContext||window.webkitAudioContext)()
 const a=audioCtx,t=a.currentTime,o=a.createOscillator(),g=a.createGain()
 o.type=ok?'sine':'triangle';o.frequency.setValueAtTime(ok?800:230,t)
 o.frequency.exponentialRampToValueAtTime(ok?1190:130,t+.13)
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.065,t+.009);g.gain.exponentialRampToValueAtTime(.0001,t+.21)
 o.connect(g);g.connect(a.destination);o.start(t);o.stop(t+.22)
 }catch{}
}
const active=()=>book[retry?retry.ids[retry.i]:state.id]
const done=(arr=cards)=>arr.filter(c=>state.answers[c.id]).length
const pending=()=>Object.keys(state.journal).filter(id=>!state.journal[id].fixed)
const right=c=>state.answers[c.id]?.ok
const pct=(n,m)=>`<div class="bar"><i style="width:${(n/m)*100}%"></i></div>`
const soundBtn=()=>B('audio',icon(state.sound?'sound':'silent'),'icon',state.sound?'Выключить звук':'Включить звук')
const diary=()=>B('log',icon('log')+'<span class="optLabel">Ошибки</span><span class="num">'+pending().length+'</span>','soft','Журнал ошибок')
const notice=()=>available?'':'<div id="notice">Браузер запретил сохранение. Прогресс доступен до закрытия страницы.</div>'
function home(){
 view='home';retry=null;chosen=[]
 const has=state.started||done()
 app.innerHTML=`<section class="home"><div class="hero"><h1 class="sr">Суффиксы -чик- и -щик-</h1>
 <img src="cover.jpg" width="1734" style="height:auto" height="907" alt="Суффиксы -чик- и -щик-. Барабанщик и барабанчик.">
 <div class="launch"><div class="meta">ЕГЭ · Задание 11 <i>✦</i> 6 этапов <i>✦</i> ${has?'Пройдено '+done()+' из '+cards.length:cards.length+' карточек'}</div>
 ${B('start',icon('play')+(done()===cards.length?(pending().length?'К ошибкам':'Повторить'):has?'Продолжить':'Начать'),'primary')}
 <div class="line">${B('stages',icon('stages')+'Этапы','secondary')}${B('guide',icon('book')+'Правило','secondary')}</div>
 ${notice()}</div><div class="foot flex">${soundBtn()}${has?diary():''}${B('sources','Источники','link')}${has?B('reset','Сбросить прогресс','link'):''}</div></div></section>`
 window.scrollTo(0,0)
}
function header(){return `<header class="line">
 <div class="brand"><span class="emblem"></span><span class="long">Суффиксы</span> <span class="mint">-чик-</span> и <span class="gold">-щик-</span></div>
 <div class="total"><span>Пройдено ${done()} из ${cards.length}</span>${pct(done(),cards.length)}</div>
 <div class="flex">${B('home',icon('home')+'<span class="optLabel">На главную</span>','soft','На главную')}${diary()}${soundBtn()}</div></header>${notice()}`}
const panels=[
 ['Кто или что?', 'Барабанщик и барабанчик, бетонщик и бетончик, паромщик и паромчик.', '<b class="gold">-щик-</b> в этих парах называет человека. <b class="mint">-чик-</b> придаёт слову уменьшительное значение. Бетончик — так в разговоре можно назвать небольшое количество бетона.'],
 ['ЖДиТе ЗДеСь!', 'Большая Ж, сверху Д и Т, снизу З и С. После Ж, Д, Т, З, С пишем -чик-, после других согласных обычно -щик-.', 'В названии лица после <b class="mint">Ж, Д, Т, З, С</b> пиши <b class="mint">-чик-</b>. Например, перебежчик, переводчик, лётчик, грузчик, разносчик. После остальных согласных обычно пишем <b class="gold">-щик-</b>.'],
 ['Лимонный рай', 'Перед Д или Т ищи М, Л, Н, Р, Й. Ремонтщик, процентщик, асфальтщик, алебардщик, флейтщик. Но объездчик.', 'Перед Д или Т ищи согласную из «лимонного рая» — <b class="gold">М, Л, Н, Р, Й</b>. В этих примерах выделены сочетания <b class="mint">НТ, ЛЬТ, РД, ЙТ</b>. После них пишется <b class="gold">-щик-</b>. Сравни «фундаментщик» и «объездчик».'],
 ['Откуда взялась Т?', 'За буквой Т прячутся К, Ч и Ц. Кабак — кабатчик. Передача — передатчик. Перед -чат- сравни ресница — реснитчатый.', 'Перед <b class="mint">-чик-</b> конечная К или Ч основы может замениться на Т. Сравни «добыча — добытчик» и «паркет — паркетчик». В слове «паркет» Т уже была. Замену Ц на Т показываем на примере с суффиксом <b class="gold">-чат-</b>.']
]
const pictures=['rule-0.webp','rule-1.webp','rule-2.webp','rule-3.webp']
function plate(i){
 return '<img width="1120" height="970" class="drawing" src="'+pictures[i]+'" alt="'+panels[i][1]+'">'
}
const rules='<div class="figures">'+panels.map((item,i)=>B('zoom:'+i,plate(i),'picture','Увеличить · '+item[0])).join('')+'</div>'
function panel(){return '<section class="rule" aria-label="Памятка">'+(state.fold?'':rules)+'<div class="ruleFoot">'+B('fold',icon(state.fold?'down':'up')+(state.fold?'Показать правило':'Свернуть правило'),'')+B('guide',icon('book')+'Вся памятка','')+'</div></section>'}
function zoom(i){
 show(panels[i][0],'<div class="onePanel">'+plate(i)+'<div class="jump">'+panels.map((p,j)=>B('zoom:'+j,['Пары','Ж','Исключения','Т'][j],'pick '+(i===j?'current':''),p[0])).join('')+'</div><p>'+panels[i][2]+'</p><div class="actions">'+B('guide','Вся памятка','secondary')+B('close',view==='game'?'К заданию':'Закрыть','primary')+'</div></div>')
}
function overview(){
 show('Суффиксы -чик- и -щик-', '<div class="poster">'+rules+'</div><div class="actions">'+B('close',view==='game'?'К заданию':'Закрыть','primary')+'</div>')
}
function navigation(c){
 const s=data[c.s],p=Math.floor(c.i/s.batch)*s.batch
 const seq=s.cards.slice(p,p+s.batch)
 const title=retry?'Исправление ошибок':`<span class="gold">Этап ${c.s+1}</span> ${s.title}`
 return `<nav class="nav line">${B('stages',icon('stages')+title+icon('down'),'stageName','Выбрать этап')}
 ${retry?'':`<div class="steps">${seq.map(x=>B('go:'+x.id,x.i+1,'pip '+(x.id===c.id?'current ':'')+(state.answers[x.id]?(right(x)?'pass':'fail'):''),'Карточка '+(x.i+1))).join('')}</div>`}
 <div class="counter">${retry?(retry.i+1)+' / '+retry.ids.length:'<span class="optLabel">Карточка </span>'+(c.i+1)+' / '+s.cards.length}</div></nav>`
}
function reason(w){
 if(mini.has(w))return 'Уменьшительное значение. Пишем -чик-.'
 if(w==="асфальтщик")return "«Лимонный рай». В сочетании ЛЬТ буква Ь обозначает мягкость Л. Пишем асфальтщик."
 if(exceptions.has(w)){const last=w.slice(w.endsWith('льтщик')?-6:-5,-3).toUpperCase();return '«Лимонный рай». Перед '+last.slice(-1)+' стоит '+last.slice(0,-1)+'. Запомни сочетание '+last+'Щ.'}
 if(origin(w)!=='т')return sequence(w)+'.'
 if(w==='объездчик')return 'Перед Д стоит З. После Д пишем -чик-.'
 let a=w.slice(0,-3).replace(/ь$/,'').at(-1).toUpperCase()
 return (w.endsWith('льщик')?'После мягкого Л сохраняем Ь и пишем -щик-.':'Название лица. После '+a+' пишем -'+w.slice(-3)+'-.')
}
function sequence(w){
 const k=origin(w)
 return base[w]+' → '+w+' · '+(k==='т'?'Т уже была в основе':k.toUpperCase()+' → Т')
}
function fill(w,show=false){
 return w.slice(0,-3)+(show?'<span class="mint">'+letter(w)+'</span>':'<span class="blank">…</span>')+'ик'
}
const notes={телефончик:'игрушка',апельсинчик:'плод',блинчик:'с творогом',балкончик:'маленький',диванчик:'небольшой',стаканчик:'бумажный',графинчик:'для воды',экскаваторщик:'рабочий',прицепщик:'рабочий',бетонщик:'рабочий',фонарщик:'профессия',стекольщик:'мастер',часовщик:'мастер',барабанщик:'музыкант',карманщик:'вор',паромщик:'на переправе',автоматчик:'солдат',фонарчик:'карманный',барабанчик:'игрушка',карманчик:'на рубашке',паромчик:'судно'}
function inline(w,show){return '<span class="word"><span class="whole">'+fill(w,show)+'</span>'+(notes[w]?'<small>('+notes[w]+')</small>':'')+'</span>'}
function review(c){
 const ws=c.ws||[c.w]
 return ws.map(w=>`<div class="entry"><b class="gold">${w}</b> · ${hints[w]||'Пример с суффиксом -чат-'}<div>${['letter','find'].includes(c.kind)?sequence(w):reason(w)}</div><small style="margin:5px 0 0">${(sources[w]||['a']).map(k=>refs[k]).join(' · ')}</small></div>`).join('')
}
function answer(c){return retry?retry.result:state.answers[c.id]}
function exercise(c){
 const a=answer(c),show=!!a,k=key(c),sel=a?a.sel:chosen
 const isLet=c.kind==='letter',isFind=c.kind==='find',isPair=c.kind==='pair',isSet=c.kind==='set'
 const label=isPair?'Выбери все ряды, где в обоих словах пропущена одна и та же буква.':isSet?'Выбери все слова с суффиксом <span class="gold">-'+c.target+'ик-</span>.':isFind?'В каком слове Т появилась при замене К или Ч?':isLet?'Какая буква стояла на месте Т в исходной основе?':c.ctx?'Прочитай предложение. Вставь Ч или Щ.':c.s===0&&c.i<8?'Вставь пропущенную букву <span class="seriesnote">· Слова ФИПИ</span>':'Вставь пропущенную букву'
 let html='<h2>'+label+'</h2>'
 if(!c.ws){
 if(isLet){
 const j=c.w.lastIndexOf('тч')
 html+='<div class="help">'+(origin(c.w)==='ц'?'Для сравнения · суффикс -чат-':'Выбери Т, если замены не было.')+'</div><div class="bigword">'+c.w.slice(0,j)+'<span class="gold">'+c.w[j]+'</span>'+c.w.slice(j+1)+'</div>'
 }else if(c.ctx)html+='<div class="context">'+c.ctx.replace('~','<b>'+fill(c.w,show)+'</b>')+'</div>'
 else html+='<div class="help">'+hints[c.w]+'</div><div class="bigword '+(c.w.length>13?'wide':'')+'">'+fill(c.w,show)+'</div>'
 html+='<div class="act">'+(isLet?['к','ч','ц','т']:['ч','щ']).map(ch=>B('pick:'+ch,ch.toUpperCase(),'touch '+(show?(k.includes(ch)?'chosen':sel.includes(ch)?'wrong':''):''),'',show?'disabled':'')).join('')+'</div>'
 }else{
 html+='<div class="options">'+c.ws.filter((_,i)=>!isPair||i%2===0).map((w,i)=>{
 let mark=sel.includes(i),needed=k.includes(i),err=show&&mark!==needed
 let cls='option '+(show?(err?'miss':needed?'hit':''):mark?'sel':'')
 const sym=show?(err?(needed?'пропуск':'лишнее'):needed?'✓':''):mark?'✓':''
 let text=isFind?w:isPair?inline(w,show)+inline(c.ws[i*2+1],show):inline(w,show)
 return B('pick:'+i,'<span class="box">'+(i+1)+'</span>'+text+'<span class="sym" title="'+(show&&err?(needed?'Пропущено':'Лишний выбор'):'')+'">'+(show?(err?(needed?'＋':'×'):needed?'✓':''):sym)+'</span>',cls,'','aria-pressed="'+mark+'" '+(show?'disabled':''))
 }).join('')+'</div>'
 if(!show&&!isFind)html+=`<div class="actions">${B('clear','Сброс','secondary')}${B('check','Проверить','primary')}<span class="muted">Выбрано ${sel.length}</span></div>`
 }
 if(show){
 let why=isFind?sequence(c.ws[k[0]]):isLet?sequence(c.w):c.ws?'Ответ — '+k.map(i=>i+1).join(', ')+(a.ok?'':' · ＋ пропущено, × лишнее'):reason(c.w)
 html+=`<div class="feedback ${a.ok?'':'bad'}"><div><b>${a.ok?'✓ Верно!':'× Есть ошибка.'}</b> ${why}</div>${B('next',icon('arrow'),'next','Дальше')}</div>`
 }
 return `<section id="task" class="card ${c.kind}">${html}</section><div class="below">${B('stages','Все этапы','link')}${show?B('explain','Разбор и источники','link'):B('guide','Подсказка','link')}${B('skip',show?'Серии этапа':'Пропустить','link')}</div>`
}
function renderGame(move=false){
 view='game';const c=active()
 if(!answer(c))statusEl.textContent=''
 app.innerHTML='<div class="shell">'+header()+panel()+navigation(c)+exercise(c)+'</div>'
 if(move)fit()
}
function fit(){
 let box=document.querySelector('#task')
 if(!box)return
 let r=box.getBoundingClientRect()
 if(r.top<0||r.bottom>innerHeight-3)window.scrollTo(0,Math.max(0,scrollY+r.top-Math.max(10,innerHeight-r.height-63)))
}
function start(id){
 modal.close();retry=null;state.started=true;state.id=id;chosen=[];save();renderGame(true)
}
function same(a,b){return a.length===b.length&&a.every(x=>b.includes(x))}
function grade(){
 const c=active()
 if(answer(c))return
 if(!chosen.length){statusEl.textContent='Выбери хотя бы один вариант';document.querySelector('.actions .muted').textContent='Выбери хотя бы один вариант';return}
 let a={sel:chosen.slice(),ok:same(chosen,key(c))}
 if(retry)retry.result=a
 state.answers[c.id]=a
 if(!a.ok){
 let j=state.journal[c.id]||{count:0}
 state.journal[c.id]={fixed:false,count:j.count+1,sel:a.sel}
 }else if(state.journal[c.id])state.journal[c.id].fixed=true
 save();fx(a.ok);renderGame(true)
 statusEl.textContent=document.querySelector('.feedback').textContent
}
function pick(v){
 const c=active();if(answer(c))return
 if(c.kind==='pair'||c.kind==='set'){
 const i=Number(v);chosen=chosen.includes(i)?chosen.filter(x=>x!==i):[...chosen,i]
 renderGame()
 }else{chosen=[c.ws?Number(v):v];grade()}
}
function continuation(){
 const pos=cards.findIndex(c=>c.id===state.id)
 return [...cards.slice(pos+1),...cards.slice(0,pos)].find(c=>!state.answers[c.id])?.id
}
function next(skip=false){
 const c=active(),s=data[c.s]
 if(!skip&&!answer(c))return
 chosen=[]
 if(retry){
 if(retry.i+1===retry.ids.length){finish(c,true);return}
 retry.i++;retry.result=null;renderGame(true);return
 }
 if((c.i+1)%s.batch===0)finish(c,false)
 else start(s.cards[c.i+1].id)
}
function finish(c,reviewMode){
 view='finish'
 const s=data[c.s],seq=reviewMode?retry.ids.map(id=>book[id]):s.cards.slice(c.i+1-s.batch,c.i+1)
 const todo=seq.find(x=>!state.answers[x.id])
 const n=seq.filter(right).length,err=seq.filter(x=>state.answers[x.id]&&!right(x)).length
 const end=done()===cards.length,allok=end&&!pending().length
 const cont=continuation()
 const title=reviewMode?'Работа над ошибками':end?'Тренировка завершена':done(s.cards)===s.cards.length?'Этап '+(c.s+1)+' пройден':'Серия завершена'
 app.innerHTML=`<div class="shell">${header()}<section class="card finish"><div class="medal">${allok||n===seq.length?'✦ ✦ ✦':'✦'}</div>
 <h2>${title}</h2><p>${reviewMode?'Исправлено':'Верно в этой серии'} <b class="mint">${n} из ${seq.length}</b>${err?' · С ошибками '+err:''}${todo?' · Пропущено '+(seq.length-done(seq)):''}</p><p>Пройдено ${done()} из ${cards.length} · Осталось исправить ${pending().length}</p>
 <div class="actions">${todo?B('go:'+todo.id,'К пропущенным','secondary'):''}${pending().length?B('retry','Исправить ошибки','secondary'):''}
 ${cont?B('go:'+cont,'Продолжить','primary'):B('stages','Выбрать этап','primary')}</div>
 <div class="actions">${B('home','На главную','link')}${B('stages','Все этапы','link')}${B('reset','Сбросить прогресс','link')}</div></section></div>`
 window.scrollTo(0,0)
}
function show(title,html){
 modal.innerHTML=`<div class="mhead line"><h2 id="mt">${title}</h2>${B('close',icon('close'),'icon','Закрыть')}</div><div class="mbody">${html}</div>`
 if(!modal.open)modal.showModal();modal.scrollTop=0
}
function stages(){
 show('Выбери этап',data.map((s,i)=>{
 let n=done(s.cards)
 return `<div class="chapter">${B('chapter:'+i,`<span class="line"><b><span class="gold">${i+1}.</span> ${s.title}</b><small>${n} / ${s.cards.length} ${icon('down')}</small></span>${pct(n,s.cards.length)}`,'')}</div>`
 }).join('')+`<div class="line">${B('log','Журнал ошибок','link')}${B('reset','Сбросить прогресс','link')}</div>`)
}
function chapter(i){
 const s=data[i],n=done(s.cards)
 let groups=''
 for(let j=0;j<s.cards.length;j+=s.batch){
 const seq=s.cards.slice(j,j+s.batch),first=seq.find(x=>!state.answers[x.id])||seq[0]
 groups+=`<div class="chapter">${B('go:'+first.id,'<span class="line"><b>Серия '+(j/s.batch+1)+'</b><small>'+done(seq)+' / '+seq.length+'</small></span>','')}
 <div class="blocknums">${seq.map(c=>B('go:'+c.id,(c.i+1)+(state.answers[c.id]?(right(c)?' ✓':' ×'):''),'pick '+(state.answers[c.id]?(right(c)?'yes':'no'):'')+(c.id===state.id?' current':''))).join('')}</div></div>`
 }
 show((i+1)+'. '+s.title,'<p>'+s.caption+'</p><br>'+groups+'<div class="line">'+B('stages','Все этапы','link')+(n?B('again:'+i,'Пройти этап заново','link'):'')+'</div>')
}
function log(){
 let ids=Object.keys(state.journal).sort((a,b)=>Number(state.journal[a].fixed)-Number(state.journal[b].fixed))
 const rows=ids.map(id=>{
 let c=book[id],j=state.journal[id],keys=key(c)
 const info=c.kind==='pair'?c.ws.flatMap((w,i)=>i%2===0&&keys.includes(i/2)!==j.sel.includes(i/2)?[(i/2+1)+') '+w+' — '+c.ws[i+1]]:[]).join(' · '):c.kind==='set'?c.ws.filter((_,i)=>keys.includes(i)!==j.sel.includes(i)).join(', '):c.kind==='find'?sequence(c.ws[keys[0]]):c.kind==='letter'?sequence(c.w):c.w+' · '+reason(c.w)
 const fmt=l=>l.map(x=>typeof x==='number'?x+1:x.toUpperCase()).join(', ')
 return B('detail:'+id,`<small>Этап ${c.s+1} · Карточка ${c.i+1} · <b class="${j.fixed?'yes':'no'}">${j.fixed?'✓ Исправлено':'× Повторить'}</b></small>${info}<small style="margin-top:6px">Ответ ученика — ${fmt(j.sel)}. Верно — ${fmt(keys)}.</small>`,'entry')
 }).join('')
 show('Журнал ошибок',(!ids.length?'<p>Ошибок пока нет.</p>':pending().length?'<div class="actions">'+B('retry','Исправить ошибки · '+pending().length,'primary')+'</div>':'<p class="yes">Все ошибки исправлены.</p><br>')+rows)
}
function retryNow(ids){
 if(!ids.length)return
 modal.close();retry={ids,i:0,result:null};chosen=[];renderGame(true)
}
function sourceBox(){
 show('Откуда взяты слова',`<p>Задания составлены специально для тренажёра. В них используются слова из экзаменационных материалов, памятки и дополнительных примеров. После проверки открой «Разбор и источники».</p>
 <h3>Задание 11</h3><p>• ОБЗ ФИПИ в <a href="https://ege.kowalt.ru/russkij/zadanie-11/" target="_blank" rel="noopener">подборке KOWALT</a> · № 5D747B и D310F9. В <a href="https://sdamgia.online/ege/russkij-yazyk/zadanie-11" target="_blank" rel="noopener">подборке «Сдам ГИА»</a> — те же два задания и № 3048D8.</p>
 <p>• <a href="https://doc.fipi.ru/navigator-podgotovki/navigator-ege/2026/ru-5-orfografija.pdf" target="_blank" rel="noopener">ФИПИ. Навигатор самостоятельной подготовки к ЕГЭ-2026</a>. Орфография, с. 9.</p>
 <p>• Р. А. Дощинский (ред.). ЕГЭ-2027. Русский язык. 36 вариантов. Варианты 23, 24, 27, 31, 33, 34.</p>
 <p>• И. П. Цыбулько. ЕГЭ-2026. Русский язык. Отличный результат. С. 146, 149, 151–152.</p>
 <p>• Материалы для подготовки к ЕГЭ — <a href="https://baza-ege.ru/russkii-yazyk/nomer-11" target="_blank" rel="noopener">EXTREMUM</a> и <a href="https://foxford.ru/wiki/russkiy-yazyk/suffiksy-raznyh-chastey-rechi-zadanie-11-ege" target="_blank" rel="noopener">Фоксфорд</a>.</p>
 <h3>Правило</h3><p>Памятка учителя, <a href="https://orthographia.ru/orfografia.php?sid=6" target="_blank" rel="noopener">полный академический справочник, §§ 86–88</a> и <a href="https://oross.ruslang.ru/paragraph/4" target="_blank" rel="noopener">орфографический справочник ИРЯ РАН, § 4</a>.</p>`)
}
function handle(str){
 const [cmd,arg]=str.split(':')
 switch(cmd){
 case 'home':modal.close();home();break
 case 'start':if(done()===cards.length){pending().length?log():stages()}else start(state.answers[state.id]?continuation():state.id);break
 case 'go':start(arg);break
 case 'stages':stages();break
 case 'chapter':chapter(+arg);break
 case 'pick':pick(arg);break
 case 'clear':chosen=[];renderGame();break
 case 'check':grade();break
 case 'next':next();break
 case 'skip':answer(active())?chapter(active().s):next(true);break
 case 'guide':overview();break
 case 'zoom':zoom(+arg);break
 case 'sources':sourceBox();break
 case 'audio':state.sound=!state.sound;save();document.querySelector('[data-do="audio"]').outerHTML=soundBtn();fx(true);break
 case 'fold':state.fold=!state.fold;save();renderGame(false);window.scrollTo(0,0);break
 case 'log':log();break
 case 'detail':show('Разбор ошибки',review(book[arg])+'<div class="actions">'+B('log','Журнал','secondary')+B('one:'+arg,'Повторить','primary')+'</div>');break
 case 'explain':show('Разбор и источники',review(active())+B('sources','Об источниках','link'));break
 case 'retry':retryNow(pending());break
 case 'one':retryNow([arg]);break
 case 'reset':case 'again':show('Сбросить прогресс?',`<p>${cmd==='again'?'В этапе «'+data[arg].title+'» будут удалены ответы и записи об ошибках. Другие этапы сохранятся.':'Будут удалены ответы и журнал ошибок по всем шести этапам в этом браузере.'}</p><div class="actions">${B('close','Отмена','secondary')}${B('erase:'+(arg??'all'),'Сбросить','primary')}</div>`);break
 case 'erase':if(arg==='all'){state={...empty(),sound:state.sound};save();modal.close();home()}else{for(const c of data[arg].cards){delete state.answers[c.id];delete state.journal[c.id]}start(arg+'-0')}break
 case 'close':modal.close();break
 }
}
document.addEventListener('click',ev=>{
 const button=ev.target.closest('[data-do]')
 if(button&&!button.disabled)handle(button.dataset.do)
 else if(ev.target===modal&&ev.clientX!==0){let r=modal.getBoundingClientRect();if(ev.clientX<r.left||ev.clientX>r.right||ev.clientY<r.top||ev.clientY>r.bottom)modal.close()}
})
document.addEventListener('keydown',e=>{
 if(modal.open||view!=='game'||e.altKey||e.ctrlKey||e.metaKey||e.repeat)return
 const c=active(),v=e.key.toLowerCase()
 if(v==='enter'&&e.target.tagName!=='BUTTON'){e.preventDefault();if(answer(c))next();else if(['pair','set'].includes(c.kind))grade();return}
 if(answer(c))return
 if(c.ws&&/^[1-6]$/.test(v)&&+v<=(c.kind==='pair'?5:c.ws.length))pick(+v-1)
 else if(!c.ws){const letterKey=({x:'ч',o:'щ',r:'к',w:'ц',n:'т'})[v]||v
 if((c.kind==='letter'?['к','ч','ц','т']:['ч','щ']).includes(letterKey))pick(letterKey)}
})
home()
