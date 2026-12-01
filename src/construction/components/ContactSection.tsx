import { Clock, Mail, MapPin, Phone } from 'lucide-react';
import { LocalizedValue } from '../../components/ui/LocalizedValue';
import { InterfaceText, useInterfaceCopy } from '../../components/ui/InterfaceText';
import { ManagedInput, ManagedTextarea } from '../../components/ui/ManagedElements';
import { useCustomerFormConfig, ConfiguredFormFields } from '../../components/forms/ConfiguredFormFields';
import React, { useState } from 'react';
import { DEFAULT_CONSTRUCTION_HQ } from '../services/sectionDefaults';
import { useConstruction } from '../context/ConstructionContext';
import { FormValidationError } from '../../lib/forms/formSubmissionService';


export function ContactSection() {
  const formConfig = useCustomerFormConfig('general_contact');
  const copy = useInterfaceCopy('construction.ContactSection');
  const { language, officeLocations } = useConstruction();
  const ar = language === 'ar';
  const [pending, setPending] = useState(false);
  const [notice, setNotice] = useState('');
  const office = officeLocations.find((entry) => entry.isHQ) ?? DEFAULT_CONSTRUCTION_HQ;
  const address = (ar ? office.addressAr : office.addressEn)?.trim()
    || (ar ? DEFAULT_CONSTRUCTION_HQ.addressAr : DEFAULT_CONSTRUCTION_HQ.addressEn);
  const hours = (ar ? office.hoursAr : office.hoursEn) || (ar ? DEFAULT_CONSTRUCTION_HQ.hoursAr : DEFAULT_CONSTRUCTION_HQ.hoursEn);
  const { lat, lng } = office;
  const pinned = Number.isFinite(lat) && Number.isFinite(lng)
    && Math.abs(lat) <= 90 && Math.abs(lng) <= 180 && (lat !== 0 || lng !== 0);
  const mapQuery = encodeURIComponent(pinned ? lat + ',' + lng : address);
  const fieldClass = 'w-full rounded-lg border border-slate-300 px-3 py-2';
  const labels = ar
    ? { name: 'الاسم', email: 'البريد الإلكتروني', phone: 'رقم الهاتف', message: 'الرسالة', subject: 'الموضوع', inquiryType: 'نوع الاستفسار' }
    : { name: 'Name', email: 'Email', phone: 'Phone', message: 'Message', subject: 'Subject', inquiryType: 'Inquiry type' };

  const inquiryTypes = [
    { id: 'general', ar: 'استفسار عام', en: 'General inquiry' },
    { id: 'feedback', ar: 'شكوى أو مقترح', en: 'Complaint or suggestion' },
    { id: 'engineering', ar: 'إشراف هندسي أو استشارة فنية', en: 'Engineering supervision or technical consultation' },
    { id: 'warranty', ar: 'صيانة وضمان', en: 'Maintenance and warranty' },
    { id: 'procurement', ar: 'مناقصات ومشتريات / موردون', en: 'Tenders, procurement or suppliers' },
  ];

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const form = event.currentTarget;
    const data = new FormData(form);
    const value = (key: keyof typeof labels) => String(data.get(key) ?? '').trim();
    const inquiryType = inquiryTypes.find((type) => type.id === value('inquiryType'));
    if (!value('name') || !value('message') || !value('subject') || !inquiryType) {
      setNotice(ar ? 'أدخل الاسم والموضوع والرسالة واختر نوع الاستفسار.' : 'Enter your name, subject and message, then select an inquiry type.');
      return;
    }
    setPending(true);
    setNotice('');
    try {
      const result = await formConfig.submit({
        formType: 'general_contact',
        sector: 'construction',
        name: value('name'),
        email: value('email'),
        phone: value('phone'),
        language,
        message: value('message'),
        details: { subject: value('subject'), inquiryType: inquiryType.id, inquiryTypeLabel: { ar: inquiryType.ar, en: inquiryType.en } },
      });
      form.reset();
      setNotice((ar ? 'تم استلام رسالتك. الرقم المرجعي ' : 'Message received. Reference ') + result.trackingCode);
    } catch (error) {
      setNotice(error instanceof FormValidationError ? Object.values(error.fieldErrors).join(' ') : (ar ? 'تعذر إرسال الرسالة. حاول مرة أخرى وتأكد من بياناتك.' : 'Could not send your message. Check your details and try again.'));
    } finally {
      setPending(false);
    }
  }

  return (
    <section id="contact" className="scroll-mt-24 bg-slate-50 px-4 py-16">
      <div className="mx-auto grid max-w-7xl gap-8 lg:grid-cols-2">
        <div className="space-y-4">
          <h2 className="text-3xl font-bold"><LocalizedValue value={ar ? office.nameAr : office.nameEn} /></h2>
          <p className="flex items-start gap-2"><MapPin className="size-4 shrink-0 text-blue-700" aria-hidden="true" /><LocalizedValue value={address} /></p>
          <p className="flex items-center gap-2">
            <Phone className="size-4 shrink-0 text-blue-700" aria-hidden="true" />
            <a href={`https://wa.me/${(office.whatsapp || office.phone).replace(/\D/g, '')}`} target="_blank" rel="noopener noreferrer">
              <bdi dir="ltr"><LocalizedValue value={office.phone} /></bdi> {ar ? '(واتساب)' : '(WhatsApp)'}
            </a>
          </p>
          <p className="flex items-center gap-2"><Mail className="size-4 shrink-0 text-blue-700" aria-hidden="true" /><a href={'mailto:' + office.email}>{office.email}</a></p>
          <p className="flex items-center gap-2"><Clock className="size-4 shrink-0 text-blue-700" aria-hidden="true" />{ar ? 'أوقات العمل' : 'Working hours'} · <LocalizedValue value={hours} /></p>
          <iframe title={ar ? 'خريطة المقر الرئيسي' : 'Head office map'} src={'https://maps.google.com/maps?q=' + mapQuery + '&output=embed'} className="h-64 w-full rounded-xl border-0" loading="lazy" />
        </div>
        <form onSubmit={submit} className="space-y-4 rounded-2xl bg-white p-6 shadow-sm">
          <ConfiguredFormFields form={formConfig} language={language} />
          <h2 className="text-xl font-bold">{ar ? <InterfaceText id="construction.ContactSection.kxyo1u2" source="اتصل بنا" /> : <InterfaceText id="construction.ContactSection.k14k3kid" source="Contact us" />}</h2>
          <label className="block">{copy(labels.name)} <span className="text-red-600">*</span><ManagedInput copyScope="construction.ContactSection" name="name" autoComplete="name" required maxLength={150} className={fieldClass} /></label>
          <label className="block">{copy(labels.email)} <span className="text-red-600">*</span><ManagedInput copyScope="construction.ContactSection" type="email" name="email" autoComplete="email" required maxLength={254} className={fieldClass} /></label>
          <label className="block">{copy(labels.phone)} <span className="text-red-600">*</span><ManagedInput copyScope="construction.ContactSection" type="tel" name="phone" autoComplete="tel" required maxLength={30} className={fieldClass} /></label>
          <label className="block">{copy(labels.inquiryType)} <span className="text-red-600">*</span>
            <select name="inquiryType" required className={fieldClass} defaultValue="">
              <option value="" disabled>{ar ? 'اختر نوع الاستفسار' : 'Choose an inquiry type'}</option>
              {inquiryTypes.map((type) => <option key={type.id} value={type.id}>{type[language]}</option>)}
            </select>
          </label>
          <label className="block">{copy(labels.subject)} <span className="text-red-600">*</span>
            <ManagedInput copyScope="construction.ContactSection" name="subject" required maxLength={150} className={fieldClass} />
          </label>
          <label className="block">{copy(labels.message)} <span className="text-red-600">*</span><ManagedTextarea copyScope="construction.ContactSection" name="message" required maxLength={5000} rows={5} className={fieldClass} /></label>
          <button type="submit" disabled={pending} className="rounded-lg bg-hard-gradient hover:brightness-105 hover:shadow-md px-5 py-2 text-white disabled:opacity-60"><LocalizedValue value={pending ? (ar ? 'جارٍ الإرسال…' : 'Sending…') : (ar ? 'إرسال الرسالة' : 'Send message')} /></button>
          <p role="status"><LocalizedValue value={notice} /></p>
        </form>
      </div>
    </section>
  );
}
