import { LocalizedValue } from '../ui/LocalizedValue';
import { ManagedA } from '../ui/ManagedElements';
import React, { useEffect, useRef } from 'react';
import {
  Building2,
  Home,
  HardHat,
  ThermometerSnowflake,
} from 'lucide-react';
import { Language, PageId } from '../../types';
import {
  HARD_GROUP_SECTORS,
  SectorId,
  getActiveSector,
  SectorDefinition,
} from '../../lib/sectors';
import { handleSemanticClick } from '../../lib/navigation';

interface SectorNavProps {
  currentPage?: PageId;
  currentSector?: SectorId;
  language: Language;
  onNavigate: (page: PageId) => void;
  className?: string;
  variant?: 'dark' | 'light';
}

const ICONS = {
  Building2,
  Home,
  HardHat,
  ThermometerSnowflake,
};

export function SectorNav({
  currentPage,
  currentSector: explicitSector,
  language,
  onNavigate,
  className = '',
  variant = 'dark',
}: SectorNavProps) {
  const isAr = language === 'ar';
  const activeSectorId =
    explicitSector || (currentPage ? getActiveSector(currentPage) : 'portal');

  const isDark = variant === 'dark';
  const strip = useRef<HTMLElement>(null);
  useEffect(() => {
    const nav = strip.current;
    if (!nav) return;
    const page = document.documentElement;
    const syncHeight = () => page.style.setProperty('--hard-sector-strip-height', nav.offsetHeight + 'px');
    const observer = new ResizeObserver(syncHeight);
    observer.observe(nav);
    syncHeight();
    return () => {
      observer.disconnect();
      page.style.removeProperty('--hard-sector-strip-height');
    };
  }, []);

  return (
    <nav ref={strip}
      aria-label={isAr ? 'قطاعات مجموعة هارد' : 'HARD Group Sectors'}
      className={`sticky top-0 z-40 w-full text-xs transition-colors border-b select-none ${
        isDark
          ? 'bg-slate-950 text-slate-300 border-slate-900/90'
          : 'bg-slate-950 text-slate-200 border-blue-900'
      } ${className}`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-center min-h-9 sm:min-h-10">
          {/* Sector Links Strip */}
          <div className="flex flex-wrap items-center justify-center gap-1 sm:gap-2 py-1">
            {HARD_GROUP_SECTORS.filter((sector) => sector.id !== 'portal').map((sector: SectorDefinition) => {
              const Icon = ICONS[sector.iconName] || Building2;
              const isCurrent = sector.id === activeSectorId;
              const sectorName = sector.name[language];

              return (
                <ManagedA copyScope="realestate.SectorNav"
                  key={sector.id}
                  href={sector.href}
                  onClick={(e) =>
                    handleSemanticClick(e, () => {
                      onNavigate(sector.pageId);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    })
                  }
                  aria-current={isCurrent ? 'page' : undefined}
                  title={sectorName}
                  className={`relative shrink-0 inline-flex items-center gap-1.5 px-1.5 sm:px-3 py-1 rounded-lg text-[11px] sm:text-xs font-semibold transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-sky-400 ${
                    isCurrent
                      ? 'bg-sky-200 text-blue-950 shadow-xs font-bold'
                      : 'text-white hover:bg-blue-900'
                  }`}
                >
                  <Icon
                    aria-hidden="true"
                    className={`hidden sm:block w-3.5 h-3.5 shrink-0 ${
                      isCurrent ? 'text-blue-950' : 'text-sky-100'
                    }`}
                  />
                  <LocalizedValue value={sectorName} />
                </ManagedA>
              );
            })}
          </div>
        </div>
      </div>
    </nav>
  );
}
