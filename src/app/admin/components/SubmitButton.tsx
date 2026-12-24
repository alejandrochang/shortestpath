"use client";

import { useFormStatus } from "react-dom";

export default function SubmitButton({ children, className = "button-orange" }: { children: string; className?: string }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className={`${className} disabled:opacity-70`}>
      {pending ? "Saving..." : children}
    </button>
  );
}
