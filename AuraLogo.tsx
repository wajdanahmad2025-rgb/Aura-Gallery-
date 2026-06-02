import React from 'react';

export type BrandingVariant = 'default' | 'photos' | 'videos' | 'albums' | 'favorites' | 'recycle' | 'settings';

interface AuraLogoProps {
  className?: string;
  size?: number;
  variant?: BrandingVariant;
  glow?: boolean;
}

/**
 * Custom-designed Aura Vector Emblem with Themed Variants.
 * An enterprise-grade, organic, abstract glowing layout combining light waves, optical lenses, and a stylized letter 'A'.
 */
export const AuraEmblem: React.FC<AuraLogoProps> = ({ 
  className = '', 
  size = 36, 
  variant = 'default',
  glow = true 
}) => {
  // Map variant to gradient colors for cohesive branding
  const getGradientColors = () => {
    switch (variant) {
      case 'photos':
        return {
          primary1: '#3b82f6', primary2: '#6366f1', primary3: '#8b5cf6', // Indigo-Blue
          accent1: '#06b6d4', accent2: '#3b82f6', accent3: '#3b82f6'
        };
      case 'videos':
        return {
          primary1: '#10b981', primary2: '#059669', primary3: '#047857', // Emerald-Green
          accent1: '#06b6d4', accent2: '#10b981', accent3: '#34d399'
        };
      case 'albums':
        return {
          primary1: '#f59e0b', primary2: '#d97706', primary3: '#b45309', // Amber-Orange
          accent1: '#ec4899', accent2: '#f59e0b', accent3: '#fca5a5'
        };
      case 'favorites':
        return {
          primary1: '#f43f5e', primary2: '#e11d48', primary3: '#be123c', // Crimson Rose
          accent1: '#8b5cf6', accent2: '#f43f5e', accent3: '#fda4af'
        };
      case 'recycle':
        return {
          primary1: '#64748b', primary2: '#475569', primary3: '#334155', // Slate Steel
          accent1: '#94a3b8', accent2: '#64748b', accent3: '#cbd5e1'
        };
      case 'settings':
        return {
          primary1: '#8b5cf6', primary2: '#7c3aed', primary3: '#6d28d9', // Violet Platinum
          accent1: '#3b82f6', accent2: '#8b5cf6', accent3: '#c084fc'
        };
      case 'default':
      default:
        return {
          primary1: '#3b82f6', primary2: '#6366f1', primary3: '#8b5cf6', // Sapphire Aurora
          accent1: '#06b6d4', accent2: '#3b82f6', accent3: '#ec4899'
        };
    }
  };

  const colors = getGradientColors();
  const gradIdPrimary = `aurora-primary-${variant}`;
  const gradIdAccent = `aurora-accent-${variant}`;
  const filterId = `aura-glow-${variant}`;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`relative shrink-0 select-none ${className}`}
    >
      <defs>
        {/* Luminous background aura drop glow */}
        <filter id={filterId} x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="8" result="blur" />
          <feComposite in="SourceGraphic" in2="blur" operator="over" />
        </filter>

        {/* Dynamic color gradients evoking high-end optical refraction */}
        <linearGradient id={gradIdPrimary} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={colors.primary1} />
          <stop offset="50%" stopColor={colors.primary2} />
          <stop offset="100%" stopColor={colors.primary3} />
        </linearGradient>

        <linearGradient id={gradIdAccent} x1="0%" y1="100%" x2="100%" y2="0%">
          <stop offset="0%" stopColor={colors.accent1} />
          <stop offset="50%" stopColor={colors.accent2} />
          <stop offset="100%" stopColor={colors.accent3} />
        </linearGradient>

        <radialGradient id={`mesh-glow-${variant}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Background Soft Interactive Glow Layer */}
      {glow && (
        <circle 
          cx="50" 
          cy="50" 
          r="40" 
          fill={`url(#${gradIdPrimary})`} 
          opacity="0.15" 
          filter={`url(#${filterId})`} 
        />
      )}

      {/* Main Stylized Interlocking Aperture Blades mimicking camera aperture & organic 'A' */}
      
      {/* Blade 1: Left Wing Curve */}
      <path
        d="M20 75C20 60 30 30 50 25C58 23 68 28 68 38C68 46 54 58 40 62C28 66 22 72 20 75Z"
        fill={`url(#${gradIdPrimary})`}
        opacity="0.9"
      />

      {/* Blade 2: Right Wing Arc */}
      <path
        d="M80 75C80 60 70 30 50 25C42 23 32 28 32 38C32 46 46 58 60 62C72 66 78 72 80 75Z"
        fill={`url(#${gradIdAccent})`}
        opacity="0.85"
      />

      {/* Central light-leak reflecting core */}
      <circle 
        cx="50" 
        cy="45" 
        r="14" 
        fill={`url(#${gradIdPrimary})`} 
        opacity="0.25" 
        filter={`url(#${filterId})`} 
      />
      <circle 
        cx="50" 
        cy="45" 
        r="8" 
        fill="#ffffff" 
        opacity="0.95" 
        className="shadow-sm"
      />

      {/* Dynamic Specular Mesh Highlights (Glassy finish) */}
      <path
        d="M25 35C40 22 60 22 75 35C78 38 72 40 68 38C56 32 44 32 32 38C28 40 22 38 25 35Z"
        fill={`url(#mesh-glow-${variant})`}
      />

      {/* Soft overlay intersection line */}
      <path
        d="M50 25L50 65"
        stroke="#ffffff"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeDasharray="3 5"
        opacity="0.32"
      />
    </svg>
  );
};

interface LogoLockupProps {
  className?: string;
  size?: number;
  subtitleClassName?: string;
  isCompact?: boolean;
}

/**
 * Complete Branding Lockup
 * Combines the custom vector emblem with high-end, responsive typography.
 */
export const AuraLogoLockup: React.FC<LogoLockupProps> = ({
  className = '',
  size = 36,
  subtitleClassName = '',
  isCompact = false,
}) => {
  return (
    <div className={`flex items-center gap-3.5 select-none ${className}`}>
      {/* Custom Vector Emblem */}
      <div className="relative group">
        <div className="absolute inset-0 bg-gradient-to-tr from-blue-500 to-indigo-500 blur-md opacity-25 scale-75 group-hover:scale-110 transition duration-500 rounded-full" />
        <AuraEmblem size={size} className="transform group-hover:rotate-12 transition duration-500 ease-out relative z-10" />
      </div>
      
      {!isCompact && (
        <div className="flex flex-col">
          <span className="text-sm font-bold tracking-[0.16em] text-[var(--color-on-surface)] leading-none mb-1 font-sans">
            AURA
          </span>
          <span className={`text-[8px] font-mono tracking-widest uppercase font-bold text-gray-400 dark:text-gray-500 ${subtitleClassName}`}>
            M E D I A  V A U L T
          </span>
        </div>
      )}
    </div>
  );
};
