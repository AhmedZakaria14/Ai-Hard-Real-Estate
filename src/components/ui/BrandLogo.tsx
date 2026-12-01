import { LocalizedValue } from './LocalizedValue';
import { ManagedImg } from './ManagedElements';
import React from 'react';
import { Language } from '../../types';
import { useSiteSettings } from '../../context/SiteSettingsContext';

interface BrandLogoProps {
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  showText?: boolean;
  language?: Language;
  variant?: 'light' | 'dark';
  className?: string;
  isIconOnly?: boolean;
  compactTagline?: boolean;
  standardWordmark?: boolean;
  nameOverride?: string;
  taglineOverride?: string;
  sector?: 'portal' | 'realestate' | 'construction' | 'hvac';
}

export function BrandLogo({
  size = 'md',
  showText = true,
  language = 'en',
  variant = 'dark',
  className = '',
  isIconOnly = false,
  compactTagline = false,
  standardWordmark = false,
  nameOverride,
  taglineOverride,
  sector = 'realestate',
}: BrandLogoProps) {
  let settings;
  try {
    const { getEffectiveSettings } = useSiteSettings();
    settings = getEffectiveSettings(sector);
  } catch (e) {
    settings = null;
  }

  // Dimension and typography presets
  const sizeMap = {
    xs: { h: 'h-8 sm:h-9', textClass: 'text-sm', subTextClass: 'text-[9px]' },
    sm: { h: 'h-10 sm:h-11', textClass: 'text-base', subTextClass: 'text-[10px]' },
    md: { h: 'h-12 sm:h-14', textClass: 'text-lg sm:text-xl', subTextClass: 'text-[10px] sm:text-[11px]' },
    lg: { h: 'h-16 sm:h-20', textClass: 'text-2xl sm:text-3xl', subTextClass: 'text-xs' },
    xl: { h: 'h-24 sm:h-28', textClass: 'text-3xl sm:text-4xl', subTextClass: 'text-sm' },
  };

  const currentSize = sizeMap[size] || sizeMap.md;
  const isAr = language === 'ar';

  const logoSrc = settings
    ? variant === 'light'
      ? settings.logoUrlLight || '/hard-official.png'
      : settings.logoUrlDark || '/hard-official.png'
    : '/hard-official.png';

  const brandName = settings
    ? isAr
      ? settings.siteName?.ar || 'هارد للعقارات'
      : settings.siteName?.en || 'HARD REAL ESTATE'
    : isAr
    ? 'هارد للعقارات'
    : 'HARD REAL ESTATE';

  const tagline = settings
    ? isAr
      ? settings.tagline?.ar || 'تسويق ووساطة عقارية فاخرة'
      : settings.tagline?.en || 'Marketing & Luxury Brokerage'
    : isAr
    ? 'تسويق ووساطة عقارية فاخرة'
    : 'Marketing & Luxury Brokerage';

  const wordmark = standardWordmark;

  return (
    <div className={`flex items-center gap-3 select-none ${className}`}>
      {/* Official Emblem */}
      <div className={`relative shrink-0 ${currentSize.h} flex items-center justify-center px-1.5 py-1.5 ${variant === 'light' ? 'rounded-lg bg-white' : ''} transition-transform duration-200 group-hover:scale-105`}>
        <ManagedImg copyScope="realestate.BrandLogo"
          src={logoSrc}
          alt={nameOverride ?? brandName}
          className={`block h-full w-auto object-contain object-center max-w-[min(10rem,32vw)] shrink-0 drop-shadow-xs`}
          loading="eager"
          decoding="async"
          onError={({ currentTarget }) => { if (!currentTarget.src.endsWith('/hard-official.png')) currentTarget.src = '/hard-official.png'; }}
        />
      </div>

      {/* Accompanying Brand Wordmark Typography */}
      {showText && !isIconOnly && (
        <div className="flex min-w-0 flex-col justify-center leading-tight">
          <div className="flex items-baseline gap-1.5">
            <span
              className={`font-bold tracking-tight font-display-serif ${wordmark ? 'text-sm sm:text-base ' + (variant === 'light' ? 'text-white' : 'text-[#0076BB]') : currentSize.textClass + (variant === 'light' ? ' text-white' : ' text-slate-900')}`}
            >
              <LocalizedValue value={nameOverride ?? brandName} />
            </span>
          </div>
          <span
            className={`font-semibold font-ui-sans ${wordmark ? 'text-[9px] normal-case tracking-normal sm:text-[10px]' : compactTagline && !isAr ? 'uppercase max-w-36 text-[8px] tracking-normal sm:text-[9px]' : 'tracking-wider uppercase ' + currentSize.subTextClass} ${
              variant === 'light' ? 'text-sky-300/80' : wordmark ? 'text-slate-600' : 'text-slate-500'
            }`}
          >
            <LocalizedValue value={taglineOverride ?? tagline} />
          </span>
        </div>
      )}
    </div>
  );
}
