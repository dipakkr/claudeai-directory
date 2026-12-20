"use client";

import styles from "@/app/members/members.module.css";

export default function HomeMemberPortrait({ avatar, initial }: { avatar?: string; initial: string }) {
  return (
    <span aria-hidden className={`${styles.avatar} ${styles.avatarFallback}`}>
      {initial}
      {avatar && (
        // eslint-disable-next-line @next/next/no-img-element -- remote public profile photo with an initial underneath
        <img src={avatar} className={styles.avatar} alt="" width={40} height={40} decoding="async" referrerPolicy="no-referrer"
          onError={event => { event.currentTarget.hidden = true; }}
          ref={image => { if (image?.complete && !image.naturalWidth) image.hidden = true; }} />
      )}
    </span>
  );
}
