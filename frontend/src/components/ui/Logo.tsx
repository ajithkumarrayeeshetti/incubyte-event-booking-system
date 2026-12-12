import React from 'react';

interface LogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

export const Logo: React.FC<LogoProps> = ({ className = '', size = 'md' }) => {
  const sizeClasses = {
    sm: 'h-6 text-lg',
    md: 'h-8 text-xl',
    lg: 'h-10 text-2xl',
  };

  const iconSizes = {
    sm: 20,
    md: 26,
    lg: 32,
  };

  return (
    <div className={`flex items-center gap-2.5 font-heading font-extrabold tracking-tight select-none ${sizeClasses[size]} ${className}`}>
      <svg
        width={iconSizes[size]}
        height={iconSizes[size]}
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="flex-shrink-0"
      >
        {/* Ticket Base Container */}
        <rect x="2" y="5" width="28" height="22" rx="4" fill="#101828" />
        {/* Ticket Perforations / Cutouts */}
        <circle cx="2" cy="16" r="3" fill="#F8F9FB" />
        <circle cx="30" cy="16" r="3" fill="#F8F9FB" />
        {/* Ticket Accent Star / Spark */}
        <path
          d="M16 9L17.5 13.5L22 15L17.5 16.5L16 21L14.5 16.5L10 15L14.5 13.5L16 9Z"
          fill="#C81D35"
        />
      </svg>
      <span className="flex items-center text-brand-navy">
        EVENT<span className="text-brand-crimson">RA</span>
      </span>
    </div>
  );
};