'use client';

import { motion } from 'framer-motion';
import {
  Heart,
  Cake,
  Weight,
  MapPin,
  Sparkles,
} from 'lucide-react';
import type { PetInfo } from '@/lib/types';
import { ScrollReveal } from './ScrollReveal';

interface PetProfileProps {
  pet: PetInfo;
}

export function PetProfile({ pet }: PetProfileProps) {
  const calculateAge = (birthday: string) => {
    const birth = new Date(birthday);
    const now = new Date();
    const years = now.getFullYear() - birth.getFullYear();
    const months = now.getMonth() - birth.getMonth();
    const totalMonths = years * 12 + months;

    if (totalMonths < 12) return `${totalMonths} 个月`;
    if (totalMonths < 24) return `1 岁 ${totalMonths - 12} 个月`;
    return `${years} 岁`;
  };

  const personalityEmojis: Record<string, string> = {
    '聪明机灵': '🧠',
    '活力满满': '⚡',
    '超级粘人': '🥰',
    '飞盘狂热': '🥏',
    '镜头感满分': '📸',
  };

  return (
    <ScrollReveal>
      <div className="bg-white rounded-3xl shadow-soft-lg overflow-hidden">
        {/* Card header with gradient */}
        <div className="relative bg-gradient-to-br from-tangerine via-tangerine-light to-orange-400 px-6 py-8 text-center text-white overflow-hidden">
          {/* Decorative background circles */}
          <div className="absolute -top-4 -right-4 w-24 h-24 rounded-full bg-white/10" />
          <div className="absolute -bottom-6 -left-6 w-20 h-20 rounded-full bg-white/10" />

          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', delay: 0.2 }}
            className="relative z-10"
          >
            {/* Avatar circle */}
            <div className="w-24 h-24 mx-auto rounded-full border-4 border-white/40 bg-white/15 backdrop-blur-sm flex items-center justify-center mb-4 shadow-lg">
              <span className="text-5xl">{pet.breedEmoji}</span>
            </div>

            <h3 className="font-heading text-2xl font-extrabold tracking-tight">
              {pet.name}
            </h3>
            <p className="text-white/80 text-sm font-medium mt-1">
              {pet.nameEn}
            </p>
          </motion.div>
        </div>

        {/* Card body */}
        <div className="px-6 py-6 space-y-6">
          {/* Basic info */}
          <div className="grid grid-cols-2 gap-3">
            <InfoPill
              icon={<Cake className="w-3.5 h-3.5" />}
              label="年龄"
              value={calculateAge(pet.birthday)}
            />
            <InfoPill
              icon={<Weight className="w-3.5 h-3.5" />}
              label="体重"
              value={pet.weight}
            />
            <InfoPill
              icon={<Heart className="w-3.5 h-3.5" />}
              label="品种"
              value={pet.breed}
            />
            <InfoPill
              icon={<MapPin className="w-3.5 h-3.5" />}
              label="生日"
              value={new Date(pet.birthday).toLocaleDateString('zh-CN')}
            />
          </div>

          {/* Divider */}
          <div className="h-px bg-gradient-to-r from-transparent via-warm-gray-light/15 to-transparent" />

          {/* Personality tags */}
          <div>
            <p className="flex items-center gap-1.5 text-xs font-semibold text-warm-gray-light uppercase tracking-wider mb-3">
              <Sparkles className="w-3.5 h-3.5 text-tangerine" />
              性格标签
            </p>
            <div className="flex flex-wrap gap-2">
              {pet.personality.map((trait) => (
                <motion.span
                  key={trait}
                  className="inline-flex items-center gap-1 px-3 py-1.5 text-sm font-medium rounded-xl
                             bg-tangerine-50 text-tangerine-dark border border-tangerine/10
                             hover:bg-tangerine-100 transition-colors cursor-default"
                  whileHover={{ scale: 1.05 }}
                  transition={{ type: 'spring', stiffness: 400 }}
                >
                  <span>{personalityEmojis[trait] || '✨'}</span>
                  <span>{trait}</span>
                </motion.span>
              ))}
            </div>
          </div>

          {/* Divider */}
          <div className="h-px bg-gradient-to-r from-transparent via-warm-gray-light/15 to-transparent" />

          {/* Stats */}
          <div>
            <p className="text-xs font-semibold text-warm-gray-light uppercase tracking-wider mb-4">
              📊 奥利奥的数据
            </p>
            <div className="space-y-3.5">
              {pet.stats.map((stat, idx) => (
                <motion.div
                  key={stat.label}
                  className="flex items-center justify-between"
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.3 + idx * 0.08 }}
                >
                  <span className="flex items-center gap-2 text-sm text-warm-gray-light">
                    <span className="text-base">{stat.icon}</span>
                    {stat.label}
                  </span>
                  <span className="font-heading font-bold text-warm-gray">
                    {stat.value}
                    {stat.unit && (
                      <span className="text-xs text-warm-gray-light font-normal ml-0.5">
                        {stat.unit}
                      </span>
                    )}
                  </span>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </ScrollReveal>
  );
}

/** Small info pill for basic pet info */
function InfoPill({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center gap-2.5 px-3.5 py-3 rounded-2xl bg-cream border border-warm-gray-light/8">
      <span className="text-tangerine flex-shrink-0">{icon}</span>
      <div className="min-w-0">
        <p className="text-[10px] text-warm-gray-light font-medium uppercase tracking-wider leading-none mb-0.5">
          {label}
        </p>
        <p className="text-sm font-semibold text-warm-gray truncate">{value}</p>
      </div>
    </div>
  );
}
