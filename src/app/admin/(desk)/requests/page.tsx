import { ne } from "drizzle-orm";
import { requireAdmin } from "@/auth";
import { db } from "@/db";
import { requests } from "@/db/schema";
import EmptyDesk from "../../components/EmptyDesk";

export default async function RequestsPage() {
  await requireAdmin();
  const open = await db().$count(requests, ne(requests.status, "Closed"));

  return (
    <EmptyDesk
      title={`${open} open ${open === 1 ? "request" : "requests"}`}
      message="Call requests from the website will appear here."
    />
  );
}
