import { SectorQuickActions } from '../../components/layout/SectorQuickActions';
import { useConstruction } from '../context/ConstructionContext';
import { getGeneralWhatsAppHref, SECTOR_CONTACT_DETAILS } from '../../lib/sectors';

export function FloatingWidgets() {
  const { language } = useConstruction();
  const whatsappHref = getGeneralWhatsAppHref('construction', SECTOR_CONTACT_DETAILS.construction.whatsapp, language);
  return <SectorQuickActions language={language} whatsappHref={whatsappHref} />;
}
