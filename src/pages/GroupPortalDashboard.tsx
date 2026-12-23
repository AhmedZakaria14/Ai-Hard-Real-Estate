import { RegistrationDetails } from '../components/ui/RegistrationDetails';
import { SectorOffices } from '../components/ui/OfficeDirectory';
import { LocalizedValue } from '../components/ui/LocalizedValue';
import { InterfaceText } from '../components/ui/InterfaceText';
import { ManagedImg, ManagedButton, ManagedA } from '../components/ui/ManagedElements';
import { defaultGroupPortal, groupPortalSection } from '../lib/groupPortalContent';
import { subscribeSectorSection } from '../lib/db/hardSectorSections';
import { BrandLogo } from '../components/ui/BrandLogo';
import { useSiteSettings } from '../context/SiteSettingsContext';
import React, { useState } from 'react';
import {
  Building2,
  ArrowRight,
  ArrowLeft,
  Globe,
  HardHat,
  ThermometerSnowflake,
} from 'lucide-react';
import { Language, PageId } from '../types';
import { ConstructionShowcaseModal } from '../components/portal/ConstructionShowcaseModal';
import { HVACShowcaseModal } from '../components/portal/HVACShowcaseModal';
import { handleSemanticClick } from '../lib/navigation';
import { SectorNav } from '../components/layout/SectorNav';

interface GroupPortalDashboardProps {
  language: Language;
  onLanguageChange: (lang: Language) => void;
  onNavigateToRealEstate: (page?: PageId) => void;
  onNavigateToConstruction?: () => void;
  onNavigateToHVAC?: () => void;
}

