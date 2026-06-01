-- =============================================
-- 地瓜日记 — Supabase 数据库初始化 SQL
-- 在 Supabase SQL Editor 中粘贴并运行此文件
-- =============================================

-- 1. 创建媒体元数据表
CREATE TABLE IF NOT EXISTS public.media_items (
  id          UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  type        TEXT NOT NULL CHECK (type IN ('image', 'video')),
  storage_path TEXT NOT NULL,
  title       TEXT,
  date        DATE NOT NULL DEFAULT CURRENT_DATE,
  tags        TEXT[] DEFAULT '{}',
  created_at  TIMESTAMPTZ DEFAULT now()
);

-- 2. 创建索引（按日期排序查询）
CREATE INDEX IF NOT EXISTS idx_media_items_date
  ON public.media_items (date DESC);

-- 3. 开启 Row Level Security（允许匿名读写 —— 公开日记本）
ALTER TABLE public.media_items ENABLE ROW LEVEL SECURITY;

-- 4. 允许所有人读取
CREATE POLICY "Anyone can read media_items"
  ON public.media_items
  FOR SELECT
  USING (true);

-- 5. 允许所有人插入
CREATE POLICY "Anyone can insert media_items"
  ON public.media_items
  FOR INSERT
  WITH CHECK (true);

-- 6. 开启 Supabase Realtime（实时推送）
ALTER PUBLICATION supabase_realtime ADD TABLE public.media_items;

-- =============================================
-- ⚠️ 以上 SQL 在 SQL Editor 中一次性 Run 即可
--
-- =============================================
-- 以下是 Storage 存储桶设置（在网页 Dashboard 操作）
-- =============================================
--
-- ┌─────────────────────────────────────────────────┐
-- │  步骤 A：创建 Storage Bucket（存储桶）           │
-- └─────────────────────────────────────────────────┘
--   1. 左侧菜单点击 "Storage"
--   2. 点击绿色 "New bucket" 按钮
--   3. 弹出窗口中：
--      Name:  media
--      ☑ 勾选 "Public bucket"
--      其他保持默认
--   4. 点击 "Save" ✅
--
-- ┌─────────────────────────────────────────────────┐
-- │  步骤 B：添加第 1 条策略（允许任何人看照片）     │
-- │  ⚠️ 策略需要一条一条添加，不能批量              │
-- └─────────────────────────────────────────────────┘
--   1. 在 Storage 页面，点击刚创建的 "media" 桶
--   2. 点击顶部 "Policies" 标签页
--   3. 点击 "New Policy" 按钮
--   4. 在弹出菜单中，选择（点击）这一项：
--      ★ "Give anonymous users access to a bucket"
--         （给匿名用户访问权限）
--   5. 弹出窗口确认：
--      - Allowed operation: 默认已勾选 SELECT（读取），保持不变
--      - 直接点击右下角绿色 "Save policy" 按钮 ✅
--
-- ┌─────────────────────────────────────────────────┐
-- │  步骤 C：添加第 2 条策略（允许任何人上传照片）   │
-- └─────────────────────────────────────────────────┘
--   1. 仍在 media 桶 → Policies 页面
--   2. 再次点击 "New Policy" 按钮
--   3. 在弹出菜单中，选择（点击）这一项：
--      ★ "Allow uploading to a bucket"
--         （允许上传到存储桶）
--   4. 弹出窗口：
--      - Allowed operation: 默认已勾选 INSERT（上传），保持不变
--      - 直接点击右下角绿色 "Save policy" 按钮 ✅
--
-- ┌─────────────────────────────────────────────────┐
-- │  最终检查                                        │
-- └─────────────────────────────────────────────────┘
--   media 桶 → Policies 页面应该显示 2 条策略：
--   ✅ Allow anonymous uploads to a bucket    (INSERT)
--   ✅ Give anonymous users access to a bucket (SELECT)
--
--   少任何一条都会导致上传或显示失败！
