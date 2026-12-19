// References: KEPCO 기본공급약관 and 시행세칙 (2026-12-01).
// These are screening rules. Keep site-wide demand, contract demand and generation separate.
const supply = (() => {
  const uses = {
    home:['home','주택·주거','주택용전력','56','실제 거주하는 주택과 주거용 오피스텔이 대상입니다. 공동주택은 세대별 계약인지 단지 전체 계약인지 관리사무소에도 확인하세요.'],
    shop:['city','상가·사무실','일반용전력','57','다른 종별에 해당하지 않는 점포·사무실 등이 대상입니다. 주거 겸용이라면 실제 용도와 계량 분리 여부를 확인하세요.'],
    factory:['factory','공장·제조','산업용전력','59','사업자등록증의 업종뿐 아니라 실제 생산 공정과 약관 별표 2의 대상 업종을 대조합니다. 사택은 부대시설에 포함되지 않습니다.'],
    school:['book','학교·교육','교육용전력','58','법령상 학교, 학력인정 평생교육시설 등 제58조에 열거된 시설인지 확인하세요. 학원은 교육 활동을 한다는 이유만으로 적용되지 않습니다.'],
    grain:['drop','양곡용 펌프','농사용전력(갑)','60','양곡 생산을 위한 양수·배수 펌프와 수문 조작에 쓰는 전력입니다. 다른 작물의 관수용 펌프는 농사용(을) 요건을 확인하세요.'],
    farm:['leaf','재배·축산·양식','농사용전력(을)','60','농작물 재배·축산·양식 등 지정 용도로 직접 사용하는 설비인지 확인하세요. 저온 보관·건조 설비는 품목, 생산자와 운영 주체에 따라 달라집니다. 판매장·주택과 구분하세요.'],
    temp:['tools','공사·임시 행사','임시전력','64','건설공사, 전람회, 임시집회, 재해 복구 등 한시적 사용이 대상입니다. 사용 시작일과 종료일을 준비하세요.'],
    light:['bulb','공공 가로등','가로등','62','공공 도로·교량·공원의 조명과 교통신호등 등이 대상입니다. 사용설비가 1kW 미만이거나 전기계기 설치가 곤란하면 갑(정액), 그 밖에는 을(계량)을 검토합니다.'],
    backup:['battery','예비전력','예비전력','63','상용전력의 보수·사고에 대비한 별도 공급입니다. 같은 변전소·같은 전압은 갑, 다른 변전소 또는 다른 전압은 을이 원칙입니다. 22.9kV 이하 동일 전압은 갑을 적용하는 예외와 을 선택 요건이 있습니다.'],
    ev:['car','전기차 충전','전기차 충전전력 특례','18조의3','충전사업자별 또는 충전설비별로 별도 사용장소 구분을 요청할 수 있습니다. 충전용 계량기와 별표 4 제4호 적용 여부를 확인하세요. 동시에 사용 가능한 충전설비는 환산율 적용 대상에서 제외합니다.'],
    mixed:['list','복합·기타 용도','용도별 계약 검토','65','한 장소에 둘 이상의 종별이 적용되면 설비를 분리해 계약하는 것이 원칙입니다. 하나로 계약할 때는 제65조의 조합표를 확인하세요. 용도별 설비 내역과 계량 구성을 준비하세요.']
  }
  const fmt=n=>n.toLocaleString('ko-KR',{maximumFractionDigits:5})
  function tariff(use,k,v){
    let [,,title,section,note]=uses[use]
    let ref=section==='18조의3'?'제18조의3·별표 4 제4호, 세칙 제10조의3':`제${section}조`
    if(['shop','school','factory'].includes(use)&&k<=3){
      return ['주택용전력','계약전력 3kW 이하에는 주택용전력이 원칙입니다. 농사용·가로등·임시전력은 각각 해당 종별을 적용합니다. 사용설비 합계가 3kW 미만인 주택용 계약은 3kW로 정합니다.','제56조 제1항 제2호, 세칙 제12조']
    }
    if(['shop','factory'].includes(use)){
      if(k<300) title+='(갑)'
      else if(k<500){
        title+=v==='low'?'(갑) 저압':v==='high'?'(을)':'(갑) 또는 (을)'
        note='300kW 이상 500kW 미만은 저압 공급 시 갑 저압, 고압 이상 공급 시 을을 적용합니다. '+note
      }else title+='(을)'
    }
    if(use==='school') title+=k<1000?'(갑)':'(을)'
    if(use==='temp') title+=k<=3?'(갑)':'(을)'
    if(use==='farm'&&k>=1000){
      title='농사용(을) 예외 검토'
      note='일반 기준은 1,000kW 미만입니다. 1,000kW 이상은 제60조 제2항의 시설·생산자단체 등 예외에 해당하는지 확인하세요. 해당하지 않으면 실제 용도에 따른 종별을 다시 검토합니다.'
    }
    if(use==='light'&&k<1)title='가로등(갑) 검토'
    if(use==='home'&&k<3) note+=' 사용설비 합계가 3kW 미만이면 계약전력은 3kW로 정합니다.'
    if(use==='factory')ref+='·별표 2'
    return [title,note,ref]
  }
  function voltage(k,total,v){
    let result
    if(total>=1000){
      result=total<=10000?'삼상 22.9kV가 표준입니다.':total<=400000?'삼상 154kV가 표준입니다.'+(total<=40000?' 40,000kW 이하에서 공급 여력과 기술조건이 맞으면 22.9kV 공급을 요청할 수 있습니다.':''):'삼상 345kV 이상이 표준입니다. 기술조건이 맞으면 154kV 공급을 협의할 수 있습니다.'
    }else if(k>=500){
      result='한 계약이 500kW 이상이므로 일반 저압 공급 기준을 벗어납니다. 한전과 고압 이상 수전 방식과 설비를 협의하세요.'
    }else{
      result='저압 단상 220V 또는 삼상 380V를 검토합니다. 한전이 현장 여건에 따라 결정하며 상위 전압을 요청할 수도 있습니다.'
      if(total>=500) result+=' 장소 합계가 500kW 이상이므로 각 계약이 500kW 미만인지, 구내 설치공간과 지중 공급 등 세칙 제14조 제4항을 충족하는지 확인하세요.'
      else if(total>=150) result+=' 저압 공급 시 구내 설치공간 제공과 지중 공급이 원칙입니다.'+(total<300?' 300kW 미만은 현장 여건에 따라 외부 변압기 공급도 가능합니다.':'')
    }
    if(v==='low'&&(k>=500||total>=1000))result+=' 입력한 저압 조건과 표준이 다릅니다. 아파트 등 예외 여부를 확인하세요.'
    if(v==='high'&&k<500&&total<1000) result+=' 선택한 고압 이상 공급 조건은 별도 확인이 필요합니다.'
    return result
  }
  // Use integer watts and whole percentages until the final half-up rounding step.
  function estimate(rows,mode,home=false){
    const rates=[100,85,75,65,60]
    const watts=rows.map(([power,count])=>[Math.round(power*1000),count])
    const total=watts.reduce((s,[w,n])=>s+w*n,0)
    const parts=[]
    if(mode!=='normal')parts.push([total,100])
    else{
      let small=0
      for(const [w,count] of watts.sort((a,b)=>b[0]-a[0])){
        if(w<=75000){small+=w*count;continue}
        let left=count
        while(left>0&&parts.length<4){
          parts.push([w,rates[parts.length]])
          left--
        }
        if(left)small+=w*left
      }
      while(small>0){
        const chunk=parts.length>=4?small:Math.min(75000,small)
        parts.push([chunk,rates[Math.min(parts.length,4)]])
        small-=chunk
      }
    }
    const sum=parts.reduce((s,[w,r])=>s+w*r,0)/100000
    const k=mode==='transformer'?sum:Math.max(home?3:0,Math.round(sum))
    return {k,sum,total:total/1000,parts}
  }
  const pvModes={
    self:['home','전량 자가소비','건물 안에서만 사용'],
    offset:['bill','요금 상계','남는 전기로 요금 차감'],
    surplus:['zap','잉여전력 판매','쓰고 남은 전기를 판매'],
    business:['sun','발전사업','발전한 전기를 전량 판매']
  }
  function solar(type,n){
    const own=n>10&&n<=1000
    if(type==='self')return ['단순병렬운전 협의','한전 계통과 연결한 채 건물 안에서 모두 소비하는 방식입니다. 한전으로 전기가 역송되지 않도록 보호장치와 병렬운전 합의 조건을 확인하세요. 독립형 설비는 이 안내와 다릅니다.','발전 → 구내 소비 · 역송 없음']
    if(type==='offset'){
      if(n>1000)return ['상계 용량 범위 초과','태양광 요금상계의 안내 범위는 1,000kW 이하입니다. 자가소비와 잉여전력 시장거래 가능 여부를 한전 및 전력거래소와 확인하세요.','발전 → 자가소비 → 잉여량 별도 협의']
      return [own?'자가용 태양광 요금상계':'소규모 태양광 요금상계',(own?'10kW 초과 1,000kW 이하의 태양광 자가용설비 구간입니다.':'10kW 이하의 일반용 전기설비 구간입니다. 여기서 일반용은 전기요금 계약종별과 다른 개념입니다.')+' 먼저 쓰고 남아 계통에 보낸 전력량을 수전 전력량과 상계합니다. 기본요금 등 청구액 전체가 없어지지는 않습니다.','발전 → 자가소비 → 남는 전력량 상계']
    }
    if(type==='surplus'){
      if(n<=10)return ['자가용 PPA 최소용량 미충족','잉여전력을 한전에 판매하는 자가용 PPA는 10kW를 초과해야 합니다. 10kW 이하라면 요금상계 또는 전량 자가소비를 검토하세요.','발전 → 자가소비 → 상계 가능 여부 확인']
      if(n>1000)return ['잉여전력 시장거래 상담','한전 자가용 PPA의 1,000kW 상한을 넘습니다. 잉여전력의 시장거래 자격, 계량과 계통 이용 조건을 전력거래소와 한전에 문의하세요.','발전 → 자가소비 → 시장거래 협의']
      return ['자가용 전력구입계약(PPA)','10kW 초과 1,000kW 이하 구간입니다. 자가소비하고 계통에 보낸 잉여전력에 대해 매매대금을 정산합니다. 요금상계와 정산 방식이 다릅니다.','발전 → 자가소비 → 잉여전력 판매']
    }
    return n<=1000?['사업용 전력구입계약(PPA)','1,000kW 이하 발전사업자는 한전과의 전력구입계약을 검토할 수 있습니다. 발전사업허가와 전력시장 참여 자격도 별도로 확인하세요.','발전사업자 → 한전 등과 전력거래']:['전력거래소(KPX) 시장거래','1,000kW를 초과해 통상적인 한전 사업용 PPA 범위를 벗어납니다. 발전사업허가, 거래소 회원·발전기 등록 및 한전과의 송배전 설비 이용계약을 확인하세요.','발전사업자 → 전력시장 거래']
  }
  return {uses,fmt,tariff,voltage,estimate,pvModes,solar}
})()
if(typeof module!=='undefined')module.exports=supply

