import {Fragment} from 'react';
import {Mail,Phone,MapPin,User,ClipboardList,FileText} from 'lucide-react';
import type {Submission} from './SupabaseInbox';
import './requestFields.css';

type Dict=Record<string,unknown>;
const obj=(x:unknown):Dict=>x&&typeof x==='object'&&!Array.isArray(x)?x as Dict:{};
const text=(x:unknown)=>typeof x==='string'?x.trim():'';
const titles:Record<string,string>={
 '1-3months':'من شهر إلى 3 أشهر','3-6months':'من 3 إلى 6 أشهر',exploring:'استكشاف السوق فقط',
 furnished:'مفروش بالكامل',semi:'نصف مفروش',unfurnished:'غير مفروش',sell:'بيع',valuation:'تقييم',call:'اتصال',investor:'مستثمر',
 requestFloorplan:'طلب مخطط العقار',pricingTerms:'السعر وشروط الدفع',highFloor:'طابق مرتفع',maidRoom:'غرفة خادمة أو سائق',cornerPlot:'موقع زاوية',upgradedKitchen:'مطبخ مجهز',investment_unit_request:'طلب حجز وحدة استثمارية',masterplan_floorplan:'طلب المخططات',new:'جديد',good:'جيد',renovation:'يحتاج إلى ترميم',
 scheduleTour:'طلب حجز معاينة',pool:'مسبح',seaView:'إطلالة بحرية',smartHome:'منزل ذكي',garden:'حديقة',parking:'موقف سيارات',elevator:'مصعد',gym:'صالة رياضية',security:'حراسة',balcony:'شرفة',moreInfo:'معلومات إضافية',pricing:'الأسعار',
 realestate:'العقارات',construction:'المقاولات',hvac:'صيانة التكييف',group:'المجموعة',portal:'المجموعة',
 list_property:'عرض عقار',property_inquiry:'استفسار أو طلب عقار',book_viewing:'حجز معاينة',project_inquiry:'استفسار عن مشروع',construction_quote:'طلب عرض سعر',general_contact:'تواصل عام',hvac_service:'طلب خدمة تكييف',valuation_request:'تقييم عقار',newsletter_signup:'الاشتراك بالنشرة',
 owner:'مالك العقار',seeker:'باحث عن عقار',broker:'وسيط عقاري',sale:'بيع',buy:'شراء',rent:'إيجار',villa:'فيلا',apartment:'شقة',land:'أرض',other:'أخرى',luxury:'فاخر',whatsapp:'واتساب',phone:'اتصال',email:'بريد إلكتروني',morning:'صباحًا',afternoon:'بعد الظهر',evening:'مساءً','in-person':'حضوري',virtual:'افتراضي',immediate:'فوري',brochure:'طلب كتيّب','commercial-building':'مبنى تجاري',buying:'شراء',renting:'استئجار',investment:'استثمار',consultation:'استشارة',general:'عام',listing:'عرض عقار',payment_plan_pricing:'السعر وخطة الدفع',quote_form:'نموذج عرض السعر','Website Footer':'تذييل الموقع'
};
const labels:Record<string,string>={
 furnishing:'التأثيث',goal:'الهدف',userRole:'صفة مقدم الطلب',ownerRole:'صفة مقدم الطلب',ownerOfferType:'نوع العرض',seekerOfferType:'نوع الطلب',propertyType:'نوع العقار',propertyDescription:'وصف العقار',propertyCity:'مدينة العقار',propertyPriceSAR:'سعر العقار (ر.س)',intentLabel:'الغرض من الطلب',mapAddress:'الموقع على الخريطة',shortAddress:'العنوان المختصر',customAddress:'العنوان',city:'المدينة',cityArea:'المدينة أو المنطقة',district:'الحي',areaSqFt:'المساحة بالقدم المربع',bedrooms:'غرف النوم',bathrooms:'دورات المياه',condition:'حالة العقار',estimatedValueSAR:'التقييم التقديري (ر.س)',selectedFeatures:'المزايا',preferredContact:'التواصل المفضل',timeline:'المدة المطلوبة',
 preferredDate:'تاريخ المعاينة المطلوب',preferredTime:'الوقت المفضل',agentAssigned:'المسؤول المعيّن',tourType:'نوع المعاينة',date:'التاريخ المطلوب',slot:'الفترة',isUrgent:'طلب عاجل',service:'الخدمة',notes:'ملاحظات العميل',subject:'الموضوع',inquiryType:'نوع الاستفسار',inquiryTopic:'موضوع الاستفسار',recipientEmail:'البريد المستلم',requestType:'نوع الطلب',projectId:'رمز المشروع',projectType:'نوع المشروع',builtUpArea:'مساحة البناء',budgetRangeSAR:'الميزانية (ر.س)',startingPriceSAR:'السعر الابتدائي (ر.س)',unitsAvailable:'الوحدات المتاحة',unitsTotal:'إجمالي الوحدات',uploadedFileName:'اسم الملف',source:'مصدر الطلب'
};
const enums=new Set(['furnishing','goal','inquiryTopic','userRole','ownerRole','ownerOfferType','seekerOfferType','propertyType','preferredContact','tourType','preferredTime','slot','condition','timeline','requestType','projectType','inquiryType','source']);
function display(v:unknown,ar:boolean):string{
 if(typeof v==='boolean')return ar?(v?'نعم':'لا'):(v?'Yes':'No');
 if(typeof v==='number')return v.toLocaleString('en-US',{maximumFractionDigits:8});
 if(Array.isArray(v))return v.map(x=>display(x,ar)).filter(Boolean).join('، ');
 const d=obj(v);
 return text(v)||text(ar?d.ar:d.en)||text(d.ar)||text(d.en)||Object.entries(d).filter(([k])=>!/(token|password|secret|ticket|signature)/i.test(k)).map(([k,x])=>k+' · '+display(x,ar)).join('، ');
}
function maps(value:string){
 const pair=value.match(/^(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)$/);
 if(pair&&Math.abs(+pair[1])<=90&&Math.abs(+pair[2])<=180)return 'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(pair[1]+','+pair[2]);
}
export function RequestFields({row,ar}:{row:Submission;ar:boolean}){
 const p=row.payload,d=obj(p.details),t=(a:string,b:string)=>ar?a:b;
 const translate=(s:string)=>ar&&typeof titles[s]==='string'?titles[s]:s.replaceAll('_',' ');
 const phone=text(p.phone),email=text(p.email),message=text(p.message);
 const when=new Date(row.received_at),zone={timeZone:'Asia/Riyadh'},locale=t('ar-EG-u-nu-latn','en-GB');
 const details:[string,string,string?][]=[];
 function add(label:string,value:unknown,link?:string){const v=display(value,ar);if(v)details.push([label,v,link])}
 add(t('العقار أو المشروع','Listing or project'),p.entityTitle||d[ar?'projectTitleAr':'projectTitleEn']||d.projectTitleAr||d.projectTitleEn);
 add(t('الرمز المرجعي','Reference'),p.entityId);
 add(t('المطوّر','Developer'),d[ar?'developerAr':'developerEn']||d.developerAr||d.developerEn);
 if(row.form_type==='project_inquiry'){
   add(t('موعد التسليم','Handover'),d[ar?'handoverAr':'handoverEn']||d.handover||message.match(/^Handover:[ \t]*(.+)$/m)?.[1]);
 }
 const note=message.match(/^(?:Client Note|Notes):[ \t]*([\s\S]*)$/m)?.[1]?.trim();
 if(!text(d.notes)&&!text(d.notesLabel)){
   const body=row.form_type==='general_contact'?message.replace(/^Inquiry Type:[^\n]*\r?\nSubject:[^\n]*\r?\n\r?\n/,''):
     row.form_type==='property_inquiry'?message.split(/\r?\n\r?\n/).slice(1).join('\n\n'):'';
   add(t('رسالة العميل','Customer message'),d.clientNote||note||body);
 }
 for(const [key,label] of Object.entries(labels)){
   if(key==='preferredContact'&&text(p.preferredContactMethod)&&translate(text(d[key]))===translate(text(p.preferredContactMethod)))continue;
   if(key==='projectId'&&d[key]===p.entityId)continue;
   if(key==='selectedFeatures'&&Array.isArray(d[key])){
     add(t(label,'Features'),d[key].map(x=>translate(display(x,ar))));
     continue;
   }
   const v=display(d[key+'Label'],ar)||display(d[key],ar);
   if(!v)continue;
   if(key==='mapAddress')add(t('طريقة تحديد العنوان','Location method'),t('الخريطة','Map'));
   add(t(label,key.replace(/([A-Z])/g,' $1')),enums.has(key)?translate(v):v,key==='mapAddress'?maps(v):undefined);
 }
 if(Array.isArray(d.customFields))for(const entry of d.customFields){
   const field=obj(entry);
   add(display(field.label,ar)||text(field[ar?'labelAr':'labelEn'])||text(field.name)||t('حقل إضافي','Additional field'),field.value??field.answer);
 }
 const item=(label:string,value:string,link?:string)=>value?<div className={link||value.length>24?'wide':''}><dt>{label}</dt><dd dir="auto">{value}</dd>{link&&<a href={link} target="_blank" rel="noopener noreferrer"><MapPin size={15}/>{t('فتح الخريطة','Open map')}</a>}</div>:null;
 return <div className="rq" dir={ar?'rtl':'ltr'}>
 <section><h4><User size={17}/>{t('بيانات العميل','Customer')}</h4>
 <dl>{item(t('الاسم','Name'),text(p.name))}{item(t('رقم الهاتف','Phone'),phone)}{item(t('البريد الإلكتروني','Email'),email)}{item(t('التواصل المفضل','Contact preference'),translate(text(p.preferredContactMethod)))}</dl>
 <div className="rq-links">{phone&&<a href={'tel:'+phone.replace(/[^+0-9]/g,'')}><Phone size={16}/>{t('اتصال','Call')}</a>}{email&&<a href={'mailto:'+encodeURIComponent(email).replace('%40','@')}><Mail size={16}/>{t('بريد إلكتروني','Email')}</a>}</div></section>
 <section><h4><ClipboardList size={17}/>{t('بيانات الطلب','Request')}</h4><dl>
 {item(t('رقم المتابعة','Tracking number'),row.tracking_code)}{item(t('القطاع','Sector'),translate(row.sector))}
 {item(t('نوع النموذج','Form'),translate(row.form_type))}{item(t('تاريخ الاستلام','Received'),when.toLocaleDateString(locale,zone))}
 {item(t('وقت الاستلام بتوقيت الرياض','Riyadh time'),when.toLocaleTimeString(locale,zone))}
 </dl></section>
 {!!details.length&&<section><h4><FileText size={17}/>{t('تفاصيل الطلب','Details')}</h4><dl>{details.map(([label,v,link],i)=><Fragment key={i}>{item(label,v,link)}</Fragment>)}</dl></section>}
 {message&&<details open={!details.length||(!message.startsWith('[')&&!message.includes('\n'))}><summary>{t('الرسالة الأصلية','Original message')}</summary><p dir="auto">{message}</p></details>}
 </div>
}
