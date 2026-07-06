# AI 工具导航页设计文档

## 1. 项目定位

本项目是一个个人 AI 工具导航页，用于收录、分类、搜索和浏览 AI 工具。当前版本不接后端，所有工具数据都在前端静态文件中维护，适合部署到 Vercel、EdgeOne Pages、静态服务器或对象存储。

线上目标：

- 电脑和手机都能访问。
- 按分类快速浏览 AI 工具。
- 支持关键词搜索。
- 支持静态部署，降低运维成本。
- 后续可以升级收藏、后台管理、自动采集和数据库。

## 2. 技术栈

- Next.js 16 App Router
- React 19
- TypeScript
- Tailwind CSS 4
- 静态导出：`output: "export"`

关键命令：

```bash
npm install
npm run dev
npm run lint
npm run build
```

构建后会生成：

```text
out/
```

`out/` 可以直接部署为静态网站。

## 3. 目录结构

```text
app/
  layout.tsx        页面元信息和根布局
  page.tsx          首页入口，渲染 ToolDirectory
  globals.css       全局样式和 Tailwind 引入

components/
  ToolDirectory.tsx 首页主体，负责搜索、分类筛选、分区展示
  ToolCard.tsx      单个 AI 工具卡片

data/
  ai-tools.ts       手工精选数据 + 导入数据合并入口
  faxian-tools.ts   从发现 AI 公开页面导入的工具数据

types/
  tool.ts           AI 工具类型、分类类型、价格类型

scripts/
  import-faxianai.mjs  从发现 AI 公开页面和 sitemap 导入工具数据

public/
  静态资源

docs/
  PROJECT_DESIGN.md 项目设计文档
```

## 4. 数据模型

核心类型在 `types/tool.ts`：

```ts
export type AiTool = {
  id: string;
  name: string;
  description: string;
  category: ToolCategory;
  url: string;
  pricing: ToolPricing;
  tags: string[];
  accent: string;
  featured?: boolean;
  modelKind?: ModelKind;
  rating?: number;
  audience?: string;
  sourceCategory?: string;
  sourceUrl?: string;
};
```

字段说明：

- `id`：工具唯一 ID。
- `name`：工具名称。
- `description`：工具简介。
- `category`：一级分类。
- `url`：访问地址。
- `pricing`：免费、免费试用、付费、开源。
- `tags`：搜索和展示用标签。
- `accent`：卡片图标背景色。
- `featured`：是否进入热门推荐。
- `modelKind`：大模型类型。
- `rating`：展示评分。
- `audience`：适用人群或来源栏目。
- `sourceCategory`：导入来源分类。
- `sourceUrl`：来源详情页。

## 5. 分类体系

当前分类：

- AI大模型
- AI聊天
- AI搜索
- AI写作
- AI图像
- AI视频
- AI音频
- AI设计
- AI办公
- AI编程
- AI学习
- AI智能体
- Prompt指令
- 开源框架

大模型子类型：

- 通用大模型
- 国产大模型
- 开源大模型
- 多模态模型
- 代码模型

## 6. 首页信息架构

首页由 `components/ToolDirectory.tsx` 负责，包含：

1. 顶部标题区
   - 网站名称
   - 简介
   - 工具数量、分类数量、匹配数量

2. 搜索区
   - 输入关键词后即时筛选
   - 搜索字段包含名称、描述、分类、价格、标签、模型类型、适用人群

3. 分类导航
   - 手机端：横向滚动分类按钮
   - 电脑端：左侧 sticky 分类侧栏

4. 默认首页内容
   - 热门推荐
   - AI 大模型专区
   - 按分类浏览
   - 全部收录工具

5. 筛选结果页
   - 当用户选择分类或输入关键词时显示结果
   - 无结果时显示空状态和清空筛选按钮

## 7. 数据导入流程

导入脚本：

```bash
node scripts/import-faxianai.mjs
```

脚本作用：

- 抓取发现 AI 首页公开 HTML。
- 抽取页面中工具卡片。
- 读取 `sitemap.txt` 中的 `/ai/*.html` 页面。
- 批量提取工具名称、简介、外链、来源分类。
- 根据关键词推断本项目分类。
- 输出到 `data/faxian-tools.ts`。

