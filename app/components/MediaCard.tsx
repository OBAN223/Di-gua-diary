'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Expand, Play, Calendar, Trash2, X } from 'lucide-react';
import type { MediaItem } from '@/lib/types';

interface MediaCardProps {
  item: MediaItem;
  onClick: () => void;
  onDelete?: (item: MediaItem) => void;
  priority?: boolean;
}

export function MediaCard({ item, onClick, onDelete, priority = false }: MediaCardProps) {
  const [isLoaded, setIsLoaded] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  return (
    <motion.article
      className="group relative rounded-3xl overflow-hidden bg-white shadow-card cursor-pointer"
      onClick={onClick}
      whileHover={{ y: -4 }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onClick();
        }
      }}
      aria-label={`查看 ${item.title || '照片'} — ${formatDate(item.date)}`}
    >
      {/* Media container */}
      <div
        className="relative overflow-hidden bg-warm-gray-light/8"
        style={{ aspectRatio: item.aspectRatio || 4 / 3 }}
      >
        {/* Loading skeleton overlay */}
        {!isLoaded && !hasError && (
          <div className="absolute inset-0 bg-warm-gray-light/10 animate-pulse">
            <div className="absolute inset-0 flex items-center justify-center">
              <motion.span
                className="text-2xl select-none"
                animate={{ rotate: [0, 8, -8, 0], scale: [1, 1.05, 1] }}
                transition={{ duration: 1.2, repeat: Infinity }}
              >
                🐾
              </motion.span>
            </div>
          </div>
        )}

        {/* Error state */}
        {hasError && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-warm-gray-light/5 gap-2">
            <span className="text-3xl">📷</span>
            <span className="text-xs text-warm-gray-light">图片加载失败</span>
          </div>
        )}

        {/* Actual image */}
        {!hasError && (
          <img
            src={item.thumbnail || item.src}
            alt={item.title || '地瓜的照片'}
            className={`absolute inset-0 w-full h-full object-cover transition-all duration-500 group-hover:scale-105 ${
              isLoaded ? 'opacity-100' : 'opacity-0'
            }`}
            onLoad={() => setIsLoaded(true)}
            onError={() => setHasError(true)}
            loading={priority ? 'eager' : 'lazy'}
          />
        )}

        {/* Hover overlay */}
        <div
          className="absolute inset-0 bg-warm-gray/50 opacity-0 group-hover:opacity-100
                      transition-opacity duration-300 flex items-center justify-center"
        >
          <div className="flex flex-col items-center gap-2 text-white">
            {item.type === 'video' ? (
              <Play className="w-10 h-10 fill-white" />
            ) : (
              <Expand className="w-8 h-8" />
            )}
            <span className="text-xs font-medium text-white/90 flex items-center gap-1.5">
              <Calendar className="w-3 h-3" />
              {formatDate(item.date)}
            </span>
          </div>
        </div>

        {/* Delete button — appears on hover */}
        {onDelete && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              setShowConfirm(true);
            }}
            className="absolute top-3 right-3 z-20 flex items-center justify-center w-8 h-8 rounded-full bg-warm-gray/60 backdrop-blur-sm text-white opacity-0 group-hover:opacity-100 hover:bg-red-500 transition-all duration-200"
            aria-label="删除"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        )}

        {/* Video indicator badge */}
        {item.type === 'video' && (
          <span className="absolute top-3 left-3 flex items-center gap-1 px-2.5 py-1.5 bg-warm-gray/70 backdrop-blur-sm text-white text-xs font-medium rounded-full">
            <Play className="w-3 h-3 fill-white" />
            视频
          </span>
        )}

        {/* Confirm delete overlay */}
        <AnimatePresence>
          {showConfirm && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 z-30 bg-warm-gray/80 backdrop-blur-sm flex flex-col items-center justify-center gap-3"
              onClick={(e) => e.stopPropagation()}
            >
              <p className="text-white text-sm font-semibold">确定删除吗？</p>
              <div className="flex gap-2">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onDelete?.(item);
                    setShowConfirm(false);
                  }}
                  className="px-4 py-2 bg-red-500 hover:bg-red-600 text-white text-sm font-semibold rounded-xl transition-colors"
                >
                  删除
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowConfirm(false);
                  }}
                  className="px-4 py-2 bg-white/20 hover:bg-white/30 text-white text-sm font-semibold rounded-xl transition-colors"
                >
                  取消
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Card footer */}
      <div className="p-4 space-y-2.5">
        {item.title && (
          <h3 className="font-heading font-semibold text-sm text-warm-gray leading-snug line-clamp-1">
            {item.title}
          </h3>
        )}
        <div className="flex items-center justify-between">
          {/* Tags */}
          <div className="flex flex-wrap gap-1.5">
            {item.tags.slice(0, 3).map((tag) => (
              <span key={tag} className="tag-pill">
                #{tag}
              </span>
            ))}
          </div>
          {/* Date */}
          <time
            dateTime={item.date}
            className="text-xs text-warm-gray-light flex-shrink-0 ml-2"
          >
            {formatDate(item.date)}
          </time>
        </div>
      </div>
    </motion.article>
  );
}
