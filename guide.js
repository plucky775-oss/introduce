// All entries are temporary and never leave this dialog.
;(() => {
  const {uses,fmt,tariff,voltage,estimate,pvModes,solar}=supply
  const tabs={use:['file','계약종별'],calc:['gauge','용량 계산'],pv:['sun','태양광 PV']}
  const intents={new:'신설',more:'증설',switch:'용도 변경'}
  const volumes={unknown:'미정 / 모름',low:'저압',high:'고압 이상'}
  const methods={normal:'일반 설비',all:'동시사용 설비',transformer:'1차 변압기'}
  const terms='https://www.ppainfo.com/약관%20및%20규정(260602%201511)/'
  const sources={
    basic:[terms+'기본공급약관(261201).pdf','기본공급약관'],
    detail:[terms+'기본공급약관시행세칙(261201).pdf','시행세칙'],
    pv:['https://www.ppainfo.com/services?tab=svc1','한전 대구본부 전력거래유형'],
    connect:[terms+'251202_%5B전문%5D분산형전원_배전계통_연계_기술기준_등록용.pdf','배전계통 연계 기술기준'],
    agency:['https://recloud.energy.or.kr/process/sub1_5_7_1.do','한국에너지공단 전력수급계약']
  }
  const ext=(url,title)=>`<a href="${url}" target="_blank" rel="noopener noreferrer">${title} ${icon('external')}</a>`
  function footer(pv){
    const links=pv?['pv','connect','agency']:['basic','detail']
    return `<div class="guide-notice">비공식 사전 안내 · ${pv?'거래유형 안내 및 연계 기술기준(2025.12.02 개정) 참고':'기본공급약관·시행세칙 2026.12.01 기준'}<br>실제 적용 여부와 비용은 신청 시점의 규정과 한전의 현장 검토에 따라 달라집니다.
      <div>${links.map(id=>ext(...sources[id])).join('')}</div></div>`
  }
  let tab,formData,backTo
  const cmd=(id,text,cls='',attrs='')=>`<button type="button" data-cmd="${id}" class="${cls}" ${attrs}>${text}</button>`
  const titleBar=()=>`<div class="guide-heading"><img src="assets/cat.webp" alt=""><div><small>${document.title}</small><h2 id="title">파워캣의 전기 상담소</h2></div></div>
    <div class="guide-tabs">${Object.entries(tabs).map(([id,[key,label]])=>cmd(id,icon(key)+label,'',`aria-pressed="${id===tab}"`)).join('')}</div>`
  function radio(name,items,value,kind='segments'){
    return `<div class="${kind}">${Object.entries(items).map(([key,item])=>{
      const label=typeof item==='string'?item:icon(item[0])+`<span>${item[1]}${name==='purpose'?'<small>'+item[2]+'</small>':''}</span>`
      return `<label><input type="radio" name="${name}" value="${key}" ${key===value?'checked':''} required><span>${label}</span></label>`
    }).join('')}${name==='use'?cmd('pv',icon('sun')+'태양광(PV)','pv-shortcut'):''}</div>`
  }
  function num(name,label,value,unit='kW',placeholder='예) 30',step=1,required=true){
    return `<label class="g-field">${label}<span><input name="${name}" type="number" min="${step}" step="${step}" max="${unit==='대'||unit==='장'?1000000:10000000}" inputmode="${step===1?'numeric':'decimal'}" placeholder="${placeholder}" value="${value??''}" ${required?'required':''}>${unit}</span></label>`
  }
  const group=(name,body)=>`<fieldset><legend>${name}</legend>${body}</fieldset>`
  const help=t=>`<small class="form-help">${t}</small>`
  function useForm(d){
    const step=d.use==='light' ? 0.001 : 1
    return group('무엇을 신청하시나요?',radio('intent',intents,d.intent))+
      group('전기를 어디에 쓰시나요?',radio('use',uses,d.use,'tile-grid'))+
      `<div class="pair">${d.intent==='more'?num('old','기존 계약전력',d.old,'kW','예) 5',step):''}
        ${num('kw',d.intent==='more'?'증설 후 전체 계약전력':'신청 계약전력',d.kw,'kW','예) 10',step)}
        ${d.intent!=='more'?num('site','같은 장소의 총 계약전력 (선택)',d.site,'kW','한 계약이면 생략',step,false):''}</div>
        ${d.intent==='more'?num('site','증설 후 같은 장소의 총 계약전력 (선택)',d.site,'kW','한 계약이면 생략',step,false):''}
        <div class="guide-hint">${cmd('calc','용량을 모르시나요? 기기로 계산하기'+icon('right'))}</div>
        ${help('한 장소에 여러 계약이 있으면 신청분을 포함한 합계를 입력하세요. 월 사용량(kWh)과 PV 용량은 제외합니다.')}
        ${group('공급전압',radio('volts',volumes,d.volts))}
        ${d.use==='light'?help('가로등(갑)은 W 단위를 사용합니다. 위 칸에는 kW로 환산해 입력하세요. 예를 들어 100W는 0.1kW입니다.'):''}`
  }
  function calcForm(d){
    const trans=d.mode==='transformer'
    return group('어떤 설비로 계산할까요?',radio('mode',methods,d.mode))+
      help(trans?'한전에서 직접 전기를 받는 1차 변압기의 표시용량을 입력하세요. 예비용·교대용·전용 변압기 등은 별도 검토가 필요합니다.':
        d.mode==='all'?'동시사용 가능한 전기차 충전기·재난 대비 설비 등 환산율 제외 대상만 합산합니다. 일반 설비와 함께 쓰는 경우는 별도 상담하세요.':
        '기기 명판의 정격 입력이나 소비전력을 입력하세요. 1,000W는 1kW입니다. 출력·마력만 표시된 기기는 세칙 제12조에 따른 입력 환산이 먼저 필요합니다.')+
      `<div class="appliances">${d.rows.map(([power,count],i)=>`<div class="device">
        ${num('power',`${trans?'변압기':'기기'} ${i+1} · 1대당 ${trans?'용량':'소비전력'}`,power,trans?'kVA':'kW',trans?'예) 300':'예) 1.5',.001)}
        ${num('count','수량',count,'대','1')}
        ${cmd('remove',icon('minus'),'remove',`aria-label="${i+1}번째 항목 삭제" data-i="${i}" ${d.rows.length===1?'disabled':''}`)}
      </div>`).join('')}</div>
      ${cmd('add',icon('plus')+(trans?'변압기':'기기')+' 추가','add-row')}
      ${!trans?`<label class="confirm"><input type="checkbox" name="house" ${d.house?'checked':''}> 주택용전력으로 계산하기</label>`:''}
      ${help('같은 계약의 설비를 빠짐없이 넣어 주세요. 미사용 콘센트 가산, 예비설비, 특수기기 등 별도 기준은 계산에 포함하지 않습니다.')}`
  }
  function pvForm(d){
    return group('만든 전기를 어떻게 쓰실 건가요?',radio('purpose',pvModes,d.purpose,'tile-grid pv-options'))+
      group('태양광 발전설비 용량',radio('unit',{kw:'총 용량 입력',panels:'모듈로 계산'},d.unit))+
      (d.unit==='kw'?num('pv','태양광 모듈 정격출력 합계',d.pv,'kW','예) 3 또는 99.5',.001):
        `<div class="pair">${num('watts','모듈 1장당 출력',d.watts,'W','예) 550')+num('panels','모듈 수',d.panels,'장','예) 18')}</div>`)+
      help('전기를 공급받는 계약전력과 구분하세요. 증설이라면 증설 후 전체 모듈 용량을 넣으세요. 인버터 용량과 연계용량은 별도 확인이 필요합니다.')+
      `<div class="g-callout">${icon('sun')}<span>예를 들어 550W 모듈 18장이면 9.9kW예요. 같은 용량이라도 남은 전기를 어떻게 쓰는지에 따라 절차가 달라져요.</span></div>`
  }
  function render(){
    const form={use:useForm,calc:calcForm,pv:pvForm}[tab](formData[tab])
    show('guide',titleBar()+`<form class="guide-form">
      ${form}<div class="g-error" role="alert"></div>
      <button class="primary proceed" type="submit">${tab==='calc'?'예상 계약전력 계산':tab==='pv'?'태양광 연계 방법 확인':'계약종별과 신청 방법 확인'} ${icon('next')}</button>
      </form>${footer(tab==='pv')}${backTo?cmd('back',icon('left')+'현장 설명으로','return'):''}`)
  }
  function remember(){
    const form=$('.guide-form')
    if(!form)return
    const fd=new FormData(form)
    const d=formData[tab]
    for(const [key,val] of fd.entries()){
      if(['power','count','house'].includes(key))continue
      d[key]=form.elements[key].type==='number'?(val===''?'':Number(val)):val
    }
    if(tab==='calc'){
      d.house=fd.has('house')
      const counts=fd.getAll('count')
      d.rows=fd.getAll('power').map((v,i)=>[v===''?'':Number(v),counts[i]===''?'':Number(counts[i])])
    }
  }
  function start(open='use'){
    backTo=dialog.open&&dialog.classList.contains('visit')?[stopIndex,step]:null
    formData={use:{intent:'new',use:null,volts:'unknown'},calc:{mode:'normal',rows:[['',1]]},pv:{unit:'kw',purpose:null}}
    tab=open;render()
  }
  function card(label,txt,id='list'){
    return `<section class="result-card"><h3>${icon(id)}${label}</h3>${txt.startsWith('<ul>')?txt:'<p>'+txt+'</p>'}</section>`
  }
  const checkList=lines=>`<ul>${lines.map(t=>`<li>${t}</li>`).join('')}</ul>`
  function report(title,sub,scene,body,reference,extra=''){
    const summary=`<div class="report"><div class="answer-head"><img alt="" src="assets/scene${scene}.webp"><div><small>사전 검토 결과</small><h3>${title}</h3><div>${sub}</div></div></div>
      ${body}
      <div class="g-ref"><b>확인 근거</b> ${reference}</div>${footer(tab==='pv')}</div>`
    show('guide',titleBar()+summary+extra+`<div class="report-actions">
      ${cmd('edit',icon('left')+'입력 수정','secondary')}
      ${cmd('copy',icon('file')+'안내 복사','secondary')}
      ${cmd('print','인쇄 / PDF','secondary')}
    </div><div id="copy-status" role="status"></div>
    <div class="contact"><a href="tel:123">${icon('phone')} 한전 123</a>${ext('https://online.kepco.co.kr/','한전ON 신청·문의')}</div>
    ${backTo?cmd('back',icon('left')+'현장 설명으로','return'):''}`)
  }
  function useResult(d){
    const {use,kw,old,intent,volts}=d
    const total=d.site||kw, more=intent==='more', change=intent==='switch'
    const [title,reason,ref]=tariff(use,kw,volts)
    const details=`${intents[intent]} · ${uses[use][1]} · ${more?fmt(old)+' → ':''}${fmt(kw)}kW${more?' (+'+fmt(kw-old)+'kW)':''} · 장소 합계 ${fmt(total)}kW · 전압 ${volumes[volts]}`
    const steps=[
      more?'기존 고객번호와 증설 전후의 설비 내역을 준비해 계약전력 증가를 신청하세요.':change?'기존 계약 정보와 변경된 용도를 보여 줄 자료를 준비해 계약 변경을 신청하세요.':'전기사용장소와 희망 사용일, 용도별 설비 내역을 준비해 사용자 명의로 전기사용을 신청하세요.',
      change?'종별만 변경하는 경우 소유자 동의 생략이 가능한지 확인하세요.':'임차인은 소유자 동의와 요금 보증 대상인지 확인하세요. 용도에 따라 사업자등록·인허가·농업 관련 자료 등을 요청받을 수 있습니다.',
      change?'한전과 적용 종별, 변경일 및 계량기 변경 필요 여부를 협의하세요.':'한전의 공급방안과 시설부담금 안내를 받은 뒤 공사 일정, 사용전검사 또는 점검 대상 여부와 송전 일정을 확인하세요.'
    ]
    if(total>=10000)steps.push('대규모 수전 신청은 전력계통영향평가와 수전예정통지 대상 여부를 먼저 확인하세요.')
    const body=card('이 종별을 검토하는 이유',reason,'file')+
      (change?card('현재 계약과 비교하세요','용도만 변경하는 경우 현재 수전 방식과 계량기 구성을 먼저 확인합니다. 계약전력도 늘어난다면 증설 메뉴에서 공급전압을 확인하세요.','tower'):
      card('공급전압과 설치 조건',voltage(kw,total,volts),'tower'))+
      card('신청 준비',checkList(steps))
    report(title,details,({home:2,shop:3,school:3,ev:3,grain:4,farm:4})[use]??1,body,
      `기본공급약관 제8·11·55조, ${ref}${change?'':', 제23·24조 및 시행세칙 제14조'} · 세칙 제4조`)
  }
  function calcResult(d){
    const trans=d.mode==='transformer',unit=trans?'kVA':'kW'
    const {k,sum,total,parts}=estimate(d.rows,d.mode,d.house&&!trans)
    const formula=d.rows.map(([v,n])=>`${fmt(v)}${unit} × ${fmt(n)}대`).join(' + ')
    const detail=trans?'1차 변압기 표시용량을 합산하고 1kVA를 1kW로 봅니다. 154kV 이상 수전 등은 별도 협의할 수 있습니다.':
      d.mode==='all'?'환산율을 제외하고 입력 전체를 합산했습니다. 실제 동시사용 설계와 대상 여부를 한전에서 확인하세요.':
      '처음 75kW부터 75kW 구간마다 100%, 85%, 75%, 65%를 적용하고 300kW 초과분은 60%입니다. 개별 입력이 75kW를 넘는 기기는 큰 기기부터 한 대씩 한 단계의 비율을 적용한 뒤 나머지 합계에 다음 단계부터 적용합니다.'
    const trace=parts.map(([w,r])=>`${fmt(w/1000)}${unit} × ${r}%`).join(' + ')
    let foot=''
    if(!trans)foot=(d.house&&total<3?'주택용 사용설비 합계 3kW 미만이므로 3kW를 적용했습니다.':'사용설비 환산 합계를 소수 첫째 자리에서 반올림합니다.')+' 순수 주거용은 별도 기준이 적용될 수 있습니다.'
    const canUse=k>=1&&Number.isInteger(k)&&k<=1e7
    const body=card('설비 합계',formula+' = '+fmt(total)+unit,'zap')+card('계산 과정',`${trace} = ${fmt(sum)}kW<br>${foot}`,'gauge')+
      card('계산 기준',detail+' 초과 콘센트·특수설비·교대설비의 가감은 반영하지 않은 참고치입니다. 신청 전 한전과 확인하세요.','file')
    report(k>0?'예상 '+fmt(k)+'kW':'소용량 별도 검토',methods[d.mode]+' · '+(d.house&&!trans?'주택용 선택 · ':'')+'설비 합계 '+fmt(total)+unit,1,body,'기본공급약관 제19·20조, 시행세칙 제11·12조',
      canUse?cmd('apply','이 값으로 계약종별 알아보기'+icon('next'),'primary proceed',`data-kw="${k}"`):help('계약종별 안내에 쓸 정수 kW 값을 한전에 먼저 확인하세요.'))
  }
  function pvResult(d){
    const panels=d.unit==='panels',n=panels?d.watts*d.panels/1000:d.pv
    const [title,note,flow]=solar(d.purpose,n)
    const conn=n>=500?'연계용량도 500kW 이상이라면 일반적인 저압 연계 범위를 벗어나므로 특고압 등 접속방식을 협의하세요.':n>=100?'연계용량도 100kW 이상이면 단상 220V 저압 연계 범위를 벗어납니다. 삼상 연계 등 가능한 방식을 확인하세요.':'연계용량 100kW 미만이면 단상 220V 저압 연계의 용량 조건을 검토할 수 있습니다.'
    const admin=d.purpose==='business'?'발전사업허가, 개발행위허가 등 인허가 대상과 접속 신청 순서를 지자체 및 한전과 먼저 확인하세요.':'기존 전기사용계약, 자가소비 방식, 역송 여부를 정리하고 한전에 병렬운전 또는 거래 방식별 신청 서류를 문의하세요.'
    const body=card('전기와 정산의 흐름',`<b>${flow}</b><br>${note}`,'sun')+
      card('계통 연결은 별도 검토가 필요해요',conn+' 저압 연계는 일반적으로 500kW 미만이 기준입니다. 실제 연계용량, 같은 발전구역의 누적 용량과 변압기·선로 여유에 따라 접속 조건이 달라집니다.','tower')+
      card('설치 전 확인 순서',checkList(['설치 위치, 모듈·인버터 사양과 단선결선도를 준비해 계통연계 가능 용량과 접속 비용을 문의하세요.',admin,'공사 전 보호장치와 계량 방식, 사용전검사·점검 및 계약 체결 일정을 확인하세요. 한전과 협의 후 연계 운전을 시작하세요.']))
    report(title,`${pvModes[d.purpose][1]} · ${panels?fmt(d.watts)+'W × '+fmt(d.panels)+'장 = ':''}${fmt(n)}kW`,4,body,'한전 대구본부 신재생e통합센터 거래유형 안내 및 FAQ, 분산형전원 배전계통 연계 기술기준 제4조, 한국에너지공단 전력수급계약 안내')
  }

  function error(message){
    const node=$('.g-error')
    node.textContent=message
    node.scrollIntoView({block:'nearest'})
  }
  function submit(e){
    if(!e.target.matches('.guide-form'))return
    e.preventDefault()
    remember()
    const d=formData[tab]
    if(tab==='use'){
      if(!d.use)return error('전기 사용 용도를 선택하세요.')
      if(d.intent==='more'&&d.kw<=d.old)return error('증설 후 전체 계약전력은 기존 계약전력보다 커야 합니다.')
      if(d.site&&d.site<d.kw)return error('장소 전체 계약전력은 신청 계약전력 이상이어야 합니다.')
      useResult(d)
    }else if(tab==='calc'){
      if(d.rows.reduce((a,[p,n])=>a+p*n,0)>1e7)return error('합계 10,000,000kW 초과는 한전에 별도로 문의해 주세요.')
      calcResult(d)
    }else{
      if(!d.purpose)return error('태양광 발전 전력의 사용 방식을 선택하세요.')
      pvResult(d)
    }
  }
  async function copy(){
    const status=$('#copy-status')
    const text=$('.report').innerText+'\n한전 고객센터 123 · https://online.kepco.co.kr/'
    try{
      await navigator.clipboard.writeText(text)
      status.textContent='안내 내용을 복사했어요.'
    }catch{
      status.innerHTML='아래 내용을 선택해 복사하세요.<textarea aria-label="안내 내용" readonly></textarea>'
      const input=status.querySelector('textarea')
      input.value=text;input.focus();input.select()
    }
  }
  function operate(e){
    const btn=e.target.closest('[data-cmd]')
    if(!btn)return
    const op=btn.dataset.cmd
    if(op==='copy')return copy()
    if(op==='print')return window.print()
    if(op==='back'&&backTo)return visit(...backTo)
    remember()
    if(Object.hasOwn(tabs,op))tab=op
    if(op==='apply'){
      formData.use.kw=Number(btn.dataset.kw)
      if(formData.calc.house&&formData.calc.mode!=='transformer')formData.use.use='home'
      tab='use'
    }
    if(op==='add')formData.calc.rows.push(['',1])
    if(op==='remove')formData.calc.rows.splice(Number(btn.dataset.i),1)
    const scroll=dialog.scrollTop
    render()
    if(op==='add'||op==='remove'){
      dialog.scrollTop=scroll
      if(op==='add')$('.device:last-child input').focus()
    }
  }
  dialog.addEventListener('submit',submit)
  dialog.addEventListener('change',e=>{
    if(!e.target.closest('.guide-form')||e.target.type!=='radio')return
    const {name,value}=e.target
    const before=formData.calc.mode
    remember()
    if(name==='mode'&&(before==='transformer'||value==='transformer')){
      formData.calc.rows=[['',1]]
      formData.calc.house=false
    }
    if(['intent','mode','unit','use'].includes(name)){
      const scroll=dialog.scrollTop
      render()
      dialog.scrollTop=scroll
      dialog.querySelector(`input[name="${name}"]:checked`)?.focus({preventScroll:true})
    }
  })
  dialog.addEventListener('click',operate)
  dialog.addEventListener('close',()=>{formData=null;backTo=null;if(dialog.classList.contains('guide'))dialog.innerHTML=''})
  actions.guide=b=>start(b.dataset.open)
  function deepLink(){
    const type=({guide:'use',solar:'pv',capacity:'calc'})[location.hash.slice(1)]
    if(typeof type==='string')start(type)
  }
  window.addEventListener('hashchange',deepLink)
  deepLink()
})()

