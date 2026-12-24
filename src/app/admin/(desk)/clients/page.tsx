import Link from "next/link";
import { requireAdmin } from "@/auth";
import { countClients, listClients, parseClientFilters, STAGES } from "@/lib/clients";
import type { SearchParams } from "@/lib/search";
import FilterForm from "../../components/FilterForm";
import Tabs from "../../components/Tabs";

const COLUMNS = ["Company", "Contact", "Email", "Industry", "Stage", "Open requests"];

export default async function ClientsPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  await requireAdmin();
  const filters = parseClientFilters(await searchParams);
  const [rows, counts] = await Promise.all([listClients(filters), countClients()]);

  const query = (stage: string) => {
    const params = new URLSearchParams(Object.entries({ stage, q: filters.q }).filter(([, value]) => value));
    return params.size ? `?${params}` : "";
  };
  const tabs = [
    { label: "All clients", stage: "", total: counts.all },
    ...STAGES.map((stage) => ({ label: stage, stage, total: counts.byStage[stage] })),
  ].map(({ label, stage, total }) => ({
    label,
    total,
    href: `/clients${query(stage)}`,
    active: stage === filters.stage,
  }));

  return (
    <main className="desk pb-16 pt-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-title font-medium">
          {counts.all} {counts.all === 1 ? "client" : "clients"}
        </h1>
        <Link href="/requests/new" className="button-orange">
          New request
        </Link>
      </div>

      <div className="mt-6 rounded-xl bg-ink p-3 text-white sm:p-5">
        <Tabs label="Stage" tabs={tabs} />

        <div className="mt-3.5 flex flex-wrap gap-2 text-ink">
          <FilterForm key={filters.stage} path="/clients">
            <input type="hidden" name="stage" value={filters.stage} />
            <input
              type="search"
              name="q"
              defaultValue={filters.q}
              placeholder="Search"
              aria-label="Search clients"
              className="field min-w-[200px] flex-1"
            />
          </FilterForm>
          <a href={`/clients/export${query(filters.stage)}`} className="button-export">
            Export CSV
          </a>
        </div>

        <div className="mt-3.5 overflow-x-auto rounded bg-white text-ink">
          {rows.length === 0 ? (
            <p className="px-5 py-12 text-center">
              {filters.q
                ? "No clients match your search."
                : filters.stage
                  ? `No clients are in the ${filters.stage} stage.`
                  : "Everyone who sends a request will appear here."}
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
                {rows.map((client) => (
                  <tr key={client.id} className="border-b border-steel align-top last:border-0 hover:bg-mist/60 [&>td]:px-[15px] [&>td]:py-3.5">
                    <td>
                      <Link href={`/clients/${client.id}`} className="font-semibold hover:underline">
                        {client.company}
                      </Link>
                      {client.employees !== null && (
                        <p className="text-[15px] text-graphite">{client.employees.toLocaleString("en-US")} people</p>
                      )}
                    </td>
                    <td>
                      {client.contactName}
                      <p className="text-[15px] text-graphite">{client.contactRole}</p>
                    </td>
                    <td>{client.email}</td>
                    <td>{client.industry}</td>
                    <td>{client.stage}</td>
                    <td>{client.openRequests}</td>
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
