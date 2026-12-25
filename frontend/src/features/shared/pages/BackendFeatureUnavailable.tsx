import { Link } from 'react-router-dom';

export function BackendFeatureUnavailable({ title, detail }: { title: string; detail: string }) {
  return <section className="mx-auto max-w-3xl rounded-2xl border border-amber-200 bg-white p-6 shadow-sm sm:p-8">
    <p className="text-xs font-bold uppercase tracking-[.18em] text-amber-700">Données Backend indisponibles</p>
    <h1 className="mt-2 text-2xl font-bold text-gym-black">{title}</h1>
    <p className="mt-3 text-sm leading-6 text-slate-600">{detail}</p>
    <p className="mt-3 text-sm leading-6 text-slate-600">Aucune donnée de démonstration n’est affichée. Cette page sera disponible lorsque l’API Backend correspondante sera implémentée.</p>
    <Link to="/" className="mt-5 inline-flex rounded-lg border px-4 py-2 text-sm font-semibold">Retour à l’accueil</Link>
  </section>;
}
