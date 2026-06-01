# 宠物日记网站 — 完整构建指南

> 以「地瓜的柔软日常」为例，从零搭建一个支持云端同步、多设备实时共享的宠物照片日记网站。

---

## 一、技术栈

| 层级 | 选型 |
|------|------|
| 框架 | Next.js 14 (App Router) |
| 样式 | Tailwind CSS 3 |
| 动画 | Framer Motion 11 |
| 图标 | Lucide React |
| 字体 | Nunito（标题）+ Inter（正文），next/font/google |
| 数据库 | Supabase PostgreSQL（免费） |
| 文件存储 | Supabase Storage（免费 1GB） |
| 实时推送 | Supabase Realtime（WebSocket） |
| 离线缓存 | IndexedDB（浏览器本地） |
| 内网穿透 | serveo.net（SSH 隧道，免费） |

---

## 二、目录结构

```
pet-website/
├── app/
│   ├── globals.css              # 全局样式 + masonry/tag-pill/lightbox 组件层
│   ├── layout.tsx               # 根布局：字体加载 + SEO metadata
│   ├── page.tsx                 # 首页：Hero + Gallery + Profile + Footer
│   └── components/
│       ├── HeroSection.tsx      # 全屏 Hero（图片背景 + 名字 + slogan + CTA）
│       ├── MediaGallery.tsx     # 瀑布流画廊（loading/empty/content 三态）
│       ├── MediaCard.tsx        # 单张卡片（hover 放大 + 遮罩 + 删除按钮）
│       ├── Lightbox.tsx         # 全屏查看器（图片/视频切换 + 键盘导航）
│       ├── PetProfile.tsx       # 侧边栏档案卡（年龄/体重/性格/统计）
│       ├── AddMemoryModal.tsx   # 上传弹窗（拖拽/预览/标签/压缩）
│       ├── ScrollReveal.tsx     # 滚动淡入动画包装器（useInView）
│       ├── Skeleton.tsx         # 骨架屏（shimmer + paw 动画）
│       └── Footer.tsx           # 页脚
├── lib/
│   ├── types.ts                 # TypeScript 类型定义
│   ├── data.ts                  # 默认示例数据（pet info + media items）
│   ├── supabase.ts              # Supabase 客户端 + CRUD + 实时订阅
│   ├── storage.ts               # IndexedDB 封装（离线后备方案）
│   └── compress.ts              # 客户端图片压缩（canvas）
├── supabase-schema.sql          # 数据库建表 SQL（含详细注释）
├── run-me-first.sql             # 纯 SQL（可直接复制粘贴运行）
├── .env.local                   # Supabase 密钥配置
├── tailwind.config.ts           # 自定义颜色/字体/阴影/动画
├── next.config.js               # CORS + remotePatterns
└── package.json
```

---

## 三、从零搭建流程

### 第 1 步：创建 Next.js 项目 + 安装依赖

```bash
npx create-next-app@14 pet-website --typescript --tailwind --eslint --app --src-dir=false
cd pet-website
npm install framer-motion lucide-react @supabase/supabase-js
```

### 第 2 步：配置 Tailwind 主题

`tailwind.config.ts` 中添加自定义颜色（cream `#FDFBF7`、warm-gray `#332E2C`、tangerine `#FF8C42`）、字体（Nunito + Inter）、阴影（soft/soft-lg/card）、关键帧动画（paw-spin、float）。

### 第 3 步：编写组件

按复杂度从低到高：`ScrollReveal` → `Skeleton` → `Footer` → `MediaCard` → `PetProfile` → `HeroSection` → `Lightbox` → `AddMemoryModal` → `MediaGallery` → `page.tsx`。

### 第 4 步：本地持久化（IndexedDB）

创建 `lib/storage.ts`，封装 `loadMediaItems` / `saveMediaItem` / `saveMediaItems` / `deleteMediaItem`。页面加载时优先 IndexedDB，首次访问自动写入默认数据。

### 第 5 步：Supabase 云端同步

