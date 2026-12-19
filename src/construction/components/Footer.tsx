import { RegistrationDetails } from '../../components/ui/RegistrationDetails';
import { useSiteSettings } from '../../context/SiteSettingsContext';
import { LocalizedValue } from '../../components/ui/LocalizedValue';
import { InterfaceText } from '../../components/ui/InterfaceText';
import { ManagedImg } from '../../components/ui/ManagedElements';
import { useTextOverride } from '../../context/TextOverrideContext';
import { BrandLogo } from '../../components/ui/BrandLogo';
import React from 'react';
import {
  ShieldCheck,
  Instagram,
  Award,
  Phone,
  Mail,
  MapPin,
  CheckCircle2,
} from 'lucide-react';
import { useConstruction } from '../context/ConstructionContext';
import { SECTOR_CONTACT_DETAILS } from '../../lib/sectors';
import { handleSemanticClick } from '../../lib/navigation';

interface FooterProps {
  onNavigate?: (page: any) => void;
  onOpenCMS?: () => void;
}

export function Footer({ onNavigate }: FooterProps) {
  const { language, openCostEstimator } = useConstruction();
  const { getEffectiveSettings } = useSiteSettings();
  const { socialLinks, footerContent } = getEffectiveSettings('construction');
  const { construction: constructionTranslations } = useTextOverride();
  const t = constructionTranslations[language];
  const isAr = language === 'ar';

  return (
    <footer className="bg-[#034DA2] text-white border-t border-blue-700/70 text-xs">
      {/* Main Footer Body */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 sm:gap-12 text-start">
        {/* Col 1: Brand & Tagline */}
        <div className="space-y-4 lg:col-span-1">
          <BrandLogo sector="construction" size="md" language={language} variant="light" standardWordmark />

          <p className="text-sm leading-relaxed text-white">
            {isAr ? <>
              <span className="block">ريادة الهندسة الإنشائية وتسليم المفتاح</span>
              <span className="block">في المنطقة الشرقية. نبني معالم الحاضر</span>
              <span className="block">والمستقبل برؤية هندسية راسخة.</span>
            </> : <>
              <span className="block">Leading structural engineering and turnkey delivery</span>
              <span className="block">in the Eastern Province. We build landmarks</span>
              <span className="block">for today and tomorrow with a clear engineering vision.</span>
            </>}
          </p>
          <RegistrationDetails footer={footerContent} isAr={isAr} />
          <div className="space-y-2">
            <p className="font-semibold text-white">{isAr ? 'تابعنا على' : 'Follow us on'}</p>
            <div className="flex gap-2.5">
              <a href={socialLinks.instagram || 'https://www.instagram.com/hardgrp'} target="_blank" rel="noopener noreferrer"
                aria-label="Instagram" className="grid size-9 place-items-center rounded-xl border border-white/20 bg-white/10 text-white hover:bg-white/20">
                <Instagram className="size-4" aria-hidden="true" />
              </a>
              <a href={socialLinks.twitter || 'https://x.com/HARDGRP'} target="_blank" rel="noopener noreferrer"
                aria-label="X" className="grid size-9 place-items-center rounded-xl border border-white/20 bg-white/10 text-white hover:bg-white/20">
                <svg className="size-3.5 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
              </a>
            </div>
          </div>

        </div>

        {/* Col 2: Quick Links */}
        <div className="space-y-4">

          <div className="space-y-2">
            <h4 className="text-sm font-bold text-white font-display-serif">
              {isAr ? <InterfaceText id="construction.Footer.k18u54m8" source="روابط سريعة" /> : <InterfaceText id="construction.Footer.kh8q17q" source="Quick Navigation" />}
            </h4>
            <ul className="space-y-1.5 text-xs">
              <li>
                <a href="#home" className="hover:text-[#009ee2] transition-colors">
                  <LocalizedValue value={t.nav.home} />
                </a>
              </li>
              <li>
                <a href="#about" className="hover:text-[#009ee2] transition-colors">
                  <LocalizedValue value={t.nav.about} />
                </a>
              </li>
              <li>
                <a href="#projects" className="hover:text-[#009ee2] transition-colors">
                  <LocalizedValue value={t.nav.projects} />
                </a>
              </li>
              <li>
                <a href="#services" className="hover:text-[#009ee2] transition-colors">
                  <LocalizedValue value={t.nav.services} />
                </a>
              </li>
              <li>
                <button
                  type="button"
                  onClick={openCostEstimator}
                  className="text-white hover:underline font-normal cursor-pointer"
                >
                  <LocalizedValue value={t.nav.calculator} />
                </button>
              </li>
              <li>
                <a href="#contact" className="font-normal text-white transition-colors hover:text-white">
                  {isAr ? 'اتصل بنا' : 'Contact us'}
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Col 3: Accreditations */}
        <div className="space-y-3">
          <h4 className="text-sm font-bold text-white font-display-serif">
            {isAr ? <InterfaceText id="construction.Footer.kdz0pb2" source="الاعتمادات والضمانات" /> : <InterfaceText id="construction.Footer.kvq1eq5" source="Credentials & Codes" />}
          </h4>
          <ul className="space-y-2 text-xs">
            <li className="flex items-center gap-2 text-white">
              <Award className="w-4 h-4 text-[#009ee2] shrink-0" />
              <span>{isAr ? <InterfaceText id="construction.Footer.kpt0223" source="تصنيف معتمد" /> : <InterfaceText id="construction.Footer.kqahmhm" source="Certified classification" />}</span>
            </li>
            <li className="flex items-center gap-2 text-white">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span><LocalizedValue value={t.credentials.sbc} /></span>
            </li>
            <li className="flex items-center gap-2 text-white">
              <ShieldCheck className="w-4 h-4 text-amber-400 shrink-0" />
              <span><LocalizedValue value={t.credentials.warranty} /></span>
            </li>
          </ul>
        </div>

        {/* Col 4: Contact & Language */}
        <div className="space-y-3">
          <h4 className="text-sm font-bold text-white font-display-serif">
            {isAr ? <InterfaceText id="construction.Footer.k3mfmuc" source="التواصل المباشر" /> : <InterfaceText id="construction.Footer.kd77wd7" source="Direct Support" />}
          </h4>
          <div className="space-y-2 text-xs">
            <div className="flex items-center gap-2">
              <Phone className="w-4 h-4 text-[#009ee2] shrink-0" />
              <a
                href={`tel:${SECTOR_CONTACT_DETAILS.construction.phone.replace(/\s+/g, '')}`}
                className="hover:text-[#009ee2] dir-ltr text-start font-semibold text-white"
              >
                <LocalizedValue value={SECTOR_CONTACT_DETAILS.construction.phone} />
              </a>
            </div>
            <div className="flex items-center gap-2">
              <Mail className="w-4 h-4 text-[#009ee2] shrink-0" />
              <a href={`mailto:${SECTOR_CONTACT_DETAILS.construction.email}`} className="hover:text-[#009ee2] text-white">
                <LocalizedValue value={SECTOR_CONTACT_DETAILS.construction.email} />
              </a>
            </div>
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-[#009ee2] shrink-0" />
              <span>{isAr ? <InterfaceText id="construction.Footer.k1ytjvpv" source="طريق الأمير متعب بن عبد العزيز، حي هجر، الدمام، المملكة العربية السعودية" /> : <InterfaceText id="construction.Footer.km28pyc" source="Prince Mutaib bin Abdulaziz Road, Hajar District, Dammam, Saudi Arabia" />}</span>
            </div>
          </div>

        </div>
      </div>

      {/* Sub-Footer Copyright */}
      <div className="border-t border-white/20 py-6 bg-[#034DA2]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-[11px] text-white">

          <div>
            {isAr ? <InterfaceText id="construction.Footer.k1nnp6oa" source="جميع الحقوق محفوظة. هارد للمقاولات@٢٠٢٦" /> : <InterfaceText id="construction.Footer.ko2a357" source="Copyright. HARD Contracting@2026" />}
          </div>
        </div>
      </div>
    </footer>
  );
}