当前导入规模：

- 发现 AI 导入数据约 3000 条。
- 与本项目精选数据合并后约 3029 条。

注意事项：

- 导入脚本依赖目标站点公开 HTML 结构。
- 如果对方站点结构调整，脚本选择器可能需要更新。
- 不建议在用户访问时实时抓取，当前模式是离线导入后静态发布。

## 8. 部署设计

当前项目支持静态导出：

```ts
// next.config.ts
const nextConfig = {
  output: "export",
};
```

推荐部署方式：

1. Vercel
   - 最适合 Next.js。
   - 海外访问方便。
   - 国内访问可能不稳定。

2. EdgeOne Pages
   - 更适合国内访问。
   - 建议使用 Git 仓库部署或绑定正式域名。
   - 临时预览链接可能出现 401 或访问限制。

3. 静态服务器
   - 运行 `npm run build`。
   - 上传 `out/` 目录。
   - Nginx 指向 `out/index.html`。

EdgeOne Drop 上传建议：

- 不要只上传 zip 文件本身。
- 优先上传 `out/` 或精简后的 `out-upload/` 目录内容。
- 如果手机出现 `401 UNAUTHORIZED`，通常是预览链接权限问题，需要绑定正式域名。

## 9. 当前已知问题

1. 数据量偏大
   - 当前约 3000 条工具数据直接进入前端包。
   - 首屏 HTML 和 JS 都比较重。
   - 构建时间和手机解析时间会增加。

2. 中文编码显示
   - 源码是 UTF-8。
   - Windows PowerShell 有时会把中文显示成乱码。
   - 浏览器中应以 UTF-8 正常显示。

3. EdgeOne 临时链接权限
   - `edgeone.dev` 预览链接可能不是永久公开入口。
   - 电脑能打开、手机 401，多半是预览权限或登录态问题。
   - 推荐绑定自有域名。

## 10. 后续迭代建议

### 第一阶段：体验优化

- 增加收藏功能，使用 `localStorage`。
- 增加“只看收藏”筛选。
- 增加工具详情弹窗。
- 优化手机端分类导航。
- 增加回到顶部按钮。

### 第二阶段：性能优化

- 将工具数据拆分为 JSON 文件。
- 首页只加载热门和分类摘要。
- 搜索时再按需加载完整数据。
- 使用分页或虚拟列表展示全部工具。
- 对 `data/faxian-tools.ts` 做分片。

### 第三阶段：内容管理

- 增加后台管理页面。
- 数据迁移到数据库，例如 Supabase、SQLite、MySQL。
- 支持新增、编辑、下架工具。
- 增加审核状态和来源记录。

### 第四阶段：自动更新

- 将 `scripts/import-faxianai.mjs` 接入定时任务。
- 生成导入日志。
- 增加重复检测和失效链接检测。
- 支持多来源采集。

### 第五阶段：产品化

- 绑定正式域名。
- 增加 SEO 页面和站点地图。
- 增加工具详情页。
- 增加排行榜。
- 增加用户提交入口。
- 增加访问统计。

## 11. 常见维护任务

更新发现 AI 数据：

```bash
node scripts/import-faxianai.mjs
npm run lint
npm run build
git add data/faxian-tools.ts
git commit -m "Update imported AI tools"
git push
```

新增手工精选工具：

1. 打开 `data/ai-tools.ts`。
2. 在 `curatedTools` 中追加工具。
3. 确保 `category` 属于 `ToolCategory`。
4. 运行：

```bash
npm run lint
npm run build
```

生成静态发布目录：

```bash
npm run build
```

产物目录：

```text
out/
```

## 12. 交接说明

本项目当前适合继续以“静态站点 + GitHub + 国内静态托管”的方式维护。

如果后续要做成长期产品，建议优先做两件事：

1. 将 3000+ 条工具数据从前端包中拆出去，降低首屏压力。
2. 绑定正式域名，避免 EdgeOne 预览链接权限问题。
