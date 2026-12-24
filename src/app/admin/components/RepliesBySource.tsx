interface Props {
  sources: { source: string; contacted: number; replied: number }[];
}

export default function RepliesBySource({ sources }: Props) {
  if (sources.length === 0) return null;
  return (
    <section aria-labelledby="replies" className="mt-4 rounded-xl bg-white p-5 sm:p-6">
      <h2 id="replies" className="text-xl font-semibold">
        Replies by source, all time
      </h2>
      <table className="mt-3 w-full max-w-[640px] text-left tabular-nums">
        <thead>
          <tr className="border-b-2 border-ink text-[15px]">
            {["Source", "Contacted", "Replied", "Reply rate"].map((column) => (
              <th key={column} scope="col" className="py-2.5 pr-4 font-semibold">
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {sources.map(({ source, contacted, replied }) => (
            <tr key={source} className="border-b border-steel last:border-0 [&>td]:py-2.5 [&>td]:pr-4">
              <td>{source}</td>
              <td>{contacted}</td>
              <td>{replied}</td>
              <td className="font-semibold">{Math.round((replied / contacted) * 100)}%</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
