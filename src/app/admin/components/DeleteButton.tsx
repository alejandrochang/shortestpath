"use client";

export default function DeleteButton({ action, question, children }: { action: () => Promise<void>; question: string; children: string }) {
  return (
    <form action={action} onSubmit={(e) => !window.confirm(question) && e.preventDefault()}>
      <button type="submit" className="text-link">
        {children}
      </button>
    </form>
  );
}
