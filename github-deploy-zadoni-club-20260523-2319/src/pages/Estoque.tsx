import { PageHeader } from "../components/PageHeader";

export function Estoque() {
  return (
    <section className="space-y-6">
      <PageHeader
        title="Estoque"
        description="Acompanhe entradas, saídas, saldo por produto e alertas de reposição."
      />
      <div className="rounded-lg border border-dashed border-slate-300 bg-white p-8 text-sm text-slate-600">
        Módulo preparado para movimentações e saldos de estoque.
      </div>
    </section>
  );
}
