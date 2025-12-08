
import React from 'react';

interface LogoProps {
  className?: string;
  showText?: boolean;
}

export const Logo: React.FC<LogoProps> = ({ className = "h-8", showText = true }) => {
  return (
    <div className={`flex items-center gap-3 select-none ${className}`}>
      {/* Isotipo: 3 Barras */}
      <svg 
        viewBox="0 0 114 60" 
        fill="none" 
        xmlns="http://www.w3.org/2000/svg"
        className="h-full w-auto text-mira-red"
        preserveAspectRatio="xMidYMid meet"
      >
        <rect x="22" y="0" width="24" height="60" rx="5" transform="skewX(-20)" fill="currentColor" />
        <rect x="56" y="0" width="24" height="60" rx="5" transform="skewX(-20)" fill="currentColor" />
        <rect x="90" y="0" width="24" height="60" rx="5" transform="skewX(-20)" fill="currentColor" />
      </svg>
      
      {/* Logotipo: Texto */}
      {showText && (
        <div className="flex flex-col justify-center h-full pt-1">
            <span className="font-display font-bold text-white tracking-[0.2em] leading-none whitespace-nowrap text-lg md:text-xl">
                MIRA MEDIA
            </span>
        </div>
      )}
    </div>
  );
};
