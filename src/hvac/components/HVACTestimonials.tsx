import { LocalizedValue } from '../../components/ui/LocalizedValue';
import { useTextOverride } from '../../context/TextOverrideContext';
import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Star, Quote, MapPin } from 'lucide-react';
import { useHVAC } from '../context/HVACContext';
import { pick } from '../translations';

export function HVACTestimonials() {
  const { hvac: T } = useTextOverride();
  const { language, isAr, testimonials } = useHVAC();

  const activeReviews = testimonials.filter((t) => t.active);
  const [page, setPage] = useState(0);
  const pageCount = Math.ceil(activeReviews.length / 2);
  const currentPage = page % Math.max(1, pageCount);
  const visibleReviews = activeReviews.slice(currentPage * 2, currentPage * 2 + 2);
  const PreviousIcon = isAr ? ChevronRight : ChevronLeft;
  const NextIcon = isAr ? ChevronLeft : ChevronRight;
  const controlClass = 'grid size-10 place-items-center rounded-full border border-blue-700 bg-[#034DA2] text-white hover:bg-blue-700';
  if (!activeReviews.length) return null;

  return (
    <section id="reviews" className="py-16 sm:py-24 bg-white border-y border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto space-y-3 mb-12 sm:mb-16">
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-semibold text-slate-900 tracking-tight">
            <LocalizedValue value={pick(T.reviews.title, language)} />
          </h2>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
            <LocalizedValue value={pick(T.reviews.subtitle, language)} />
          </p>
        </div>

        {/* Review pair and navigation */}
        <div id="hvac-review-cards" aria-live="polite" className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-5xl mx-auto">
          {visibleReviews.map((rev) => (
            <div
              key={rev.id}
              className="bg-[#F8FAFC] border border-slate-200/80 rounded-2xl p-6 sm:p-7 flex flex-col justify-between space-y-4 shadow-xs hover:shadow-md transition-all text-start"
            >
              <div className="space-y-3">
                {/* Rating & Quote Icon */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1">
                    {[...Array(Math.max(0, Math.min(5, Math.round(Number(rev.rating) || 0))))].map((_, i) => (
                      <Star
                        key={i}
                        className="w-4 h-4 fill-[#F59E0B] text-[#F59E0B]"
                      />
                    ))}
                  </div>
                  <Quote className="w-6 h-6 text-slate-300 rotate-180" />
                </div>

                {/* Quote Text */}
                <p className="text-xs sm:text-sm text-slate-700 leading-relaxed italic">
                  "<LocalizedValue value={isAr ? rev.quoteAr : rev.quoteEn} />"
                </p>
              </div>

              {/* Client Info & Service */}
              <div className="pt-4 border-t border-slate-200/60 flex items-center justify-between text-xs">
                <div>
                  <h4 className="font-semibold text-slate-900 text-sm">
                    <LocalizedValue value={isAr ? rev.nameAr : rev.nameEn} />
                  </h4>
                  <p className="text-slate-500 flex items-center gap-1 mt-0.5">
                    <MapPin className="w-3 h-3 text-[#0EA5E9]" />
                    <span><LocalizedValue value={isAr ? rev.cityAr : rev.cityEn} /></span>
                  </p>
                </div>

                <div className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-[#0EA5E9] font-medium text-[11px]">
                  <LocalizedValue value={isAr ? rev.serviceAr : rev.serviceEn} />
                </div>
              </div>
            </div>
          ))}
        </div>
        {pageCount > 1 && <nav aria-label={isAr ? 'تصفح تقييمات العملاء' : 'Browse customer reviews'} className="mt-6 flex items-center justify-center gap-3">
          <button type="button" aria-controls="hvac-review-cards" className={controlClass}
            aria-label={isAr ? 'التقييمات السابقة' : 'Previous reviews'} onClick={() => setPage((currentPage + pageCount - 1) % pageCount)}>
            <PreviousIcon className="size-5" aria-hidden="true" />
          </button>
          <span className="text-sm text-slate-600" aria-live="polite"><LocalizedValue value={`${currentPage + 1} / ${pageCount}`} /></span>
          <button type="button" aria-controls="hvac-review-cards" className={controlClass}
            aria-label={isAr ? 'التقييمات التالية' : 'Next reviews'} onClick={() => setPage((currentPage + 1) % pageCount)}>
            <NextIcon className="size-5" aria-hidden="true" />
          </button>
        </nav>}
      </div>
    </section>
  );
}
