export default function EmptyDesk({ title, message }: { title: string; message: string }) {
  return (
    <main className="gutter pb-16 pt-6">
      <h1 className="text-title font-medium">{title}</h1>
      <div className="mt-6 rounded-xl bg-ink p-3 sm:p-[15px]">
        <p className="rounded bg-white px-5 py-12 text-center">{message}</p>
      </div>
    </main>
  );
}
