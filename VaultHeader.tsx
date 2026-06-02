import React from 'react';
import { motion } from 'motion/react';
import { AuraEmblem, BrandingVariant } from './AuraLogo';

interface VaultHeaderProps {
  title: string;
  subtitle: string;
  variant: BrandingVariant;
  countLabel?: string;
  count?: number;
  actions?: React.ReactNode;
  backButton?: React.ReactNode;
}

export const VaultHeader: React.FC<VaultHeaderProps> = ({
  title,
  subtitle,
  variant,
  countLabel,
  count,
  actions,
  backButton
}) => {
  // Highlight border color style matching the brand variant
  const getBannerAccent = () => {
    switch (variant) {
      case 'photos':
        return 'from-blue-500/20 to-indigo-500/0';
      case 'videos':
        return 'from-emerald-500/20 to-teal-500/0';
      case 'albums':
        return 'from-amber-500/20 to-orange-500/0';
      case 'favorites':
        return 'from-rose-500/20 to-pink-500/0';
      case 'recycle':
        return 'from-slate-500/20 to-stone-500/0';
      case 'settings':
        return 'from-purple-500/20 to-violet-500/0';
      default:
        return 'from-blue-500/10 to-indigo-500/0';
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: -15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
      className="relative flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-gray-500/10 pb-5 pt-1.5"
    >
      {/* Decorative localized subtle dynamic backdrop glow underneath the header */}
      <div className={`absolute bottom-0 left-0 w-48 h-[1px] bg-gradient-to-r ${getBannerAccent()}`} />

      {/* Main branded identity and titles */}
      <div className="flex items-center gap-4">
        {backButton && <div className="shrink-0">{backButton}</div>}
        {/* Dynamic vector emblem based on themed geometry */}
        <div className="relative group p-1.5 rounded-2xl bg-black/[0.02] dark:bg-white/[0.01] border border-gray-500/5 shadow-inner">
          <AuraEmblem 
            size={44} 
            variant={variant} 
            className="transform group-hover:scale-105 duration-300"
          />
          <div className="absolute -inset-0.5 bg-gradient-to-tr from-blue-500/10 via-transparent to-indigo-500/10 rounded-2xl blur opacity-30 pointer-events-none" />
        </div>

        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold font-display tracking-tight text-[var(--color-on-surface)]">
              {title}
            </h1>

            {/* Premium miniature badge */}
            {count !== undefined && (
              <span className="px-2 py-0.5 rounded-md text-[9px] font-mono font-black tracking-wide border border-gray-500/10 bg-black/5 dark:bg-white/5 text-gray-400 dark:text-gray-500">
                {count} {countLabel || 'items'}
              </span>
            )}
          </div>
          <p className="text-xs text-gray-400 dark:text-gray-500 mt-1 font-medium select-none">
            {subtitle}
          </p>
        </div>
      </div>

      {/* Optional action triggers (e.g. filters, detail clear triggers) */}
      {actions && (
        <div className="flex items-center gap-2 sm:self-center shrink-0">
          {actions}
        </div>
      )}
    </motion.div>
  );
};
