
import React from 'react';

interface LogoProps {
  className?: string;
  showText?: boolean;
}

export const Logo: React.FC<LogoProps> = ({ className = "h-8", showText = true }) => {
  return (
    <div className={`flex items-center gap-3 select-none ${className}`}>
      <img src="/logo.png" alt="Mira Media Logo" className="h-full w-auto object-contain" />
    </div>
  );
};
