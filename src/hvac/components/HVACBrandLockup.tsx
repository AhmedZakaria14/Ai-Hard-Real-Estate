import { BrandLogo } from '../../components/ui/BrandLogo';
import React from 'react';
import { useHVAC } from '../context/HVACContext';

interface HVACBrandLockupProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

export function HVACBrandLockup({
  className = '',
  size = 'md',
}: HVACBrandLockupProps) {
  const { language } = useHVAC();
  return <BrandLogo sector="hvac" size={size} language={language} standardWordmark className={className} />;
}
