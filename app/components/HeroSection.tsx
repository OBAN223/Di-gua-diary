'use client';

import { motion } from 'framer-motion';
import { ChevronDown, PawPrint } from 'lucide-react';
import type { PetInfo } from '@/lib/types';
import Image from 'next/image';

interface HeroSectionProps {
  pet: PetInfo;
}

export function HeroSection({ pet }: HeroSectionProps) {
  return (
    <section className="relative w-full h-screen min-h-[600px] max-h-[900px] overflow-hidden">
      {/* Background image with fallback gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-tangerine-50 via-cream to-orange-50">
        {/* Hero image — replace with actual photo */}
        <div className="absolute inset-0">
          <Image
            src={pet.heroImage}
            alt={`${pet.name} - ${pet.breed}`}
            fill
            className="object-cover object-center"
            priority
            sizes="100vw"
          />
          {/* Layered overlays for text readability */}
          <div className="absolute inset-0 bg-gradient-to-b from-warm-gray/25 via-warm-gray/10 to-cream/90" />
          <div className="absolute inset-0 bg-gradient-to-t from-cream via-transparent to-transparent" />
        </div>
      </div>

      {/* Content */}
      <div className="relative z-10 flex flex-col items-center justify-end h-full pb-20 md:pb-28 px-4 text-center">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: [0.25, 0.46, 0.45, 0.94] }}
          className="space-y-5 max-w-2xl"
        >
          {/* Decorative paw above name */}
          <motion.div
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.3, duration: 0.5, type: 'spring' }}
            className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-white/80 backdrop-blur-sm shadow-soft mb-2"
          >
            <PawPrint className="w-7 h-7 text-tangerine" />
          </motion.div>

          {/* Pet name */}
          <h1 className="font-heading text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-extrabold tracking-tight">
            <span className="text-warm-gray">{pet.name}</span>
          </h1>

          {/* Slogan */}
          <p className="text-lg sm:text-xl md:text-2xl text-warm-gray-light font-medium leading-relaxed max-w-lg mx-auto">
            {pet.slogan}
          </p>

          {/* CTA Button */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6, duration: 0.5 }}
          >
            <button
              onClick={() => {
                document
                  .getElementById('gallery')
                  ?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="group inline-flex items-center gap-2.5 px-7 py-3.5 bg-tangerine hover:bg-tangerine-dark text-white font-semibold rounded-2xl shadow-soft-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-0.5 active:translate-y-0"
            >
              <span>看看地瓜的日常</span>
              <ChevronDown className="w-5 h-5 group-hover:translate-y-0.5 transition-transform" />
            </button>
          </motion.div>
        </motion.div>
      </div>

      {/* Bottom fade gradient indicator */}
      <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-cream to-transparent pointer-events-none" />
    </section>
  );
}
