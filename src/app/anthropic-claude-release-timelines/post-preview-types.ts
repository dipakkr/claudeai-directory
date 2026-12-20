export interface PostPreview {
  id: string;
  name: string;
  account: string;
  avatar?: string;
  verified: boolean;
  text: string;
  media?: { type: "photo" | "video"; image: string; video?: string; alt: string };
}
