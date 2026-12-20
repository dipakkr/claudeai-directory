export type MediaFile = { url: string; mime: string; bytes: number; width?: number; height?: number; duration?: number; role?: string; sha256: string };
export type StudioMedia = { id: string; kind: string; alt: string; width: number; height: number; files: MediaFile[] };
export function mediaImage(asset: StudioMedia) {
  const file = asset.files.filter(file => file.mime === "image/webp").sort((a,b) => (b.width ?? 0) - (a.width ?? 0))[0];
  if (!file) throw new Error(`Missing poster: ${asset.id}`);
  return file;
}
