"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, type FormEvent } from "react";

/** Applies filters as you type or choose, and keeps them in the address. */
export default function FilterForm({ path, children }: { path: string; children: React.ReactNode }) {
  const router = useRouter();
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  function apply(form: HTMLFormElement) {
    clearTimeout(timer.current);
    const params = new URLSearchParams();
    new FormData(form).forEach((value, key) => {
      if (typeof value === "string" && value.trim()) params.set(key, value.trim());
    });
    router.replace(params.size ? `${path}?${params}` : path, { scroll: false });
  }

  return (
    <form
      action={path}
      role="search"
      className="contents"
      onSubmit={(e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        apply(e.currentTarget);
      }}
      onChange={(e: FormEvent<HTMLFormElement>) => {
        const form = e.currentTarget;
        const isTyping = e.target instanceof HTMLInputElement;
        clearTimeout(timer.current);
        timer.current = setTimeout(() => apply(form), isTyping ? 300 : 0);
      }}
    >
      {children}
    </form>
  );
}
