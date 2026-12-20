// Canvas, surface, text, secondary text, border, action, action foreground.
type Palette = [string, string, string, string, string, string, string];

export type WebsiteDesign = {
  slug: string;
  brand: string;
  original?: boolean;
  category: "Consumer tech" | "Automotive" | "E-commerce" | "Fintech" | "Productivity" | "Developer tools" | "Design tools" | "AI" | "Media" | "Fitness" | "Travel" | "Education" | "Communication";
  summary: string;
  example: string;
  light: Palette;
  dark: Palette;
  font: string;
  display: string;
  weight: number;
  radius: number;
  rules: string[];
  body: string;
  css: string;
  js: string;
};
