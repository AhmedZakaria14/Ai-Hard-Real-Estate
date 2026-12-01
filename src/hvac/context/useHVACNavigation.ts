import { useEffect, useState } from 'react';
import { HelpCircle, Layers, ListChecks, Mail, ShieldCheck, Star, Wrench } from 'lucide-react';
import { useTextOverride } from '../../context/TextOverrideContext';
import { subscribeNavigationDoc, type NavigationDoc } from '../../lib/cmsNavigationManager';
import { pick } from '../translations';
import { useHVAC } from './HVACContext';

export function useHVACNavigation() {
  const { hvac: T } = useTextOverride();
  const { language } = useHVAC();
  const [publishedMenu, setPublishedMenu] = useState<NavigationDoc | null>(null);
  useEffect(() => subscribeNavigationDoc('header_hvac', setPublishedMenu), []);

  const faq = { href: '#faq', label: pick(T.nav.faq, language), icon: HelpCircle };
  const fallbackNav = [
    { href: '#services', label: pick(T.nav.services, language), icon: Wrench },
    { href: '#why-us', label: pick(T.nav.whyUs, language), icon: ShieldCheck },
    { href: '#work', label: pick(T.nav.work, language), icon: Layers },
    { href: '#checklist', label: pick(T.nav.checklist, language), icon: ListChecks },
    { href: '#reviews', label: pick(T.nav.reviews, language), icon: Star },
    faq,
    { href: '#contact', label: pick(T.nav.contact, language), icon: Mail },
  ];
  const fallbackLinks = fallbackNav.map((link) => ({ ...link, id: link.href, newTab: false }));
  const publishedLinks = publishedMenu?.items
    .filter((item) => item.isVisible)
    .sort((a, b) => a.order - b.order)
    .map((item) => {
      const href = item.targetPath.startsWith('/hvac#') ? item.targetPath.slice('/hvac'.length) : item.targetPath;
      return {
        id: item.id,
        href,
        label: item.label[language],
        icon: fallbackNav.find((link) => link.href === href)?.icon,
        newTab: item.openInNewTab,
      };
    });
  const links = publishedLinks?.some((link) => fallbackNav.some((section) => section.href === link.href))
    ? publishedLinks
    : fallbackLinks;

  const menuLinks = links.filter((link) => !['#calculator', '/hvac/calculator'].includes(link.href));
  return {
    menuLinks,
    footerLinks: menuLinks.some((link) => link.href === '#faq')
      ? menuLinks
      : [...menuLinks, { ...faq, id: faq.href, newTab: false }],
  };
}
