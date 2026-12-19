export function RegistrationDetails({ footer, isAr }: {
  footer: { crNumber?: string; taxNumber?: string };
  isAr: boolean;
}) {
  const cr = footer.crNumber?.trim();
  const vat = footer.taxNumber?.trim();
  if (!cr && !vat) return null;
  return <div dir={isAr ? 'rtl' : 'ltr'} className="flex flex-wrap items-baseline gap-y-1 text-xs" style={{ columnGap: '5ch' }}>
    {cr && <span>{isAr ? 'السجل التجاري: ' : 'Commercial registration: '}<bdi dir="ltr">{cr}</bdi></span>}
    {vat && <span>{isAr ? 'الرقم الضريبي: ' : 'VAT number: '}<bdi dir="ltr">{vat}</bdi></span>}
  </div>;
}
