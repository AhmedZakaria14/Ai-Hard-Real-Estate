import { useState } from 'react';
import type { Language } from '../../types';

export function useCatalogPagination<T>(items: T[], resetKey = '') {
  const [selection, setSelection] = useState({ resetKey, page: 1 });
  const pageSize = 9;
  const pageCount = Math.max(1, Math.ceil(items.length / pageSize));
  const page = Math.min(selection.resetKey === resetKey ? selection.page : 1, pageCount);
  return {
    items: items.slice((page - 1) * pageSize, page * pageSize),
    page,
    pageCount,
    onChange: (next: number) => setSelection({ resetKey, page: Math.max(1, Math.min(next, pageCount)) }),
  };
}

export function CatalogPagination({ page, pageCount, onChange, language, resultsId }: {
  page: number; pageCount: number; onChange: (value: number) => void; language: Language; resultsId: string;
}) {
  if (pageCount < 2) return null;
  const ar = language === 'ar';
  function change(next: number) {
    onChange(next);
    const results = document.getElementById(resultsId);
    results?.focus({ preventScroll: true });
    results?.scrollIntoView({ block: 'start' });
  }
  const buttonClass = 'rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-blue-700 hover:bg-blue-50 disabled:opacity-40';
  return <nav className="flex flex-wrap items-center justify-center gap-3" aria-label={ar ? 'صفحات النتائج' : 'Results pages'}>
    <button type="button" disabled={page === 1} aria-controls={resultsId} className={buttonClass} onClick={() => change(page - 1)}>
      {ar ? 'السابق' : 'Previous'}
    </button>
    <span aria-live="polite" className="text-sm text-slate-700">
      {ar ? `صفحة ${page} من ${pageCount}` : `Page ${page} of ${pageCount}`}
    </span>
    <button type="button" disabled={page === pageCount} aria-controls={resultsId} className={buttonClass} onClick={() => change(page + 1)}>
      {ar ? 'التالي' : 'Next'}
    </button>
  </nav>;
}
