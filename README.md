# WBTI · 野生保护羊人格测试
# WBTI · Wild-Sheep Behavioral Type Indicator

**WBTI**（Wild-Sheep Behavioral Type Indicator / 野生保护羊人格测试）是一款基于大五人格（Big Five）4+1 模型的趣味科普测验。完成 40 道题后，你会匹配到 16 种真实受胁或受保护的野生羊亚科（Caprinae）物种之一，并生成可下载的结果海报。

**WBTI** is a playful science-communication quiz built on a Big Five **4+1** model. After 40 items, you are matched to one of 16 real threatened or protected wild Caprinae species, then you can download a shareable result poster.

技术栈 / Stack: **Vite + React 18 + TypeScript + Tailwind CSS**

---

## 野生动物保护使命 / Wildlife conservation mission

本项目把人格测验做成一座可浏览的野生羊图鉴。全部 16 种人格原型都对应真实的濒危、易危、近危或受法律保护的野生羊亚科物种（**1 CR · 4 EN · 6 VU · 5 NT**），并附栖息地、分布、IUCN 红色名录状态与保护呼吁。

This project turns a personality quiz into a browsable atlas of wild sheep and goats. Every one of the 16 archetypes maps to a real threatened, vulnerable, near-threatened, or legally protected Caprinae species (**1 CR · 4 EN · 6 VU · 5 NT**), with habitat notes, range, IUCN Red List status, and a conservation callout.

目标很直接：让更多人在完成测验、分享海报的同时，认识这些山野里的珍稀生命，并支持栖息地保护、拒绝野生动物制品与非法贸易。

The goal is straightforward: while people take the quiz and share a poster, they also meet these rare mountain animals and are invited to support habitat protection and reject wildlife products and illegal trade.

本测验仅供自我探索与趣味科普，**不构成**临床心理评估、医学诊断或职业选拔依据。

This quiz is for self-exploration and science communication only. It is **not** a clinical assessment, medical diagnosis, or hiring tool.

---

## 功能 / Features

- **40 题大五人格 4+1 量表**：外向性 E、开放性 O、宜人性 A、尽责性 C 为主维，情绪敏锐度 N 为副维（`-A` 警觉 / `-C` 沉稳）
- **40-item Big Five 4+1 inventory**: Extraversion, Openness, Agreeableness, and Conscientiousness as primary axes, with Neuroticism as the fifth (alert `-A` / calm `-C`)
- **16 种野生羊人格图鉴**：栖息地插画（`public/images/*.webp`）、保护徽章、IUCN 链接与筛选
- **Atlas of 16 wild Caprinae types**: habitat illustrations (`public/images/*.webp`), conservation badges, IUCN links, and filters
- **结果海报生成**：在浏览器中绘制并下载分享图
- **Result poster generator**: draws and downloads a share card in the browser
- **品牌一键替换**：修改 `src/config/brand.ts` 后重新构建即可
- **One-file branding**: edit `src/config/brand.ts` and rebuild

### 维度编码 / Dimension codes

| 维度 Dimension | 高分 High | 低分 Low |
| --- | --- | --- |
| E 外向性 Extraversion | H 聚群 Herd | L 独行 Lone |
| O 开放性 Openness | Q 探索 Quest | R 守土 Rooted |
| A 宜人性 Agreeableness | M 温润 Mild | K 锋芒 Keen |
| C 尽责性 Conscientiousness | D 笃律 Disciplined | F 灵变 Flexible |
| N 情绪敏锐度 Neuroticism | A 警觉 Alert | C 沉稳 Calm |

主码由 H/L + Q/R + M/K + D/F 组成，例如 `HQMD`；完整结果再附加副维，例如 `HQMD-A`。

The primary code is H/L + Q/R + M/K + D/F (for example `HQMD`). The full result appends the fifth axis, for example `HQMD-A`.

### 16 种对应物种 / The 16 species

| 代码 Code | 中文名 | English name | IUCN |
| --- | --- | --- | --- |
| LQKF | 阿拉伯塔尔羊 | Arabian Tahr | EN |
| LQKD | 捻角山羊 | Markhor | NT |
| LQMF | 中华鬣羚 | Mainland / Chinese Serow | VU |
| LQMD | 喜马拉雅塔尔羊 | Himalayan Tahr | NT |
| LRKF | 矮岩羊 | Dwarf Blue Sheep | EN |
| LRKD | 北山羊 | Siberian Ibex | NT |
| LRMF | 红斑羚 | Red Goral | VU |
| LRMD | 长尾斑羚 | Long-tailed Goral | VU |
| HQKF | 努比亚羱羊 | Nubian Ibex | VU |
| HQKD | 马可波罗盘羊 | Marco Polo Sheep / Argali | NT |
| HQMF | 尼尔吉里塔尔羊 | Nilgiri Tahr | EN |
| HQMD | 瓦利亚羱羊 | Walia Ibex | CR |
| HRKF | 西高加索羱羊 | West Caucasian Tur | EN |
| HRKD | 秦岭羚牛 | Qinling Golden Takin | VU |
| HRMF | 东方盘羊（乌里亚尔羊） | Urial | VU |
| HRMD | 亚洲摩弗伦羊 | Asian Mouflon | NT |

