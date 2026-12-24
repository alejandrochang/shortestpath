import { requireAdmin } from "@/auth";
import { db } from "@/db";
import { clients } from "@/db/schema";
import EmptyDesk from "../../components/EmptyDesk";

export default async function ClientsPage() {
  await requireAdmin();
  const total = await db().$count(clients);

  return (
    <EmptyDesk
      title={`${total} ${total === 1 ? "client" : "clients"}`}
      message="Everyone who sends a request will appear here."
    />
  );
}
