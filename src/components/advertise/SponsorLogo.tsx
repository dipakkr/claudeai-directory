"use client";

// Match the campaign form on the server. Never derive artwork from the name or domain.
export function sponsorLogoUrl(value?: string | null) {
  const src = value?.trim();
  if (!src || src.length > 500 || !/^https:\/\//i.test(src)) return;
  try {
    const url = new URL(src);
    if (url.hostname && !url.username && !url.password) return src;
  } catch {
    return;
  }
}

export default function SponsorLogo({ src, fallback, className }: {
  src?: string | null;
  fallback?: `/brands/${string}`;
  className?: string;
}) {
  const logo = src?.trim() ? sponsorLogoUrl(src) : fallback;
  if (!logo) return null;
  return (
    // eslint-disable-next-line @next/next/no-img-element -- use the submitted artwork directly
    <img key={logo} src={logo} className={className} width={28} height={28} alt=""
      style={{ objectFit: "contain", flexShrink: 0 }} referrerPolicy="no-referrer"
      ref={image => {
        // An image can fail before React attaches the error handler.
        if (image?.complete && !image.naturalWidth) image.hidden = true;
      }}
      onError={event => { event.currentTarget.hidden = true; }} />
  );
}
