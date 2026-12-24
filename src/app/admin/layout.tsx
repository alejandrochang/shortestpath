import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Request desk",
  description: "Shortest Path request desk",
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return children;
}
