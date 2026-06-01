'use client';

import { useState, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Upload,
  ImageIcon,
  Video,
  Calendar,
  Tag,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { Loader2 } from 'lucide-react';
import type { NewMemoryForm } from '@/lib/types';

interface AddMemoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: NewMemoryForm) => Promise<void>;
}

export function AddMemoryModal({
  isOpen,
  onClose,
  onSubmit,
}: AddMemoryModalProps) {
  const [form, setForm] = useState<NewMemoryForm>({
    file: null,
    type: 'image',
    title: '',
    date: new Date().toISOString().split('T')[0],
    tags: '',
  });
  const [preview, setPreview] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const resetForm = useCallback(() => {
    setForm({
      file: null,
      type: 'image',
      title: '',
      date: new Date().toISOString().split('T')[0],
      tags: '',
    });
    setPreview(null);
  }, []);

  const handleClose = () => {
    resetForm();
    onClose();
  };

  const handleFile = useCallback((file: File) => {
    const isVideo = file.type.startsWith('video/');
    const isImage = file.type.startsWith('image/');

    if (!isVideo && !isImage) return;

    setForm((prev) => ({
      ...prev,
      file,
      type: isVideo ? 'video' : 'image',
    }));

    // Generate preview
    const reader = new FileReader();
    reader.onload = (e) => setPreview(e.target?.result as string);
    reader.readAsDataURL(file);
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragOver(false);
      const file = e.dataTransfer.files[0];
      if (file) handleFile(file);
    },
    [handleFile]
  );

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
  };

  const handleSubmit = async () => {
    if (!form.file || isUploading) return;
    setIsUploading(true);
    try {
      await onSubmit(form);
      resetForm();
      onClose();
    } catch {
      // Upload failed — keep modal open so user can retry
    } finally {
      setIsUploading(false);
    }
  };

  const isValid = form.file && form.title.trim();

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          {/* Backdrop */}
          <motion.div
            className="absolute inset-0 bg-warm-gray/60 backdrop-blur-sm"
            onClick={handleClose}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          />

          {/* Modal */}
          <motion.div
            className="relative w-full max-w-md bg-white rounded-3xl shadow-soft-lg overflow-hidden max-h-[90vh] overflow-y-auto"
            initial={{ opacity: 0, scale: 0.92, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.92, y: 20 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="sticky top-0 z-10 flex items-center justify-between px-6 py-4 bg-white/90 backdrop-blur-sm border-b border-warm-gray-light/8">
              <div className="flex items-center gap-2.5">
                <div className="flex items-center justify-center w-9 h-9 rounded-xl bg-tangerine-50">
                  <Sparkles className="w-5 h-5 text-tangerine" />
                </div>
                <div>
                  <h3 className="font-heading font-bold text-warm-gray text-lg">
                    添加新回忆
                  </h3>
                  <p className="text-xs text-warm-gray-light">
                    记录地瓜的可爱瞬间
                  </p>
                </div>
              </div>
              <button
                onClick={handleClose}
                className="flex items-center justify-center w-9 h-9 rounded-full hover:bg-warm-gray-light/8 transition-colors"
              >
                <X className="w-5 h-5 text-warm-gray-light" />
              </button>
            </div>

            {/* Body */}
            <div className="p-6 space-y-5">
              {/* File upload area */}
              <div>
                <label className="block text-sm font-semibold text-warm-gray mb-2">
                  照片 / 视频
                </label>
                {preview ? (
                  <div className="relative rounded-2xl overflow-hidden bg-warm-gray-light/5">
                    {form.type === 'video' ? (
                      <video
                        src={preview}
                        className="w-full aspect-video object-cover"
                        controls
                      />
                    ) : (
                      <img
                        src={preview}
                        alt="预览"
                        className="w-full aspect-[4/3] object-cover"
                      />
                    )}
                    <button
                      onClick={() => {
                        setPreview(null);
                        setForm((prev) => ({ ...prev, file: null }));
                      }}
                      className="absolute top-3 right-3 flex items-center justify-center w-8 h-8 rounded-full bg-warm-gray/60 backdrop-blur-sm text-white hover:bg-warm-gray/80 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <div
                    className={`relative border-2 border-dashed rounded-2xl p-8 text-center transition-colors cursor-pointer ${
                      dragOver
                        ? 'border-tangerine bg-tangerine-50/50'
                        : 'border-warm-gray-light/20 hover:border-tangerine/50 hover:bg-tangerine-50/20'
                    }`}
                    onDragOver={(e) => {
                      e.preventDefault();
                      setDragOver(true);
                    }}
                    onDragLeave={() => setDragOver(false)}
                    onDrop={handleDrop}
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*,video/*"
                      className="hidden"
                      onChange={handleFileInput}
                    />
                    <div className="flex flex-col items-center gap-3">
                      <div
                        className={`flex items-center justify-center w-14 h-14 rounded-2xl transition-colors ${
                          dragOver
                            ? 'bg-tangerine text-white'
                            : 'bg-tangerine-50 text-tangerine'
                        }`}
                      >
                        <Upload className="w-6 h-6" />
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-warm-gray">
                          拖拽文件到此处，或点击上传
                        </p>
                        <p className="text-xs text-warm-gray-light mt-1">
                          支持图片 (JPG/PNG/WebP) 和视频 (MP4/WebM)
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Type toggle */}
              <div className="flex gap-2">
                <button
                  onClick={() =>
                    setForm((prev) => ({ ...prev, type: 'image' }))
                  }
                  className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-medium transition-all ${
                    form.type === 'image'
                      ? 'bg-tangerine text-white shadow-soft'
                      : 'bg-warm-gray-light/5 text-warm-gray-light hover:bg-warm-gray-light/10'
                  }`}
                >
                  <ImageIcon className="w-4 h-4" />
                  照片
                </button>
                <button
                  onClick={() =>
                    setForm((prev) => ({ ...prev, type: 'video' }))
                  }
                  className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-medium transition-all ${
                    form.type === 'video'
                      ? 'bg-tangerine text-white shadow-soft'
                      : 'bg-warm-gray-light/5 text-warm-gray-light hover:bg-warm-gray-light/10'
                  }`}
                >
                  <Video className="w-4 h-4" />
                  视频
                </button>
              </div>

              {/* Title */}
              <div>
                <label className="block text-sm font-semibold text-warm-gray mb-2">
                  标题
                </label>
                <div className="relative">
                  <Sparkles className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-warm-gray-light/40" />
                  <input
                    type="text"
                    value={form.title}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, title: e.target.value }))
                    }
                    placeholder="比如：地瓜今天又撒娇了..."
                    maxLength={40}
                    className="w-full pl-10 pr-4 py-3 bg-cream border border-warm-gray-light/10 rounded-2xl text-sm text-warm-gray placeholder:text-warm-gray-light/40 focus:outline-none focus:border-tangerine/50 focus:ring-3 focus:ring-tangerine/10 transition-all"
                  />
                </div>
              </div>

              {/* Date */}
              <div>
                <label className="block text-sm font-semibold text-warm-gray mb-2">
                  拍摄日期
                </label>
                <div className="relative">
                  <Calendar className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-warm-gray-light/40" />
                  <input
                    type="date"
                    value={form.date}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, date: e.target.value }))
                    }
                    className="w-full pl-10 pr-4 py-3 bg-cream border border-warm-gray-light/10 rounded-2xl text-sm text-warm-gray focus:outline-none focus:border-tangerine/50 focus:ring-3 focus:ring-tangerine/10 transition-all"
                  />
                </div>
              </div>

              {/* Tags */}
              <div>
                <label className="block text-sm font-semibold text-warm-gray mb-2">
                  标签
                </label>
                <div className="relative">
                  <Tag className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-warm-gray-light/40" />
                  <input
                    type="text"
                    value={form.tags}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, tags: e.target.value }))
                    }
                    placeholder="用逗号分隔，如：撒娇, 洗澡, 公园"
                    className="w-full pl-10 pr-4 py-3 bg-cream border border-warm-gray-light/10 rounded-2xl text-sm text-warm-gray placeholder:text-warm-gray-light/40 focus:outline-none focus:border-tangerine/50 focus:ring-3 focus:ring-tangerine/10 transition-all"
                  />
                </div>
                {form.tags && (
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {form.tags
                      .split(/[,，]/)
                      .map((t) => t.trim())
                      .filter(Boolean)
                      .map((tag) => (
                        <span key={tag} className="tag-pill">
                          #{tag}
                        </span>
                      ))}
                  </div>
                )}
              </div>
            </div>

            {/* Footer */}
            <div className="sticky bottom-0 flex gap-3 px-6 py-4 bg-white/90 backdrop-blur-sm border-t border-warm-gray-light/8">
              <button
                onClick={handleClose}
                className="flex-1 py-3 text-sm font-semibold text-warm-gray-light bg-warm-gray-light/5 hover:bg-warm-gray-light/10 rounded-2xl transition-colors"
              >
                取消
              </button>
              <button
                onClick={handleSubmit}
                disabled={!isValid || isUploading}
                className={`flex-1 py-3 text-sm font-semibold rounded-2xl transition-all flex items-center justify-center gap-2 ${
                  isValid && !isUploading
                    ? 'bg-tangerine text-white hover:bg-tangerine-dark shadow-soft active:scale-[0.98]'
                    : 'bg-warm-gray-light/10 text-warm-gray-light/40 cursor-not-allowed'
                }`}
              >
                {isUploading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    上传中...
                  </>
                ) : (
                  '✨ 添加到日记'
                )}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
