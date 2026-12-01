import { LocalizedValue } from '../../components/ui/LocalizedValue';
import { InterfaceText } from '../../components/ui/InterfaceText';
import { ManagedButton } from '../../components/ui/ManagedElements';
import { useTextOverride } from '../../context/TextOverrideContext';
import React, { useState, useEffect } from 'react';
import {
  Globe,
  Calendar,
  Menu,
  X,
  Layers,
  Wrench,
  ShieldCheck,
  Star,
  HelpCircle,
  Mail,
  ListChecks,
  ThermometerSnowflake,
} from 'lucide-react';

import { useHVAC } from '../context/HVACContext';
import { BrandLogo } from '../../components/ui/BrandLogo';
import { pick } from '../translations';
import { PageId } from '../../types';
import { handleSemanticClick } from '../../lib/navigation';
import { subscribeNavigationDoc, type NavigationDoc } from '../../lib/cmsNavigationManager';

interface HVACNavbarProps {
  onNavigatePage?: (page: PageId) => void;
}

export function HVACNavbar({ onNavigatePage }: HVACNavbarProps) {
  const { hvac: T } = useTextOverride();
  const { language, isAr, toggleLanguage, openBookingModal } = useHVAC();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState(() => window.location.hash);

  useEffect(() => {
    const syncSection = () => setActiveSection(window.location.hash);
    window.addEventListener('hashchange', syncSection);
    window.addEventListener('popstate', syncSection);
    return () => {
      window.removeEventListener('hashchange', syncSection);
      window.removeEventListener('popstate', syncSection);
    };
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const [publishedMenu, setPublishedMenu] = useState<NavigationDoc | null>(null);
  useEffect(() => subscribeNavigationDoc('header_hvac', setPublishedMenu), []);

  const fallbackNav = [
    { href: '#services', label: pick(T.nav.services, language), icon: Wrench },
    { href: '#why-us', label: pick(T.nav.whyUs, language), icon: ShieldCheck },
    { href: '#work', label: pick(T.nav.work, language), icon: Layers },
    { href: '#checklist', label: pick(T.nav.checklist, language), icon: ListChecks },
    { href: '#reviews', label: pick(T.nav.reviews, language), icon: Star },
    { href: '#faq', label: pick(T.nav.faq, language), icon: HelpCircle },
    { href: '#contact', label: pick(T.nav.contact, language), icon: Mail },
  ];
  const navLinks = publishedMenu
    ? publishedMenu.items.filter((item) => item.isVisible).sort((a, b) => a.order - b.order).map((item) => {
      const href = item.targetPath.startsWith('/hvac#') ? item.targetPath.slice('/hvac'.length) : item.targetPath;
      return { id: item.id, href, label: item.label[language], icon: fallbackNav.find((link) => link.href === href)?.icon,
        newTab: item.openInNewTab };
    })
    : fallbackNav.map((link) => ({ ...link, id: link.href, newTab: false }));


  return (
    <header
      className={`sticky top-0 z-40 transition-all duration-300 ${
        scrolled
          ? 'bg-white/95 backdrop-blur-md shadow-sm border-b border-slate-200/80'
          : 'bg-white/90 backdrop-blur-md border-b border-slate-200/60'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
        {/* Brand Lockup & Logo */}
        <div className="flex items-center gap-4">
          <a
            href="#hero"
            className="flex items-center focus:outline-none cursor-pointer"
            onClick={(e) => {
              e.preventDefault();
              if (window.location.hash) {
                window.history.replaceState(window.history.state, '', window.location.pathname + window.location.search);
              }
              setActiveSection('');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          >
            <BrandLogo sector="hvac" size="md" language={language} variant="dark" standardWordmark />
          </a>
        </div>

        {/* Desktop Navigation Links */}
        <nav className="hidden lg:flex items-center gap-6 text-sm font-medium text-slate-700">
          {navLinks.filter((link) => publishedMenu || link.href !== '#faq').map((link) => (
            <a
              key={link.id}
              href={link.href}
              target={link.newTab ? "_blank" : undefined}
              rel={link.newTab ? "noopener noreferrer" : undefined}
              aria-current={activeSection === link.href ? 'location' : undefined}
              className={`border-b-2 transition-colors py-1 hover:text-[#034DA2] ${
                activeSection === link.href ? 'border-[#034DA2] text-[#034DA2] font-semibold' : 'border-transparent'
              }`}
            >
              <LocalizedValue value={link.label} />
            </a>
          ))}
        </nav>

        {/* Right CTA Actions */}
        <div className="hidden lg:flex items-center gap-3">
          {/* Language toggle: globe icon showing the other language */}
          <ManagedButton copyScope="hvac.HVACNavbar"
            type="button"
            onClick={toggleLanguage}
            className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold border border-slate-200 transition-colors flex items-center gap-1.5 cursor-pointer"
            title={language === 'ar' ? 'Switch to English' : 'التحويل للعربية'}
          >
            <Globe className="w-4 h-4 text-[#0EA5E9]" />
            <span className="font-semibold">{language === 'en' ? <InterfaceText id="hvac.HVACNavbar.k1agd4ix" source="العربية" /> : <InterfaceText id="hvac.HVACNavbar.k93lo3u" source="EN" />}</span>
          </ManagedButton>

          {/* Cyan "Book Service Now" button */}
          <button
            type="button"
            onClick={() => openBookingModal()}
            className="px-4 py-2.5 rounded-xl bg-[#0EA5E9] hover:bg-[#0284C7] text-white font-semibold text-xs sm:text-sm transition-all flex items-center gap-2 shadow-xs cursor-pointer"
          >
            <Calendar className="w-4 h-4" />
            <span className="whitespace-nowrap"><LocalizedValue value={pick(T.nav.bookServiceBtn, language)} /></span>
          </button>
        </div>

        {/* Mobile Hamburger Button */}
        <div className="flex lg:hidden items-center gap-2">
          <button
            type="button"
            onClick={toggleLanguage}
            className="p-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold border border-slate-200 flex items-center gap-1"
          >
            <Globe className="w-4 h-4 text-[#0EA5E9]" />
            <span>{language === 'en' ? <InterfaceText id="hvac.HVACNavbar.kgvn5iy" source="AR" /> : <InterfaceText id="hvac.HVACNavbar.k93lo3u" source="EN" />}</span>
          </button>

          <ManagedButton copyScope="hvac.HVACNavbar"
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 rounded-xl bg-slate-100 text-slate-800 border border-slate-200"
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </ManagedButton>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-white border-b border-slate-200 p-4 space-y-4 shadow-lg animate-in slide-in-from-top-4 duration-200">
          <nav className="flex flex-col space-y-2 text-start">
            {navLinks.map((link) => {
              const Icon = link.icon || ThermometerSnowflake;
              return (
                <a
                  key={link.id}
                  href={link.href}
              target={link.newTab ? "_blank" : undefined}
              rel={link.newTab ? "noopener noreferrer" : undefined}
                  onClick={() => setMobileMenuOpen(false)}
                  aria-current={activeSection === link.href ? 'location' : undefined}
                  className={`flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium ${
                    activeSection === link.href ? 'bg-sky-50 text-[#034DA2]' : 'text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <Icon className="w-4 h-4 text-[#0EA5E9]" />
                  <span><LocalizedValue value={link.label} /></span>
                </a>
              );
            })}
          </nav>

          <div className="pt-3 border-t border-slate-100 flex flex-col gap-2">

            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                openBookingModal();
              }}
              className="w-full py-2.5 rounded-xl bg-[#0EA5E9] text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-xs"
            >
              <Calendar className="w-4 h-4" />
              <span className="whitespace-nowrap"><LocalizedValue value={pick(T.nav.bookServiceBtn, language)} /></span>
            </button>

            {onNavigatePage && (
              <a
                href="/"
                onClick={(e) => {
                  handleSemanticClick(e, () => {
                    setMobileMenuOpen(false);
                    onNavigatePage('portal');
                  });
                }}
                className="w-full py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
              >
                <Layers className="w-3.5 h-3.5" />
                <span><LocalizedValue value={pick(T.nav.portalBack, language)} /></span>
              </a>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
