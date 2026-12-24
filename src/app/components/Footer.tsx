import { SITE } from "../site";
import Logo from "./Logo";

export default function Footer() {
  return (
    <footer className="gutter flex flex-col gap-4 bg-ink py-8 text-white md:flex-row md:items-center md:justify-between">
      <p className="flex items-center gap-[13px] font-semibold">
        <Logo className="h-8 w-[43px]" />
        Shortest Path Consulting
      </p>
      <p>Silicon Valley, California</p>
      <p>{SITE.email}</p>
      <p>© {new Date().getFullYear()} Shortest Path Consulting</p>
    </footer>
  );
}
