import { ChevronDown } from "lucide-react";
import { selections, sheets } from "./public-artifacts";
import styles from "./selections.module.css";

export function ArtifactPreview({ item, alignLeft = false }: { alignLeft?: boolean; item: typeof selections[number]["items"][number] }) {
  const [width, height] = sheets[item.sheet];
  return (
    <svg aria-hidden="true" viewBox={item.viewBox} preserveAspectRatio={alignLeft ? "xMinYMid slice" : "xMidYMid slice"}>
      <image href={`/explore/previews/${item.sheet}.webp`} width={width} height={height} />
    </svg>
  );
}

function Cards({ items, featured = false }: { items: typeof selections[number]["items"]; featured?: boolean }) {
  return (
    <ul className={styles.grid} data-featured={featured || undefined}>
      {items.map(item => {
        const { id, title, creator } = item;
        return (
          <li key={id}>
            <a href={`https://claude.ai/artifact/${id}`} target="_blank" rel="noopener noreferrer">
              <span className={styles.preview}>
                <ArtifactPreview item={item} />
              </span>
              <span className={styles.title}>{title}</span>
              <span className={styles.creator}><span className="sr-only">By </span>{creator}</span>
              <span className="sr-only">Open on Claude in a new tab</span>
            </a>
          </li>
        );
      })}
    </ul>
  );
}

export default function ArtifactSelections() {
  return (
    <div className={styles.selections}>
      {selections.map(({ id, title, description, items }) => (
        <section key={id} className={styles.section} aria-labelledby={id}>
          <h2 id={id}>{title}</h2>
          <p>{description}</p>
          <Cards items={items.slice(0, 3)} featured={id === "creative"} />
          {items.length > 3 && (
            <details>
              <summary>
                <span>Show all</span><span>Show less</span>
                <span className="sr-only"> {title}</span>
                <ChevronDown size={16} aria-hidden />
              </summary>
              <Cards items={items.slice(3)} />
            </details>
          )}
        </section>
      ))}
    </div>
  );
}
