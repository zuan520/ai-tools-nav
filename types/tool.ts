export type ToolCategory =
  | "AI大模型"
  | "AI聊天"
  | "AI搜索"
  | "AI写作"
  | "AI图像"
  | "AI视频"
  | "AI音频"
  | "AI设计"
  | "AI办公"
  | "AI编程"
  | "AI学习"
  | "AI智能体"
  | "Prompt指令"
  | "开源框架";

export type ToolPricing = "免费" | "免费试用" | "付费" | "开源";

export type ModelKind =
  | "通用大模型"
  | "国产大模型"
  | "开源大模型"
  | "多模态模型"
  | "代码模型";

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
