import { useLayoutEffect } from 'react';

const targets = 'section,article,[id^="property-card-"],main > .grid > div';
export function useSiteMotion(page: string, propertyId?: string | number) {
  useLayoutEffect(() => {
    if (page === 'admin') return;
    const root = document.getElementById('root');
    const main = root?.querySelector('main');
    if (!root || !main) return;
    root.classList.add('hard-public');
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const playing = new Set<Animation>();
    function enter(el: Element, lift: boolean) {
      if (reduced.matches || !el.animate || playing.size >= 6) return;
      const animation = el.animate(lift
        ? [{opacity: .73, translate:'0 9px'}, {opacity:1, translate:'0 0'}]
        : [{opacity:.78}, {opacity:1}],
        {duration:lift ? 310 : 200, easing:'cubic-bezier(.2,.7,.2,1)'});
      playing.add(animation);
      animation.onfinish = animation.oncancel = () => { playing.delete(animation); };
    }
    enter(main,false);
    const seen = new WeakSet<Element>();
    const observer: IntersectionObserver | null = !reduced.matches && 'IntersectionObserver' in window
      ? new IntersectionObserver(entries => {
          for (const entry of entries) {
            if (!entry.isIntersecting) continue;
            observer?.unobserve(entry.target);
            if (entry.boundingClientRect.top > innerHeight * .55 &&
                entry.boundingClientRect.height < innerHeight * 1.6 &&
                !entry.target.closest('[role="dialog"]')) enter(entry.target,true);
          }
        }) : null;
    function track(el: Element) {
      if (seen.has(el)) return;
      seen.add(el);
      observer?.observe(el);
    }
    const changes = observer && new MutationObserver(records => {
      for (const record of records) {
        record.removedNodes.forEach(node => {
          if (!(node instanceof Element)) return;
          observer.unobserve(node);
          node.querySelectorAll(targets).forEach(el => observer.unobserve(el));
        });
        record.addedNodes.forEach(node => {
          if (!(node instanceof Element)) return;
          if (node.matches(targets)) track(node);
          if (node.childElementCount) node.querySelectorAll(targets).forEach(track);
        });
      }
    });
    if (observer) main.querySelectorAll(targets).forEach(track);
    changes?.observe(main,{childList:true,subtree:true});
    const stop = () => playing.forEach(animation => animation.cancel());
    reduced.addEventListener?.('change',stop);
    return () => {
      changes?.disconnect();
      observer?.disconnect();
      reduced.removeEventListener?.('change',stop);
      stop();
      root.classList.remove('hard-public');
    };
  },[page,propertyId]);
}
