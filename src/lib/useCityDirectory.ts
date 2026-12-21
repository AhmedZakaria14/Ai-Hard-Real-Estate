import { useEffect, useState, useMemo } from 'react';
import { SAUDI_CITIES } from '../data/cities';
import type { City } from './cityModel';
import { subscribeSectorSection } from './db/hardSectorSections';

export const citySection = {sector:'realestate',key:'property_cities'} as const;
export function useCityDirectory(){
  const [rows,setRows]=useState<City[]|null>(null);
  useEffect(()=>subscribeSectorSection<City[]>(citySection,SAUDI_CITIES,setRows),[]);
  const all=rows??SAUDI_CITIES;
  const active=useMemo(()=>all.filter(c=>!c.hidden),[all]);
  return {all,active,ready:!!rows};
}
