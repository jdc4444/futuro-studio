// The public API accepts civil dates as ISO strings. Its private time axis is integer UTC days since 1970.
function clockwork(K,reference,items){
 const models=Object.fromEntries(items.map(i=>[i.id,i]))
 const day=86400000,utc=s=>Date.parse(s+'T00:00:00Z')/day,iso=t=>new Date(t*day).toISOString().slice(0,10)
 const mod=(x,n)=>(x%n+n)%n, pad=x=>String(x).padStart(2,'0')
 const low=utc('1901-01-01'),high=utc('2100-12-31')
 const animal='Rat Ox Tiger Rabbit Dragon Snake Horse Goat Monkey Rooster Dog Pig'.split(' ')
 const stems='Jiǎ Yǐ Bǐng Dīng Wù Jǐ Gēng Xīn Rén Guǐ'.split(' '), branches='Zǐ Chǒu Yín Mǎo Chén Sì Wǔ Wèi Shēn Yǒu Xū Hài'.split(' ')
 const mex='Cipactli Ehecatl Calli Cuetzpalin Coatl Miquiztli Mazatl Tochtli Atl Itzcuintli Ozomatli Malinalli Acatl Ocelotl Cuauhtli Cozcacuauhtli Ollin Tecpatl Quiahuitl Xochitl'.split(' ')
 const heb='Nisan Iyar Sivan Tammuz Av Elul Tishri Heshvan Kislev Tevet Shevat Adar'.split(' ')
 class Japanese extends K.ChineseCalendar{static getLocation(){return new K.Location(35,135,0,9/24)}}
 class Vietnamese extends K.ChineseCalendar{static getLocation(rd){return new K.Location(21+2/60,105+51/60,12,(rd<utc('1968-01-01')+719163?8:7)/24)}}
 // Convert standard noon to UT before comparing it with lunar conjunctions.
 class Samaritan extends K.SamaritanCalendar{
  static noon(rd){const loc=K.samaritan.LOCATION_SAMARITAN;return K.standardToUniversal(K.midDay(rd,loc),loc)}
  static newMoonAtOrBefore(t){
   const d=super.newMoonAtOrBefore(t)
   return d>Math.floor(t)?super.newMoonAtOrBefore(t-1):d
  }
 }
 const custom={Japanese,Vietnamese,Samaritan}
 function saka(t){
  let g=new Date(t*day).getUTCFullYear()
  const first=y=>utc(y+'-03-'+(K.GregorianCalendar.isLeapYear(y)?21:22))
  if(t<first(g))g--
  let d=t-first(g),m=1
  
  // Chaitra has 31 days exactly in a Gregorian leap year.
  const size=m=>m===1?(K.GregorianCalendar.isLeapYear(g)?31:30):m<=6?31:30
  while(d>=size(m)){d-=size(m);m++}
  return {year:g-78,month:m,day:d+1}
 }
 function at(m,t){
  const jd=2440587.5+t
  if(m.id==='china'){
   const a=reference.chinese(t)
   if(!a)return null
   return {year:a.y,month:Math.abs(a.m),monthLeap:a.m<0,day:a.day,animal:a.animal,pair:a.pair}
  }
  if(m.id==='leaf'){
   const by=name=>K[name+'Calendar'].fromJdn(jd)
   return {civil:by('Gregorian'),hijri:by('Islamic'),julian:by('Julian'),hebrew:by('Hebrew')}
  }
  if(m.id==='saka')return saka(t)
  if(m.id==='persia-sky'){
   // The year of the equinox must be found with the same rule that determines its first day.
   const p=K.PersianAstronomicalCalendar,first=p.persianNewYearOnOrBefore(t+719163),d=t+719163-first
   const y=Math.round((first-K.persian.EPOCH_RD)/K.MEAN_TROPICAL_YEAR)+1
   return {year:y,month:d<186?1+Math.floor(d/31):7+Math.floor((d-186)/30),day:1+(d<186?d%31:(d-186)%30)}
  }
  if(m.id==='olympiad'){
   const n=K.JulianCalendar.fromJdn(jd).year+775
   return {year:1+n%4,cycle:1+Math.floor(n/4)}
  }
  if(m.id==='badi'){
   let y=new Date(t*day).getUTCFullYear()
   if(t<utc(y+'-03-21'))y--
   const n=y-1844,d=t-utc(y+'-03-21'),last=utc((y+1)+'-03-21')-utc(y+'-03-21')-19
   return {kullIShay:1+Math.floor(n/361),vahid:1+Math.floor(mod(n,361)/19),year:1+mod(n,19),
    month:d>=last?19:d>=342?0:1+Math.floor(d/19),day:1+(d>=last?d-last:d>=342?d-342:d%19)}
  }
  if(m.id==='thai'){let a=K.GregorianCalendar.fromJdn(jd);return {...a,year:a.year+543}}
  let r={...(custom[m.method]||K[m.method+'Calendar']).fromJdn(jd)}
  delete r.jdn
  if(m.id==='french-sky')r.day+=(r.decade-1)*10
  if(m.id==='babylon')r.monthLeap=r.yearLeap
  if(m.id==='tzolkin'||m.id==='haab'||m.id==='long')r.maya=reference.maya(t)
  if(m.id==='bali')r.slot=mod(jd-145.5,210)
  if(m.id==='rome')r.julian=K.JulianCalendar.fromJdn(jd)
  return r
 }
 // Collect the dates the converter actually visits, including repeated and skipped tithis.
 const windows=new Map()
 function span(m,t,r){
  let w=windows.get(m.id)
  if(w&&t>=w.start&&t<w.start+w.days.length)return w
  let days=[r.day],start=t
  function same(q){
   return q&&q.month===r.month&&q.year===r.year&&!!q.monthLeap===!!r.monthLeap
  }
  for(let i=1;i<=35;i++){let a=at(m,t-i);if(!same(a))break;start--;days.unshift(a.day)}
  for(let i=1;i<=35;i++){let a=at(m,t+i);if(!same(a))break;days.push(a.day)}
  if(days.length>35)throw Error('Invalid month span in '+m.id)
  w={start,days};windows.set(m.id,w);return w
 }
 function read(id,date,offset=0){
  const m=models[id];if(!m)throw Error('Unknown model '+id)
  if(!Number.isSafeInteger(offset))throw RangeError('Expected a whole number of steps')
  if(m.period){
   let slot=mod(offset,m.period)
   if(['venus','stations','nak','manazil','yuga','cross'].includes(id)){
    let unit={venus:'day',stations:'day',nak:'quarter',manazil:'station',yuga:'step',cross:'step'}[id]
    return {id,slot,value:(slot+1)+' / '+m.period,label:'Local '+unit,unit}
   }
   return {id,slot,value:(slot+1)+' / '+m.period,label:m.id==='stone'?'Addition step':m.id==='sami'?'Day in the count':'Month position',unit:m.id==='stone'?'pair':m.id==='sami'?'step':'month'}
  }
  const t=utc(date)
  if(!Number.isInteger(t)||t<low||t>high||iso(t)!==date)throw RangeError('Use a valid ISO date in 1901–2100')
  let r=at(m,t),v,l,slot,unit='day'
  const {year:y,month:a,day:b}=r
  const month=r.monthLeap?'Leap '+a:'Month '+a
  switch(id){
   case 'leaf':v=date==='1911-04-20'?'21 ≠ 20':date;l=date==='1911-04-20'?'Printed · tabular Hijri':'Modern comparison';break
   case 'sun':v=r.num+' '+mex[r.name-1];l='Sign '+r.name+' of 20 · number '+r.num+' of 13';slot=mod(t+2440587.5-2276723.5,260);break
   case 'xihuitl':v=month+' · '+b;l=(a-1)*20+b+' of 365';break
   case 'tzolkin':case 'haab':case 'long':
    v=id==='long'?r.maya.lc:id==='haab'?r.maya.ha:r.maya.tz
    l=id==='long'?r.maya.tz+' · '+r.maya.ha:id==='haab'?r.maya.tz+' · '+r.maya.lc:r.maya.ha+' · '+r.maya.lc;break
   case 'bali':slot=r.slot;v='Week '+(1+Math.floor(slot/7))+' · '+r.saptawara;l='Day '+(slot+1)+' of 210';break
   case 'akan':slot=mod(t+719163-38,42);v=r.prefix+' × '+r.stem;l='Pair '+(slot+1)+' of 42';break
   case 'ganzhi':slot=mod(t+719163-46,60);v=stems[r.stem-1]+' '+branches[r.branch-1];l='Pair '+(slot+1)+' of 60';break
   case 'china':v=r.pair+' · '+r.animal;l=month+' · day '+b+' · '+y;break
   case 'hebrew':v=b+' '+(a===13?'Adar II':a===12&&r.yearLeap?'Adar I':heb[a-1]);l='Year '+y+' · '+(r.yearLeap?'13':'12')+' months';break
   case 'badi':case 'badi-sky':v=(a===0?'Ayyám-i-Há':month)+' · '+b;l='Year '+y+' · Váḥid '+r.vahid+' · cycle '+r.kullIShay;break
   case 'rome':v=r.count+' · '+['','Kalends','Nones','Ides'][r.event]+(r.leap?' bis':'');l='Target month '+a+' · '+y;break
   case 'olympiad':v='Olympiad '+r.cycle;l='Year '+y+' of 4';unit='year';break
   case 'iceland':case 'iso':v=(r.season===undefined?'Week ':r.season===90?'Summer ':'Winter ')+r.week;l=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][b%7]+' · '+y;break
   default:v=(a===0?'Extra days':month)+' · '+b+(r.dayLeap?' again':'')
    l=(r.cycle?'Cycle '+r.cycle+' · ':'')+'Year '+y
  }
  const interval=['lunar','sunyear','grid','china','nineteen'].includes(m.shape)?span(m,t,r):null
  return {id,date,t,jd:t+2440587.5,slot,unit,value:v,label:l,raw:r,interval}
 }
 return {read,models,items,iso,utc,low,high,mod,pad,at}
}
