import React,{useState} from 'react';
import {useData} from '../../context/DataContext';
import {citySection} from '../../lib/useCityDirectory';
import {names,revise,type City} from '../../lib/cityModel';
import {normalizePropertySearch as norm} from '../../lib/propertySearch';
import {readSectorSection,notifySectorSectionSaved} from '../../lib/db/hardSectorSections';
import {hardAdminClient} from '../../lib/db/hardAdminClient';
import {SAUDI_CITIES} from '../../data/cities';

export function CityManager({ar}:{ar:boolean}){
  const {cityDirectory:{all,active,ready}}=useData();
  const t=(a:string,b:string)=>ar?a:b;
  const [query,search]=useState('');
  const [edit,setEdit]=useState<{index:number;rows:City[];city:City}>();
  const [busy,lock]=useState(false);
  const [msg,tell]=useState('');
  const input='min-w-0 w-full rounded-xl border border-slate-300 bg-white p-2.5 text-sm text-slate-900';
  function start(index=-1){
    setEdit({index,rows:all,city:all[index]??{ar:'',en:''}});
    tell('');
  }
  async function save(e:React.FormEvent){
    e.preventDefault();
    if(!edit||busy)return;
    lock(true);tell('');
    try{
      const next=revise(edit.rows,edit.index,edit.city);
      const current=await readSectorSection<City[]>(citySection);
      if(JSON.stringify(current??SAUDI_CITIES)!==JSON.stringify(edit.rows))throw Error('changed');
      const table=hardAdminClient.from('hard_sector_sections');
      const patch={body:next,updated_at:new Date().toISOString()};
      const operation=current?table.update(patch).eq('sector',citySection.sector)
        .eq('section_key',citySection.key).eq('body',JSON.stringify(current)):
        table.insert({...patch,sector:citySection.sector,section_key:citySection.key});
      const result=await operation.select('section_key');
      if(result.error)throw result.error;
      if(!result.data?.length)throw Error('changed');
      notifySectorSectionSaved(citySection);
      tell(t('تم حفظ قائمة المدن.','Cities saved.'));
      setEdit(undefined);search('');
    }catch(err){
      const errors:Record<string,string>={
        invalid:t('أدخل الاسم بالعربية والإنجليزية.','Enter Arabic and English names.'),
        duplicate:t('الاسم مستخدم حاليًا أو سابقًا لمدينة أخرى.','Name already used by another city.'),
        last:t('يجب إبقاء مدينة واحدة ظاهرة.','Keep one visible city.'),
        changed:t('تغيّرت القائمة. ألغِ التعديل وافتح المدينة مجددًا.','List changed. Cancel and reopen the editor.')
      };
      if(err instanceof Error && err.message==='changed')notifySectorSectionSaved(citySection);
      tell((err instanceof Error && errors[err.message])||t('تعذّر الحفظ. تحقّق من الاتصال والصلاحيات.','Save failed. Check access and connection.'));
    }finally{lock(false)}
  }
  const filtered=all.map((city,index)=>({city,index})).filter(({city})=>names(city).some(n=>norm(n).includes(norm(query))));
  return <details className="mb-5 rounded-2xl border border-slate-200 bg-white text-slate-900 shadow-sm">
    <summary className="cursor-pointer p-4 font-bold text-blue-900">{t('إدارة مدن العقارات','Manage property cities')} · {active.length} {t('ظاهرة','visible')}</summary>
    <div className="space-y-3 border-t border-slate-100 p-4 text-sm">
      <p>{t('تظهر المدن في البحث ونموذج العقار. الإخفاء يحافظ على العقارات المسجّلة.','Cities appear in search and listing forms. Hiding preserves existing listings.')}</p>
      {!ready?<p role="status">{t('بانتظار تحميل القائمة. إذا تأخر التحميل أعد فتح الصفحة.','Waiting for cities. Reload if needed.')}</p>:edit?
      <form onSubmit={save} className="space-y-3 rounded-xl bg-slate-50 p-4">
        <strong>{edit.index<0?t('إضافة مدينة','Add city'):t('تعديل مدينة','Edit city')}</strong>
        <div className="grid gap-3 sm:grid-cols-2">{(['ar','en'] as const).map(k=><label key={k}>{k==='ar'?t('الاسم بالعربية','Arabic name'):t('الاسم بالإنجليزية','English name')}
          <input required maxLength={80} disabled={busy} dir={k==='ar'?'rtl':'ltr'} className={input} value={edit.city[k]} onChange={e=>setEdit({...edit,city:{...edit.city,[k]:e.target.value}})}/>
        </label>)}</div>
        {edit.index>=0&&<label className="flex items-center gap-2"><input type="checkbox" disabled={busy} checked={!edit.city.hidden} onChange={e=>setEdit({...edit,city:{...edit.city,hidden:!e.target.checked}})}/>{t('إظهار المدينة في القائمة','Show in list')}</label>}
        <button disabled={busy} className="rounded-xl bg-blue-700 px-5 py-2 text-white">{busy?'…':t('حفظ ونشر','Save and publish')}</button>
        <button disabled={busy} type="button" className="px-4 py-2" onClick={()=>{setEdit(undefined);tell('')}}>{t('إلغاء','Cancel')}</button>
      </form>:<>
        <div className="flex gap-2"><input type="search" className={input} placeholder={t('بحث بالعربية أو الإنجليزية','Search cities')} aria-label={t('بحث المدن','Search cities')} value={query} onChange={e=>search(e.target.value)}/>
        <button type="button" className="shrink-0 rounded-xl bg-blue-700 px-4 text-white" onClick={()=>start()}>+ {t('إضافة مدينة','Add city')}</button></div>
        <div className="max-h-80 divide-y divide-slate-100 overflow-auto">
          {!filtered.length&&<p>{t('لا توجد نتائج','No results')}</p>}
          {filtered.map(({city,index})=><div key={index} className="flex items-center gap-3 py-2">
            <div className="min-w-0 flex-1 break-words"><strong>{city.ar}</strong><div className="text-slate-600"><bdi>{city.en}</bdi></div></div>
            {city.hidden&&<span className="text-amber-800">{t('مخفية','Hidden')}</span>}
            <button type="button" className="rounded-lg bg-blue-50 px-4 py-2 font-bold text-blue-800" onClick={()=>start(index)}>{t('تعديل','Edit')}</button>
          </div>)}
        </div>
      </>}
      <p role="status" className="font-semibold">{msg}</p>
    </div>
  </details>
}
