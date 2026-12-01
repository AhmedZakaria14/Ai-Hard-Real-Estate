import { LocalizedValue } from './LocalizedValue';
import { InterfaceText } from './InterfaceText';
import { ManagedA, ManagedImg, ManagedButton } from './ManagedElements';
import { usePageMedia } from '../../lib/pageMedia';
import React, { useState } from 'react';
import {
  MapPin,
  Bed,
  Bath,
  Maximize,
  ArrowRight,
  ArrowLeft,
  Calendar,
  ShieldCheck,
  Eye,
  Share2,
  Check,
} from 'lucide-react';
import { Language, Property } from '../../types';
import { useTextOverride } from '../../context/TextOverrideContext';
import { Button } from './Button';
import { Badge } from './Badge';
import { getPageHref, handleSemanticClick } from '../../lib/navigation';
import { getNormalizedPropertyPrice, RentalPeriod } from '../../lib/priceNormalization';
import { formatCurrency, formatPropertyArea } from '../../lib/utils';

export function WhatsAppIcon() {
  return <svg viewBox="0 0 24 24" fill="currentColor" className="size-4 shrink-0" aria-hidden="true">
    <path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.49s1.07 2.89 1.22 3.09c.15.2 2.1 3.2 5.09 4.49.71.31 1.27.49 1.7.63.71.23 1.36.2 1.87.12.57-.08 1.76-.72 2-1.42.25-.7.25-1.3.17-1.42-.07-.13-.27-.2-.57-.35zM12.05 2a9.95 9.95 0 0 0-8.63 14.9L2 22l5.25-1.38A9.95 9.95 0 1 0 12.05 2zm0 18.23a8.25 8.25 0 0 1-4.2-1.15l-.3-.18-3.11.82.83-3.03-.2-.31a8.26 8.26 0 1 1 6.98 3.85z"/>
  </svg>;
}

interface PropertyCardProps {
  key?: React.Key;
  property: Property;
  language: Language;
  onSelectProperty: (property: Property) => void;
  onOpenBookViewingModal?: (property: Property) => void;
  layout?: 'grid' | 'list';
  badgeType?: 'featured' | 'new' | 'status';
  activeRentalPeriod?: RentalPeriod;
}