export function GroupPortalDashboard({
  language,
  onLanguageChange,
  onNavigateToRealEstate,
  onNavigateToConstruction,
  onNavigateToHVAC,
}: GroupPortalDashboardProps) {
  const [portal, setPortal] = useState(defaultGroupPortal);
  React.useEffect(() => subscribeSectorSection(groupPortalSection, defaultGroupPortal, setPortal), []);
  const content = { ...defaultGroupPortal, ...portal };
  const { getEffectiveSettings } = useSiteSettings();
  const brand = getEffectiveSettings('portal');
  const registrations = (['construction', 'realestate', 'hvac'] as const)
    .map(sector => getEffectiveSettings(sector).footerContent);
  const commonNumber = (key: 'crNumber' | 'taxNumber') => {
    const value = registrations[0]?.[key]?.trim();
    return brand.footerContent[key]?.trim() ||
      (value && registrations.every(item => item[key]?.trim() === value) ? value : undefined);
  };
  const registration = { crNumber: commonNumber('crNumber'), taxNumber: commonNumber('taxNumber') };
  const portalName = brand.siteName[language];
  const portalSubtitle = brand.tagline[language];
  const isAr = language === 'ar';
  const ArrowIcon = isAr ? ArrowLeft : ArrowRight;

  const [constructionModalOpen, setConstructionModalOpen] = useState(false);
  const [hvacModalOpen, setHvacModalOpen] = useState(false);

  const toggleLanguage = () => {
    onLanguageChange(language === 'en' ? 'ar' : 'en');
  };

  const handleConstructionClick = () => {
    if (onNavigateToConstruction) {
      onNavigateToConstruction();
    } else {
      setConstructionModalOpen(true);
    }
  };

  const handleHVACClick = () => {
    if (onNavigateToHVAC) {
      onNavigateToHVAC();
    } else {
      setHvacModalOpen(true);
    }
  };

  const divisions = [
    { ...defaultGroupPortal.construction, ...portal.construction, id: 'construction', href: '/construction', onClick: handleConstructionClick },
    { ...defaultGroupPortal.realestate, ...portal.realestate, id: 'realestate', href: '/realestate', onClick: () => onNavigateToRealEstate('home') },
    { ...defaultGroupPortal.hvac, ...portal.hvac, id: 'hvac', href: '/hvac', onClick: handleHVACClick },
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-ui-sans selection:bg-blue-600 selection:text-white">
      {/* 0. Global Sector Utility Navigation Bar */}
      <SectorNav
        currentPage="portal"
        language={language}
        onNavigate={(pageId) => {
          if (pageId === 'portal') return;
          if (pageId === 'construction') handleConstructionClick();
          else if (pageId === 'hvac') handleHVACClick();
          else onNavigateToRealEstate(pageId);
        }}
      />

      {/* Top Corporate Nav Bar matching Real Estate palette */}
      <header className="sticky top-[var(--hard-sector-strip-height,0px)] z-40 bg-white border-b border-slate-100 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          {/* HARD Group Logo and Title with Corporate Group Portal underneath */}
          <BrandLogo
            sector="portal"
            language={language}
            standardWordmark
            nameOverride={portalName}
            taglineOverride={portalSubtitle}
            className="text-start"
          />

          {/* Right Actions: Language Switcher */}
          <div className="flex items-center gap-3">
            {/* Language Switcher */}
            <ManagedButton copyScope="portal.GroupPortalDashboard"
              type="button"
              onClick={toggleLanguage}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-700 border border-slate-200 transition-colors cursor-pointer"
              aria-label="Toggle language"
            >
              <Globe className="w-4 h-4 text-sky-600" />
              <span>{language === 'en' ? <InterfaceText id="portal.GroupPortalDashboard.k1agd4ix" source="العربية" /> : <InterfaceText id="portal.GroupPortalDashboard.k7nql6j" source="English" />}</span>
            </ManagedButton>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-10">
        {/* Intro Header */}
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <h1 className="text-2xl sm:text-4xl font-bold font-display-serif text-black tracking-tight">
            <LocalizedValue value={isAr ? content.titleAr : content.titleEn} />
          </h1>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
            <LocalizedValue value={isAr ? content.introAr : content.introEn} />
          </p>
        </div>

        <style>{`
          @keyframes hard-sector-entry {
            from { opacity: 0; transform: translateY(30px) scale(.965); }
            to { opacity: 1; transform: none; }
          }
          @media (prefers-reduced-motion: no-preference) {
            .hard-sector-card {
              animation: hard-sector-entry 620ms cubic-bezier(.2,.8,.2,1) backwards;
            }
          }
        `}</style>
        {/* 3 Core Division Sections: Main Image + Brief Description with Title as Hyperlink */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
          {divisions.map((div, index) => {
            return (
              <div
                key={div.id}
                style={{ animationDelay: `${index * 130}ms` }}
                className="hard-sector-card bg-white border border-slate-200/80 rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between group"
              >
                {/* 1. Main Image (clickable) */}
                <ManagedA copyScope="portal.GroupPortalDashboard"
                  href={div.href}
                  onClick={(e) => handleSemanticClick(e, div.onClick)}
                  className="aspect-16/10 overflow-hidden bg-slate-100 relative block cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
                  aria-label={isAr ? div.nameAr : div.nameEn}
                >
                  <ManagedImg copyScope="portal.GroupPortalDashboard"
                    src={div.image}
                    alt={isAr ? div.nameAr : div.nameEn}
                    className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-500"
                    loading="lazy"
                  />
                </ManagedA>

                {/* 2. Brief Description with Title as Hyperlink */}
                <div className="p-6 flex-1 flex flex-col space-y-3 text-start">
                  <h2>
                    <a
                      href={div.href}
                      onClick={(e) => handleSemanticClick(e, div.onClick)}
                      className="text-lg sm:text-xl font-bold text-slate-900 group-hover:text-sky-600 hover:text-sky-600 font-display-serif transition-colors inline-flex items-center gap-2 cursor-pointer focus-visible:outline-none focus-visible:underline"
                    >
                      <span><LocalizedValue value={isAr ? div.nameAr : div.nameEn} /></span>
                      <ArrowIcon className="w-4 h-4 text-sky-600 opacity-0 group-hover:opacity-100 transition-opacity" />
                    </a>
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    <LocalizedValue value={isAr ? div.descriptionAr : div.descriptionEn} />
                  </p>
                </div>
              </div>
            );
          })}
        </div>
        <SectorOffices sector="group" language={language} />
      </main>

      <footer className="bg-white border-t border-slate-200/80 mt-auto text-xs text-slate-600">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-4 text-start">
          <BrandLogo sector="portal" language={language} standardWordmark
            nameOverride={portalName} taglineOverride={portalSubtitle} />
          <RegistrationDetails footer={registration} isAr={isAr} />
        </div>
        <p className="border-t border-slate-100 px-4 py-5 text-center">
          <LocalizedValue value={isAr ? content.footerAr : content.footerEn} />
        </p>
      </footer>

      {/* Interactive Modals */}
      <ConstructionShowcaseModal
        isOpen={constructionModalOpen}
        onClose={() => setConstructionModalOpen(false)}
        language={language}
      />
      <HVACShowcaseModal
        isOpen={hvacModalOpen}
        onClose={() => setHvacModalOpen(false)}
        language={language}
      />
    </div>
  );
}
