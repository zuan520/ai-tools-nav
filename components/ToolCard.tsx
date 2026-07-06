import type { AiTool } from "@/types/tool";

type ToolCardProps = {
  tool: AiTool;
  compact?: boolean;
};

export function ToolCard({ tool, compact = false }: ToolCardProps) {
  return (
    <article className="flex h-full flex-col rounded-lg border border-slate-200 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:border-emerald-200 hover:shadow-md">
      <div className="mb-3 flex items-start justify-between gap-3">
        <div className="flex min-w-0 flex-1 items-start gap-3">
          <div
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-md ${tool.accent} text-sm font-bold text-white`}
            aria-hidden="true"
          >
            {tool.name.slice(0, 1)}
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="break-words text-base font-semibold leading-6 text-slate-950">
                {tool.name}
              </h3>
              {tool.featured ? (
                <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-700">
                  HOT
                </span>
              ) : null}
            </div>
            <p className="text-xs text-slate-500">{tool.category}</p>
          </div>
        </div>
        <span className="shrink-0 rounded-md border border-slate-200 px-2 py-1 text-xs font-medium text-slate-600">
          {tool.pricing}
        </span>
      </div>

      <p className={`flex-1 text-sm leading-6 text-slate-600 ${compact ? "line-clamp-3" : ""}`}>
        {tool.description}
      </p>

      <div className="mt-4 flex flex-wrap gap-2">
        {tool.modelKind ? (
          <span className="rounded-md bg-emerald-50 px-2 py-1 text-xs font-medium text-emerald-700">
            {tool.modelKind}
          </span>
        ) : null}
        {tool.tags.slice(0, compact ? 2 : 3).map((tag) => (
          <span
            key={tag}
            className="rounded-md bg-slate-100 px-2 py-1 text-xs font-medium text-slate-600"
          >
            {tag}
          </span>
        ))}
      </div>

      <div className="mt-4 flex items-center justify-between gap-3 border-t border-slate-100 pt-3">
        <div className="min-w-0 text-xs text-slate-500">
          <span className="font-semibold text-slate-700">
            {tool.rating?.toFixed(1) ?? "4.5"}
          </span>
          <span className="mx-1">/</span>
          <span className="line-clamp-1">{tool.audience ?? "AI 工具"}</span>
        </div>
        <a
          href={tool.url}
          target="_blank"
          rel="noreferrer"
          className="shrink-0 rounded-md bg-slate-950 px-3 py-2 text-sm font-medium text-white transition hover:bg-slate-800"
        >
          访问
        </a>
      </div>
    </article>
  );
}
