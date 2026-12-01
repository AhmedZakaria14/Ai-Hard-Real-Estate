import { getGeneralWhatsAppHref } from '../../lib/sectors';
import { SectorQuickActions } from '../../components/layout/SectorQuickActions';
import { useHVAC } from '../context/HVACContext';

export function HVACFloatingWidgets() {
  const { isAr, operatingHours } = useHVAC();
  const language = isAr ? 'ar' : 'en';
  return <SectorQuickActions language={language} whatsappHref={getGeneralWhatsAppHref('hvac', operatingHours.whatsappNumber, language)} />;
}
