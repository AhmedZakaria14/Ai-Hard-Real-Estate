import { normalizePropertySearch as norm } from './propertySearch';
import type { CityOption } from '../data/cities';

export type City = CityOption & { aliases?: string[]; hidden?: boolean };
export const names = (c:City) => [c.ar,c.en,...(c.aliases ?? [])];
export const matches = (c:City, name:string) => !!name && names(c).some(n=>norm(n)===norm(name));
export const findCity = (rows:City[], value?:CityOption|string) =>
  rows.find(c=>typeof value==='string' ? matches(c,value) : !!value && (matches(c,value.ar)||matches(c,value.en)));

export function revise(rows:City[], index:number, input:City):City[] {
  const clean = (s:string)=>s.trim().replace(/\s+/g,' ');
  const ar=clean(input.ar), en=clean(input.en);
  if(!/[ء-ي]/.test(norm(ar)) || !/[a-z]/i.test(en) || norm(en)==='all' ||
    [ar,en].some(n=>n.length>80 || /[<>\u0000-\u001f]/.test(n))) throw Error('invalid');
  if(rows.some((c,i)=>i!==index && (matches(c,ar)||matches(c,en)))) throw Error('duplicate');
  const old=rows[index];
  const aliases=[...new Set(old?names(old):[])].filter(n=>n!==ar && n!==en);
  const city={ar,en,aliases,hidden:!!input.hidden};
  const next=index<0?[...rows,city]:rows.map((c,i)=>i===index?city:c);
  if(!next.some(c=>!c.hidden)) throw Error('last');
  return next;
}
