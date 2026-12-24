import Link from "next/link";
import { requireAdmin } from "@/auth";
import { BAY_AREA } from "@/lib/areas";
import { formatDay } from "@/lib/dates";
import { countLeads, LEAD_SORTS, LEAD_STATUSES, listCities, listLeads, parseLeadFilters } from "@/lib/leads";
import type { SearchParams } from "@/lib/search";
import { getLeadProgress } from "@/lib/weekly";
import DueDate from "../../components/DueDate";
import FilterForm from "../../components/FilterForm";
import RepliesBySource from "../../components/RepliesBySource";
import StatusLabel from "../../components/StatusLabel";
import Tabs from "../../components/Tabs";
import WeeklyProgress from "../../components/WeeklyProgress";

const COLUMNS = ["Lead", "Contact", "Status", "Next step", "Last contact"];

export default async function LeadsPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  await requireAdmin();
  const params = await searchParams;
  const filters = parseLeadFilters(params);
  const [rows, counts, cities, progress] = await Promise.all([
    listLeads(filters),
    countLeads(),
    listCities(),
    getLeadProgress(),
  ]);

  const query = (status: string) => {
    const entries = Object.entries({ ...filters, status }).filter(
      ([key, value]) => value && !(key === "sort" && value === "due")
    );
    return entries.length ? `?${new URLSearchParams(entries)}` : "";
  };
  const tabs = [
    { label: "All active", status: "", total: counts.active },
    ...LEAD_STATUSES.map((status) => ({ label: status, status, total: counts.byStatus[status] })),
  ].map(({ label, status, total }) => ({
    label,
    total,
    href: `/leads${query(status)}`,
    active: status === filters.status,
  }));

  return (
    <main className="desk pb-16 pt-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-title font-medium">
          {counts.active} active {counts.active === 1 ? "lead" : "leads"}, {counts.dueNow || "none"} due now
        </h1>
        <div className="flex flex-wrap gap-2">
          <Link href="/leads/import" className="button-ink">
            Import CSV
          </Link>
          <Link href="/leads/new" className="button-orange">
            New lead
          </Link>
        </div>
      </div>
      {params.existing && (
        <p role="status" className="mt-4 rounded-md bg-white px-5 py-3.5">
          Nothing was added, because that person is already a lead or a client.
        </p>
      )}

      <WeeklyProgress {...progress} />

      <div className="mt-4 rounded-xl bg-ink p-3 text-white sm:p-5">
        <Tabs label="Status" tabs={tabs} />

        <div className="mt-3.5 flex flex-wrap gap-2 text-ink">
          <FilterForm key={filters.status} path="/leads">
            <input type="hidden" name="status" value={filters.status} />
            <input
              type="search"
              name="q"
              defaultValue={filters.q}
              placeholder="Search"
              aria-label="Search leads"
              className="field min-w-[200px] flex-[3]"
            />
            <select name="city" defaultValue={filters.city} aria-label="City" className="field min-w-[180px] flex-1">
              <option value="">All cities</option>
              <option>{BAY_AREA}</option>
              {cities.map((city) => (
                <option key={city}>{city}</option>
              ))}
            </select>
            <select name="sort" defaultValue={filters.sort} aria-label="Sort" className="field w-[180px]">
              {Object.entries(LEAD_SORTS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </FilterForm>
          <a href={`/leads/export${query(filters.status)}`} className="button-export">
            Export CSV
          </a>
        </div>

        <div className="mt-3.5 overflow-x-auto rounded bg-white text-ink">
          {rows.length === 0 ? (
            <p className="px-5 py-12 text-center">
              {filters.q || filters.city
                ? "No leads match your search."
                : filters.status
                  ? `No leads are marked "${filters.status}".`
                  : "No active leads. Add one, or import a CSV file."}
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
                {rows.map((lead) => (
                  <tr key={lead.id} className="border-b border-steel align-top last:border-0 hover:bg-mist/60 [&>td]:px-[15px] [&>td]:py-3.5">
                    <td>
                      <Link href={`/leads/${lead.id}`} className="font-semibold hover:underline">
                        {lead.company}
                      </Link>
                      <p className="text-[15px] text-graphite">
                        {[lead.city, lead.signal].filter(Boolean).join(". ")}
                      </p>
                    </td>
                    <td>
                      {lead.contactName}
                      <p className="text-[15px] text-graphite">{lead.contactRole}</p>
                    </td>
                    <td>
                      <StatusLabel status={lead.status} />
                    </td>
                    <td>
                      {lead.nextStep}
                      <p className="text-[15px]">
                        <DueDate day={lead.dueOn} closed={lead.status === "Not now"} />
                      </p>
                    </td>
                    <td className="whitespace-nowrap">
                      {lead.lastContactOn ? formatDay(lead.lastContactOn) : "Not yet"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      <RepliesBySource sources={progress.sources} />
    </main>
  );
}
