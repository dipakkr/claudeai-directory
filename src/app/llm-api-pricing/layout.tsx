import type { Metadata } from "next";
import { shareImage } from "@/lib/seo";

const title = "LLM API Pricing: Compare Claude, GPT, Gemini and More";
const description =
  "Compare API prices for Claude Opus 5.5, Sonnet 5, GPT, Gemini, Grok and 240+ other models. Input, output and cache prices, context windows and release dates, updated regularly.";

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: "/llm-api-pricing" },
  openGraph: { images: [shareImage("/llm-api-pricing", title)], title, description, url: "/llm-api-pricing" },
  twitter: { images: [shareImage("/llm-api-pricing", title).url], card: "summary_large_image", title, description },
};

export default function PricingLayout({ children }: { children: React.ReactNode }) {
  return children;
}
