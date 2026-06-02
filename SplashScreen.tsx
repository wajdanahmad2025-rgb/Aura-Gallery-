import React, { useEffect, useState } from 'react';
import { useGallery } from './GalleryContext';
import { AuraEmblem } from './AuraLogo';
import { motion, AnimatePresence } from 'motion/react';

const statusMessages = [
  'allocating secure metadata registers...',
  'verifying indexeddb offline vault...',
  'decrypting aura photo collections...',
  'preparing premium high-contrast canvas...'
];

export const SplashScreen: React.FC = () => {
  const { isAppLoading, settings } = useGallery();
  const [statusIndex, setStatusIndex] = useState<number>(0);

  // Status message rotation
  useEffect(() => {
    if (isAppLoading) {
      const interval = setInterval(() => {
        setStatusIndex((prev) => (prev + 1) % statusMessages.length);
      }, 400); // Cycle quickly during loading
      return () => clearInterval(interval);
    }
  }, [isAppLoading]);

  // Adapt background color matching active user preferences
  let bgClass = 'bg-slate-950 text-slate-100';
  if (settings.theme === 'light') {
    bgClass = 'bg-[#F8FAFF] text-[#0F172A]';
  } else if (settings.theme === 'amoled') {
    bgClass = 'bg-black text-slate-100';
  } else {
    bgClass = 'bg-[#0F172A] text-[#F1F5F9]';
  }

  return (
    <AnimatePresence mode="wait">
      {isAppLoading && (
        <motion.div
          key="splash-viewport"
          initial={{ opacity: 1, scale: 1 }}
          exit={{ 
            opacity: 0, 
            scale: 1.05, 
            filter: 'blur(10px)',
            transition: { duration: 0.85, ease: [0.16, 1, 0.3, 1] } 
          }}
          className={`fixed inset-0 z-[9999] flex flex-col items-center justify-center p-6 select-none ${bgClass}`}
        >
          {/* Decorative Premium Aurora Backdrops with custom smooth glow transitions */}
          <motion.div 
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 0.15, scale: 1 }}
            transition={{ duration: 1.5, ease: 'easeOut' }}
            className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full bg-blue-500/15 blur-[100px] pointer-events-none" 
          />
          <motion.div 
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 0.12, scale: 1 }}
            transition={{ duration: 1.8, ease: 'easeOut', delay: 0.2 }}
            className="absolute bottom-1/4 right-1/4 w-96 h-96 rounded-full bg-indigo-500/15 blur-[100px] pointer-events-none" 
          />

          {/* Main Branding Centerpiece */}
          <div className="flex flex-col items-center text-center max-w-sm relative z-10">
            
            {/* Stage 1: Animated Outer Circle & Pulsing Logo Emblem */}
            <motion.div 
              initial={{ scale: 0.6, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
              className="relative mb-8"
            >
              {/* Outer pulsing color aura shadow */}
              <motion.div 
                animate={{ scale: [1, 1.15, 1], opacity: [0.2, 0.4, 0.2] }}
                transition={{ repeat: Infinity, duration: 3.5, ease: 'easeInOut' }}
                className="absolute inset-0 bg-blue-500/20 rounded-full blur-2xl" 
              />
              
              {/* Decorative orbit background ring spinning slowly */}
              <motion.div 
                animate={{ rotate: 360 }}
                transition={{ repeat: Infinity, duration: 25, ease: 'linear' }}
                className="relative p-7 rounded-3xl bg-white/[0.01] border border-white/[0.04] dark:bg-black/10 dark:border-white/5 shadow-inner"
              >
                <div className="absolute inset-1 border border-dashed border-blue-500/15 dark:border-blue-500/10 rounded-full" />
              </motion.div>

              {/* Centered logo emblem element */}
              <div className="absolute inset-0 flex items-center justify-center">
                <motion.div
                  initial={{ scale: 0.7 }}
                  animate={{ scale: [0.7, 1.05, 1] }}
                  transition={{ duration: 1.1, ease: 'easeOut' }}
                >
                  <AuraEmblem size={74} className="hover:rotate-12 transition-transform duration-500" />
                </motion.div>
              </div>
            </motion.div>

            {/* Stage 2: Typography & Brand Labels fading in sequentially */}
            <div className="overflow-hidden mb-2">
              <motion.h1 
                initial={{ y: '100%', opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.25, duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                className="text-3xl font-display font-medium tracking-[0.25em] text-transparent bg-clip-text bg-gradient-to-r from-blue-500 via-indigo-400 to-indigo-500 uppercase select-none"
              >
                AURA
              </motion.h1>
            </div>
            
            <div className="overflow-hidden mb-9">
              <motion.p 
                initial={{ y: '100%', opacity: 0 }}
                animate={{ y: 0, opacity: 0.75 }}
                transition={{ delay: 0.4, duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                className="text-[10px] font-mono font-medium tracking-[0.4em] uppercase select-none text-gray-500 dark:text-gray-400"
              >
                M E D I A  V A U L T
              </motion.p>
            </div>

            {/* Stage 3: Smooth progress line layout */}
            <motion.div 
              initial={{ opacity: 0, scaleX: 0 }}
              animate={{ opacity: 1, scaleX: 1 }}
              transition={{ delay: 0.55, duration: 0.8 }}
              className="w-48 h-[1px] bg-gray-500/10 dark:bg-white/5 rounded-full overflow-hidden relative mb-4 origin-center"
            >
              <motion.div 
                animate={{ x: ['-100%', '200%'] }}
                transition={{ repeat: Infinity, duration: 2, ease: 'easeInOut' }}
                className="absolute h-full w-24 bg-gradient-to-r from-blue-500 via-indigo-500 to-teal-500 rounded-full left-0"
              />
            </motion.div>

            {/* Stage 4: Cycling progress textual logs */}
            <div className="h-6 flex items-center justify-center">
              <AnimatePresence mode="popLayout">
                <motion.p
                  key={statusIndex}
                  initial={{ y: 6, opacity: 0 }}
                  animate={{ y: 0, opacity: 0.5 }}
                  exit={{ y: -6, opacity: 0 }}
                  transition={{ duration: 0.3, ease: 'easeOut' }}
                  className="text-[9px] font-mono select-none uppercase tracking-widest text-[#6366f1] dark:text-blue-400 font-semibold"
                >
                  {statusMessages[statusIndex]}
                </motion.p>
              </AnimatePresence>
            </div>
          </div>

          {/* Sandbox Attribution Footer Text */}
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.25 }}
            transition={{ delay: 0.8, duration: 0.8 }}
            className="absolute bottom-8 left-1/2 -translate-x-1/2 text-center select-none z-10"
          >
            <p className="text-[8px] font-mono tracking-widest uppercase">
              indexeddb sandbox persistent layer
            </p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
