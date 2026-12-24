import Link from "next/link";
import { requireAdmin } from "@/auth";
import { formatDate } from "@/lib/dates";
import { countRequests, listRequests, parseFilters, REQUEST_TYPES, SORTS, STATUSES } from "@/lib/requests";
import DueDate from "../../components/DueDate";
import FilterForm from "../../components/FilterForm";
import StatusLabel from "../../components/StatusLabel";

const COLUMNS = ["Request", "Client", "Status", "Priority", "Next step", "Received"];

export default async function RequestsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireAdmin();
  const filters = parseFilters(await searchParams);
  const [rows, counts] = await Promise.all([listRequests(filters), countRequests()]);

  const query = (changes: Partial<typeof filters>) => {
    const entries = Object.entries({ ...filters, ...changes }).filter(
      ([key, value]) => value && !(key === "sort" && value === "due")
    );
    const params = new URLSearchParams(entries).toString();
    return params ? `?${params}` : "";
  };
  const tabs = [
    { label: "All open", status: "", total: counts.open },
    ...STATUSES.map((status) => ({ label: status, status, total: counts.byStatus[status] })),
  ];
  const isFiltered = Boolean(filters.q || filters.type);

  return (
    <main className="desk pb-16 pt-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-title font-medium">
          {counts.open} open {counts.open === 1 ? "request" : "requests"}, {counts.dueNow || "none"} due now
        </h1>
        <Link href="/requests/new" className="button-orange">
          New request
        </Link>
      </div>

      <div className="mt-6 rounded-xl bg-ink p-3 text-white sm:p-5">
        <nav aria-label="Status" className="grid grid-cols-2 gap-1.5 md:grid-cols-5">
          {tabs.map(({ label, status, total }) => {
            const active = status === filters.status;
            return (
              <Link
                key={label}
                href={`/requests${query({ status })}`}
                aria-current={active ? "page" : undefined}
                className={`flex min-h-[60px] items-center justify-between gap-2 rounded px-3.5 font-semibold transition-colors ${
                  active ? "bg-orange text-ink" : "bg-graphite hover:bg-slate hover:text-ink"
                }`}
              >
                {label} <span>{total}</span>
              </Link>
            );
          })}
        </nav>

        <div className="mt-3.5 flex flex-wrap gap-2 text-ink">
          <FilterForm key={filters.status} path="/requests">
            <input type="hidden" name="status" value={filters.status} />
            <input
              type="search"
              name="q"
              defaultValue={filters.q}
              placeholder="Search"
              aria-label="Search requests"
              className="field min-w-[200px] flex-[3]"
            />
            <select name="type" defaultValue={filters.type} aria-label="Type" className="field min-w-[180px] flex-1">
              <option value="">All types</option>
              {REQUEST_TYPES.map((type) => (
                <option key={type}>{type}</option>
              ))}
            </select>
            <select name="sort" defaultValue={filters.sort} aria-label="Sort" className="field w-[170px]">
              {Object.entries(SORTS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </FilterForm>
          <a
            href={`/requests/export${query({})}`}
            className="flex h-12 items-center rounded-md border border-slate px-4 font-medium text-white hover:bg-graphite"
          >
            Export CSV
          </a>
        </div>

        <div className="mt-3.5 overflow-x-auto rounded bg-white text-ink">
          {rows.length === 0 ? (
            <p className="px-5 py-12 text-center">
              {isFiltered
                ? "No requests match your search."
                : filters.status
                  ? `No requests are marked "${filters.status}".`
                  : "Nothing open. New call requests from the website will appear here."}
            </p>
          ) : (
            <table className="w-full min-w-[960px] text-left">
              <thead>
                <tr className="border-b-2 border-ink text-[15px]">
                  {COLUMNS.map((column) => (
                    <th key={column} scope="col" className="px-[15px] py-3 font-semibold">
                      {column}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.number} className="border-b border-steel align-top last:border-0 hover:bg-mist/60 [&>td]:px-[15px] [&>td]:py-3.5">
                    <td>
                      <Link href={`/requests/${row.number}`} className="font-semibold hover:underline">
                        {row.title}
                      </Link>
                      <p className="text-[15px] text-graphite">
                        SP-{row.number}, {row.type}
                      </p>
                    </td>
                    <td>
                      {row.company}
                      <p className="text-[15px] text-graphite">{row.contactName}</p>
                    </td>
                    <td>
                      <StatusLabel status={row.status} />
                    </td>
                    <td className={row.priority === "Urgent" ? "font-semibold text-rust" : ""}>{row.priority}</td>
                    <td>
                      {row.nextStep}
                      <p className="text-[15px]">
                        <DueDate day={row.dueOn} closed={row.status === "Closed"} />
                      </p>
                    </td>
                    <td className="whitespace-nowrap">{formatDate(row.receivedAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </main>
  );
}
