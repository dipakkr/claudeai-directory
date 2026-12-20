"use client";

import { useState } from "react";

export default function LaunchLogoImage({ src, fallback }: { src?: string | null; fallback: string }) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) return <span aria-hidden>{fallback}</span>;
  return (
    // eslint-disable-next-line @next/next/no-img-element -- maker logos and third-party favicons
    <img
      src={src}
      alt=""
      className="h-full w-full object-cover"
      loading="lazy"
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      ref={(img) => {
        if (img?.complete && !img.naturalWidth) setFailed(true);
      }}
    />
  );
}
