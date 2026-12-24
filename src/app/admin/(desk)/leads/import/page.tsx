import Link from "next/link";
import { requireAdmin } from "@/auth";
import { LEAD_SOURCES } from "@/lib/leads";
import ImportForm from "./ImportForm";

export default async function ImportLeadsPage() {
  await requireAdmin();

  return (
    <main className="desk pb-16 pt-6">
      <Link href="/leads" className="text-link">
        All leads
      </Link>
      <h1 className="mt-4 text-title font-medium">Import leads</h1>
      <p className="mt-2 max-w-[640px]">
        Use a CSV export from Apollo, or any CSV with a Company column. You&apos;ll see what will be added before
        anything is saved.
      </p>
      <ImportForm sources={LEAD_SOURCES} />
    </main>
  );
}
