import Link from "next/link";
import Logo from "@/app/components/Logo";
import { requireAdmin, signOut } from "@/auth";
import DeskNav from "../components/DeskNav";

export default async function DeskLayout({ children }: { children: React.ReactNode }) {
  const { email } = await requireAdmin();

  return (
    <>
      <header className="gutter flex flex-wrap items-center gap-x-6 gap-y-3 pb-5 pt-[22px]">
        <Link href="/requests" className="flex items-center gap-[13px] text-lg font-semibold">
          <Logo className="h-8 w-[43px]" />
          Request desk
        </Link>
        <DeskNav />
        <form
          className="flex items-center gap-4 sm:ml-auto"
          action={async () => {
            "use server";
            await signOut({ redirectTo: "/sign-in" });
          }}
        >
          <span className="text-sm text-graphite">{email}</span>
          <button type="submit" className="text-link">
            Sign out
          </button>
        </form>
      </header>
      {children}
    </>
  );
}
