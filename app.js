const $=s=>document.querySelector(s)
const dialog=$('dialog'), field=$('#field'), map=$('#map')
const icon=id=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[id]}</svg>`
document.querySelectorAll('[data-icon]').forEach(el=>el.outerHTML=icon(el.dataset.icon))
const button=(type,label,cls='',attrs='')=>`<button class="${cls}" data-action="${type}" ${attrs}>${label}</button>`
const store='powercat-tour-v1'
let prefs={stops:[],best:null,sound:true}
try{Object.assign(prefs,JSON.parse(localStorage.getItem(store)))}catch{}
function save(){try{localStorage.setItem(store,JSON.stringify(prefs))}catch{}}
let audio
function chime(complete=false){
  if(!prefs.sound||!window.AudioContext)return
  audio??=new AudioContext()
  if(audio.state==='suspended')audio.resume()
  ;(complete?[523,659,784]:[660]).forEach((note,i)=>{
    const t=audio.currentTime+i*.078,o=audio.createOscillator(),v=audio.createGain()
    o.frequency.value=note
    v.gain.setValueAtTime(.0001,t)
    v.gain.exponentialRampToValueAtTime(.053,t+.009)
    v.gain.exponentialRampToValueAtTime(.0001,t+.17)
    o.connect(v).connect(audio.destination)
    o.start(t);o.stop(t+.18)
  })
}
function soundButton(){
  const b=$('[data-action="sound"]')
  b.title=prefs.sound?'효과음 끄기':'효과음 켜기'
  b.setAttribute('aria-label',b.title)
  b.innerHTML=icon(prefs.sound?'sound':'mute')
}
soundButton()
// Approximate bounds of the buildings under each pin, in map percentages.
const bounds=[
  [17,25,20,21, 6,19,42,14],
  [38,21,23,20, 51,19,42,14],
  [14,50,20,19, 4,36,41,14],
  [35,45,25,22, 49,36,44,14],
  [66,23,20,24, 2,52,42,13],
  [64,52,22,17, 51,53,42,12],
  [40,71,26,15, 29,69,40,11]
]
const zones=document.createElement('div')
field.prepend(zones)
zones.innerHTML=bounds.map(([x,y,w,h,mx,my,mw,mh],i)=>
  `<button class="site" aria-label="${places[i].name} 현장" tabindex="-1" data-place="${i}" style="--x:${x}%;--y:${y}%;--w:${w}%;--h:${h}%;--mx:${mx}%;--my:${my}%;--mw:${mw}%;--mh:${mh}%"></button>`).join('')
zones.addEventListener('pointerover',e=>{if(e.target.matches('.site'))$('#markers').children[e.target.dataset.place].classList.add('highlight')})
zones.addEventListener('pointerout',()=>$('.highlight')?.classList.remove('highlight'))
const done=i=>prefs.stops.includes(i)
function updateMap(){
  const n=prefs.stops.length
  $('#count').textContent=n
  $('.record').setAttribute('aria-label',`탐험 기록, 7곳 중 ${n}곳 완료`)
  $('#markers').innerHTML=places.map(({icon:id,name,color,pos:[x,y,mx,my]},i)=>
    `<button data-place="${i}" class="pin ${done(i)?'done':''}" style="--x:${x}%;--y:${y}%;--mx:${mx}%;--my:${my}%;--accent:${color}" aria-label="${name}${done(i)?' 탐험 완료':''}"><span><i>${icon(id)}</i>${name}</span></button>`).join('')
  $('#greeting').innerHTML='<strong><b>파워캣</b>의 전기 상담소</strong>계약종별 · 용량 계산 · 태양광(PV) 안내'
  $('.speech').title='전기 고객 안내 열기' 
}
updateMap()

// Scale only the map, keeping labels at reading size and constraining the shore to the viewport.
let zoom=1,x=0,y=0,drag,ignoreClick=false
const clamp=(v,min,max)=>Math.min(max,Math.max(min,v))
function position(){
  const dx=-field.offsetLeft,dy=-field.offsetTop
  x=clamp(x,map.clientWidth+dx-field.offsetWidth*zoom,dx)
  y=clamp(y,map.clientHeight+dy-field.offsetHeight*zoom,dy)
  field.style.transform=`translate(${x}px,${y}px) scale(${zoom})`
  field.style.setProperty('--zoom',zoom)
  field.style.cursor=zoom>1?'grab':''
  $('[data-action="minus"]').disabled=zoom===1
  $('[data-action="plus"]').disabled=zoom===2.5
}
function scale(z){
  const factor=clamp(z,1,2.5)/zoom
  x+=(field.clientWidth/2-x)*(1-factor)
  y+=(field.clientHeight/2-y)*(1-factor)
  zoom=clamp(z,1,2.5)
  if(zoom===1)x=y=0
  position()
}
window.addEventListener('resize',()=>scale(1))
position()
field.addEventListener('pointerdown',e=>{
  ignoreClick=false
  if(zoom>1 && e.isPrimary)drag={x:e.clientX,y:e.clientY,left:x,top:y}
})
field.addEventListener('pointermove',e=>{
  if(!drag||!e.isPrimary)return
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y
  if(!ignoreClick&&Math.hypot(dx,dy)<5)return
  field.setPointerCapture(e.pointerId)
  ignoreClick=true
  x=drag.left+dx;y=drag.top+dy;position()
})
for(const evt of ['pointerup','pointercancel'])window.addEventListener(evt,e=>{if(e.isPrimary)drag=null})
field.addEventListener('click',e=>{if(ignoreClick&&e.detail){e.stopPropagation();ignoreClick=false}},true)
field.addEventListener('focusin',e=>{
  if(zoom>1&&e.target.matches('.pin:focus-visible')){
    x=field.clientWidth/2-e.target.offsetLeft*zoom
    y=field.clientHeight/2-e.target.offsetTop*zoom
    position()
  }
})

const closeButton=button('close',icon('close'),'circle close','aria-label="닫기"')
let origin='map',query='',stopIndex=0,step=0
function show(cls,html){
  dialog.className=cls
  dialog.innerHTML=html+closeButton
  if(!dialog.open)dialog.showModal()
  dialog.scrollTop=0
  const title=$('#title')
  title.tabIndex=-1
  title.focus({preventScroll:true})
}
function close(){dialog.close()}
dialog.addEventListener('click',e=>{
  if(e.target!==dialog)return
  const r=dialog.getBoundingClientRect()
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close()
})
function tag(p){
  return `<span class="tag" style="--accent:${p.color}"><i>${icon(p.icon)}</i>${p.name}</span>`
}
function visit(i,j=0){
  stopIndex=i;step=j
  const p=places[i], [topic,title,copy,visual,direction]=p.pages[j]
  const last=j===p.pages.length-1
  show('visit',`<figure><img src="assets/scene${i}.webp" alt="${p.name} 현장에서 안내하는 파워캣"></figure>
    <article>
      <div class="row">${tag(p)}<span class="number">${j+1} / ${p.pages.length}</span></div>
      <div class="lesson">
        ${i<6?button('guide',(i===4?'태양광 안내':i<2?'용량 계산':'계약 안내')+icon('right'),'lesson-guide','data-open="'+(i===4?'pv':i<2?'calc':'use')+'"'):''}<div class="eyebrow">${topic}</div>
        <h2 id="title">${title}</h2>
        <p>${copy}</p>
      </div>
      <div id="visual"></div>
      <div class="actions">
        ${button(j?'prev':'leave',icon('left')+(j?'이전':origin==='book'?'도감':origin==='record'?'기록':'지도'),'secondary')}
        <div class="dots">${p.pages.map((v,k)=>button('step','',k===j?'on':'',`data-step="${k}" aria-label="${v[0]}"`)).join('')}</div>
        ${button(last?'finish':'next',last?'탐험 완료'+icon('check'):'다음'+icon('right'),'primary')}
      </div>
    </article>`)
  exhibit(visual,direction)
}
function finish(){
  if(!done(stopIndex)){
    prefs.stops.push(stopIndex);save();updateMap()
  }
  const n=prefs.stops.length
  const next=places.findIndex((_,k)=>!done(k))
  show('box complete',`<img src="assets/scene7.webp" alt="트로피를 든 파워캣">
    <div class="eyebrow">탐험 기록 &nbsp; ${n} / 7</div>
    <h2 id="title">${n===7?document.title+' 탐험 성공!':places[stopIndex].name+' 탐험 완료!'}</h2>
    <p>${n===7?'일곱 곳을 모두 둘러봤어. 퀴즈도 풀어 볼까?':'다음 장소는 '+places[next].name+'! 함께 가 볼까?'}</p>
    <div class="actions">${button('leave',origin==='book'?'도감으로':origin==='record'?'기록으로':'지도로','secondary')}${button(n===7?'quiz':'start',(n===7?'퀴즈 풀기':'다음 장소')+icon('next'),'primary')}</div>`)
}
function exhibit(key,dir){
  const el=$('#visual')
  if(Array.isArray(key)){
    el.innerHTML=`<div class="flow">${key.map(item=>{
      const [id,...words]=item.split(' ')
      const label=words.join(' ')
      return `<span>${icon(id)}${label}</span>`
    }).join(icon(dir||'next'))}</div>`
    return
  }
  function options(items,render,start=0){
    el.innerHTML=`<div class="choices">${items.map(item=>`<button>${item}</button>`).join('')}</div><div class="output" aria-live="polite"></div>`
    const tabs=[...el.querySelectorAll('button')]
    function select(i){
      tabs.forEach((b,k)=>b.setAttribute('aria-pressed',k===i))
      el.lastChild.innerHTML=render(i)
    }
    tabs.forEach((b,i)=>b.onclick=()=>select(i))
    select(start)
  }
  const bar=(v,c='#2377fa')=>`<div class="bar"><div style="width:${v}%;background:${c}"></div></div>`
  switch(key){
    case 'bulb':
      el.innerHTML=`<label class="spread" for="time">${icon('bulb')}<output></output></label><input type="range" min="1" max="24" value="5" id="time" aria-label="전구 사용 시간">`
      const input=$('#time')
      input.oninput=()=>{$('output').textContent=`10W × ${input.value}시간 = ${input.value*10}Wh`}
      input.oninput()
      break
    case 'loss':
      options(['전압 1배','2배','4배'],i=>`<div class="spread"><span>전류 ${['100','50','25'][i]}%</span><b>손실 ${100/4**i}%</b></div>${bar(100/4**i,'#ff9854')}`)
      break
    case 'fault':
      options(['고장 발생','구간 분리','우회 공급'],i=>`<div class="row">${icon(['alert','tools','zap'][i])}${['전선이 끊어져 이 일대가 정전됐어.','스위치를 열어 고장 구간을 분리했어.','다른 선로로 정상 구간에 불이 켜졌어!'][i]}</div>`)
      break
    case 'peak':
      options(['아침 충전','저녁 충전','심야 충전'],i=>{
        const loads=[5,8,3].map((v,k)=>v+(i===k?3:0))
        return `<div class="row loads">${loads.map((v,k)=>`<span>${['아침','저녁','심야'][k]}${bar(100*v/11,i===k?'#f9a122':undefined)}${v}</span>`).join('')}</div><small>가상 수요 · 3시간 합계 19kWh · 최대 ${Math.max(...loads)}kW (각 1시간)</small>`
      },1)
      break
    case 'weather':
      options([icon('sun')+'맑음',icon('cloud')+'흐림',icon('wind')+'강풍'],i=>`<div class="spread"><span>태양광</span>${bar([95,25,35][i],'#ffaf20')}</div><div class="spread"><span>풍력</span>${bar([20,40,90][i],'#12b778')}</div><small>세 가지 날씨 예시 · 실제 발전량과 달라</small>`)
      break
    case 'battery':{
      let level=50
      el.innerHTML=`<div class="output" aria-live="polite"></div><div class="choices"><button>− 방전</button><button>+ 충전</button></div>`
      const [minus,plus]=el.querySelectorAll('button')
      function charge(n){
        level+=n
        el.firstChild.innerHTML=`<div class="spread">${icon('battery')}${bar(level,'#00be86')}${level}%</div>`
        minus.disabled=!level;plus.disabled=level===100
      }
      minus.onclick=()=>charge(-25);plus.onclick=()=>charge(25);charge(0)
      break
    }
    case 'world':
      options(['괌','요르단','멕시코'],i=>`<div class="row">${icon(['sun','wind','factory'][i])}${['망길라오에서 햇빛으로 전기를 만들어.','푸제이즈에 풍력 발전 단지가 있어.','노르떼Ⅱ에서는 가스로 전기를 생산해.'][i]}</div>`)
  }
}

const heading=(id,name)=>`<h2 id="title">${icon(id)} ${name}</h2>`
function book(){
  origin='book'
  show('box book',`${heading('book','에너지 도감')}
    <label class="search">${icon('search')}<input type="search" placeholder="장소나 키워드 검색" aria-label="장소나 키워드 검색"></label>
    <div class="results"></div>`)
  const input=$('.search input')
  input.value=query
  input.oninput=()=>{
    query=input.value
    const normalize=s=>s.toLowerCase().replace(/[\s·]/g,'')
    $('.results').innerHTML=places.map((p,i)=>{
      const rows=p.pages.map(([topic,title,copy],j)=>{
        if(!normalize(p.name+topic+title+copy).includes(normalize(query)))return ''
        return `<button class="entry" data-place="${i}" data-step="${j}"><span>${topic}</span>${icon('right')}</button>`
      }).join('')
      return rows?`<section>${tag(p)}${rows}</section>`:''
    }).join('')||'<p class="empty">찾는 주제가 없어. 다른 검색어를 넣어 봐!</p>'
  }
  input.oninput()
}
function record(){
  origin='record'
  show('box records',`${heading('trophy','탐험 기록')}
    <div class="summary"><span>탐험 완료 <b>${prefs.stops.length} / 7</b></span><span>퀴즈 최고 점수 <b>${prefs.best===null?'–':prefs.best} / 7</b></span></div>
    ${places.map((p,i)=>`<button class="entry" data-place="${i}">${tag(p)}${done(i)?'<b>'+icon('circlecheck')+' 완료</b>':icon('right')}</button>`).join('')}
    <button class="primary resume" data-action="start">${prefs.stops.length===7?'에너지 퀴즈':prefs.stops.length?'이어서 탐험':'탐험 시작'}${icon('next')}</button>
    <small>탐험 기록은 이 브라우저에 저장돼.</small>`)
}
function help(){
  const links=[['transbus','송배전사업'],['salesbus','전력판매'],['newbus','에너지신사업'],['rndbus','연구개발'],['overseasbus','해외사업']]
  show('box info',`${heading('help','탐험 가이드')}
    ${[['pointer','건물이나 장소 이름을 누르면 파워캣이 그곳을 소개해. 처음부터 차례로 탐험하려면 탐험 기록에서 탐험 시작을 눌러 줘. 말풍선을 누르면 전기 고객 안내가 열려.'],
       ['move','지도에서 + 버튼을 누르고 지도를 끌면 섬을 더 자세히 볼 수 있어. 조준점 버튼으로 원래 크기로 돌아와.'],
       ['trophy','각 장소의 마지막 장에서 ‘탐험 완료’를 누르면 기록이 남아. 도감과 퀴즈는 언제든 열 수 있어.']].map(([id,t])=>`<p class="row">${icon(id)}${t}</p>`).join('')}
    <h3>한전 공식 자료 더 보기</h3>
    <div class="links">${links.map(([url,label])=>`<a href="https://www.kepco.co.kr/home/business/${url}.do" target="_blank" rel="noopener noreferrer">${label} ${icon('external')}</a>`).join('')}<a href="https://online.kepco.co.kr/" target="_blank" rel="noopener noreferrer">한전ON ${icon('external')}</a></div>
    <small>한전의 주요 사업을 소개하는 비공식 교육용 앱이야. 파워캣과 KEPCO 로고의 권리는 한국전력공사에 있어. 지도와 파워캣 그림은 AI로 제작했고, 실험 수치는 이해를 돕기 위한 예시야.</small>`)
}
let round=0,answers=[],review=[]
function quiz(retry=false){
  review=retry?review.filter((i,k)=>answers[k]!==places[i].quiz[2]):places.map((_,i)=>i)
  round=0;answers=[]
  question()
}
function question(){
  const i=review[round],p=places[i]
  const [q,opts,correct,why]=p.quiz
  show('box questions',`${heading('quiz','에너지 퀴즈')}
    <div class="row quiz-head"><img src="assets/scene${i}.webp" alt=""><div><div class="eyebrow">${p.name} · ${round+1} / ${review.length}</div><h3>${q}</h3></div></div>
    <div class="answers">${opts.map((s,k)=>button('answer',`<span>${k+1}</span>${s}`,'',`data-index="${k}"`)).join('')}</div>
    <div class="feedback" aria-live="polite"></div>`)
  dialog.querySelectorAll('.answers button').forEach((b,k)=>b.onclick=()=>{
    answers.push(k)
    dialog.querySelectorAll('.answers button').forEach((btn,j)=>{
      btn.disabled=true
      if(j===correct)btn.className='correct'
      else if(j===k)btn.className='wrong'
    })
    $('.feedback').innerHTML=`<p><b>${k===correct?'정답이야!':'아쉬워! 정답은 '+(correct+1)+'번이야.'}</b> ${why}</p>${button('advance',(round+1===review.length?'결과 보기':'다음 문제')+icon('right'),'primary')}`
    $('.feedback button').focus({preventScroll:true})
    $('.feedback button').scrollIntoView({block:'nearest'})
  })
}
function score(){
  const n=answers.filter((v,k)=>places[review[k]].quiz[2]===v).length
  if(review.length===places.length){
    prefs.best=Math.max(n,prefs.best||0);save()
  }
  const perfect=n===review.length
  show('box complete',`<img src="assets/scene7.webp" alt="트로피를 든 파워캣">
    <div class="eyebrow">에너지 퀴즈 결과</div>
    <h2 id="title">${review.length}문제 중 ${n}문제 정답!</h2>
    <p>${perfect?'대단해! 모든 문제를 맞혔어.':'틀린 문제만 다시 풀어 볼까?'}</p>
    <div class="actions">${button('close','지도로','secondary')}${button(perfect?'quiz':'retry',icon('refresh')+(perfect?'다시 풀기':'오답 다시 풀기'),'primary')}</div>`)
}
const actions={
  map:()=>scale(1),home:()=>scale(1),close,help,book:()=>{query='';book()},record,quiz:()=>quiz(),
  sound:()=>{prefs.sound=!prefs.sound;save();soundButton()},
  plus:()=>scale(zoom+.5),minus:()=>scale(zoom-.5),reset:()=>scale(1),
  start:()=>{const i=places.findIndex((_,k)=>!done(k));i===-1?quiz():visit(i)},
  prev:()=>visit(stopIndex,step-1),next:()=>visit(stopIndex,step+1),
  step:b=>visit(stopIndex,Number(b.dataset.step)),finish,
  leave:()=>origin==='book'?book():origin==='record'?record():close(),
  advance:()=>++round===review.length?score():question(),retry:()=>quiz(true)
}
document.addEventListener('click',e=>{
  const b=e.target.closest('button')
  if(!b)return
  if(!dialog.open)origin='map'
  if(b.dataset.place!==undefined)visit(Number(b.dataset.place),Number(b.dataset.step||0))
  else actions[b.dataset.action]?.(b)
  chime(b.dataset.action==='finish')
})

