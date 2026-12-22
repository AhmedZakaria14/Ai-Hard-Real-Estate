import {useEffect,useRef,useState,type ReactNode} from 'react';
import {X, Search, List, LayoutGrid, Mail, Phone, Paperclip, ChevronLeft, CalendarDays, CheckCircle2, Inbox, Clock, Archive, Bell, BarChart3} from 'lucide-react';
import type {Submission,OperationsSection} from './SupabaseInbox';
import './operations.css';

export function Sheet({title,children,close,busy=false}:{title:string;children:ReactNode;close:()=>void;busy?:boolean}){
 const ref=useRef<HTMLDialogElement>(null);
 useEffect(()=>{const el=ref.current!;el.showModal();return ()=>el.close()},[]);
 return <dialog ref={ref} className="op-sheet" aria-label={title} onCancel={e=>{e.preventDefault();if(!busy)close()}}>
 <header><h3>{title}</h3><button type="button" disabled={busy} aria-label="إغلاق" onClick={close}><X size={18}/></button></header>{children}</dialog>
}

export function Toolbar({query,search,cards,layout,children,placeholder}:{query:string;search:(s:string)=>void;cards:boolean;layout:(b:boolean)=>void;children?:ReactNode;placeholder:string}){
 return <div className="op-tools"><label><Search size={18}/><input type="search" aria-label={placeholder} placeholder={placeholder} value={query} onChange={e=>search(e.target.value)}/></label>{children}
 <div className="op-switch">{[List,LayoutGrid].map((Icon,i)=><button type="button" key={i} aria-pressed={cards===!!i} onClick={()=>layout(!!i)}><Icon size={17}/>{i?'بطاقات':'قائمة'}</button>)}</div></div>
}
export function QuickNav({view,go}:{view:OperationsSection;go:(s:OperationsSection)=>void}){
 const links=['requests','appointments','reports','notifications','archive'] as const;
 return <nav className="op-bottom" aria-label="تنقل سريع">{[Inbox,CalendarDays,BarChart3,Bell,Archive].map((Icon,i)=><button key={i} aria-pressed={links[i]===view} onClick={()=>go(links[i])}><Icon size={19}/>{['الطلبات','المواعيد','التقارير','الإشعارات','الأرشيف'][i]}</button>)}</nav>
}
const statuses={new:'جديد',contacted:'تم التواصل',closed:'مغلق'};
const sectors:Record<string,string>={realestate:'العقارات',hvac:'التكييف',construction:'المقاولات',group:'المجموعة',portal:'المجموعة'};
export function Requests({rows,busy,render,archive,error}:{rows:Submission[];busy:boolean;render:(row:Submission)=>ReactNode;archive:boolean;error:string}){
 const [query,search]=useState(''),[status,filter]=useState(''),[sector,choose]=useState(''),[cards,layout]=useState(false),[key,select]=useState(''),[page,jump]=useState(0);
 const active=rows.find(r=>r.id===key);
 const found=rows.filter(r=>(!status||status===r.status)&&(!sector||sector===r.sector)&&[r.tracking_code,r.payload.name,r.payload.phone,r.payload.email,r.payload.message,r.form_type,r.payload.entityTitle].join(' ').toLowerCase().includes(query.trim().toLowerCase()));
 const last=Math.max(0,Math.ceil(found.length/25)-1),index=Math.min(last,page);
 const reset=()=>{search('');choose('');filter('');jump(0)};
 return <>
 <div className="op-stats">{[archive?Archive:Inbox,Clock,Phone,CheckCircle2].map((Icon,i)=>{
 const s=(['','new','contacted','closed'] as const)[i];
 return <button key={i} aria-pressed={status===s} onClick={()=>{reset();filter(status===s?'':s)}}><span><Icon size={22}/></span><div>{s?statuses[s]:archive?'إجمالي المؤرشف':'إجمالي الطلبات'}<b>{s?rows.filter(r=>r.status===s).length:rows.length}</b></div></button>
 })}</div>
 <div className="op-surface">
 <Toolbar placeholder="بحث بالاسم أو الهاتف أو رقم المتابعة" query={query} search={v=>{search(v);jump(0)}} cards={cards} layout={layout}>
 <select aria-label="القطاع" value={sector} onChange={e=>{choose(e.target.value);jump(0)}}><option value="">كل القطاعات</option>{Array.from(new Set(rows.map(r=>r.sector))).map(s=><option key={s} value={s}>{sectors[s]||s}</option>)}</select>
 </Toolbar>
 <div className="op-caption"><span>{found.length} نتيجة</span>{(query||sector||status)&&<button onClick={reset}>مسح التصفية</button>}</div>
 {busy&&!rows.length?<p role="status">جارٍ التحميل…</p>:!found.length&&!error&&<p>لا توجد طلبات مطابقة.</p>}
 <div className={'op-rows '+(cards?'tiles':'')}>
 <div className="op-head"><span>العميل</span><span>القطاع ورقم المتابعة</span><span>تاريخ الاستلام</span><span>الحالة</span></div>
 {found.slice(index*25,index*25+25).map(row=><button className="op-row" key={row.id} onClick={()=>select(row.id)}>
 <span><strong>{String(row.payload.name||row.tracking_code)}</strong><small dir="ltr">{String(row.payload.phone||row.payload.email||'')}</small></span>
 <span>{sectors[row.sector]||row.sector}<small><bdi>{row.tracking_code}</bdi></small></span>
 <span>{new Date(row.received_at).toLocaleDateString('ar-EG-u-nu-latn',{timeZone:'Asia/Riyadh'})}{Array.isArray(row.payload.attachments)&&!!row.payload.attachments.length&&<Paperclip className="inline mx-1" size={14}/>}</span>
 <span className={'op-pill '+row.status}>{statuses[row.status]}</span><ChevronLeft size={18}/></button>)}</div>
 <nav aria-label="صفحات الطلبات" className="op-pager"><button disabled={busy||!index} onClick={()=>jump(index-1)}>السابق</button><bdi>{index+1} / {last+1}</bdi><button disabled={busy||index>=last} onClick={()=>jump(index+1)}>التالي</button></nav>
 </div>
 {active&&<Sheet title={active.tracking_code} busy={busy} close={()=>select('')}>
 {error&&<p role="alert">{error}</p>}
 <div className="op-links">{typeof active.payload.phone==='string'&&active.payload.phone&&<a href={'tel:'+active.payload.phone.replace(/[^+0-9]/g,'')}><Phone size={16}/>اتصال</a>}{typeof active.payload.email==='string'&&active.payload.email&&<a href={'mailto:'+encodeURIComponent(active.payload.email)}><Mail size={16}/>بريد إلكتروني</a>}</div>
 {render(active)}</Sheet>}
 </>
}
