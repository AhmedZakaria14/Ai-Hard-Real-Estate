import {useMemo,useEffect,useRef,useState,type ReactNode,type FormEvent} from 'react';
import {CalendarDays, Clock, CircleCheck, Flag, Plus, List, LayoutGrid, Search, SlidersHorizontal, RefreshCw, Download, Phone, MessageCircle, X, ChevronLeft, ChevronRight, Building2, Home, Users, Settings, MapPin, Snowflake, MoreHorizontal} from 'lucide-react';
import {useData} from '../../context/DataContext';
import {hardAdminClient as db} from '../../lib/db/hardAdminClient';
import {downloadCsv} from '../../lib/csv';
import type {Submission} from './SupabaseInbox';
import type {CMSTab} from '../CMSLayout';
import './visits.css';

const riyadhDay=new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Riyadh'});
const dateKey=(d:Date)=>d.toISOString().slice(0,10);
const add=(day:string,n:number)=>dateKey(new Date(Date.parse(day+'T00:00:00Z')+86400000*n));
const startWeek=(d:string)=>add(d,-((new Date(d).getUTCDay()+1)%7));
const str=(v:unknown)=>typeof v==='string'?v:'';
const phone=(s:string)=>s.replace(/[^0-9]/g,'').replace(/^00/,'').replace(/^05(?=\d{8}$)/,'9665');
const states=['pending','confirmed','moved','done','missed','cancelled'];
type Props={rows:Submission[];ar:boolean;busy:boolean;refresh:()=>void;renderRequest:(r:Submission)=>ReactNode;navigate?:(tab:CMSTab)=>void;error:string};
export default function VisitBoard({rows,ar,busy,refresh,renderRequest,navigate,error}:Props){
 const {properties}=useData();
 const t=(a:string,b:string)=>ar?a:b;
 const local=(x:any)=>str(x)||str(x?.[ar?'ar':'en'])||str(x?.ar)||str(x?.en);
 const today=riyadhDay.format(new Date());
 const fmt=(s:string,opts:Intl.DateTimeFormatOptions={day:'numeric',month:'short',year:'numeric'})=>s?new Date(s).toLocaleDateString(t('ar-EG-u-nu-latn','en-GB'),{...opts,timeZone:'UTC'}):'—';
 const labels=t('بانتظار التأكيد|مؤكد|أعيدت الجدولة|مكتمل|لم يحضر|ملغي','Pending|Confirmed|Rescheduled|Completed|No show|Cancelled').split('|');
 const slot=(s:string)=>({morning:t('صباحًا','Morning'),evening:t('مساءً','Evening'),afternoon:t('بعد الظهر','Afternoon')} as Record<string,string>)[s]||s||'—';
 const [mode,view]=useState('list'),[focus,onDay]=useState(today),[period,range]=useState('week');
 const [q,search]=useState(''),[state,filter]=useState(''),[day,date]=useState(''),[agent,assign]=useState(''),[city,region]=useState(''),[filters,expand]=useState(false);
 const [limit,more]=useState(25),[selected,open]=useState(''),[saving,wait]=useState(false),[err,fail]=useState(''),[notice,say]=useState('');
 const [history,logs]=useState<any[]>([]),[draft,set]=useState<Record<string,string>>({});
 const dialog=useRef<HTMLDialogElement>(null);
 const catalog=useMemo(()=>new Map(properties.map(p=>[p.id,p] as const)),[properties]);
 const visits=useMemo(()=>rows.map(row=>{
   const p=row.payload,d=(p.details||{}) as Record<string,unknown>,plan=row.visit_plan;
   const id=str(p.entityId),prop=catalog.get(id),hvac=row.form_type==='hvac_service';
   const raw=plan?.date||str(d.preferredDate)||str(d.date);
   return {row,id,prop,hvac,name:str(p.name)||row.tracking_code,tel:str(p.phone),title:local(prop?.title)||local(p.entityTitle)||local(d.service)||t(hvac?'صيانة تكييف':'معاينة عقار',hvac?'AC service':'Viewing'),
   city:local(prop?.location?.city)||local(d.city),day:/^\d{4}-\d\d-\d\d$/.test(raw)&&Number.isFinite(Date.parse(raw))?raw:'',
   time:plan?.time||str(d.preferredTime)||str(d.slot),state:plan?.state||'pending',agent:plan?.agent??str(d.agentAssigned),notes:plan?.notes||''};
 }),[rows,catalog,ar]);
 type Visit=typeof visits[number];
 const current=visits.find(v=>v.row.id===selected);
 useEffect(()=>{if(!busy&&!error&&selected&&selected!=='new'&&!current)open('')},[busy,error,selected,current]);
 const creating=selected==='new';
 function edit(v?:Visit){
   fail('');say('');logs([]);
   set({date:v?v.day:day||today,time:v?.time||'',agent:v?.agent||'',state:v?.state||'pending',notes:v?.notes||'',result:v?.row.visit_plan?.result||'',property:v?.id||'',name:v?.name||'',tel:v?.tel||''});
   open(v?.row.id||'new');
 }
 useEffect(()=>{
   if(!selected)return;
   dialog.current?.showModal();
   if(selected==='new')return;
   let active=true;
   db.from('hard_admin_audit').select('occurred_at,actor_email,action,old_value,new_value').eq('entity','hard_form_submissions').in('record_key',['book_viewing / '+selected,'hvac_service / '+selected]).order('id',{ascending:false}).then(({data,error})=>{if(active)logs(error?[{failed:true}]:data||[])});
   return ()=>{active=false};
 },[selected,rows]);
 const reset=()=>{search('');filter('');date('');assign('');region('');more(25)};
 const matches=visits.filter(v=>(!state||state===v.state)&&(!city||city===v.city)&&(!agent||agent===v.agent)&&(!day||day===v.day)&&[v.title,v.name,v.tel,v.id,v.city,v.agent,v.row.tracking_code,str(v.row.payload.email)].join(' ').toLowerCase().includes(q.trim().toLowerCase()));
 const days=Array.from({length:period==='week'?7:42},(_,i)=>add(startWeek(period==='week'?focus:focus.slice(0,8)+'01'),i));
 const byDay=new Map<string,Visit[]>();
 if(mode==='calendar')for(const visit of matches){
   const group=byDay.get(visit.day)??[];
   group.push(visit);
   byDay.set(visit.day,group);
 }
 const shown=mode==='calendar'?matches.filter(v=>days.includes(v.day)):matches;
 const change=(k:string)=>({target}:{target:{value:string}})=>set(prev=>({...prev,[k]:target.value}));
 const conflict=visits.some(v=>v.row.id!==selected&&v.day===draft.date&&v.time===draft.time&&!['cancelled','done','missed'].includes(v.state)&&((draft.property&&draft.property===v.id)||(draft.agent&&draft.agent===v.agent)));
 async function save(e:FormEvent){
   e.preventDefault();if(saving)return;
   wait(true);fail('');
   try{
     let msg=t('تم حفظ الموعد','Visit saved');
     if(creating){
       const {data,error}=await db.rpc('hard_create_visit',{p_property:draft.property,p_name:draft.name,p_phone:draft.tel.replace(/[\s()-]/g,''),p_date:draft.date,p_time:draft.time,p_agent:draft.agent,p_notes:draft.notes});
       if(error)throw error;
       msg+=' · '+data;
     }else if(current){
       const {state,date,time,agent,notes,result}=draft;
       const plan={state,date,time,agent,notes,result,rev:crypto.randomUUID()};
       const query=db.from('hard_form_submissions').update({visit_plan:plan}).eq('id',selected).is('archived_at',null);
       const rev=current.row.visit_plan?.rev;
       const {error}=await (rev?query.eq('visit_plan->>rev',rev):query.is('visit_plan',null)).select('id').single();
       if(error)throw error;
     }else throw Error();
     say(msg);open('');reset();view('list');refresh();
   }catch{fail(t('تعذر الحفظ. تحقّق من البيانات وحدّث القائمة قبل إعادة المحاولة.','Save failed. Check the fields and refresh before retrying.'))}finally{wait(false)}
 }
 const badge=(v:Visit)=><span className={'vb-tag '+v.state}>{labels[states.indexOf(v.state)]}</span>;
 const contacts=(v:Visit)=>phone(v.tel).length>=7&&<div className="vb-actions"><a aria-label={t('اتصال','Call')} href={'tel:'+v.tel.replace(/[^+0-9]/g,'')}><Phone/></a><a aria-label="WhatsApp" href={'https://wa.me/'+phone(v.tel)} target="_blank" rel="noreferrer"><MessageCircle/></a></div>;
 const image=(v:Visit)=><span className="vb-photo">{v.hvac?<Snowflake/>:<Building2/>}{v.prop?.images?.[0]&&<img loading="lazy" alt="" src={v.prop.images[0]} onError={e=>e.currentTarget.style.display='none'}/>}</span>;
 const stats=[t('مواعيد اليوم','Today'),labels[0],labels[1],labels[3]];
 const exportShown=()=>downloadCsv('HARD_Visits_'+today+'.csv',[[t('المرجع','Reference'),t('العقار أو الخدمة','Property or service'),t('العميل','Client'),t('الهاتف','Phone'),t('المدينة','City'),t('التاريخ','Date'),t('الوقت','Time'),t('الحالة','Status'),t('المسؤول','Agent')],...shown.map(v=>[v.row.tracking_code,v.title,v.name,v.tel,v.city,v.day,slot(v.time),labels[states.indexOf(v.state)],v.agent])]);
 return <div className="vb" dir={ar?'rtl':'ltr'}>
 <header><h2>{t('المعاينة والمواعيد الميدانية','Field visits & appointments')}</h2><button className="primary" onClick={()=>edit()}><Plus/>{t('موعد جديد','New visit')}</button></header>
 <div className="vb-stats">{[CalendarDays,Clock,CircleCheck,Flag].map((Icon,i)=>{
 const key=['','pending','confirmed','done'][i];
 return <button key={i} aria-pressed={i?state===key:day===today} onClick={()=>{reset();view('list');if(i)filter(state===key?'':key);else date(day===today?'':today)}}><span><Icon/></span><div>{stats[i]}<strong>{visits.filter(v=>i?v.state===key:v.day===today).length}</strong></div></button>})}</div>
 <div className="vb-box">
 <div className="vb-bar">
 <div className="vb-switch">{[List,CalendarDays,LayoutGrid].map((Icon,i)=>{const m=['list','calendar','cards'][i];return <button key={m} aria-pressed={mode===m} onClick={()=>{view(m);if(m==='calendar'){onDay(day||today);date('')}}}><Icon/>{[t('القائمة','List'),t('التقويم','Calendar'),t('بطاقات','Cards')][i]}</button>})}</div>
 <label className="vb-search"><Search/><input type="search" value={q} onChange={e=>search(e.target.value)} placeholder={t('بحث بالاسم أو العقار أو الهاتف','Client, property or phone')}/></label>
 <button aria-label={t('تصفية','Filter')} aria-expanded={filters} onClick={()=>expand(!filters)}><SlidersHorizontal/></button>
 <button aria-label={t('تحديث المواعيد','Refresh visits')} disabled={busy} onClick={refresh}><RefreshCw/></button>
 <button disabled={!shown.length} onClick={exportShown}><Download/>CSV</button></div>
 {filters&&<div className="vb-bar">
 <select aria-label={t('حالة الموعد','Visit status')} value={state} onChange={e=>filter(e.target.value)}><option value="">{t('كل الحالات','All statuses')}</option>{states.map((s,i)=><option key={s} value={s}>{labels[i]}</option>)}</select>
 {(['city','agent'] as const).map(k=><select key={k} value={k==='city'?city:agent} onChange={e=>(k==='city'?region:assign)(e.target.value)}><option value="">{k==='city'?t('كل المدن','All cities'):t('كل المسؤولين','All agents')}</option>{Array.from(new Set(visits.map(v=>v[k]).filter(Boolean))).map(x=><option key={x}>{x}</option>)}</select>)}
 <input aria-label={t('تاريخ الموعد','Visit date')} type="date" value={day} onChange={e=>{date(e.target.value);if(e.target.value)onDay(e.target.value)}}/>
 <button onClick={()=>{date(today);onDay(today)}}>{t('اليوم','Today')}</button><button onClick={()=>{date(add(today,1));onDay(add(today,1))}}>{t('غدًا','Tomorrow')}</button></div>}
 {(day||state||q||agent||city)&&<button className="clear" onClick={reset}><X/>{t('مسح التصفية','Reset')} · {shown.length} {day}</button>}
 {notice&&<p role="status">{notice}</p>}
 {busy&&!rows.length?<p role="status">{t('جارٍ التحميل…','Loading…')}</p>:mode==='calendar'?<>
 <div className="vb-bar">{[-1,1].map(n=><button key={n} aria-label={n===1?t('الفترة التالية','Next period'):t('الفترة السابقة','Previous period')} onClick={()=>{date('');onDay(period==='week'?add(focus,7*n):dateKey(new Date(Date.UTC(+focus.slice(0,4),+focus.slice(5,7)-1+n,1))))}}>{(n===1)===ar?<ChevronLeft/>:<ChevronRight/>}</button>)}
 <b>{period==='week'?fmt(days[0])+' – '+fmt(days[6]):fmt(focus,{month:'long',year:'numeric'})}</b>
 <button onClick={()=>{onDay(today);date('')}}>{t('اليوم','Today')}</button>
 <button onClick={()=>range(period==='week'?'month':'week')}>{period==='week'?t('عرض الشهر','Month view'):t('عرض الأسبوع','Week view')}</button></div>
 <div className={'vb-days '+period}>{days.map(d=><div key={d} className={d===today?'today':''}><button onClick={()=>{date(d);view('cards')}}>{fmt(d,{weekday:'short',day:'numeric'})}</button>{(byDay.get(d)??[]).sort((a,b)=>a.time.localeCompare(b.time)).map(v=><button className={'vb-event '+v.state} key={v.row.id} onClick={()=>edit(v)}>{slot(v.time)} · {v.name}</button>)}</div>)}</div>
 {!shown.length&&<p>{t('لا توجد مواعيد في هذه الفترة','No visits in this period')}</p>}</>:<>
 <div className="vb-strip">{Array.from({length:5},(_,i)=>add(day||today,i-2)).map(d=><button key={d} aria-pressed={day===d} onClick={()=>date(day===d?'':d)}>{fmt(d,{weekday:'short'})}<b>{+d.slice(-2)}</b></button>)}</div>
 <div className={'vb-results '+mode}>
 <div className="vb-line vb-head"><span>{t('العقار أو الخدمة','Property or service')}</span><span>{t('العميل','Client')}</span><span>{t('الموعد','Visit')}</span><span>{t('الحالة','Status')}</span></div>
 {shown.slice(0,limit).map(v=><article className="vb-line" key={v.row.id}>
 <button className="vb-title" onClick={()=>edit(v)}>{image(v)}<span><b>{v.title}</b><small>{v.city||v.row.tracking_code}</small></span></button>
 <div>{v.name}<small>{v.row.tracking_code}</small></div>
 <div><b>{slot(v.time)}</b><small>{fmt(v.day)}</small></div>
 {badge(v)}{contacts(v)}<button aria-label={t('تفاصيل','Details')+' '+v.row.tracking_code} onClick={()=>edit(v)}><MoreHorizontal/></button>
 </article>)}</div>
 {!shown.length&&<p>{t('لا توجد مواعيد مطابقة','No matching visits')}</p>}
 {shown.length>limit&&<button onClick={()=>more(limit+25)}>{t('عرض المزيد','Show more')}</button>}</>}
 </div>
 {navigate&&<nav className="vb-bottom">{[Home,Building2,CalendarDays,Users,Settings].map((Icon,i)=><button aria-pressed={i===2} key={i} onClick={()=>i===2?reset():navigate((['dashboard','properties','appointments','leads','settings'] as const)[i])}><Icon/>{t('الرئيسية|العقارات|المواعيد|الطلبات|الإعدادات','Home|Listings|Visits|Inbox|Settings').split('|')[i]}</button>)}</nav>}
 {selected&&<dialog ref={dialog} onCancel={e=>{e.preventDefault();if(!saving)open('')}} aria-label={t('إدارة الموعد','Manage visit')}>
 <header><h2>{creating?t('موعد جديد','New visit'):current?.row.tracking_code}</h2><button disabled={saving} aria-label={t('إغلاق','Close')} onClick={()=>open('')}><X/></button></header>
 {current&&<><div className="vb-title">{image(current)}<b>{current.title}</b>{contacts(current)}</div>
 <div className="vb-bar">{current.prop&&<a href={'/realestate/property-details?id='+encodeURIComponent(current.id)} target="_blank" rel="noreferrer">{t('عرض العقار','View listing')}</a>}
 {current.prop?.location?.coordinates&&<a href={'https://maps.google.com/?q='+encodeURIComponent(current.prop.location.coordinates.lat+','+current.prop.location.coordinates.lng)} target="_blank" rel="noreferrer"><MapPin/>{t('الخريطة','Map')}</a>}</div></>}
 {(creating||current)&&<form onSubmit={save}>
 {creating?<><label>{t('العقار','Property')}<select value={draft.property} required onChange={change('property')}><option value="">{t('اختر العقار','Choose property')}</option>{properties.map(p=><option key={p.id} value={p.id}>{local(p.title)} · {p.id}</option>)}</select></label>
 <label>{t('اسم العميل','Client name')}<input required maxLength={120} value={draft.name} onChange={change('name')}/></label>
 <label>{t('رقم الهاتف','Phone number')}<input required type="tel" pattern="[+]?[0-9]{7,15}" value={draft.tel} onChange={change('tel')}/></label></>:<label>{t('حالة الموعد','Visit status')}<select value={draft.state} onChange={change('state')}>{states.map((s,i)=><option value={s} key={s}>{labels[i]}</option>)}</select></label>}
 <label>{t('التاريخ','Date')}<input type="date" required value={draft.date} onChange={change('date')}/></label>
 <label>{t('الوقت بتوقيت الرياض','Riyadh time')}<input aria-label={t('الوقت بتوقيت الرياض','Riyadh time')} type="time" required={creating||!draft.time} value={/^\d\d:\d\d$/.test(draft.time)?draft.time:''} onChange={change('time')}/>{!creating&&<small>{t('الفترة الحالية','Current slot')} · {slot(current?.time||'')}</small>}</label>
 <label>{t('المسؤول','Assigned to')}<input maxLength={120} value={draft.agent} onChange={change('agent')}/></label>
 <label>{t('ملاحظات داخلية','Internal notes')}<textarea maxLength={2000} value={draft.notes} onChange={change('notes')}/></label>
 {!creating&&<label>{t('نتيجة المعاينة واهتمام العميل','Outcome and interest')}<textarea maxLength={1000} value={draft.result} onChange={change('result')}/></label>}
 {conflict&&<p role="alert">{t('يوجد موعد آخر للعقار أو المسؤول في الوقت نفسه.','Another visit uses this property or agent at this time.')}</p>}
 {err&&<p role="alert">{err}</p>}
 <button className="primary" disabled={saving||busy}>{saving?'…':t('حفظ الموعد','Save visit')}</button></form>}
 {error&&<p role="alert">{error}</p>}
 {current&&<><details><summary>{t('سجل تعديلات الموعد','Visit history')}</summary>{!history.length&&<p>{t('لا توجد تعديلات مسجلة','No recorded changes')}</p>}{history.map((h,i)=><div key={i}>{h.failed?t('تعذر تحميل السجل','History unavailable'):<><bdi>{h.actor_email} · {new Date(h.occurred_at).toLocaleString()}</bdi>{['date','time','agent','state','notes','result','status','archived_at'].map(k=>{
 const val=(x:any)=>str(['status','archived_at'].includes(k)?x?.[k]:x?.visit_plan?.[k]);
 const a=val(h.old_value),b=val(h.new_value);
 const field=({date:'التاريخ',time:'الوقت',agent:'المسؤول',state:'حالة الموعد',notes:'الملاحظات',result:'النتيجة',status:'حالة الطلب',archived_at:'الأرشفة'} as Record<string,string>)[k];
 const display=(value:string)=>k==='state'?labels[states.indexOf(value)]||'—':k==='time'?slot(value):k==='status'&&ar?({new:'جديد',contacted:'تم التواصل',closed:'مغلق'} as Record<string,string>)[value]||'—':value||'—';
 return a!==b?<p key={k}>{t(field,k)} · <bdi>{display(a)}</bdi> {t('إلى','to')} <bdi>{display(b)}</bdi></p>:null})}</>}</div>)}</details>
 <h3>{t('الطلب الأصلي ومتابعته','Original request and follow-up')}</h3>{renderRequest(current.row)}</>}
 </dialog>}
 </div>
}
