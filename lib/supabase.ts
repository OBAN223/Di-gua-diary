import { createClient } from '@supabase/supabase-js';
import type { MediaItem } from './types';

// These will be set in .env.local — see SETUP.md
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

const STORAGE_BUCKET = 'Media';

/** Database row shape */
interface MediaRow {
  id: string;
  type: 'image' | 'video';
  storage_path: string;
  title: string | null;
  date: string;
  tags: string[];
  created_at: string;
}

/** Convert DB row → frontend MediaItem with signed URL */
function rowToMediaItem(row: MediaRow, publicUrl: string): MediaItem {
  return {
    id: row.id,
    type: row.type,
    src: publicUrl,
    thumbnail: publicUrl,
    date: row.date,
    title: row.title || undefined,
    tags: row.tags || [],
  };
}

/** Fetch all media items, newest first */
export async function fetchMediaItems(): Promise<MediaItem[]> {
  const { data, error } = await supabase
    .from('media_items')
    .select('*')
    .order('date', { ascending: false });

  if (error) {
    console.error('Fetch media error:', error);
    return [];
  }

  const rows = data as MediaRow[];

  // Get signed URLs for all items
  const items = await Promise.all(
    rows.map(async (row) => {
      const { data: urlData } = supabase.storage
        .from(STORAGE_BUCKET)
        .getPublicUrl(row.storage_path);
      return rowToMediaItem(row, urlData.publicUrl);
    })
  );

  return items;
}

/** Upload a file to Supabase Storage and insert metadata into DB */
export async function uploadMedia(
  file: File,
  metadata: {
    type: 'image' | 'video';
    title: string;
    date: string;
    tags: string[];
  }
): Promise<MediaItem | null> {
  // 1. Upload file to storage
  const fileExt = file.name.split('.').pop() || 'jpg';
  const fileName = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${fileExt}`;

  const { error: uploadError } = await supabase.storage
    .from(STORAGE_BUCKET)
    .upload(fileName, file, {
      cacheControl: '3600',
      upsert: false,
    });

  if (uploadError) {
    console.error('Upload error:', uploadError);
    return null;
  }

  // 2. Get public URL
  const { data: urlData } = supabase.storage
    .from(STORAGE_BUCKET)
    .getPublicUrl(fileName);

  // 3. Insert metadata row
  const { data: inserted, error: insertError } = await supabase
    .from('media_items')
    .insert({
      type: metadata.type,
      storage_path: fileName,
      title: metadata.title,
      date: metadata.date,
      tags: metadata.tags,
    })
    .select()
    .single();

  if (insertError) {
    console.error('Insert error:', insertError);
    // File uploaded but metadata failed — still return usable item
    return {
      id: `local-${Date.now()}`,
      type: metadata.type,
      src: urlData.publicUrl,
      thumbnail: urlData.publicUrl,
      date: metadata.date,
      title: metadata.title,
      tags: metadata.tags,
    };
  }

  const row = inserted as MediaRow;
  return rowToMediaItem(row, urlData.publicUrl);
}

/** Subscribe to real-time inserts — returns unsubscribe function */
export function subscribeToNewMedia(
  onNewItem: (item: MediaItem) => void
): () => void {
  const channel = supabase
    .channel('media-items-insert')
    .on(
      'postgres_changes',
      {
        event: 'INSERT',
        schema: 'public',
        table: 'media_items',
      },
      (payload) => {
        const row = payload.new as MediaRow;
        const { data: urlData } = supabase.storage
          .from(STORAGE_BUCKET)
          .getPublicUrl(row.storage_path);

        onNewItem(rowToMediaItem(row, urlData.publicUrl));
      }
    )
    .subscribe();

  return () => {
    supabase.removeChannel(channel);
  };
}

/** Delete a media item from Storage + Database */
export async function deleteMedia(item: MediaItem): Promise<boolean> {
  // 1. Extract storage path from URL
  const url = item.src;
  const pathMatch = url.match(/\/public\/Media\/(.+?)(\?|$)/);
  const storagePath = pathMatch
    ? decodeURIComponent(pathMatch[1])
    : url.split('/').pop();

  if (!storagePath) return false;

  // 2. Delete from Storage
  const { error: storageError } = await supabase.storage
    .from(STORAGE_BUCKET)
    .remove([storagePath]);

  if (storageError) {
    console.error('Storage delete error:', storageError);
  }

  // 3. Delete from Database
  const { error: dbError } = await supabase
    .from('media_items')
    .delete()
    .eq('id', item.id);

  if (dbError) {
    console.error('DB delete error:', dbError);
    return false;
  }

  return true;
}
