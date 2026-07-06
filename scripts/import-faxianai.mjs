import { writeFile } from "node:fs/promises";

const SOURCE_URL = "https://www.faxianai.com/";
const SITEMAP_URL = "https://www.faxianai.com/sitemap.txt";
const OUT_FILE = new URL("../data/faxian-tools.ts", import.meta.url);
const MAX_SITEMAP_PAGES = 3000;
const SITEMAP_CONCURRENCY = 12;

const categories = [
  "AI大模型",
  "AI聊天",
  "AI搜索",
  "AI写作",
  "AI图像",
  "AI视频",
  "AI音频",
  "AI设计",
  "AI办公",
  "AI编程",
  "AI学习",
  "AI智能体",
  "Prompt指令",
  "开源框架",
];

const accentClasses = [
  "bg-emerald-500",
  "bg-sky-500",
  "bg-indigo-500",
  "bg-fuchsia-500",
  "bg-amber-500",
  "bg-rose-500",
  "bg-cyan-600",
  "bg-violet-600",
  "bg-orange-500",
  "bg-teal-600",
  "bg-lime-600",
  "bg-pink-600",
  "bg-blue-600",
  "bg-slate-700",
];

const categoryRules = [
  ["AI大模型", /大模型|模型|deepseek|chatgpt|claude|gemini|通义|千问|文心|kimi|豆包|讯飞|智谱|minimax|moonshot|llama|qwen/i],
  ["AI聊天", /聊天|对话|助手|角色|陪伴|bot|机器人|问答/i],
  ["AI搜索", /搜索|检索|研究|答案|浏览器|搜索引擎/i],
  ["AI写作", /写作|文案|改写|论文|公文|文章|小说|剧本|总结|简历/i],
  ["AI图像", /图像|图片|绘画|绘图|抠图|修图|换脸|写真|头像|壁纸|插画|海报|logo|电商图|banana/i],
  ["AI视频", /视频|剪辑|短剧|动画|数字人|字幕|film|video/i],
  ["AI音频", /音频|音乐|配音|语音|声音|播客|歌曲|suno|audio|voice/i],
  ["AI设计", /设计|ui|ux|原型|装修|室内|figma|canva|素材|灵感/i],
  ["AI办公", /办公|office|ppt|表格|文档|会议|效率|知识库|笔记|邮件|pdf/i],
  ["AI编程", /编程|代码|程序员|开发|ide|github|copilot|cursor|v0|前端|后端|数据库/i],
  ["AI学习", /学习|教育|课程|学术|论文|翻译|语言|考试|题库|科研/i],
  ["AI智能体", /智能体|agent|工作流|自动化|rag|dify|coze|扣子/i],
  ["Prompt指令", /prompt|提示词|指令/i],
  ["开源框架", /开源|框架|本地|部署|ollama|langchain|llm/i],
];

function decodeHtml(value = "") {
  return value
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#039;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function stripTags(value = "") {
  return decodeHtml(value.replace(/<script[\s\S]*?<\/script>/gi, "").replace(/<[^>]+>/g, " "));
}

function getAttr(html, attr) {
  const match = html.match(new RegExp(`${attr}="([^"]*)"`, "i"));
  return decodeHtml(match?.[1] ?? "");
}

