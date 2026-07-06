"use client";

import { useMemo, useState } from "react";
import { ToolCard } from "@/components/ToolCard";
import { aiTools, categories, modelKinds } from "@/data/ai-tools";
import type { ToolCategory } from "@/types/tool";

type CategoryFilter = ToolCategory | "全部";

const categoryDescriptions: Record<ToolCategory, string> = {
  AI大模型: "通用、国产、开源、多模态与代码模型",
  AI聊天: "面向日常问答、陪练和移动端助手",
  AI搜索: "带引用来源的搜索、研究和资料检索",
  AI写作: "文案、长文、改写、总结和内容创作",
  AI图像: "绘画、插画、海报和模型工作流",
  AI视频: "文生视频、图生视频和视频编辑",
  AI音频: "配音、音乐、播客和声音生成",
  AI设计: "UI、海报、模板和品牌视觉设计",
  AI办公: "文档、PPT、知识库和团队协作",
  AI编程: "代码编辑、补全、测试和应用生成",
  AI学习: "语言、论文、课程和研究辅助",
  AI智能体: "Agent、RAG、工作流和机器人搭建",
  Prompt指令: "提示词模板、案例和社区灵感",
  开源框架: "本地模型、LLM 应用框架和部署工具",
};

export function ToolDirectory() {
  const [selectedCategory, setSelectedCategory] =
    useState<CategoryFilter>("全部");
  const [keyword, setKeyword] = useState("");
  const [visibleCatalogCount, setVisibleCatalogCount] = useState(60);

  const normalizedKeyword = keyword.trim().toLowerCase();

  const filteredTools = useMemo(() => {
    return aiTools.filter((tool) => {
      const matchesCategory =
        selectedCategory === "全部" || tool.category === selectedCategory;

      const searchableText = [
        tool.name,
        tool.description,
        tool.category,
        tool.pricing,
        tool.modelKind ?? "",
        tool.audience ?? "",
        ...tool.tags,
      ]
        .join(" ")
        .toLowerCase();

      const matchesKeyword =
        normalizedKeyword.length === 0 ||
        searchableText.includes(normalizedKeyword);

      return matchesCategory && matchesKeyword;
    });
  }, [normalizedKeyword, selectedCategory]);

  const featuredTools = useMemo(
    () => aiTools.filter((tool) => tool.featured).slice(0, 8),
    [],
  );

  const modelTools = useMemo(
    () => aiTools.filter((tool) => tool.category === "AI大模型"),
    [],
  );

  const resetFilters = () => {
    setSelectedCategory("全部");
    setKeyword("");
  };

  const showOverview = selectedCategory === "全部" && normalizedKeyword === "";
  const visibleCatalogTools = aiTools.slice(0, visibleCatalogCount);

  return (
    <main className="min-h-screen bg-slate-50 text-slate-950">
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-5 py-6 sm:px-6 lg:px-8">
          <header className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-3xl">
              <p className="text-sm font-semibold text-emerald-700">
                AI Tools Directory
              </p>
              <h1 className="mt-2 text-3xl font-bold text-slate-950 sm:text-4xl">
                个人 AI 工具导航页
              </h1>
              <p className="mt-3 text-base leading-7 text-slate-600">
                按发现 AI 类导航站的思路整理常用工具：先找大模型，再按写作、图像、视频、办公、编程等场景进入。
              </p>
            </div>

            <div className="grid grid-cols-3 gap-3 rounded-lg border border-slate-200 bg-slate-50 p-3 text-center">
              <Stat label="工具" value={aiTools.length} />
              <Stat label="分类" value={categories.length} />
              <Stat label="匹配" value={filteredTools.length} />
            </div>
          </header>

          <form
            className="grid gap-3 md:grid-cols-[1fr_auto] md:items-center"
            onSubmit={(event) => event.preventDefault()}
          >
            <label className="block">
              <span className="sr-only">搜索 AI 工具</span>
              <input
                type="search"
                value={keyword}
                onChange={(event) => setKeyword(event.target.value)}
                placeholder="搜索工具、大模型、标签或用途，例如：视频、DeepSeek、RAG"
                className="h-12 w-full rounded-lg border border-slate-200 bg-white px-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100"
              />
            </label>
            <button
              type="button"
              onClick={resetFilters}
              className="h-12 rounded-lg bg-slate-950 px-5 text-sm font-semibold text-white transition hover:bg-slate-800"
            >
              重置
            </button>
          </form>

          <nav
            className="flex gap-2 overflow-x-auto pb-1 lg:hidden"
            aria-label="工具分类"
          >
            {(["全部", ...categories] as CategoryFilter[]).map((category) => (
              <CategoryButton
                key={category}
                category={category}
                active={selectedCategory === category}
                onClick={() => setSelectedCategory(category)}
              />
            ))}
          </nav>
        </div>
      </section>

      <div className="mx-auto grid w-full max-w-7xl gap-6 px-5 py-6 sm:px-6 lg:grid-cols-[260px_1fr] lg:px-8">
        <aside className="hidden lg:block">
          <div className="sticky top-6 rounded-lg border border-slate-200 bg-white p-3 shadow-sm">
            <button
              type="button"
              onClick={() => setSelectedCategory("全部")}
              className={
                selectedCategory === "全部"
                  ? "mb-2 flex w-full items-center justify-between rounded-md bg-emerald-600 px-3 py-2 text-left text-sm font-semibold text-white"
                  : "mb-2 flex w-full items-center justify-between rounded-md px-3 py-2 text-left text-sm font-medium text-slate-700 hover:bg-slate-100"
              }
            >
              <span>全部工具</span>
              <span>{aiTools.length}</span>
            </button>
            <div className="space-y-1">
              {categories.map((category) => {
                const count = aiTools.filter(
                  (tool) => tool.category === category,
                ).length;
                const active = selectedCategory === category;

                return (
                  <button
                    key={category}
                    type="button"
                    onClick={() => setSelectedCategory(category)}
                    className={
                      active
                        ? "flex w-full items-center justify-between rounded-md bg-slate-950 px-3 py-2 text-left text-sm font-semibold text-white"
                        : "flex w-full items-center justify-between rounded-md px-3 py-2 text-left text-sm font-medium text-slate-700 hover:bg-slate-100"
                    }
                  >
                    <span>{category}</span>
                    <span className={active ? "text-white" : "text-slate-400"}>
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </aside>

        <section className="min-w-0">
          {showOverview ? (
            <div className="space-y-8">
              <section>
                <SectionHeader
                  title="热门推荐"
                  description="精选最常用、最值得先体验的 AI 工具。"
                  count={featuredTools.length}
                />
                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                  {featuredTools.map((tool) => (
                    <ToolCard key={tool.id} tool={tool} compact />
                  ))}
                </div>
              </section>

              <section>
                <SectionHeader
                  title="AI 大模型专区"
                  description="按模型类型快速了解通用、国产、开源、多模态和代码模型。"
                  count={modelTools.length}
                />
                <div className="mb-4 flex gap-2 overflow-x-auto pb-1">
                  {modelKinds.map((kind) => (
                    <span
                      key={kind}
                      className="shrink-0 rounded-md border border-emerald-100 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700"
                    >
                      {kind}
                    </span>
                  ))}
                </div>
                <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                  {modelTools.map((tool) => (
                    <ToolCard key={tool.id} tool={tool} />
                  ))}
                </div>
              </section>

              <section>
                <SectionHeader
                  title="按分类浏览"
                  description="每个分类保留少量代表工具，后续可以继续扩充数据。"
                  count={aiTools.length}
                />
                <div className="grid gap-4 md:grid-cols-2">
                  {categories.map((category) => {
                    const tools = aiTools
                      .filter((tool) => tool.category === category)
                      .slice(0, 3);

                    return (
                      <div
                        key={category}
                        className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm"
                      >
                        <button
                          type="button"
                          onClick={() => setSelectedCategory(category)}
                          className="mb-3 flex w-full items-start justify-between gap-3 text-left"
                        >
                          <span>
                            <span className="block text-base font-semibold text-slate-950">
                              {category}
                            </span>
                            <span className="mt-1 block text-sm text-slate-500">
                              {categoryDescriptions[category]}
                            </span>
                          </span>
                          <span className="rounded-md bg-slate-100 px-2 py-1 text-xs font-semibold text-slate-500">
                            {aiTools.filter((tool) => tool.category === category).length}
                          </span>
                        </button>
                        <div className="space-y-2">
                          {tools.map((tool) => (
                            <MiniToolRow key={tool.id} tool={tool} />
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>

              <section>
                <SectionHeader
                  title="全部收录工具"
                  description="已从发现 AI 公开页面导入工具数据，可继续加载或直接搜索定位。"
                  count={aiTools.length}
                />
                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                  {visibleCatalogTools.map((tool) => (
                    <ToolCard key={tool.id} tool={tool} compact />
                  ))}
                </div>
                {visibleCatalogCount < aiTools.length ? (
                  <div className="mt-6 flex justify-center">
                    <button
                      type="button"
                      onClick={() =>
                        setVisibleCatalogCount((count) =>
                          Math.min(count + 60, aiTools.length),
                        )
                      }
                      className="rounded-md border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-slate-300 hover:bg-slate-100"
                    >
                      加载更多工具（{visibleCatalogCount}/{aiTools.length}）
                    </button>
                  </div>
                ) : null}
              </section>
            </div>
          ) : (
            <FilteredResults
              keyword={keyword}
              selectedCategory={selectedCategory}
              filteredTools={filteredTools}
              resetFilters={resetFilters}
            />
          )}
        </section>
      </div>
    </main>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div>
      <p className="text-2xl font-bold text-slate-950">{value}</p>
      <p className="text-xs text-slate-500">{label}</p>
    </div>
  );
}

function CategoryButton({
  category,
  active,
  onClick,
}: {
  category: CategoryFilter;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={
        active
          ? "shrink-0 rounded-md bg-emerald-600 px-4 py-2 text-sm font-semibold text-white"
          : "shrink-0 rounded-md border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-600 transition hover:border-slate-300 hover:text-slate-950"
      }
      aria-pressed={active}
    >
      {category}
    </button>
  );
}

function SectionHeader({
  title,
  description,
  count,
}: {
  title: string;
  description: string;
  count: number;
}) {
  return (
    <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h2 className="text-xl font-bold text-slate-950">{title}</h2>
        <p className="mt-1 text-sm text-slate-500">{description}</p>
      </div>
      <p className="text-sm font-medium text-slate-500">{count} 个</p>
    </div>
  );
}

function MiniToolRow({ tool }: { tool: (typeof aiTools)[number] }) {
  return (
    <a
      href={tool.url}
      target="_blank"
      rel="noreferrer"
      className="flex items-center gap-3 rounded-md border border-slate-100 px-3 py-2 transition hover:border-emerald-200 hover:bg-emerald-50"
    >
      <span
        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded ${tool.accent} text-xs font-bold text-white`}
      >
        {tool.name.slice(0, 1)}
      </span>
      <span className="min-w-0">
        <span className="block truncate text-sm font-semibold text-slate-800">
          {tool.name}
        </span>
        <span className="block truncate text-xs text-slate-500">
          {tool.tags.join(" / ")}
        </span>
      </span>
    </a>
  );
}

function FilteredResults({
  keyword,
  selectedCategory,
  filteredTools,
  resetFilters,
}: {
  keyword: string;
  selectedCategory: CategoryFilter;
  filteredTools: typeof aiTools;
  resetFilters: () => void;
}) {
  const trimmedKeyword = keyword.trim();

  return (
    <section>
      <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-950">筛选结果</h2>
          <p className="mt-1 text-sm text-slate-500">
            当前显示 {filteredTools.length} 个工具
            {selectedCategory !== "全部" ? ` · ${selectedCategory}` : ""}
            {trimmedKeyword ? ` · 搜索 “${trimmedKeyword}”` : ""}
          </p>
        </div>
        <button
          type="button"
          onClick={resetFilters}
          className="w-fit rounded-md border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-100"
        >
          清空筛选
        </button>
      </div>

      {filteredTools.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filteredTools.map((tool) => (
            <ToolCard key={tool.id} tool={tool} />
          ))}
        </div>
      ) : (
        <div className="rounded-lg border border-dashed border-slate-300 bg-white px-5 py-12 text-center">
          <h3 className="text-lg font-semibold text-slate-950">
            没有找到匹配的工具
          </h3>
          <p className="mt-2 text-sm text-slate-500">
            换一个关键词，或者清空当前分类筛选。
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-5 rounded-md bg-emerald-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-700"
          >
            清空筛选
          </button>
        </div>
      )}
    </section>
  );
}
