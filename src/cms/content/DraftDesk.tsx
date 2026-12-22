import {hardAdminClient} from '../../lib/db/hardAdminClient';
import {useEffect,useState} from 'react';
import {Files,LayoutGrid,List,FilePenLine,Layers} from 'lucide-react';
import {hardAdminClient as db} from '../../lib/db/hardAdminClient';
import {CMSPageSectionEditor,PAGES_CATALOG} from './CMSPageSectionEditor';
import type {Language} from '../../types';
export function DraftDesk({language,initial}:{language:Language;initial?:string}){
 const ar=language==='ar',t=(a:string,b:string)=>ar?a:b;
 const [admin,setAdmin]=useState<{uid:string;role:string;email:string}>();
 useEffect(()=>{void hardAdminClient.auth.getSession().then(({data})=>{const u=data.session?.user;if(u?.email)setAdmin({uid:u.id,email:u.email,role:u.app_metadata.hard_role})})},[]);
 const [page,open]=useState(initial||''),[q,search]=useState(''),[only,filter]=useState(false),[cards,layout]=useState(false);
 const [rows,list]=useState<any[]>([]),[state,status]=useState('loading'),[rev,retry]=useState(0);
 useEffect(()=>{
 if(page&&!admin)return <p>{t("جارٍ التحقق من الحساب","Checking account")}</p>;
 if(page)return;
 const ctrl=new AbortController();status('loading');
 db.from('hard_cms_workspaces').select('entity_id,revision,updated_at,draft').eq('entity_type','page_document').abortSignal(ctrl.signal).then(({data,error})=>{
 if(ctrl.signal.aborted)return;
 list((data||[]).filter(x=>x.draft));status(error?'error':'ok');
 });
 return ()=>ctrl.abort();
 },[page,rev]);
 const shown=PAGES_CATALOG.map(p=>({...p,row:rows.find(x=>x.entity_id===p.id)})).filter(p=>(!only||p.row)&&[p.nameAr,p.nameEn,p.slug,JSON.stringify(p.row?.draft?.data?.sections||[])].join(' ').toLowerCase().includes(q.trim().toLowerCase())).sort((a,b)=>(b.row?.updated_at||'').localeCompare(a.row?.updated_at||''));
 if(page)return <div className="hd hdEditor space-y-4"><button className="hdBack" onClick={()=>open('')}>{t('العودة إلى المسودات','Back to drafts')}</button><CMSPageSectionEditor adminUser={admin} initialPage={page} language={language}/></div>;
 return <section className="hd">
 <div className="hdHero"><Files size={34}/><div><h2>{t('مسودات الصفحات','Page drafts')}</h2><p>{t('اختر صفحة لتحرير أقسامها ومعاينتها قبل النشر','Choose a page to edit and preview before publishing')}</p></div></div>
 <div className="hdBar"><input type="search" placeholder={t('ابحث باسم الصفحة أو محتوى المسودة','Search pages and drafts')} value={q} onChange={e=>search(e.target.value)}/>
 <button aria-pressed={!only} onClick={()=>filter(false)}>{t('الكل','All')} · {PAGES_CATALOG.length}</button>
 <button aria-pressed={only} onClick={()=>filter(true)}>{t('المسودات','Drafts')} · {rows.length}</button>
 <button aria-label={t('قائمة','List')} aria-pressed={!cards} onClick={()=>layout(false)}><List size={18}/></button>
 <button aria-label={t('بطاقات','Cards')} aria-pressed={cards} onClick={()=>layout(true)}><LayoutGrid size={18}/></button></div>
 {state==='loading'?<p>{t('تحميل المسودات…','Loading…')}</p>:state==='error'?<button className="hdBack" onClick={()=>retry(rev+1)}>{t('تعذر تحميل المسودات · إعادة المحاولة','Retry')}</button>:<div className={'hdList '+(cards?'cards':'')}>
 {!shown.length&&<p>{t('لا توجد صفحات مطابقة','No matching pages')}</p>}
 {shown.map(({row,...p})=><button key={p.id} onClick={()=>open(p.id)}><i>{row?<FilePenLine/>:<Layers/>}</i><span><strong>{ar?p.nameAr:p.nameEn}</strong><small dir="ltr">{p.slug}</small>
 {row&&<small>{row.draft?.data?.sections?.length??0} {t('أقسام','sections')} · {new Date(row.updated_at).toLocaleString(ar?'ar-EG-u-nu-latn':'en-GB',{timeZone:'Asia/Riyadh'})}</small>}</span>
 <b className={row?'':'empty'}>{row?t('مسودة','Draft')+' '+row.revision:t('بدون مسودة','No draft')}</b></button>)}
 </div>}</section>
}