function slugify(value) {
  return value
    .toLowerCase()
    .replace(/https?:\/\//g, "")
    .replace(/[^a-z0-9\u4e00-\u9fa5]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
}

function inferCategory(rawCategory, name, description) {
  const text = `${rawCategory} ${name} ${description}`;
  for (const [category, rule] of categoryRules) {
    if (rule.test(text)) {
      return category;
    }
  }
  return "AI办公";
}

function inferPricing(description) {
  if (/开源|免费/i.test(description)) return "免费";
  if (/付费|收费|订阅|会员/i.test(description)) return "付费";
  return "免费试用";
}

function inferTags(category, rawCategory, description) {
  const tags = [category];
  const text = `${rawCategory} ${description}`;
  const candidates = [
    "国产",
    "开源",
    "免费",
    "图片",
    "视频",
    "搜索",
    "写作",
    "设计",
    "编程",
    "办公",
    "Prompt",
    "Agent",
    "PPT",
    "PDF",
    "音乐",
    "语音",
    "电商",
  ];

  for (const tag of candidates) {
    if (tags.length >= 3) break;
    if (new RegExp(tag, "i").test(text) && !tags.includes(tag)) {
      tags.push(tag);
    }
  }

  return tags.slice(0, 3);
}

function extractTools(html) {
  const blocks = html.split(/<div class="content-card\b/g).slice(1);
  const byName = new Map();

  for (const block of blocks) {
    const headingHtml = block.match(/<h4[^>]*class="[^"]*tab-title[^"]*"[\s\S]*?<\/h4>/i)?.[0] ?? "";
    const rawCategory = stripTags(headingHtml).replace(/^AI\s*/, "").replace(/more\+$/i, "").trim() || "AI工具";
    const articles = block.match(/<article\b[\s\S]*?<\/article>/gi) ?? [];

    for (const article of articles) {
      const linkHtml = article.match(/<a\b[^>]*class="[^"]*sites-body[^"]*"[\s\S]*?>/i)?.[0] ?? "";
      const name =
        stripTags(article.match(/<h3[^>]*class="[^"]*item-title[^"]*"[\s\S]*?<\/h3>/i)?.[0] ?? "") ||
        getAttr(linkHtml, "title");
      const detailUrl = getAttr(linkHtml, "href");
      const externalUrl = getAttr(linkHtml, "data-url") || detailUrl;
      const description =
        stripTags(article.match(/<div[^>]*class="[^"]*text-muted[^"]*"[\s\S]*?<\/div>/i)?.[0] ?? "") ||
        getAttr(article.match(/<article\b[^>]*>/i)?.[0] ?? "", "title") ||
        `${name} 是发现 AI 收录的 ${rawCategory} 工具。`;

      if (!name || !externalUrl || /编辑|more\+/i.test(name)) continue;

      const id = slugify(`${name}-${getAttr(linkHtml, "data-id") || externalUrl}`);
      const category = inferCategory(rawCategory, name, description);
      const existing = byName.get(name.toLowerCase());

      if (!existing) {
        byName.set(name.toLowerCase(), {
          id,
          name,
          description,
          category,
          url: externalUrl,
          pricing: inferPricing(description),
          tags: inferTags(category, rawCategory, description),
          accent: accentClasses[byName.size % accentClasses.length],
          featured: byName.size < 24 || /热门|TOP|大热门/i.test(rawCategory),
          rating: Number((4.2 + ((byName.size % 8) / 10)).toFixed(1)),
          audience: rawCategory,
          sourceCategory: rawCategory,
          sourceUrl: detailUrl,
        });
      }
    }
  }

  return [...byName.values()];
}

function extractDetailTool(html, pageUrl, index) {
  const title =
    stripTags(html.match(/<h1[^>]*>[\s\S]*?<\/h1>/i)?.[0] ?? "") ||
    decodeHtml(html.match(/<meta property="og:title" content="([^"]*)"/i)?.[1] ?? "") ||
    decodeHtml(html.match(/<title>([\s\S]*?)<\/title>/i)?.[1] ?? "");
  const name = title
    .replace(/[-_–|].*?发现AI.*$/i, "")
    .replace(/_发现AI.*$/i, "")
    .replace(/ - 专业AI导航网站.*$/i, "")
    .trim();
  const description =
    decodeHtml(html.match(/<meta name="description" content="([^"]*)"/i)?.[1] ?? "") ||
    decodeHtml(html.match(/<meta property="og:description" content="([^"]*)"/i)?.[1] ?? "") ||
    `${name} 是发现 AI 收录的 AI 工具。`;
  const externalUrl =
    decodeHtml(html.match(/data-url="([^"]*)"/i)?.[1] ?? "") ||
    decodeHtml(html.match(/href="(https?:\/\/(?!www\.faxianai\.com)[^"]+)"/i)?.[1] ?? "") ||
    pageUrl;
  const rawCategory =
    stripTags(html.match(/rel="category tag"[\s\S]*?<\/a>/i)?.[0] ?? "") ||
    stripTags(html.match(/<a[^>]*href="[^"]*\/ai\/[^"]*"[^>]*>[\s\S]*?<\/a>/i)?.[0] ?? "") ||
    "AI工具";

  if (!name || name.length > 80) return null;

  const category = inferCategory(rawCategory, name, description);

  return {
    id: slugify(`${name}-${pageUrl}`),
    name,
    description,
    category,
    url: externalUrl,
    pricing: inferPricing(description),
    tags: inferTags(category, rawCategory, description),
    accent: accentClasses[index % accentClasses.length],
    featured: index < 24,
    rating: Number((4.2 + ((index % 8) / 10)).toFixed(1)),
    audience: rawCategory,
    sourceCategory: rawCategory,
    sourceUrl: pageUrl,
  };
}

function renderTs(tools) {
  const header = `import type { AiTool } from "@/types/tool";\n\n`;
  const body = `export const faxianTools: AiTool[] = ${JSON.stringify(tools, null, 2)};\n`;
  return header + body;
}

const headers = {
  "user-agent": "Mozilla/5.0 (compatible; personal-ai-nav-importer/1.0)",
};

async function fetchText(url, timeoutMs = 12000) {
  const response = await fetch(url, {
    headers,
    signal: AbortSignal.timeout(timeoutMs),
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch ${url}: ${response.status}`);
  }

  return response.text();
}

const html = await fetchText(SOURCE_URL);
const tools = extractTools(html);
const existingNames = new Set(tools.map((tool) => tool.name.toLowerCase()));

try {
  const sitemapText = await fetchText(SITEMAP_URL);
  const aiPageUrls = sitemapText
    .split(/\s+/)
    .filter((url) => /^https:\/\/www\.faxianai\.com\/ai\/\d+\.html$/.test(url))
    .slice(0, MAX_SITEMAP_PAGES);

  let importedFromSitemap = 0;

  for (let offset = 0; offset < aiPageUrls.length; offset += SITEMAP_CONCURRENCY) {
    const batch = aiPageUrls.slice(offset, offset + SITEMAP_CONCURRENCY);
    const results = await Promise.allSettled(
      batch.map(async (pageUrl, batchIndex) => {
        const pageHtml = await fetchText(pageUrl, 10000);
        return extractDetailTool(pageHtml, pageUrl, tools.length + offset + batchIndex);
      }),
    );

    for (const result of results) {
      if (result.status !== "fulfilled") continue;

      const tool = result.value;
      if (!tool || existingNames.has(tool.name.toLowerCase())) continue;

      existingNames.add(tool.name.toLowerCase());
      tools.push(tool);
      importedFromSitemap += 1;
    }
  }

  console.log(`Imported ${importedFromSitemap} additional tools from sitemap pages`);
} catch (error) {
  console.warn(`Skipped sitemap import: ${error.message}`);
}

await writeFile(OUT_FILE, renderTs(tools), "utf8");
console.log(`Imported ${tools.length} tools from ${SOURCE_URL}`);
console.log(
  categories
    .map((category) => `${category}: ${tools.filter((tool) => tool.category === category).length}`)
    .join("\n"),
);
