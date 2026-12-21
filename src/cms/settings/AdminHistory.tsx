import React,{useState,useEffect} from 'react';
import {hardAdminClient as db} from '../../lib/db/hardAdminClient';

type Entry={id:number;actor_email:string;actor_name:string;actor_id:string;entity:string;record_key:string;occurred_at:string;action:string};
type Delta=[string,unknown,unknown];
function diff(a:any,b:any,path='',out:Delta[]=[]):Delta[]{
 if(a===b)return out;
 
 if(a && b && typeof a==='object'&&typeof b==='object'&&Array.isArray(a)===Array.isArray(b)){
   for(const key of new Set([...Object.keys(a),...Object.keys(b)])){
     const label=Array.isArray(a)?(a[key]?.ar && typeof a[key].ar==='string'?a[key].ar:'['+(Number(key)+1)+']'):key;
     diff(a[key],b[key],path?path+' / '+label:label,out);
   }
 }else out.push([path||'—',a,b]);
 return out;
}
const sections:Record<string,string>={hard_catalog:'المحتوى العقاري',hard_sector_catalog:'محتوى القطاعات',hard_form_submissions:'الطلبات',hard_listing_statuses:'حالات العقارات',hard_media_assets:'الوسائط',hard_sector_sections:'أقسام الموقع',hard_site_branding:'هوية الموقع',hard_navigation:'القوائم',hard_blog_categories:'تصنيفات المدونة',hard_company_content:'محتوى الشركة',hard_cms_workspaces:'المسودات والنشر',admin_users:'حسابات الإدارة',hard_runtime_config:'الإعدادات',hard_redirect_rules:'إعادة التوجيه',hard_public_form_templates:'النماذج',hard_web_page_sections:'الصفحات'};
const value=(v:unknown)=>v===undefined?'—':v===null?'∅':typeof v==='string'?(v||'""'):JSON.stringify(v,null,2);
function Changes({id,ar,city}:{id:number;ar:boolean;city:boolean}){
 const [items,set]=useState<Delta[]|null>(null);
 useEffect(()=>{
   let live=true;
   db.from('hard_admin_audit').select('old_value,new_value').eq('id',id).single().then(({data,error})=>{
     if(!live)return;
     if(error){set([]);return}
     const display=(v:any)=>{
       if(!city||!Array.isArray(v?.body))return v;
       return {[ar?'المدن':'Cities']:v.body.map((c:any)=>({
         ar:c.ar,en:c.en,[ar?'حالة العرض':'Visibility']:c.hidden?(ar?'مخفية':'Hidden'):(ar?'ظاهرة':'Visible')
       }))};
     };
     const before=display(data.old_value),after=display(data.new_value);
     set(diff(before??{},after??{}));
   });
   return ()=>{live=false};
 },[id,ar,city]);
 if(!items)return <p>…</p>;
 if(!items.length)return <p>{ar?'لا توجد تفاصيل متاحة':'No details available'}</p>;
 return <div className="max-h-96 overflow-auto p-3">{items.map(([key,a,b],i)=><div key={i} className="mb-3">
  <b dir="auto" className="break-all">{key}</b>
  <div className="grid gap-2 sm:grid-cols-2">{[a,b].map((v,j)=><div key={j} className={j?'rounded-lg bg-emerald-50 p-3':'rounded-lg bg-amber-50 p-3'}>
    <strong>{j?(ar?'بعد التعديل':'After'):(ar?'قبل التعديل':'Before')}</strong>
    <pre dir="auto" className="whitespace-pre-wrap break-all font-sans">{value(v)}</pre>
  </div>)}</div>
 </div>)}</div>
}
export function AdminHistory({ar}:{ar:boolean}){
 const t=(a:string,b:string)=>ar?a:b;
 const labels:Record<string,string>={INSERT:t('إضافة','Create'),UPDATE:t('تعديل','Update'),DELETE:t('حذف','Delete')};
 const [qa,setQA]=useState<any[]>([]);
 const [open,toggle]=useState(false),[rows,set]=useState<Entry[]>([]),[error,fail]=useState(false),[busy,wait]=useState(false);
 const [email,search]=useState(''),[day,date]=useState(''),[action,filter]=useState(''),[page,go]=useState(0),[rev,refresh]=useState(0);
 const [selected,show]=useState<number>();
 useEffect(()=>{
   if(!open)return;
   let live=true;
   wait(true);fail(false);set([]);show(undefined);
   const timer=setTimeout(async()=>{
     let q=db.from('hard_admin_audit').select('id,actor_id,actor_email,actor_name,occurred_at,entity,record_key,action');
     if(email.trim())q=q.ilike('actor_email','%'+email.trim()+'%');
     if(action)q=q.eq('action',action);
     if(day){
       const from=new Date(day+'T00:00:00'),to=new Date(from);to.setDate(to.getDate()+1);
       q=q.gte('occurred_at',from.toISOString()).lt('occurred_at',to.toISOString());
     }
     const res=await q.order('id',{ascending:false}).range(page*20,page*20+20);
     if(live){wait(false);fail(!!res.error);set(res.data??[])}
   },250);
   return ()=>{live=false;clearTimeout(timer)};
 },[open,email,day,action,page,rev]);
 const field='min-w-0 rounded-lg border bg-white p-2';
 return <details onToggle={e=>toggle(e.currentTarget.open)} className="rounded-xl border bg-white p-4 text-sm text-slate-900">
   <summary className="cursor-pointer text-base font-bold text-blue-900">{t('سجل تعديلات المستخدمين','User change history')}</summary>
   <p className="my-3">{t('التوقيت حسب جهازك. اضغط على العملية لعرض القيم قبل التعديل وبعده.','Local time. Select an entry to compare values.')}</p>
   <button type="button" className="p-2 border" onClick={async()=>{const {data,error}=await db.rpc('hard_audit_qa_2212');setQA(error?[{table:error.code}]:data)}}>اختبار معزول لسجل التعديلات</button>
   {qa.map(r=><div dir="ltr" key={r.table}>QA {r.table} {r.count===3&&r.identity&&r.insert&&r.update&&r.delete?'INSERT UPDATE DELETE PASS':JSON.stringify(r)}</div>)}
   <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
    <input className={field} type="search" placeholder={t('بحث ببريد المستخدم','Search by email')} value={email} onChange={e=>{search(e.target.value);go(0)}}/>
    <input className={field} type="date" aria-label={t('تاريخ التعديل','Change date')} value={day} onChange={e=>{date(e.target.value);go(0)}}/>
    <select className={field} aria-label={t('نوع العملية','Action')} value={action} onChange={e=>{filter(e.target.value);go(0)}}>
     <option value="">{t('كل العمليات','All actions')}</option>{Object.entries(labels).map(([k,l])=><option key={k} value={k}>{l}</option>)}
    </select>
    <button type="button" className="rounded-lg bg-blue-700 p-2 text-white" onClick={()=>{go(0);refresh(x=>x+1)}}>{t('تحديث السجل','Refresh history')}</button>
   </div>
   <p role="status" className="py-2">{busy?'…':error?t('تعذر تحميل السجل','Could not load history'):!rows.length?t('لا توجد عمليات مطابقة','No matching entries'):''}</p>
   {rows.slice(0,20).map(r=><div key={r.id} className="border-t">
    <button type="button" aria-expanded={selected===r.id} className="grid w-full gap-2 break-words py-3 text-start hover:bg-slate-50 sm:grid-cols-3" onClick={()=>show(selected===r.id?undefined:r.id)}>
     <span className="break-all">{r.actor_name} <bdi>{r.actor_email||r.actor_id}</bdi></span>
     <time dir="ltr">{new Date(r.occurred_at).toLocaleString('en-GB',{hour12:false})}</time>
     <span><b className="text-blue-800">{labels[r.action]}</b> · {r.record_key.includes('property_cities')?t('مدن العقارات','Property cities'):(ar&&sections[r.entity]||r.entity.replace(/^hard_/,''))+' · '+r.record_key} ▾</span>
    </button>
    {selected===r.id&&<Changes id={r.id} ar={ar} city={r.record_key.includes("property_cities")}/>}
   </div>)}
   <div className="flex items-center justify-between"><button type="button" className={field} disabled={!page||busy} onClick={()=>go(page-1)}>{t('السابق','Previous')}</button>{page+1}<button type="button" className={field} disabled={rows.length<=20||busy} onClick={()=>go(page+1)}>{t('التالي','Next')}</button></div>
 </details>
}
