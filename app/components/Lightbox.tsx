'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  ChevronLeft,
  ChevronRight,
  Play,
  Pause,
  Volume2,
  VolumeX,
  Maximize2,
  Trash2,
} from 'lucide-react';
import type { MediaItem } from '@/lib/types';

interface LightboxProps {
  items: MediaItem[];
  currentIndex: number;
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (index: number) => void;
  onDelete?: (item: MediaItem) => void;
}

export function Lightbox({
  items,
  currentIndex,
  isOpen,
  onClose,
  onNavigate,
  onDelete,
}: LightboxProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  const currentItem = items[currentIndex];

  // Keyboard navigation
  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      switch (e.key) {
        case 'Escape':
          onClose();
          break;
        case 'ArrowLeft':
          if (currentIndex > 0) onNavigate(currentIndex - 1);
          break;
        case 'ArrowRight':
          if (currentIndex < items.length - 1) onNavigate(currentIndex + 1);
          break;
        case ' ':
          e.preventDefault();
          if (currentItem.type === 'video') {
            togglePlay();
          }
          break;
      }
    },
    [currentIndex, items.length, onClose, onNavigate, currentItem]
  );

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      document.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.body.style.overflow = '';
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, handleKeyDown]);

  // Reset video state on item change
  useEffect(() => {
    setIsPlaying(false);
    if (videoRef.current) {
      videoRef.current.pause();
      videoRef.current.currentTime = 0;
    }
  }, [currentIndex]);

  const togglePlay = () => {
    if (!videoRef.current) return;
    if (isPlaying) {
      videoRef.current.pause();
    } else {
      videoRef.current.play();
    }
    setIsPlaying(!isPlaying);
  };

  const toggleMute = () => {
    if (!videoRef.current) return;
    videoRef.current.muted = !isMuted;
    setIsMuted(!isMuted);
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  if (!isOpen || !currentItem) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="lightbox-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          onClick={onClose}
        >
          {/* Top bar */}
          <div className="absolute top-0 left-0 right-0 z-20 flex items-center justify-between px-4 py-3 md:px-6 md:py-4">
            {/* Counter */}
            <span className="text-white/80 text-sm font-medium bg-warm-gray/30 backdrop-blur-sm px-3 py-1.5 rounded-full">
              {currentIndex + 1} / {items.length}
            </span>

            <div className="flex items-center gap-2">
              {/* Delete button */}
              {onDelete && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    if (confirm('确定删除这张照片吗？')) {
                      onDelete(currentItem);
                      // If it was the last item, close lightbox
                      if (items.length <= 1) onClose();
                    }
                  }}
                  className="flex items-center justify-center w-10 h-10 rounded-full bg-red-500/40 backdrop-blur-sm text-white hover:bg-red-500/70 transition-colors"
                  aria-label="删除"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
              {/* Close button */}
              <button
                onClick={onClose}
                className="flex items-center justify-center w-10 h-10 rounded-full bg-warm-gray/30 backdrop-blur-sm text-white hover:bg-warm-gray/50 transition-colors"
                aria-label="关闭"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Main content */}
          <div
            className="absolute inset-0 flex items-center justify-center p-4 md:p-12"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Previous button */}
            {currentIndex > 0 && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onNavigate(currentIndex - 1);
                }}
                className="absolute left-3 md:left-6 z-20 flex items-center justify-center w-12 h-12 rounded-full bg-white/15 backdrop-blur-sm text-white hover:bg-white/25 transition-colors"
                aria-label="上一张"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
            )}

            {/* Next button */}
            {currentIndex < items.length - 1 && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onNavigate(currentIndex + 1);
                }}
                className="absolute right-3 md:right-6 z-20 flex items-center justify-center w-12 h-12 rounded-full bg-white/15 backdrop-blur-sm text-white hover:bg-white/25 transition-colors"
                aria-label="下一张"
              >
                <ChevronRight className="w-6 h-6" />
              </button>
            )}

            {/* Media: Image */}
            {currentItem.type === 'image' && (
              <motion.div
                key={currentItem.id}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.3 }}
                className="relative w-full h-full max-w-5xl max-h-[85vh]"
              >
                <img
                  src={currentItem.src}
                  alt={currentItem.title || '地瓜的照片'}
                  className="w-full h-full object-contain rounded-2xl"
                />
              </motion.div>
            )}

            {/* Media: Video */}
            {currentItem.type === 'video' && (
              <motion.div
                key={currentItem.id}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="relative w-full max-w-5xl max-h-[85vh] aspect-video rounded-2xl overflow-hidden"
              >
                <video
                  ref={videoRef}
                  src={currentItem.src}
                  className="w-full h-full object-contain bg-black rounded-2xl"
                  onClick={(e) => {
                    e.stopPropagation();
                    togglePlay();
                  }}
                  onPlay={() => setIsPlaying(true)}
                  onPause={() => setIsPlaying(false)}
                />

                {/* Custom video controls */}
                <div
                  className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/70 to-transparent"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="flex items-center gap-3">
                    {/* Play/Pause */}
                    <button
                      onClick={togglePlay}
                      className="text-white hover:text-tangerine transition-colors"
                      aria-label={isPlaying ? '暂停' : '播放'}
                    >
                      {isPlaying ? (
                        <Pause className="w-5 h-5" />
                      ) : (
                        <Play className="w-5 h-5 fill-white" />
                      )}
                    </button>

                    {/* Mute */}
                    <button
                      onClick={toggleMute}
                      className="text-white hover:text-tangerine transition-colors"
                      aria-label={isMuted ? '取消静音' : '静音'}
                    >
                      {isMuted ? (
                        <VolumeX className="w-5 h-5" />
                      ) : (
                        <Volume2 className="w-5 h-5" />
                      )}
                    </button>

                    {/* Spacer */}
                    <div className="flex-1" />

                    {/* Fullscreen */}
                    <button
                      onClick={() => videoRef.current?.requestFullscreen()}
                      className="text-white hover:text-tangerine transition-colors"
                      aria-label="全屏"
                    >
                      <Maximize2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </motion.div>
            )}
          </div>

          {/* Bottom info bar */}
          <div className="absolute bottom-0 left-0 right-0 z-20 p-4 md:p-6">
            <div className="max-w-2xl mx-auto text-center">
              {currentItem.title && (
                <p className="text-white font-heading font-semibold text-lg mb-2">
                  {currentItem.title}
                </p>
              )}
              <div className="flex items-center justify-center gap-2 flex-wrap">
                <span className="text-white/70 text-sm">
                  {formatDate(currentItem.date)}
                </span>
                {currentItem.tags.map((tag) => (
                  <span
                    key={tag}
                    className="px-2.5 py-0.5 text-xs rounded-full bg-white/15 text-white/90"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Mobile swipe hint area */}
          <div className="absolute inset-y-0 left-0 w-1/4 z-10" />
          <div className="absolute inset-y-0 right-0 w-1/4 z-10" />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
