-- 复制全部内容到 Supabase → SQL Editor → 点 Run

CREATE TABLE IF NOT EXISTS public.media_items (
  id          UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  type        TEXT NOT NULL CHECK (type IN ('image', 'video')),
  storage_path TEXT NOT NULL,
  title       TEXT,
  date        DATE NOT NULL DEFAULT CURRENT_DATE,
  tags        TEXT[] DEFAULT '{}',
  created_at  TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_media_items_date
  ON public.media_items (date DESC);

ALTER TABLE public.media_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read media_items"
  ON public.media_items
  FOR SELECT
  USING (true);

CREATE POLICY "Anyone can insert media_items"
  ON public.media_items
  FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Anyone can delete media_items"
  ON public.media_items
  FOR DELETE
  USING (true);

ALTER PUBLICATION supabase_realtime ADD TABLE public.media_items;
