import {useEffect,useRef,useState} from 'react';
import {Bell,Search,ChevronLeft,X,Inbox,FilePenLine,CheckCheck,ArrowUpLeft} from 'lucide-react';
import {hardAdminClient as db} from '../lib/db/hardAdminClient';
import './live.css';
type Result={ref:string;label:string;hint:string;kind:string};
type Notice={submission_id:string;tracking_code:string;occurred_at:string;seen_at:string|null;form_type:string};
const names:Record<string,string>={book_viewing:'حجز معاينة',general_contact:'تواصل عام',hvac_service:'خدمة تكييف',property_inquiry:'استفسار عقاري',project_inquiry:'استفسار عن مشروع',construction_quote:'طلب تسعير',list_property:'عرض عقار',valuation_request:'تقييم عقار'};
const supported=()=> 'Notification'in window && 'serviceWorker'in navigator && 'PushManager'in window;
const registration=()=>navigator.serviceWorker.getRegistration('/admin');
export async function disablePush(){
 if(!supported())return;
 const reg=await registration();
 if(!reg?.active?.scriptURL.endsWith('/hard-push.js'))return;
 const sub=await reg.pushManager.getSubscription();
 if(sub){
 const off=await sub.unsubscribe();
 const {error}=await db.from('hard_push_devices').delete().eq('endpoint',sub.endpoint);
 if(!off&&error)throw error;
 }
}
async function enablePush(){
 if(await Notification.requestPermission()!=='granted')throw Error('permission');
 const [reg,{data:key,error}]=await Promise.all([navigator.serviceWorker.register('/hard-push.js',{scope:'/admin'}),db.rpc('hard_push_public_key')]);
 if(error||!key)throw Error('key');
 if(!reg.active)await Promise.race([navigator.serviceWorker.ready,new Promise((_,reject)=>setTimeout(reject,9000))]);
 const sub=await reg.pushManager.getSubscription()||await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:key});
 const {error:err}=await db.from('hard_push_devices').upsert({endpoint:sub.endpoint,subscription:sub.toJSON()});
 if(err){await sub.unsubscribe();throw err}
}
export function LiveCenter({ar,items,jump,allowed}:{ar:boolean;items:Result[];jump:(r:Result)=>void;allowed:boolean}){
 const t=(a:string,b:string)=>ar?a:b;
 const [panel,set]=useState(''),[q,query]=useState(''),[hits,show]=useState<Result[]>([]),[news,list]=useState<Notice[]>([]),[count,badge]=useState(0),[only,toggle]=useState(false),[rev,reload]=useState(0),[err,warn]=useState(false),[loading,wait]=useState(false),[bad,fail]=useState(false),[push,enabled]=useState(false),[busy,lock]=useState(false),[msg,say]=useState('');
 const root=useRef<HTMLDivElement>(null);
 const refresh=()=>reload(x=>x+1);
 useEffect(()=>{
 const outside=(e:Event)=>{if(!root.current?.contains(e.target as Node))set('')};
 document.addEventListener('pointerdown',outside);
 return ()=>document.removeEventListener('pointerdown',outside);
 },[]);
 useEffect(()=>{
 if(!allowed)return;
 const update=()=>{if(!document.hidden)refresh()};
 const ch=db.channel('hard-admin-center').on('postgres_changes',{event:'*',schema:'public',table:'hard_operation_events'},e=>{
 refresh();if(e.eventType==='INSERT')window.dispatchEvent(new Event('hard-incoming'));
 }).subscribe(s=>{if(s==='SUBSCRIBED')refresh()});
 const timer=setInterval(update,45000);
 document.addEventListener('visibilitychange',update);
 return ()=>{clearInterval(timer);document.removeEventListener('visibilitychange',update);void db.removeChannel(ch)};
 },[allowed]);
 useEffect(()=>{
 if(!allowed)return;
 let stop=false;
 const base=()=>db.from('hard_operation_events');
 const req=base().select('submission_id,tracking_code,occurred_at,seen_at,form_type').order('occurred_at',{ascending:false}).limit(25);
 if(only)req.is('seen_at',null);
 Promise.all([req,base().select('submission_id',{count:'exact',head:true}).is('seen_at',null)]).then(([a,b])=>{
 if(stop)return;warn(!!(a.error||b.error));if(!a.error)list(a.data||[]);if(!b.error)badge(b.count||0);
 });
 return ()=>{stop=true};
 },[only,rev,allowed]);
 useEffect(()=>{
 if(panel!=='bell'||!supported())return;
 registration().then(r=>r?.pushManager.getSubscription()).then(s=>enabled(!!s&&Notification.permission==='granted')).catch(()=>enabled(false));
 },[panel]);
 const term=q.trim().toLowerCase();
 useEffect(()=>{
 show([]);fail(false);wait(false);
 if(!term||panel!=='search'||!allowed)return;
 const ctrl=new AbortController();wait(true);
 const timer=setTimeout(async()=>{
 const {data,error}=await db.rpc('hard_quick_find',{term}).abortSignal(ctrl.signal);
 if(!ctrl.signal.aborted){show(data||[]);fail(!!error);wait(false)}
 },220);
 return ()=>{ctrl.abort();clearTimeout(timer)};
 },[term,panel,allowed,rev]);
 const results=[...hits.map(h=>h.kind==='draft'?items.find(i=>i.ref===h.ref)||h:h),...items.filter(i=>(i.label+' '+i.hint).toLowerCase().includes(term)&&!hits.some(h=>h.ref===i.ref))].slice(0,24);
 function open(r:Result){set('');query('');jump(r)}
 async function mark(n?:Notice){
 let req=db.from('hard_operation_events').update({seen_at:new Date().toISOString()}).is('seen_at',null);
 if(n)req=req.eq('submission_id',n.submission_id);
 else if(news.length)req=req.lte('occurred_at',news[0].occurred_at);
 const {error}=await req;if(error)warn(true);else refresh();
 }
 async function view(n:Notice){
 const {data}=await db.from('hard_form_submissions').select('archived_at').eq('id',n.submission_id).maybeSingle();
 if(!data){say(t('الطلب غير متاح','Request unavailable'));return}
 if(!n.seen_at)await mark(n);
 open({kind:data.archived_at?'archive':'requests',ref:n.submission_id,label:'',hint:''});
 }
 async function change(){
 lock(true);say('');
 try{if(push)await disablePush();else await enablePush();enabled(!push)}
 catch{say(Notification.permission==='denied'?t('اسمح بالإشعارات من إعدادات الموقع ثم أعد المحاولة','Allow notifications in site settings'):t('تعذر تغيير التنبيهات. تحقق من الإذن والاتصال.','Check permissions and connection.'))}
 finally{lock(false)}
 }
 return <div className="hc" ref={root} onKeyDown={e=>{if(e.key==='Escape')set('');if(['ArrowDown','ArrowUp'].includes(e.key)){const els=Array.from(root.current!.querySelectorAll<HTMLElement>('input,.hcRow'));const i=els.indexOf(document.activeElement as HTMLElement);e.preventDefault();els[(i+(e.key==='ArrowDown'?1:els.length-1))%els.length]?.focus()}}}>
 <div className="hcInput"><Search size={19}/><input type="search" maxLength={80} placeholder={t('بحث في هارد','Search HARD')} aria-label={t('بحث في هارد','Search HARD')} value={q} onFocus={()=>set('search')} onClick={()=>set('search')} onChange={e=>{query(e.target.value);show([]);set('search')}} onKeyDown={e=>{if(e.key==='Enter'&&!loading&&results[0])open(results[0])}}/></div>
 {allowed&&<button className="hcBell" aria-expanded={panel==='bell'} aria-label={t('مركز الإشعارات','Notifications')} onClick={()=>{set(panel==='bell'?'':'bell');refresh();say('')}}><Bell size={21} fill="currentColor"/>{count>0&&<b>{count>99?'99+':count}</b>}</button>}
 {panel&&<div className={'hcPop '+panel}>
 <div className="hcHead"><strong>{panel==='bell'?t('الإشعارات','Notifications'):term?t('نتائج البحث','Results'):t('انتقال سريع','Quick links')}</strong><button onClick={()=>set('')} aria-label={t('إغلاق','Close')}><X size={19}/></button></div>
 {panel==='search'?<>
 {loading&&<p>{t('جارٍ البحث…','Searching…')}</p>}{bad&&<p>{t('تعذر تحميل النتائج','Search unavailable')}</p>}
 {!loading&&!results.length&&<p>{t('لا توجد نتائج','No results')}</p>}
 {results.map(r=><button className="hcRow" key={r.kind+r.ref} onClick={()=>open(r)}><i>{r.kind==='draft'?<FilePenLine/>:r.kind==='tab'?<ArrowUpLeft/>:<Inbox/>}</i><span>{r.label}<small>{r.hint}{r.kind==='archive'&&t(' · مؤرشف',' · Archived')}</small></span></button>)}
 </>:<>
 <div className="hcTools"><button aria-pressed={!only} onClick={()=>toggle(false)}>{t('الكل','All')}</button><button aria-pressed={only} onClick={()=>toggle(true)}>{t('غير المقروءة','Unread')} ({count})</button><button disabled={!count||!news.length} onClick={()=>mark()}><CheckCheck size={15}/>{t('قراءة الكل','Mark all read')}</button></div>
 {supported()?<button className="hcPush" disabled={busy} onClick={change}>{busy?'…':push?t('إيقاف إشعارات المتصفح','Disable push'):t('تفعيل إشعارات المتصفح','Enable push')}</button>:<p>{t('هذا المتصفح لا يدعم الإشعارات','Push unavailable')}</p>}
 {msg&&<p role="status">{msg}</p>}
 {err?<button onClick={refresh}>{t('تعذر التحديث · إعادة المحاولة','Retry')}</button>:!news.length&&<p>{t('لا توجد إشعارات هنا','Nothing here')}</p>}
 {news.map(n=><button key={n.submission_id} className={'hcRow '+(!n.seen_at?'fresh':'')} onClick={()=>view(n)}><i><Inbox/></i><span>{ar?names[n.form_type]||'طلب جديد':n.form_type.replaceAll('_',' ')}<small>{n.tracking_code} · {new Date(n.occurred_at).toLocaleString(ar?'ar-EG-u-nu-latn':'en-GB',{dateStyle:'short',timeStyle:'short',timeZone:'Asia/Riyadh'})}</small></span>{!n.seen_at&&<b/>}</button>)}
 <button className="hcPush" onClick={()=>open({kind:'notifications',ref:'',label:'',hint:''})}>{t('عرض جميع الإشعارات','View all notifications')}</button>
 </>}
 </div>}
 </div>
}