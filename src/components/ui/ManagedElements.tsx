import { hardSupabaseUrl } from '../../lib/db/hardCatalog';
import { forwardRef, useEffect, useRef, useState, type ComponentPropsWithoutRef } from 'react';
import { useInterfaceCopy } from './InterfaceText';
import { displayDigits } from './LocalizedValue';

type CopyProps = { copyScope: string };
function useCopyAttributes<T extends object>(scope: string, props: T): T {
  const translate = useInterfaceCopy(scope);
  const result = { ...props } as Record<string, unknown>;
  for (const name of ['placeholder', 'title', 'aria-label', 'alt']) {
    if (typeof result[name] === 'string') result[name] = displayDigits(translate(result[name] as string));
  }
  return result as T;
}
export const ManagedInput = forwardRef<HTMLInputElement, ComponentPropsWithoutRef<'input'> & CopyProps>(({ copyScope, ...props }, ref) => <input {...useCopyAttributes(copyScope, props)} ref={ref}
  maxLength={props.maxLength ?? (props.type === 'email' ? 254 : props.type === 'tel' ? 32 : props.type === 'text' ? 500 : undefined)}
  onChange={(event) => {
    if (props.type === 'tel') event.target.value = event.target.value.replace(/[٠-٩]/g, (char) => String(char.charCodeAt(0) - 1632)).replace(/[۰-۹]/g, (char) => String(char.charCodeAt(0) - 1776));
    props.onChange?.(event);
  }} onInput={(event) => {
    props.onInput?.(event);
    if (props.type === 'date') props.onChange?.(event as unknown as React.ChangeEvent<HTMLInputElement>);
  }} />);
export const ManagedTextarea = forwardRef<HTMLTextAreaElement, ComponentPropsWithoutRef<'textarea'> & CopyProps>(({ copyScope, ...props }, ref) => <textarea {...useCopyAttributes(copyScope, props)} maxLength={props.maxLength ?? 6000} ref={ref} />);
const catalogPhotos = new Set([
  'photo-1450133064473-71024230f91b',
  'photo-1486406146926-c627a92ad1ab',
  'photo-1502672260266-1c1ef2d93688',
  'photo-1504307651254-35680f356dfd',
  'photo-1507003211169-0a1dd7228f2d',
  'photo-1512915922686-57c11dde9b6b',
  'photo-1512917774080-9991f1c4c750',
  'photo-1522708323590-d24dbb6b0267',
  'photo-1545324418-cc1a3fa10c00',
  'photo-1560185127-6ed189bf02f4',
  'photo-1560448204-e02f11c3d0e2',
  'photo-1580587771525-78b9dba3b914',
  'photo-1581092160607-ee22621dd758',
  'photo-1600210492486-724fe5c67fb0',
  'photo-1600566753190-17f0baa2a6c3',
  'photo-1600566753376-12c8ab7fb75b',
  'photo-1600585154340-be6161a56a0c',
  'photo-1600585154526-990dced4db0d',
  'photo-1600596542815-ffad4c1539a9',
  'photo-1600607687920-4e2a09cf159d',
  'photo-1600607687939-ce8a6c25118c',
  'photo-1613490493576-7fde63acd811',
  'photo-1621905251189-08b45d6a269e',
]);

function imageSources(src: string | undefined, scope: string) {
  if (!src) return [src];
  const photo = /^https:\/\/images\.unsplash\.com\/(photo-\d+-[a-z0-9]+)(?:\?|$)/.exec(src)?.[1];
  if (photo && catalogPhotos.has(photo)) {
    const params = new URL(src).searchParams;
    const card = scope === 'realestate.PropertyCard' || scope === 'hvac.HVACWorkGallery' || scope === 'realestate.BlogPage';
    const thumbnail = Number(params.get('w')) > 0 && Number(params.get('w')) <= 1100;
    if ((card || thumbnail) && !params.has('h') && !params.has('rect')) {
      return ['/optimized/catalog/' + photo + '.webp', src, src];
    }
  }
  if (src.startsWith('/media/catalog/')) {
    const storage = hardSupabaseUrl + '/storage/v1/object/public/hard-public-catalog/';
    return [src, storage + src.slice('/media/catalog/'.length), src];
  }
  return /^(https?:\/\/|\/)/.test(src) ? [src, src, src] : [src];
}

type ImageProps = ComponentPropsWithoutRef<'img'> & CopyProps;

const RetryImage = forwardRef<HTMLImageElement, ImageProps>(({ copyScope, ...props }, ref) => {
  const attributes = useCopyAttributes(copyScope, props);
  const [attempt, setAttempt] = useState(0);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const sources = props.srcSet ? [props.src] : imageSources(props.src, copyScope);

  return <img {...attributes} ref={ref} key={attempt} src={sources[attempt]}
    onError={(event) => {
      if (attempt + 1 >= sources.length) {
        props.onError?.(event);
        return;
      }
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setAttempt(attempt + 1), attempt === 0 ? 300 : 1400);
    }} />;
});

// A different slide or CMS image must start with its own source and retry budget.
export const ManagedImg = forwardRef<HTMLImageElement, ImageProps>((props, ref) => (
  <RetryImage key={props.src} {...props} ref={ref} />
));
export const ManagedA = forwardRef<HTMLAnchorElement, ComponentPropsWithoutRef<'a'> & CopyProps>(({ copyScope, ...props }, ref) => <a {...useCopyAttributes(copyScope, props)} ref={ref} />);
export const ManagedButton = forwardRef<HTMLButtonElement, ComponentPropsWithoutRef<'button'> & CopyProps>(({ copyScope, ...props }, ref) => <button {...useCopyAttributes(copyScope, props)} ref={ref} />);