插画文件名与主码一致：`public/images/<CODE>.webp`。

Illustration filenames match the primary code: `public/images/<CODE>.webp`.

---

## 本地开发 / Local development

需要 Node.js 18+（推荐 20 或 22）与 npm。

Requires Node.js 18+ (20 or 22 recommended) and npm.

```bash
npm install
npm run dev
```

开发服务器默认地址 / Dev server: [http://localhost:8765](http://localhost:8765)

## 生产构建 / Production build

```bash
npm run build
npm run preview
```

`npm run build` 会先执行 `tsc -b` 做 TypeScript 检查，再由 Vite 输出静态文件到 `dist/`。

`npm run build` type-checks with `tsc -b`, then Vite writes a static site to `dist/`.

本地预览构建结果 / Preview the production build locally:

```bash
npm run preview
# 或 / or
python3 -m http.server 8765 --directory dist
```

`vite.config.ts` 使用 `base: './'`，因此 `dist/` 可用相对路径部署到任意静态托管的子目录。

`vite.config.ts` sets `base: './'`, so `dist/` can be hosted from a subdirectory on any static host using relative asset paths.

---

## 静态部署 / Static deployment

本应用是纯前端静态站点，构建产物为 `dist/`。无需后端服务。

This is a static front-end app. The deployable artifact is `dist/`. No backend is required.

### GitHub Pages

1. 推送本仓库后，在 GitHub 仓库 **Settings → Pages** 中选择部署源。
2. 推荐用 GitHub Actions 发布 `dist/`：
   - Build command: `npm ci && npm run build`
   - Publish directory: `dist`
3. 若使用项目站点（`https://<user>.github.io/WBTI/`），当前 `base: './'` 已能正确加载 JS、CSS 与 `images/*.webp`。
4. 也可把 `dist/` 内容推到 `gh-pages` 分支，再把 Pages 源设为该分支根目录。

1. After pushing this repo, open **Settings → Pages** and choose a deploy source.
2. GitHub Actions publishing `dist/` is the recommended path:
   - Build command: `npm ci && npm run build`
   - Publish directory: `dist`
3. For a project site (`https://<user>.github.io/WBTI/`), the current `base: './'` already loads JS, CSS, and `images/*.webp` correctly.
4. You can also push the contents of `dist/` to a `gh-pages` branch and serve Pages from that branch root.

### Vercel

1. 导入 GitHub 仓库 `QingNagi/WBTI`。
2. Framework Preset 选 **Vite**。
3. Build Command: `npm run build`
4. Output Directory: `dist`
5. Install Command: `npm install`（或 `npm ci`）
6. 部署后即可通过 Vercel 提供的域名访问。

1. Import the GitHub repo `QingNagi/WBTI`.
2. Set Framework Preset to **Vite**.
3. Build Command: `npm run build`
4. Output Directory: `dist`
5. Install Command: `npm install` (or `npm ci`)
6. After deploy, open the Vercel URL.

### Cloudflare Pages

1. 在 Cloudflare Pages 连接本仓库。
2. Framework preset: **Vite** 或 **None**。
3. Build command: `npm run build`
4. Build output directory: `dist`
5. Node.js 版本建议 20 或 22。
6. 保存并部署；之后每次推送到默认分支都会自动构建。

1. Connect this repository in Cloudflare Pages.
2. Framework preset: **Vite** or **None**.
3. Build command: `npm run build`
4. Build output directory: `dist`
5. Use Node.js 20 or 22.
6. Save and deploy. Later pushes to the default branch rebuild automatically.

---

## 项目结构 / Project layout

```text
.
├── index.html
├── package.json
├── vite.config.ts
├── tailwind.config.js
├── public/
│   └── images/          # 16 张栖息地 WebP 插画 / 16 habitat WebP illustrations
├── src/
│   ├── App.tsx
│   ├── config/brand.ts  # 品牌文案 / branding copy
│   ├── data/
│   │   ├── questionnaire.json   # 40 题量表 / 40-item inventory
│   │   └── sheep_types_16.json  # 16 种物种档案 / 16 species profiles
│   ├── components/      # 测验、结果、图鉴 / quiz, result, atlas
│   └── utils/
│       ├── scoring.ts   # 计分与保护徽章 / scoring and badges
│       └── poster.ts    # 结果海报 / result poster
└── dist/                # 构建输出（不入库） / build output (gitignored)
```

---

## 许可与数据说明 / License and data notes

量表结构参考公有领域大五人格研究框架（IPIP / Big Five），并与羊亚科行为生态学隐喻结合。物种保护信息用于科普展示，请以 IUCN 红色名录与各国主管部门的最新名录为准。

The inventory structure follows public-domain Big Five research (IPIP / Big Five), combined with Caprinae behavioral-ecology metaphors. Conservation facts are for science communication; treat the IUCN Red List and official national lists as the authoritative sources.
