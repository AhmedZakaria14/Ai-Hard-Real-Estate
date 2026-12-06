import { SectorQuickActions } from '../../components/layout/SectorQuickActions';
import { useSiteSettings } from '../../context/SiteSettingsContext';
import { useConstruction } from '../context/ConstructionContext';
import { getGeneralWhatsAppHref, SECTOR_CONTACT_DETAILS } from '../../lib/sectors';

export function FloatingWidgets() {
  const { language } = useConstruction();
  const { getEffectiveSettings } = useSiteSettings();
  const destination = getEffectiveSettings('construction').whatsappNumber || SECTOR_CONTACT_DETAILS.construction.whatsapp;
  const whatsappHref = getGeneralWhatsAppHref('construction', destination, language);
  return <SectorQuickActions language={language} whatsappHref={whatsappHref} />;
}
