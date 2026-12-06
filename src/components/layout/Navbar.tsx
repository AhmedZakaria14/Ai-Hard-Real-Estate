import { LocalizedValue } from '../ui/LocalizedValue';
import { InterfaceText } from '../ui/InterfaceText';
import { ManagedButton, ManagedA } from '../ui/ManagedElements';
import { useEffect, useState } from 'react';
import { Globe, Menu, MessageSquare, Phone, PlusCircle, X } from 'lucide-react';
import type { Language, PageId } from '../../types';
import { useTextOverride } from '../../context/TextOverrideContext';
import { Button } from '../ui/Button';
import { BrandLogo } from '../ui/BrandLogo';
import { getPageHref, handleSemanticClick, realEstateNavigationPages } from '../../lib/navigation';
import { subscribeNavigationDoc, type NavItem } from '../../lib/cmsNavigationManager';
import { useSiteSettings } from '../../context/SiteSettingsContext';

interface NavbarProps {
  currentPage: PageId;
  onNavigate: (page: PageId) => void;
  language: Language;
  onLanguageChange: (lang: Language) => void;
  onOpenListPropertyModal: () => void;
}

function pathOnly(href: string) {
  return href.split(/[?#]/, 1)[0].replace(/\/+$/, '');
}

export function Navbar({ currentPage, onNavigate, language, onLanguageChange, onOpenListPropertyModal }: NavbarProps) {
  const { translations } = useTextOverride();
  const { getEffectiveSettings } = useSiteSettings();
  const brand = getEffectiveSettings('realestate');
  const phoneHref = 'tel:' + (brand.supportPhone || '').replace(/\s/g, '');
  const whatsappHref = 'https://wa.me/' + (brand.whatsappNumber || '').replace(/\D/g, '');
  const nav = translations[language].nav;
  const ar = language === 'ar';
  const [mobileOpen, setMobileOpen] = useState(false);
  const [cmsItems, setCmsItems] = useState<NavItem[]>([]);
  const [hasCmsNavigation, setHasCmsNavigation] = useState(false);

  useEffect(() => subscribeNavigationDoc('header_realestate', (doc) => {
    setHasCmsNavigation(Boolean(doc));
    setCmsItems(doc?.items ?? []);
  }), []);

  function changePage(page: PageId) {
    setMobileOpen(false);
    onNavigate(page);
  }

  function openPropertyModal() {
    setMobileOpen(false);
    onOpenListPropertyModal();
  }

  const fallbackLinks = realEstateNavigationPages.map((page) => ({
    id: page,
    page,
    href: getPageHref(page),
    label: nav[page],
    active: currentPage === page || (page === 'properties' && currentPage === 'property-details'),
    external: false,
    newTab: false,
  }));

  const managedLinks = cmsItems
    .filter((item) => item.isVisible)
    .sort((a, b) => a.order - b.order)
    .map((item) => {
      const matchedPage = realEstateNavigationPages.find(
        (page) => pathOnly(getPageHref(page)) === pathOnly(item.targetPath),
      );
      return {
        id: item.id,
        page: matchedPage,
        href: item.targetPath,
        label: item.label[language]?.trim() || item.label.en || item.label.ar,
        active: matchedPage
          ? currentPage === matchedPage || (matchedPage === 'properties' && currentPage === 'property-details')
          : false,
        external: item.type === 'external',
        newTab: Boolean(item.openInNewTab),
      };
    });

  const links = hasCmsNavigation ? managedLinks : fallbackLinks;

  function renderLinks() {
    return links.map(({ id, page, href, label, active, external, newTab }) => {
      const className = `relative w-fit whitespace-nowrap px-1.5 py-2 text-xs xl:px-2 xl:text-sm hover:text-blue-700 focus-visible:ring-2 focus-visible:ring-blue-500 ${active ? 'font-bold text-blue-700 after:absolute after:inset-x-2 after:bottom-1 after:h-0.5 after:rounded-full after:bg-blue-700' : 'font-medium text-slate-700'}`;
      if (!external && page) {
        return <a key={id} href={href}
          onClick={(event) => handleSemanticClick(event, () => changePage(page))}
          aria-current={active ? 'page' : undefined}
          className={className}>
          <LocalizedValue value={label} />
        </a>;
      }
      return <a key={id} href={href}
        target={external && newTab ? '_blank' : undefined}
        rel={external && newTab ? 'noopener noreferrer' : undefined}
        className={className}>
        <LocalizedValue value={label} />
      </a>;
    });
  }

  const languageButton = <ManagedButton copyScope="realestate.Navbar" type="button" onClick={() => onLanguageChange(ar ? 'en' : 'ar')}
    className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-xl border border-slate-200 px-2.5 text-xs font-semibold text-slate-700 hover:text-blue-700"
    aria-label={ar ? 'التحويل إلى الإنجليزية' : 'Switch to Arabic'}>
    <Globe className="hidden h-3.5 w-3.5 sm:block" aria-hidden="true" />
    {ar ? <InterfaceText id="realestate.Navbar.k93lo3u" source="EN" /> : <InterfaceText id="realestate.Navbar.k1agd4ix" source="العربية" />}
  </ManagedButton>;

  function propertyButton() {
    return <Button type="button" onClick={openPropertyModal} className="h-10 xl:min-w-40 shrink-0 whitespace-nowrap px-3 text-xs font-semibold">
      <PlusCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
      <LocalizedValue value={nav.listProperty} />
    </Button>;
  }

  return <header className="sticky top-[var(--hard-sector-strip-height,0px)] z-40 w-full border-b border-slate-200 bg-white shadow-sm">
    <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-4 py-3 sm:gap-3 sm:px-6">
      <ManagedA copyScope="realestate.Navbar" href="/realestate" onClick={(event) => handleSemanticClick(event, () => changePage('home'))}
        className="group min-w-0 shrink" aria-label={ar ? 'الرئيسية - هارد للعقارات' : 'HARD Real Estate Home'}>
        <BrandLogo size="md" language={language} variant="dark" standardWordmark />
      </ManagedA>
      <nav className="hidden min-w-0 flex-wrap items-center justify-center lg:flex" aria-label={ar ? 'القائمة الرئيسية' : 'Main navigation'}>
        <LocalizedValue value={renderLinks()} />
      </nav>
      <div className="flex shrink-0 items-center gap-2">
        <LocalizedValue value={languageButton} />
        <div className="hidden sm:block"><LocalizedValue value={propertyButton()} /></div>
        <ManagedButton copyScope="realestate.Navbar" type="button" onClick={() => setMobileOpen(!mobileOpen)} aria-expanded={mobileOpen} aria-controls="realestate-mobile-menu"
          aria-label={ar ? 'فتح أو إغلاق القائمة' : 'Toggle navigation menu'}
          className="rounded-lg p-2 text-slate-700 hover:bg-slate-100 lg:hidden">
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </ManagedButton>
      </div>
    </div>
    {mobileOpen && <div id="realestate-mobile-menu" className="max-h-[80vh] space-y-3 overflow-auto border-t border-slate-200 bg-white px-4 py-4 lg:hidden">
      <nav className="flex flex-col" aria-label={ar ? 'القائمة الرئيسية' : 'Main navigation'}><LocalizedValue value={renderLinks()} /></nav>
      <div className="sm:hidden"><LocalizedValue value={propertyButton()} /></div>
      <div className="flex flex-wrap gap-2 text-xs font-semibold">
        <a href={phoneHref} className="flex items-center gap-2 rounded-xl border border-slate-200 p-2.5"><Phone className="h-3.5 w-3.5 text-blue-600" /><LocalizedValue value={nav.callUs} /></a>
        <a href={whatsappHref} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-2.5 text-emerald-800"><MessageSquare className="h-3.5 w-3.5" /><LocalizedValue value={nav.whatsapp} /></a>
      </div>
    </div>}
  </header>;
}
