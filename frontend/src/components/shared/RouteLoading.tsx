export function RouteLoading() {
  return (
    <main className="grid min-h-screen place-items-center bg-[#F4F5F7] p-6">
      <div className="w-full max-w-sm animate-pulse rounded-3xl border border-black/5 bg-white p-7 shadow-xl">
        <div className="mb-8 inline-flex rounded-lg bg-white p-2 shadow-sm">
          <img src="/assets/gymflow-logo-transparent.png" alt="GYMFLOW" width="2048" height="682" className="w-40" />
        </div>
        <div className="h-5 w-2/3 rounded bg-slate-200" />
        <div className="mt-3 h-3 w-full rounded bg-slate-100" />
        <div className="mt-8 grid grid-cols-2 gap-3">
          <div className="h-24 rounded-xl bg-slate-100" />
          <div className="h-24 rounded-xl bg-slate-100" />
        </div>
      </div>
    </main>
  );
}
