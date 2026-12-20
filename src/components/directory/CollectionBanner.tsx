import type { ReactElement, ReactNode } from "react";
import styles from "./collection-banner.module.css";

type Props = {
  title: string | ReactElement;
  description: ReactNode;
  previews?: { src: string; width: number; height: number }[];
  artwork?: ReactNode;
  children?: ReactNode;
};

export default function CollectionBanner({ title, description, previews = [], artwork, children }: Props) {
  return (
    <div className={styles.frame}>
      <header className={styles.banner}>
        <div>
          <h1>{typeof title === "string" ? <>{title} for <em>Claude.</em></> : title}</h1>
          <p>{description}</p>
          {children}
        </div>
        {artwork ?? <div aria-hidden className={styles.paper}>
          {previews.map((image) => (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img key={image.src} {...image} alt="" />
          ))}
        </div>}
      </header>
    </div>
  );
}
