interface RoutePlaceholderProps {
  title: string;
  description: string;
}

export function RoutePlaceholder({ title, description }: RoutePlaceholderProps) {
  return (
    <section className="rounded-xl border border-border bg-white p-6 shadow-sm">
      <p className="text-sm font-semibold uppercase tracking-[0.16em] text-gym-red">GYMFLOW</p>
      <h1 className="mt-2 text-2xl font-semibold text-gym-black">{title}</h1>
      <p className="mt-2 max-w-2xl text-sm leading-6 text-gym-secondary">{description}</p>
    </section>
  );
}
