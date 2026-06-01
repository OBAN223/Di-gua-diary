'use client';

import { useState, useCallback, useEffect, useRef } from 'react';
import { HeroSection } from './components/HeroSection';
import { MediaGallery } from './components/MediaGallery';
import { PetProfile } from './components/PetProfile';
import { Footer } from './components/Footer';
import { AddMemoryModal } from './components/AddMemoryModal';
import { Plus } from 'lucide-react';
import { petInfo, mediaItems as defaultMediaItems } from '@/lib/data';
import { loadMediaItems, saveMediaItem, saveMediaItems } from '@/lib/storage';
import { fetchMediaItems, uploadMedia, subscribeToNewMedia, deleteMedia } from '@/lib/supabase';
import { compressImage } from '@/lib/compress';
import type { MediaItem, NewMemoryForm } from '@/lib/types';

/** Is Supabase configured? */
function isSupabaseConfigured(): boolean {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  return !!(url && url !== 'https://your-project-id.supabase.co');
}

export default function HomePage() {
  const [mediaItems, setMediaItems] = useState<MediaItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [useCloud, setUseCloud] = useState(false);
  const unsubscribeRef = useRef<(() => void) | null>(null);

  // ── Load data on mount ──
  useEffect(() => {
    (async () => {
      const cloudReady = isSupabaseConfigured();
      setUseCloud(cloudReady);

      if (cloudReady) {
        // PRIMARY: Load from Supabase (shared across all devices)
        const cloudItems = await fetchMediaItems();
        if (cloudItems.length > 0) {
          setMediaItems(cloudItems);
        } else {
          // Supabase is empty — seed with defaults
          setMediaItems(defaultMediaItems);
          for (const item of defaultMediaItems) {
            // We can't upload default placeholder SVGs to Supabase,
            // so just show them locally; user uploads will sync going forward
          }
        }
      } else {
        // FALLBACK: Load from IndexedDB (single-device persistence)
        const saved = await loadMediaItems();
        if (saved.length > 0) {
          setMediaItems(saved);
        } else {
          setMediaItems(defaultMediaItems);
          saveMediaItems(defaultMediaItems);
        }
      }

      setTimeout(() => setIsLoading(false), 800);
    })();

    // ── Cleanup realtime subscription ──
    return () => {
      if (unsubscribeRef.current) unsubscribeRef.current();
    };
  }, []);

  // ── Subscribe to real-time updates from Supabase ──
  useEffect(() => {
    if (!isSupabaseConfigured()) return;

    const unsubscribe = subscribeToNewMedia((newItem) => {
      setMediaItems((prev) => {
        // Avoid duplicates (in case we also added locally)
        if (prev.find((item) => item.id === newItem.id)) return prev;
        return [newItem, ...prev];
      });
    });

    unsubscribeRef.current = unsubscribe;
    return () => unsubscribe();
  }, []);

  // ── Handle new memory upload ──
  const handleAddMemory = useCallback(
    async (data: NewMemoryForm) => {
      if (!data.file) return;

      const cloudReady = isSupabaseConfigured();

      if (cloudReady) {
        // Compress image before upload for fast loading
        const compressedFile = await compressImage(data.file);

        // PRIMARY: Upload to Supabase (→ realtime pushes to all clients)
        const result = await uploadMedia(compressedFile, {
          type: data.type,
          title: data.title,
          date: data.date,
          tags: data.tags.split(/[,，]/).map((t) => t.trim()).filter(Boolean),
        });

        if (result) {
          // Also save to IndexedDB as local cache
          saveMediaItem(result);
          // UI updates via realtime subscription (or optimistic below)
          setMediaItems((prev) => {
            if (prev.find((item) => item.id === result.id)) return prev;
            return [result, ...prev];
          });
        }
      } else {
        // FALLBACK: local data URL → IndexedDB only
        const reader = new FileReader();
        reader.onload = (e) => {
          const dataUrl = e.target?.result as string;
          const newItem: MediaItem = {
            id: `local-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
            type: data.type,
            src: dataUrl,
            thumbnail: dataUrl,
            date: data.date,
            title: data.title,
            tags: data.tags
              .split(/[,，]/)
              .map((t) => t.trim())
              .filter(Boolean),
            aspectRatio: data.type === 'video' ? 16 / 9 : undefined,
          };

          setMediaItems((prev) => [newItem, ...prev]);
          saveMediaItem(newItem);
        };
        reader.readAsDataURL(data.file);
      }
    },
    []
  );

  // ── Handle delete ──
  const handleDelete = useCallback(
    async (item: MediaItem) => {
      // Remove from UI immediately
      setMediaItems((prev) => prev.filter((m) => m.id !== item.id));

      if (isSupabaseConfigured()) {
        // Delete from Supabase (Storage + DB)
        await deleteMedia(item);
      } else {
        // Delete from IndexedDB
        const { deleteMediaItem } = await import('@/lib/storage');
        await deleteMediaItem(item.id);
      }
    },
    []
  );

  return (
    <main>
      <HeroSection pet={petInfo} />

      {/* Cloud sync indicator */}
      {useCloud && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4">
          <div className="flex items-center gap-2 text-xs text-green-600 bg-green-50 rounded-xl px-3 py-2 w-fit">
            <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
            云端同步已开启 — 所有设备实时共享
          </div>
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-20">
        <div className="lg:grid lg:grid-cols-[1fr_320px] lg:gap-12 xl:grid-cols-[1fr_360px] xl:gap-16">
          <section>
            <MediaGallery
              items={mediaItems}
              isLoading={isLoading}
              onAddClick={() => setModalOpen(true)}
              onDelete={handleDelete}
            />
          </section>

          <aside className="mt-16 lg:mt-0">
            <div className="lg:sticky lg:top-8">
              <PetProfile pet={petInfo} />
            </div>
          </aside>
        </div>
      </div>

      {/* Mobile floating action button */}
      <button
        onClick={() => setModalOpen(true)}
        className="sm:hidden fixed bottom-6 right-6 z-40 flex items-center justify-center w-14 h-14 bg-tangerine hover:bg-tangerine-dark text-white rounded-2xl shadow-soft-lg hover:shadow-xl transition-all duration-300 active:scale-95"
        aria-label="添加回忆"
      >
        <Plus className="w-7 h-7" />
      </button>

      <AddMemoryModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSubmit={handleAddMemory}
      />

      <Footer />
    </main>
  );
}
