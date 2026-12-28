import { SOURCES, type SourceId } from "@/content/sources";

/** Inline citation: the short source name as an external link. */
export function Cite({ id }: { id: SourceId }) {
  const s = SOURCES[id];
  return (
    <a href={s.url} target="_blank" rel="noopener noreferrer">
      {s.short}
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}

export function SourceList({ ids }: { ids: SourceId[] }) {
  return (
    <section aria-labelledby="sources-heading" className="mt-10 border-t border-line pt-6">
      <h2 id="sources-heading" className="!mt-0 text-xl font-bold">
        Sources
      </h2>
      <ul className="mt-3">
        {ids.map((id) => {
          const s = SOURCES[id];
          return (
            <li key={id}>
              <a href={s.url} target="_blank" rel="noopener noreferrer">
                {s.title}
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
              , {s.publisher}.
            </li>
          );
        })}
      </ul>
    </section>
  );
}
