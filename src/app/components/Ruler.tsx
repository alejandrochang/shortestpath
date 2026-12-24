const TICKS = Array.from({ length: 51 }, (_, i) => i);

/** Fifty divisions, with a long tick at every fifth. */
export default function Ruler() {
  return (
    <div className="flex h-7 justify-between" aria-hidden="true">
      {TICKS.map((i) => (
        <span
          key={i}
          className={`-mx-px w-px bg-ink ${i % 5 === 0 ? "h-7" : "h-3.5"} ${
            i % 5 === 0 ? "" : "max-sm:invisible"
          }`}
        />
      ))}
    </div>
  );
}
