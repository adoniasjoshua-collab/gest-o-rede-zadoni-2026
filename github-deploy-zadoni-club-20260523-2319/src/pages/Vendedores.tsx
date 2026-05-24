import { Award, PackageCheck, UserCheck } from "lucide-react";
import { useMemo, useState } from "react";
import { DataSyncNotice } from "../components/DataSyncNotice";
import { MetricCard } from "../components/MetricCard";
import { PageHeader } from "../components/PageHeader";
import { SellerForm } from "../features/sellers/components/SellerForm";
import { SellerTable } from "../features/sellers/components/SellerTable";
import {
  adjustSellerPoints,
  createSeller,
  deleteSeller,
  emptySellerForm,
  toggleSellerStatus,
  updateSeller,
} from "../features/sellers/sellerUtils";
import type { Seller, SellerFormValues } from "../features/sellers/types";
import { useSellers } from "../features/sellers/useSellers";
import { useProducts } from "../features/products/useProducts";
import {
  isApprovedSale,
  recalculateSaleWithProduct,
} from "../features/sales/salesUtils";
import { useSales } from "../features/sales/useSales";

export function Vendedores() {
  const {
    sellers,
    setSellers,
    isLoading,
    syncError,
    deleteSellerFromSupabase,
  } = useSellers();
  const [formValues, setFormValues] =
    useState<SellerFormValues>(emptySellerForm);
  const [editingSellerId, setEditingSellerId] = useState<string | null>(null);
  const { products } = useProducts();
  const { sales, setSales } = useSales();

  const activeSellersCount = sellers.filter(
    (seller) => seller.status === "active" && seller.tipo !== "owner",
  ).length;
  const purchasedKitsCount = sellers.filter(
    (seller) => seller.kitInicialComprado && seller.tipo !== "owner",
  ).length;
  const totalPoints = sellers.reduce(
    (total, seller) =>
      seller.tipo === "owner" ? total : total + seller.pontosAcumulados,
    0,
  );

  const sortedSellers = useMemo(
    () =>
      [...sellers].sort((a, b) => {
        if (a.status !== b.status) {
          return a.status === "active" ? -1 : 1;
        }

        return b.pontosAcumulados - a.pontosAcumulados;
      }),
    [sellers],
  );

  function handleSubmitSeller(opts?: { applyToSales?: boolean }) {
    const applyToSales = opts?.applyToSales ?? false;

    if (editingSellerId) {
      const updatedSeller = {
        id: editingSellerId,
        ...formValues,
      };

      setSellers((currentSellers) =>
        updateSeller(currentSellers, editingSellerId, formValues),
      );

      if (applyToSales) {
        applySellerRulesToSales(editingSellerId, updatedSeller);
      }

      setEditingSellerId(null);
    } else {
      setSellers((currentSellers) => [createSeller(formValues), ...currentSellers]);
    }

    setFormValues(emptySellerForm);
  }

  function applySellerRulesToSales(sellerId: string, updatedSeller: Seller) {
    const affected = sales.filter((sale) => sale.vendedorId === sellerId).length;
    const proceed =
      affected === 0 ||
      window.confirm(
        `Aplicar alteracoes deste vendedor em ${affected} venda(s)? Esta acao ira recalcular pontos e saldos.`,
      );

    if (!proceed) {
      return;
    }

    const nextSales = sales.map((sale) =>
      sale.vendedorId === sellerId
        ? recalculateSaleWithProduct(
            {
              ...sale,
              vendedorNome: updatedSeller.nome,
              tipoVendedor: updatedSeller.tipo,
            },
            products.find((product) => product.id === sale.produtoId),
            updatedSeller,
          )
        : sale,
    );

    setSales(nextSales);
    setSellers((currentSellers) => {
      let nextSellers = currentSellers;

      sales.forEach((sale) => {
        const nextSale = nextSales.find(
          (currentSale) => currentSale.id === sale.id,
        );

        if (!nextSale || !isApprovedSale(sale)) {
          return;
        }

        nextSellers = adjustSellerPoints(
          nextSellers,
          sale.vendedorId,
          nextSale.pontosGerados - sale.pontosGerados,
        );
      });

      return nextSellers;
    });
  }

  function handleEditSeller(seller: Seller) {
    setEditingSellerId(seller.id);
    setFormValues({
      nome: seller.nome,
      whatsapp: seller.whatsapp,
      cidade: seller.cidade,
      tipo: seller.tipo,
      status: seller.status,
      vendedorIndicadorId: seller.vendedorIndicadorId,
      kitInicialComprado: seller.kitInicialComprado,
      nivelAtual: seller.nivelAtual,
      pontosAcumulados: seller.pontosAcumulados,
    });
  }

  function handleCancelEdit() {
    setEditingSellerId(null);
    setFormValues(emptySellerForm);
  }

  function handleToggleStatus(sellerId: string) {
    setSellers((currentSellers) => toggleSellerStatus(currentSellers, sellerId));
  }

  async function handleDeleteSeller(sellerId: string) {
    const seller = sellers.find((currentSeller) => currentSeller.id === sellerId);
    const sellerName = seller?.nome ?? "este vendedor";
    const shouldDelete = window.confirm(
      `Deseja excluir ${sellerName}? Esta acao remove o cadastro do vendedor.`,
    );

    if (!shouldDelete) {
      return;
    }

    const error = await deleteSellerFromSupabase(sellerId);

    if (error) {
      window.alert(
        "Nao foi possivel excluir este vendedor. Verifique se ele possui vendas ou indicacoes vinculadas. Nesse caso, use Inativar.",
      );
      return;
    }

    setSellers((currentSellers) => deleteSeller(currentSellers, sellerId));

    if (editingSellerId === sellerId) {
      handleCancelEdit();
    }
  }

  return (
    <section className="space-y-6">
      <PageHeader
        title="Vendedores"
        description="Cadastre vendedores, acompanhe status, indicadores, kit inicial, nivel e pontos acumulados."
      />

      <DataSyncNotice isLoading={isLoading} error={syncError} />

      <div className="grid gap-4 md:grid-cols-3">
        <MetricCard
          label="Vendedores ativos"
          value={String(activeSellersCount)}
          helper="Aptos para vender"
          icon={<UserCheck className="h-4 w-4" aria-hidden="true" />}
        />
        <MetricCard
          label="Kits comprados"
          value={String(purchasedKitsCount)}
          helper="Vendedores com kit inicial"
          icon={<PackageCheck className="h-4 w-4" aria-hidden="true" />}
        />
        <MetricCard
          label="Pontos acumulados"
          value={String(totalPoints)}
          helper="Soma geral da equipe"
          icon={<Award className="h-4 w-4" aria-hidden="true" />}
        />
      </div>

      <SellerForm
        values={formValues}
        sellers={sellers}
        editingSellerId={editingSellerId}
        onChange={setFormValues}
        onSubmit={handleSubmitSeller}
        onCancelEdit={handleCancelEdit}
      />

      <SellerTable
        sellers={sortedSellers}
        onEdit={handleEditSeller}
        onToggleStatus={handleToggleStatus}
        onDelete={handleDeleteSeller}
      />
    </section>
  );
}
