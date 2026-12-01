import { LocalizedValue } from '../components/ui/LocalizedValue';
import { InterfaceText } from '../components/ui/InterfaceText';
import { ManagedImg, ManagedButton, ManagedA } from '../components/ui/ManagedElements';
import { defaultGroupPortal, groupPortalSection } from '../lib/groupPortalContent';
import { subscribeSectorSection } from '../lib/db/hardSectorSections';
import { usePublishedBrandEmblem } from '../components/ui/BrandLogo';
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
  const hasPublishedBrand = Date.parse(brand.updatedAt) > 0;
  const portalName = hasPublishedBrand ? brand.siteName[language] : language === 'ar' ? content.titleAr : content.titleEn;
  const portalSubtitle = hasPublishedBrand ? brand.tagline[language] : language === 'ar' ? content.subtitleAr : content.subtitleEn;
  const emblem = usePublishedBrandEmblem('portal', 'light');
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
    { ...defaultGroupPortal.realestate, ...portal.realestate, id: 'realestate', href: '/realestate', onClick: () => onNavigateToRealEstate('home') },
    { ...defaultGroupPortal.construction, ...portal.construction, id: 'construction', href: '/construction', onClick: handleConstructionClick },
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
      <header className="sticky top-0 z-40 bg-white border-b border-slate-100 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          {/* HARD Group Logo and Title with Corporate Group Portal underneath */}
          <div className="flex items-center gap-3">
            <div className="relative h-12 sm:h-14 w-auto flex items-center justify-center">
              <ManagedImg copyScope="portal.GroupPortalDashboard"
                src={emblem} onError={({ currentTarget }) => { if (!currentTarget.src.endsWith('/hard-official.png')) currentTarget.src = '/hard-official.png'; }}
                alt={portalName}
                className="h-10 sm:h-12 w-auto object-contain drop-shadow-xs"
              />
            </div>
            <div className="flex flex-col justify-center text-start">
              <span className="font-display-serif font-black text-lg sm:text-xl text-sky-600 tracking-tight leading-tight">
                <LocalizedValue value={portalName} />
              </span>
              <span className="text-xs sm:text-sm font-semibold text-slate-700 leading-tight">
                <LocalizedValue value={portalSubtitle} />
              </span>
            </div>
          </div>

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
          <h1 className="text-2xl sm:text-4xl font-bold font-display-serif text-slate-900 tracking-tight">
            <LocalizedValue value={isAr ? content.titleAr : content.titleEn} />
          </h1>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
            <LocalizedValue value={isAr ? content.introAr : content.introEn} />
          </p>
        </div>

        {/* 3 Core Division Sections: Main Image + Brief Description with Title as Hyperlink */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
          {divisions.map((div) => {
            return (
              <div
                key={div.id}
                className="bg-white border border-slate-200/80 rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between group"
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
      </main>

      {/* Corporate Group Footer matching Real Estate palette */}
      <footer className="bg-white border-t border-slate-200/80 px-4 py-8 mt-auto text-center text-xs text-slate-600">
        <p><LocalizedValue value={isAr ? content.footerAr : content.footerEn} /></p>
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