export function PropertyCard({
  property,
  language,
  onSelectProperty,
  onOpenBookViewingModal,
  layout = 'grid',
  badgeType,
  activeRentalPeriod,
}: PropertyCardProps) {
  const { propertyPlaceholderImage } = usePageMedia();
  const { translations } = useTextOverride();
  const numberLocale = language === 'ar' ? 'ar-SA-u-nu-latn' : 'en-US';
  const t = translations[language];
  const ArrowIcon = language === 'ar' ? ArrowLeft : ArrowRight;
  const [copied, setCopied] = useState(false);
  const [activeImageIdx, setActiveImageIdx] = useState(0);

  const handleShare = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  // Determine badge label
  const isNew = property.id === 'prop-3' || property.status === 'exclusive';
  const displayBadge = badgeType === 'new' || (badgeType !== 'featured' && isNew)
    ? { text: t.home.propertyBadgeNew, variant: 'primary' as const }
    : property.featured
    ? { text: t.home.propertyBadgeFeatured, variant: 'gradient' as const }
    : null;

  const statusLabel =
    property.status === 'for-sale'
      ? t.properties.filters.forSale
      : property.status === 'for-rent'
      ? t.properties.filters.forRent
      : property.status === 'exclusive'
      ? (language === 'en' ? 'Exclusive' : 'حصري')
      : t.properties.filters.offPlan;

  const detailsHref = getPageHref('property-details', `id=${encodeURIComponent(property.id)}`);

  if (layout === 'list') {
    return (
      <div
        id={`property-card-${property.id}`}
        className="bg-white rounded-3xl border border-slate-200/90 overflow-hidden shadow-xs hover:shadow-xl transition-all duration-300 group flex flex-col md:flex-row gap-6 p-4 sm:p-5"
      >
        {/* Image Container with Semantic Link */}
        <div className="relative w-full md:w-80 h-56 sm:h-64 rounded-2xl overflow-hidden bg-slate-100 shrink-0">
          <ManagedA copyScope="realestate.PropertyCard"
            href={detailsHref}
            onClick={(e) => handleSemanticClick(e, () => onSelectProperty(property))}
            className="block w-full h-full cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded-2xl overflow-hidden"
            aria-label={property?.title?.[language] || (language === 'ar' ? 'عقار' : 'Property')}
          >
            <ManagedImg copyScope="realestate.PropertyCard"
              src={property?.images?.[activeImageIdx] || property?.images?.[0] || propertyPlaceholderImage}
              alt={property?.title?.[language] || (language === 'ar' ? 'عقار' : 'Property')}
              loading="lazy"
              decoding="async"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#034DA2]/60 via-transparent to-transparent opacity-60 pointer-events-none" />
          </ManagedA>

          {/* Badges Overlay */}
          <div className="absolute top-3 start-3 flex flex-wrap gap-1.5 z-10 pointer-events-none">
            {displayBadge && (
              <Badge variant={displayBadge.variant} className="shadow-sm">
                <LocalizedValue value={displayBadge.text} />
              </Badge>
            )}
            <Badge variant="dark" className="shadow-sm">
              <LocalizedValue value={statusLabel} />
            </Badge>
          </div>

          {/* Share button */}
          <ManagedButton copyScope="realestate.PropertyCard"
            type="button"
            onClick={handleShare}
            aria-label="Share property"
            className="absolute top-3 end-3 w-8 h-8 rounded-full bg-[#034DA2]/75 backdrop-blur-md text-white hover:bg-blue-800 flex items-center justify-center transition-all cursor-pointer z-10"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Share2 className="w-3.5 h-3.5" />}
          </ManagedButton>

        </div>

        {/* Content Container */}
        <div className="flex-1 flex flex-col justify-between space-y-4">
          <div className="space-y-2">
            <div className="flex items-center gap-1.5 text-xs text-slate-500">
              <MapPin className="w-3.5 h-3.5 text-blue-600 shrink-0" />
              <span>
                <LocalizedValue value={property?.location?.area?.[language] || ''} />, <LocalizedValue value={property?.location?.city?.[language] || ''} />
              </span>
              <span className="text-slate-300">•</span>
              <span className="inline-flex items-center gap-1 text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md font-medium text-[11px]">
                <ShieldCheck className="w-3 h-3" />
                {language === 'en' ? <InterfaceText id="realestate.PropertyCard.kjpf4af" source="Verified Title" /> : <InterfaceText id="realestate.PropertyCard.k1589ddt" source="صك معتمد" />}
              </span>
            </div>

            <h3 className="text-lg sm:text-xl font-bold text-slate-900 font-display-serif">
              <a
                href={detailsHref}
                onClick={(e) => handleSemanticClick(e, () => onSelectProperty(property))}
                className="hover:text-blue-600 transition-colors cursor-pointer focus-visible:outline-none focus-visible:underline"
              >
                <LocalizedValue value={property?.title?.[language] || ''} />
              </a>
            </h3>

            <p className="text-xs sm:text-sm text-slate-600 line-clamp-2 leading-relaxed">
              <LocalizedValue value={property?.description?.[language] || ''} />
            </p>

            {/* Key Specs */}
            <div className="flex flex-wrap items-center gap-3 py-2 px-3 bg-slate-50 rounded-xl text-xs text-slate-700 border border-slate-100 max-w-fit">
              <div className="flex items-center gap-1.5 font-medium">
                <Bed className="w-4 h-4 text-blue-600" />
                <span><LocalizedValue value={property.bedrooms > 0 ? `${property.bedrooms.toLocaleString(numberLocale)} ${t.properties.beds}` : (language === 'en' ? 'Commercial' : 'تجاري')} /></span>
              </div>
              <span className="text-slate-300">•</span>
              <div className="flex items-center gap-1.5 font-medium">
                <Bath className="w-4 h-4 text-blue-600" />
                <span><LocalizedValue value={(property.bathrooms ?? 0).toLocaleString(numberLocale)} /> <LocalizedValue value={t.properties.baths} /></span>
              </div>
              <span className="text-slate-300">•</span>
              <div className="flex items-center gap-1.5 font-medium">
                <Maximize className="w-4 h-4 text-blue-600" />
                <span><LocalizedValue value={formatPropertyArea(property, language)} /></span>
              </div>
            </div>
          </div>

          {/* Action Row */}
          <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
            <div className="text-blue-700 font-extrabold text-xl font-display-serif">
              <LocalizedValue value={formatCurrency(property.price.sar, 'SAR', language)} />
              {property.price.period && (
                <span className="text-xs font-normal text-slate-500">
                  <LocalizedValue value={' '} />
                  <LocalizedValue value={property.price.period === 'year' ? t.propertyDetails.perYear : t.propertyDetails.perMonth} />
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
              <a
                href={detailsHref}
                onClick={(e) => handleSemanticClick(e, () => onSelectProperty(property))}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-900 hover:bg-slate-100 text-xs font-bold flex-1 sm:flex-none justify-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 min-h-[40px] shadow-xs cursor-pointer"
              >
                <Eye className="w-3.5 h-3.5" />
                <span><LocalizedValue value={t.cta.viewDetails} /></span>
                <ArrowIcon className="w-3.5 h-3.5" />
              </a>

              {onOpenBookViewingModal && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onOpenBookViewingModal(property);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-hard-gradient text-white hover:brightness-105 border border-blue-700 text-xs font-semibold flex-1 sm:flex-none justify-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 min-h-[40px] cursor-pointer"
                >
                  <Calendar className="w-3.5 h-3.5 text-white" />
                  <span><LocalizedValue value={t.cta.bookViewing} /></span>
                </button>
              )}

              <a
                href={`https://wa.me/${String(property.agent?.whatsapp || '').replace(/\D/g, '')}?text=${encodeURIComponent(
                  language === 'en'
                    ? `Hello HARD Real Estate, I would like more information on "${property?.title?.en || ''}" (Ref: ${property?.id || ''}).`
                    : `مرحباً هارد للعقارات، أود الاستفسار عن عقار "${property?.title?.ar || ''}" (رقم المرجع: ${property?.id || ''}).`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white border border-emerald-700 text-xs font-semibold flex-1 sm:flex-none justify-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 min-h-[40px] cursor-pointer"
              >
                <WhatsAppIcon />
                <span><LocalizedValue value={t.nav.whatsapp} /></span>
              </a>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Grid Layout (Default 3-Column Card)
  return (
    <div
      id={`property-card-${property.id}`}
      className="bg-white rounded-3xl border border-slate-200/90 overflow-hidden shadow-xs hover:shadow-xl transition-all duration-300 group flex flex-col justify-between"
    >
      <div>
        {/* High-Resolution Image Container with Semantic Link */}
        <div className="relative aspect-16/10 overflow-hidden bg-[#034DA2]">
          <ManagedA copyScope="realestate.PropertyCard"
            href={detailsHref}
            onClick={(e) => handleSemanticClick(e, () => onSelectProperty(property))}
            className="block w-full h-full cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
            aria-label={property?.title?.[language] || (language === 'ar' ? 'عقار' : 'Property')}
          >
            <ManagedImg copyScope="realestate.PropertyCard"
              src={property?.images?.[activeImageIdx] || property?.images?.[0] || propertyPlaceholderImage}
              alt={property?.title?.[language] || (language === 'ar' ? 'عقار' : 'Property')}
              loading="lazy"
              decoding="async"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#034DA2]/80 via-transparent to-transparent opacity-70 pointer-events-none" />
          </ManagedA>

          {/* Badges on Top */}
          <div className="absolute top-3 start-3 flex flex-wrap items-center gap-1.5 z-10 pointer-events-none">
            {displayBadge && (
              <Badge variant={displayBadge.variant} className="shadow-md">
                <LocalizedValue value={displayBadge.text} />
              </Badge>
            )}
            <Badge variant="dark" className="shadow-md">
              <LocalizedValue value={statusLabel} />
            </Badge>
          </div>

          {/* Share Button on Top Right */}
          <ManagedButton copyScope="realestate.PropertyCard"
            type="button"
            onClick={handleShare}
            aria-label="Share property"
            className="absolute top-3 end-3 w-8 h-8 rounded-full bg-[#034DA2]/75 backdrop-blur-md text-white hover:bg-blue-800 flex items-center justify-center transition-all cursor-pointer z-10"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Share2 className="w-3.5 h-3.5" />}
          </ManagedButton>

          {/* Prominent Price Tag Badge on Bottom of Image */}
          <div className="absolute bottom-3 start-3 text-white font-extrabold text-lg sm:text-xl font-display-serif drop-shadow-lg flex flex-wrap items-baseline gap-1.5 pointer-events-none">
            <span><LocalizedValue value={formatCurrency(property.price.sar, 'SAR', language)} /></span>
            {property.price.period && (
              <span className="text-xs font-medium text-slate-200 me-1">
                <LocalizedValue value={property.price.period === 'year' ? t.propertyDetails.perYear : t.propertyDetails.perMonth} />
              </span>
            )}
            {activeRentalPeriod && property.status === 'for-rent' && property.price.period && property.price.period !== activeRentalPeriod && (
              <span className="text-[11px] font-semibold text-blue-200 bg-[#034DA2]/85 px-2 py-0.5 rounded-md backdrop-blur-xs">
                (~<LocalizedValue value={formatCurrency(getNormalizedPropertyPrice(property, activeRentalPeriod), 'SAR', language)} /><LocalizedValue value={' '} />
                <LocalizedValue value={activeRentalPeriod === 'month' ? t.propertyDetails.perMonth : t.propertyDetails.perYear} />)
              </span>
            )}
          </div>
        </div>

        {/* Card Body */}
        <div className="p-5 space-y-3">
          {/* Location text */}
          <div className="flex items-center gap-1.5 text-xs text-slate-500">
            <MapPin className="w-3.5 h-3.5 text-blue-600 shrink-0" />
            <span className="truncate font-medium">
              <LocalizedValue value={property?.location?.area?.[language] || ''} />, <LocalizedValue value={property?.location?.city?.[language] || ''} />
            </span>
          </div>

          {/* Property Title */}
          <h3
            className="text-base sm:text-lg font-bold text-slate-900 font-display-serif line-clamp-1"
            title={property?.title?.[language] || ''}
          >
            <a
              href={detailsHref}
              onClick={(e) => handleSemanticClick(e, () => onSelectProperty(property))}
              className="hover:text-blue-600 transition-colors cursor-pointer focus-visible:outline-none focus-visible:underline"
            >
              <LocalizedValue value={property?.title?.[language] || ''} />
            </a>
          </h3>

          {/* Key Specs Icons Bar */}
          <div className="grid grid-cols-3 gap-2 py-2 px-3 bg-slate-50 rounded-2xl text-[11px] text-slate-700 border border-slate-100">
            <div className="flex items-center gap-1">
              <Bed className="w-3.5 h-3.5 text-blue-600 shrink-0" />
              <span className="truncate font-medium">
                <LocalizedValue value={property.bedrooms > 0 ? `${property.bedrooms.toLocaleString(numberLocale)} ${t.properties.beds}` : (language === 'ar' ? 'تجاري' : 'Comm.')} />
              </span>
            </div>
            <div className="flex items-center gap-1">
              <Bath className="w-3.5 h-3.5 text-blue-600 shrink-0" />
              <span className="truncate font-medium"><LocalizedValue value={(property.bathrooms ?? 0).toLocaleString(numberLocale)} /> <LocalizedValue value={t.properties.baths} /></span>
            </div>
            <div className="flex items-center gap-1">
              <Maximize className="w-3.5 h-3.5 text-blue-600 shrink-0" />
              <span className="truncate font-medium"><LocalizedValue value={formatPropertyArea(property, language)} /></span>
            </div>
          </div>
        </div>
      </div>

      {/* Card Action Footers */}
      <div className="p-5 pt-0 space-y-2">
        {/* Primary Action: View Property Details */}
        <a
          href={detailsHref}
          onClick={(e) => handleSemanticClick(e, () => onSelectProperty(property))}
          className="w-full inline-flex items-center gap-2 justify-center px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-900 hover:bg-slate-100 text-xs sm:text-sm font-bold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 min-h-[40px] shadow-xs cursor-pointer group/btn"
        >
          <span><LocalizedValue value={t.cta.viewDetails} /></span>
          <ArrowIcon className="w-4 h-4 group-hover/btn:translate-x-0.5 transition-transform" />
        </a>

        {/* Secondary Quick Action Row: Book Viewing & WhatsApp */}
        <div className="grid grid-cols-2 gap-2">
          {onOpenBookViewingModal && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onOpenBookViewingModal(property);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-hard-gradient text-white hover:brightness-105 border border-blue-700 text-xs font-semibold justify-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 min-h-[40px] cursor-pointer w-full"
            >
              <Calendar className="w-3.5 h-3.5 text-white shrink-0" />
              <span className="truncate"><LocalizedValue value={t.cta.bookViewing} /></span>
            </button>
          )}

          <a
            href={`https://wa.me/966556125711?text=${encodeURIComponent(
              language === 'en'
                ? `Hello HARD Real Estate, I am inquiring about "${property?.title?.en || ''}" (Ref: ${property?.id || ''}).`
                : `مرحباً هارد للعقارات، أود الاستفسار عن عقار "${property?.title?.ar || ''}" (رقم المرجع: ${property?.id || ''}).`
            )}`}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white border border-emerald-700 text-xs font-semibold justify-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 min-h-[40px] cursor-pointer w-full"
          >
            <WhatsAppIcon />
            <span className="truncate"><LocalizedValue value={t.nav.whatsapp} /></span>
          </a>
        </div>
      </div>
    </div>
  );
}
