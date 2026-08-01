import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Logo } from './Logo';

interface SplashScreenProps {
  onComplete: () => void;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({ onComplete }) => {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setTimeout(onComplete, 400);
          return 100;
        }
        return prev + 2;
      });
    }, 25);

    return () => clearInterval(interval);
  }, [onComplete]);

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0, scale: 1.05 }}
        transition={{ duration: 0.6 }}
        className="fixed inset-0 z-[9999] bg-[#070a12] text-white flex flex-col items-center justify-between py-12 px-6 overflow-hidden select-none"
      >
        {/* Background Atmosphere */}
        <div className="absolute inset-0 bg-radial from-[#00d9ff]/10 via-[#0048cc]/05 to-transparent blur-3xl pointer-events-none" />

        {/* Top Minimal Branding */}
        <div className="pt-4 flex items-center gap-2 opacity-60">
          <span className="w-1.5 h-1.5 rounded-full bg-[#00d9ff] animate-ping" />
          <span className="font-ui text-[11px] tracking-[0.25em] text-[#00d9ff] uppercase font-semibold">
            GLOBAL CHRONO SYNC
          </span>
        </div>

        {/* Center Animated Logo & Tagline */}
        <div className="flex flex-col items-center text-center my-auto">
          <motion.div
            initial={{ scale: 0.7, opacity: 0, rotate: -30 }}
            animate={{ scale: 1, opacity: 1, rotate: 0 }}
            transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
            className="relative mb-6"
          >
            <Logo size={110} animated />
          </motion.div>

          <motion.h1
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.3, duration: 0.8 }}
            className="font-heading text-4xl sm:text-5xl font-bold tracking-tight text-white mb-2"
          >
            Time<span className="text-[#00d9ff]">Nest</span>
          </motion.h1>

          <motion.p
            initial={{ y: 15, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.5, duration: 0.8 }}
            className="font-ui text-xs sm:text-sm tracking-[0.3em] uppercase text-[#b5c4ff]/80 font-medium"
          >
            Every Second Matters.
          </motion.p>
        </div>

        {/* Bottom Loading Progress & Footer */}
        <div className="w-full max-w-xs flex flex-col items-center gap-4 pb-6">
          <div className="w-full h-1 bg-white/10 rounded-full overflow-hidden relative">
            <motion.div
              className="h-full bg-gradient-to-r from-[#00d9ff] via-[#0048cc] to-[#b5c4ff] rounded-full"
              style={{ width: `${progress}%` }}
              transition={{ ease: 'linear' }}
            />
          </div>

          <div className="flex items-center justify-between w-full text-[10px] text-white/40 font-mono tracking-widest uppercase">
            <span>CORE INITIALIZING...</span>
            <span className="text-[#00d9ff]">{progress}%</span>
          </div>

          <button
            onClick={onComplete}
            className="text-[11px] text-white/30 hover:text-white/70 tracking-widest uppercase transition-colors pt-2"
          >
            Tap to Skip
          </button>
        </div>
      </motion.div>
    </AnimatePresence>
  );
};