1. [supabase.com](https://supabase.com) 注册 → 创建项目 → 选亚洲区域（新加坡）
2. SQL Editor 中运行 `run-me-first.sql`（建表 + 索引 + RLS 策略）
3. Storage → 创建桶 `Media`（注意大小写！） → 勾选 Public bucket
4. 桶的 Policies → 添加 3 条策略：SELECT / INSERT / DELETE
5. 复制 Project URL 和 anon key 到 `.env.local`

### 第 6 步：公网访问

```bash
# 绑定所有网络接口
npx next dev -H 0.0.0.0 -p 3000

# 内网穿透（serveo.net）
ssh -R 80:localhost:3000 serveo.net
# 输出：https://xxxxx.serveousercontent.com
```

### 第 7 步：性能优化

- 客户端压缩：`lib/compress.ts`，上传前用 canvas 缩到 1200px + JPEG 75%
- 避免 Next.js Image 优化层：用原生 `<img>` 替代 `<Image>` 加载外部图片
- 瀑布流用 CSS columns 实现，零 JS 开销

---

## 四、关键踩坑记录

### 🐛 坑 1：Supabase Storage 桶名大小写

**现象**：上传成功但返回 `Bucket not found`。
**原因**：Supabase Dashboard 创建的桶名是 `Media`（首字母大写），代码中写的是 `media`（全小写）。
**教训**：桶名区分大小写，创建后用 API 验证。

### 🐛 坑 2：忘记建 Storage 存储桶

**现象**：云端同步标志亮了但上传失败。
**原因**：SQL 只能建数据库表，Storage 桶必须在 Dashboard 手动创建。
**教训**：数据库和存储是两套独立系统，都需要配置。

### 🐛 坑 3：缺少 DELETE 策略

**现象**：删除图片后刷新又出现，其他设备显示加载失败。
**原因**：SQL 中只建了 SELECT 和 INSERT 策略，没有 DELETE。Storage 文件删了但数据库记录删不掉。
**教训**：RLS 策略要覆盖完整 CRUD：SELECT + INSERT + UPDATE + DELETE，漏一个就出 bug。

### 🐛 坑 4：Next.js Image 组件加载外部图片失败

**现象**：Supabase 图片 URL 直接访问正常，但页面中显示加载失败。
**原因**：`next/image` 对外部域名需要 `remotePatterns` 配置，且优化代理层可能影响加载。
**教训**：简单场景直接用原生 `<img>` 标签，省去配置和排查成本。

### 🐛 坑 5：端口残留导致新代码不生效

**现象**：修改代码后刷新页面没变化。
**原因**：多个 node 进程占用 3000 端口，旧代码仍在运行。
**教训**：用 `npx kill-port 3000` 确保彻底杀死再重启。

### 🐛 坑 6：serveo 每次重启 URL 变化

**现象**：公网地址每次都不一样。
**原因**：免费隧道服务不保留域名。
**教训**：长期使用建议部署到 Vercel（免费、固定域名、自动 HTTPS）。

### 🐛 坑 7：Storage 策略模板名称可能不存在

**现象**：Dashboard 中找不到 "Give anonymous users access to a bucket" 选项。
**原因**：Supabase UI 版本更新后模板名称变化。
**教训**：提供后备方案——手动创建自定义策略，填入 `true` 即可。

---

## 五、Supabase 完整配置清单

| 项目 | 配置内容 | 位置 |
|------|----------|------|
| 数据库表 | `media_items` (id, type, storage_path, title, date, tags, created_at) | SQL Editor |
| RLS 策略 | SELECT / INSERT / DELETE 全部 `USING (true)` | SQL Editor |
| Realtime | `ALTER PUBLICATION supabase_realtime ADD TABLE media_items` | SQL Editor |
| Storage 桶 | `Media`，勾选 Public bucket | Storage → New bucket |
| Storage 策略 | SELECT（读取）+ INSERT（上传） | Storage → Policies |
| 环境变量 | `NEXT_PUBLIC_SUPABASE_URL` + `NEXT_PUBLIC_SUPABASE_ANON_KEY` | .env.local |

---

## 六、部署到生产环境

### Vercel（推荐）

```bash
# 1. 推送到 GitHub
git init && git add . && git commit -m "init"
gh repo create digua-diary --public --push

# 2. 在 vercel.com 导入仓库
# 3. 环境变量中填入 SUPABASE_URL 和 SUPABASE_ANON_KEY
# 4. 部署完成 → 获得 https://digua-diary.vercel.app
```

优点：自动 HTTPS、全球 CDN、固定域名、推送即部署、免费。

---

## 七、数据流架构

```
┌──────────────┐    上传     ┌─────────────────────┐
│   任意设备    │ ──────────→ │  Supabase Storage    │
│  (手机/电脑)  │            │  (文件存储)           │
│              │ ←─ 读取 ── │                      │
└──────────────┘            └─────────────────────┘
                                    │
                              ┌─────▼──────┐
                              │  Supabase   │
                              │  Database   │ ← 元数据（id, 路径, 标题, 标签, 日期）
                              └─────┬──────┘
                                    │
                              ┌─────▼──────┐
                              │  Realtime   │ ← WebSocket 推送（INSERT 事件）
                              │  (WebSocket)│
                              └─────┬──────┘
                                    │
         ┌──────────────────────────┼──────────────────────────┐
         ▼                          ▼                          ▼
   ┌──────────┐             ┌──────────┐             ┌──────────┐
   │  用户 A   │             │  用户 B   │             │  用户 C   │
   │  实时更新  │             │  实时更新  │             │  实时更新  │
   └──────────┘             └──────────┘             └──────────┘
```

离线模式（Supabase 未配置时）：IndexedDB 本地存储，单设备使用。

---

## 八、可复用的设计模式

- **瀑布流**：`masonry-grid` CSS 类（`columns + break-inside: avoid`）
- **淡入动画**：`ScrollReveal` 组件（`useInView` + `framer-motion`）
- **加载态**：骨架屏 + shimmer + paw 旋转动画
- **Modal**：`AnimatePresence` + backdrop blur + spring 动画
- **Lightbox**：全屏毛玻璃 + 键盘导航 + 视频控件
- **实时同步**：Supabase Realtime channel + 去重逻辑
- **离线回退**：云端失败 → IndexedDB，云端恢复 → 自动切换
- **图片优化**：上传前 canvas 压缩，1200px 宽 + JPEG 75%
