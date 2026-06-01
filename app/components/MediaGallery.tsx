'use client';

import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ImageIcon, Plus, Camera } from 'lucide-react';
import type { MediaItem } from '@/lib/types';
import { MediaCard } from './MediaCard';
import { Lightbox } from './Lightbox';
import { ScrollReveal } from './ScrollReveal';
import { MediaGallerySkeleton } from './Skeleton';

interface MediaGalleryProps {
  items: MediaItem[];
  isLoading?: boolean;
  onAddClick?: () => void;
  onDelete?: (item: MediaItem) => void;
}

export function MediaGallery({
  items,
  isLoading = false,
  onAddClick,
  onDelete,
}: MediaGalleryProps) {
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);

  const openLightbox = useCallback((index: number) => {
    setCurrentIndex(index);
    setLightboxOpen(true);
  }, []);

  const closeLightbox = useCallback(() => {
    setLightboxOpen(false);
  }, []);

  const navigateLightbox = useCallback((index: number) => {
    setCurrentIndex(index);
  }, []);

  return (
    <section id="gallery" className="space-y-8">
      {/* Section header */}
      <ScrollReveal>
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <span className="text-2xl">📸</span>
              <h2 className="font-heading text-2xl sm:text-3xl font-bold text-warm-gray">
                地瓜的日记
              </h2>
            </div>
            <p className="text-warm-gray-light text-sm sm:text-base mt-1">
              记录地瓜的每一个可爱瞬间
            </p>
          </div>

          {/* Add memory button — desktop */}
          {onAddClick && (
            <button
              onClick={onAddClick}
              className="hidden sm:inline-flex items-center gap-2 px-5 py-3 bg-tangerine hover:bg-tangerine-dark text-white font-semibold text-sm rounded-2xl shadow-soft hover:shadow-soft-lg transition-all duration-300 hover:-translate-y-0.5 active:translate-y-0"
            >
              <Plus className="w-5 h-5" />
              添加回忆
            </button>
          )}
        </div>
      </ScrollReveal>

      {/* Masonry grid with loading state */}
      {isLoading ? (
        <MediaGallerySkeleton count={8} />
      ) : items.length === 0 ? (
        /* Empty state */
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex flex-col items-center justify-center py-20 text-center"
        >
          <div className="w-20 h-20 rounded-full bg-tangerine-50 flex items-center justify-center mb-4">
            <Camera className="w-9 h-9 text-tangerine" />
          </div>
          <p className="text-warm-gray-light text-lg font-medium">
            还没有照片，快来添加第一张吧～
          </p>
          <p className="text-warm-gray-light/60 text-sm mt-1 mb-6">
            记录地瓜的每一个可爱瞬间 ☁️
          </p>
          {onAddClick && (
            <button
              onClick={onAddClick}
              className="inline-flex items-center gap-2 px-6 py-3 bg-tangerine hover:bg-tangerine-dark text-white font-semibold rounded-2xl shadow-soft transition-all"
            >
              <Plus className="w-5 h-5" />
              添加第一张照片
            </button>
          )}
        </motion.div>
      ) : (
        /* Masonry grid */
        <div className="masonry-grid sm:columns-2 lg:columns-2 xl:columns-3">
          <AnimatePresence mode="popLayout">
            {items.map((item, index) => (
              <ScrollReveal key={item.id} delay={index * 0.05}>
                <MediaCard
                  item={item}
                  onClick={() => openLightbox(index)}
                  onDelete={onDelete}
                  priority={index < 4}
                />
              </ScrollReveal>
            ))}
          </AnimatePresence>
        </div>
      )}

      {/* Lightbox */}
      <Lightbox
        items={items}
        currentIndex={currentIndex}
        isOpen={lightboxOpen}
        onClose={closeLightbox}
        onNavigate={navigateLightbox}
        onDelete={onDelete}
      />
    </section>
  );
}
