import type { Metadata } from "next";
import BookingForm from "../../components/BookingForm";

export const metadata: Metadata = {
  title: "Book a call | Shortest Path Consulting",
  description: "Tell us what slows you down. We'll spend 30 minutes on it and tell you what we would measure first.",
};

export default function Book() {
  return (
    <main className="gutter pb-16 pt-8 lg:pb-[88px]">
      <BookingForm />
    </main>
  );
}
