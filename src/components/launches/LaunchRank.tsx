import styles from "./launch-rank.module.css";

export function LaunchRank({ place, className }: { place: number; className: string }) {
  return (
    <span className={`${styles.rank} ${className}`} data-place={place}>
      {place <= 3 && (
        <svg aria-hidden="true" viewBox="0 0 40 32" fill="currentColor">
          {[undefined, "translate(40 0) scale(-1 1)"].map((transform, i) => (
            <g key={i} transform={transform}>
              <path d="M17 29C6 26 2 15 9 6" fill="none" stroke="currentColor" strokeWidth=".9" />
              <path d="M8 8Q8 4 13 2Q12 7 8 8M6 14Q2 11 5 6Q7 10 6 14M6 15Q6 10 11 9Q10 14 6 15M6 21Q1 20 1 14Q5 16 6 21M7 21Q5 17 10 15Q10 19 7 21M11 26Q5 27 3 22Q8 22 11 26M11 26Q8 23 11 19Q13 22 11 26M17 29Q13 33 8 29Q13 27 17 29M17 29Q12 28 13 23Q17 25 17 29" />
            </g>
          ))}
        </svg>
      )}
      <span className="sr-only">Rank </span>{place}
    </span>
  );
}
