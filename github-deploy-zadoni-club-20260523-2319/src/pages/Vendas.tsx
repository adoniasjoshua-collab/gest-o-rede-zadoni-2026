import { Calculator, PackageMinus, ReceiptText, Save } from "lucide-react";
import { useMemo, useState } from "react";
import { DataSyncNotice } from "../components/DataSyncNotice";
import { MetricCard } from "../components/MetricCard";
import { PageHeader } from "../components/PageHeader";
import type { Product } from "../features/products/types";
import { useProducts } from "../features/products/useProducts";
import { SaleSummaryCard } from "../features/sales/components/SaleSummaryCard";
import {
  SalesHistory,
  type SaleEditValues,
} from "../features/sales/components/SalesHistory";
import {
  calculateSaleSummary,
  canRegisterSale,
  createSale,
  decreaseProductStock,
  emptySaleForm,
  isApprovedSale,
  recalculateSale,
} from "../features/sales/salesUtils";
import type { Sale, SaleFormValues } from "../features/sales/types";
import { useSales } from "../features/sales/useSales";
import {
  addSellerPoints,
  adjustSellerPoints,
} from "../features/sellers/sellerUtils";
import { useSellers } from "../features/sellers/useSellers";

export function Vendas() {
  const { sellers, setSellers, syncError: sellersSyncError } = useSellers();
  const { products, setProducts, syncError: productsSyncError } = useProducts();
  const {
    sales,
    setSales,
    isLoading: isLoadingSales,
    syncError: salesSyncError,
    deleteSaleFromSupabase,
  } = useSales();
  const [formValues, setFormValues] = useState<SaleFormValues>(emptySaleForm);

  const activeSellers = sellers.filter((seller) => seller.status === "active");
  const availableProducts = products.filter(
    (product) => product.status === "active" && product.estoqueAtual > 0,
  );
  const selectedSeller = sellers.find(
    (seller) => seller.id === formValues.vendedorId,
  );
  const selectedProduct = products.find(
    (product) => product.id === formValues.produtoId,
  );

  const summary = useMemo(
    () => calculateSaleSummary(selectedProduct, formValues, selectedSeller),
    [formValues, selectedProduct, selectedSeller],
  );
  const canSave = canRegisterSale(formValues, selectedProduct, selectedSeller);
  const approvedSales = sales.filter((sale) => sale.status === "paga");
  const pendingSales = sales.filter((sale) => sale.status === "pendente");
  const totalSalesValue = approvedSales.reduce(
    (total, sale) => total + sale.valorVendido,
    0,
  );
  const totalGeneratedPoints = approvedSales.reduce(
    (total, sale) => total + sale.pontosGerados,
    0,
  );
  const displayedSales = useMemo(
    () =>
      sales.map((sale) => ({
        ...sale,
        vendedorNome:
          sellers.find((seller) => seller.id === sale.vendedorId)?.nome ??
          sale.vendedorNome,
        produtoNome:
          products.find((product) => product.id === sale.produtoId)?.nome ??
          sale.produtoNome,
      })),
    [products, sales, sellers],
  );

  function handleFieldChange(values: Partial<SaleFormValues>) {
    const nextValues = {
      ...formValues,
      ...values,
    };

    if (values.produtoId) {
      const product = products.find((item) => item.id === values.produtoId);
      nextValues.valorVendido = product?.precoSugeridoVenda ?? 0;
    }

    setFormValues(nextValues);
  }

  function handleRegisterSale() {
    if (!selectedSeller || !selectedProduct || !canSave) {
      return;
    }

    const sale = createSale(formValues, selectedSeller, selectedProduct);

    setSales((currentSales) => [sale, ...currentSales]);
    setProducts((currentProducts) =>
      decreaseProductStock(
        currentProducts,
        selectedProduct.id,
        formValues.quantidade,
      ),
    );
    setSellers((currentSellers) =>
      addSellerPoints(currentSellers, selectedSeller.id, sale.pontosGerados),
    );
    setFormValues(emptySaleForm);
  }

  function handleApproveSale(saleId: string) {
    const sale = sales.find((currentSale) => currentSale.id === saleId);

    if (!sale || sale.status !== "pendente") {
      return;
    }

    handleUpdateSale(saleId, {
      vendedorId: sale.vendedorId,
      produtoId: sale.produtoId,
      quantidade: sale.quantidade,
      valorVendido: sale.valorVendido,
      status: "paga" as const,
      comprovantePixUrl: sale.comprovantePixUrl,
    });
  }

  function handleUpdateSale(saleId: string, values: SaleEditValues) {
    const previousSale = sales.find((sale) => sale.id === saleId);
    const seller = sellers.find((currentSeller) => currentSeller.id === values.vendedorId);
    const product = products.find((currentProduct) => currentProduct.id === values.produtoId);

    if (!previousSale || !seller || !product) {
      window.alert("Selecione vendedor e produto validos para salvar a venda.");
      return false;
    }

    if (values.quantidade <= 0 || values.valorVendido <= 0) {
      window.alert("Quantidade e valor vendido precisam ser maiores que zero.");
      return false;
    }

    const updatedSale = recalculateSale(previousSale, values, product, seller, {
      status: values.status,
      comprovantePixUrl: values.comprovantePixUrl,
    });
    const nextProducts = applySaleStockTransition(previousSale, updatedSale);

    if (!nextProducts) {
      window.alert("Estoque insuficiente para salvar esta alteracao de venda.");
      return false;
    }

    setSales((currentSales) =>
      currentSales.map((sale) => (sale.id === saleId ? updatedSale : sale)),
    );
    setProducts(nextProducts);
    syncSellerPointsForSaleChange(previousSale, updatedSale);

    return true;
  }

  async function handleDeleteSale(saleId: string) {
    const sale = sales.find((currentSale) => currentSale.id === saleId);

    if (!sale) {
      return;
    }

    const shouldDelete = window.confirm(
      `Deseja excluir a venda de ${sale.produtoNome}? Estoque e pontos serao ajustados.`,
    );

    if (!shouldDelete) {
      return;
    }

    const error = await deleteSaleFromSupabase(saleId);

    if (error) {
      window.alert("Nao foi possivel excluir a venda no Supabase.");
      return;
    }

    const nextProducts = restoreSaleStock(sale);
    setSales((currentSales) =>
      currentSales.filter((currentSale) => currentSale.id !== saleId),
    );
    setProducts(nextProducts);

    if (isApprovedSale(sale)) {
      setSellers((currentSellers) =>
        adjustSellerPoints(currentSellers, sale.vendedorId, -sale.pontosGerados),
      );
    }
  }

  function applySaleStockTransition(previousSale: Sale, updatedSale: Sale) {
    const nextProducts = restoreSaleStock(previousSale);

    if (!isApprovedSale(updatedSale)) {
      return nextProducts;
    }

    return decreaseSaleStock(nextProducts, updatedSale);
  }

  function restoreSaleStock(sale: Sale): Product[] {
    if (!isApprovedSale(sale)) {
      return products;
    }

    return products.map((product) =>
      product.id === sale.produtoId
        ? {
            ...product,
            estoqueAtual: product.estoqueAtual + sale.quantidade,
          }
        : product,
    );
  }

  function decreaseSaleStock(currentProducts: Product[], sale: Sale) {
    const product = currentProducts.find(
      (currentProduct) => currentProduct.id === sale.produtoId,
    );

    if (!product || product.estoqueAtual < sale.quantidade) {
      return null;
    }

    return decreaseProductStock(currentProducts, sale.produtoId, sale.quantidade);
  }

  function syncSellerPointsForSaleChange(previousSale: Sale, updatedSale: Sale) {
    setSellers((currentSellers) => {
      let nextSellers = currentSellers;

      if (isApprovedSale(previousSale)) {
        nextSellers = adjustSellerPoints(
          nextSellers,
          previousSale.vendedorId,
          -previousSale.pontosGerados,
        );
      }

      if (isApprovedSale(updatedSale)) {
        nextSellers = adjustSellerPoints(
          nextSellers,
          updatedSale.vendedorId,
          updatedSale.pontosGerados,
        );
      }

      return nextSellers;
    });
  }

  return (
    <section className="space-y-6">
      <PageHeader
        title="Vendas"
        description="Registre vendas, calcule lucro automaticamente, gere pontos e atualize o estoque."
      />

      <DataSyncNotice
        isLoading={isLoadingSales}
        error={salesSyncError ?? productsSyncError ?? sellersSyncError}
      />

      <div className="grid gap-4 md:grid-cols-3">
        <MetricCard
          label="Vendas registradas"
          value={String(sales.length)}
          helper={`${pendingSales.length} pendente(s)`}
          icon={<ReceiptText className="h-4 w-4" aria-hidden="true" />}
        />
        <MetricCard
          label="Pontos gerados"
          value={String(totalGeneratedPoints)}
          helper="Somados aos vendedores"
          icon={<Calculator className="h-4 w-4" aria-hidden="true" />}
        />
        <MetricCard
          label="Valor vendido"
          value={new Intl.NumberFormat("pt-BR", {
            style: "currency",
            currency: "BRL",
          }).format(totalSalesValue)}
          helper="Somente vendas aprovadas"
          icon={<PackageMinus className="h-4 w-4" aria-hidden="true" />}
        />
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_24rem]">
        <form
          onSubmit={(event) => {
            event.preventDefault();
            handleRegisterSale();
          }}
          className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm"
        >
          <div className="border-b border-slate-200 pb-4">
            <h2 className="text-base font-semibold text-slate-950">
              Registrar venda
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Selecione vendedor e produto para preencher sugerido, repasse e resumo.
            </p>
          </div>

          <div className="mt-5 grid gap-4 lg:grid-cols-2">
            <label className="block">
              <span className="text-sm font-medium text-slate-700">
                Vendedor
              </span>
              <select
                required
                value={formValues.vendedorId}
                onChange={(event) =>
                  handleFieldChange({ vendedorId: event.target.value })
                }
                className="mt-2 w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100"
              >
                <option value="">Selecione um vendedor</option>
                {activeSellers.map((seller) => (
                  <option key={seller.id} value={seller.id}>
                    {seller.nome}
                  </option>
                ))}
              </select>
            </label>

            {selectedProduct ? (
              <div className="grid gap-3 rounded-lg bg-slate-50 p-4 lg:col-span-2 sm:grid-cols-2">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Preco sugerido
                  </p>
                  <strong className="mt-2 block text-sm text-slate-950">
                    {new Intl.NumberFormat("pt-BR", {
                      style: "currency",
                      currency: "BRL",
                    }).format(selectedProduct.precoSugeridoVenda)}
                  </strong>
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    {selectedSeller?.tipo === "owner"
                      ? "Lucro Zadoni"
                      : "Repasse Zadoni"}
                  </p>
                  <strong className="mt-2 block text-sm text-slate-950">
                    {new Intl.NumberFormat("pt-BR", {
                      style: "currency",
                      currency: "BRL",
                    }).format(
                      selectedSeller?.tipo === "owner"
                        ? summary.lucroZadoni
                        : selectedProduct.valorRepasseZadoni,
                    )}
                  </strong>
                  {selectedSeller?.tipo === "owner" ? (
                    <p className="mt-1 text-xs text-slate-500">
                      Venda interna: saldo do vendedor fica zerado.
                    </p>
                  ) : null}
                </div>
              </div>
            ) : null}

            <label className="block">
              <span className="text-sm font-medium text-slate-700">
                Produto
              </span>
              <select
                required
                value={formValues.produtoId}
                onChange={(event) =>
                  handleFieldChange({ produtoId: event.target.value })
                }
                className="mt-2 w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100"
              >
                <option value="">Selecione um produto</option>
                {availableProducts.map((product) => (
                  <option key={product.id} value={product.id}>
                    {product.nome} - estoque {product.estoqueAtual}
                  </option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="text-sm font-medium text-slate-700">
                Quantidade
              </span>
              <input
                required
                min="1"
                max={selectedProduct?.estoqueAtual ?? undefined}
                step="1"
                type="number"
                value={formValues.quantidade}
                onChange={(event) =>
                  handleFieldChange({ quantidade: Number(event.target.value) })
                }
                className="mt-2 w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100"
              />
            </label>

            <label className="block">
              <span className="text-sm font-medium text-slate-700">
                Valor vendido
              </span>
              <input
                required
                min="0"
                step="0.01"
                type="number"
                value={formValues.valorVendido}
                onChange={(event) =>
                  handleFieldChange({ valorVendido: Number(event.target.value) })
                }
                className="mt-2 w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100"
              />
            </label>
          </div>

          {selectedProduct && formValues.quantidade > selectedProduct.estoqueAtual ? (
            <p className="mt-4 rounded-md bg-amber-50 px-3 py-2 text-sm font-medium text-amber-800">
              Quantidade maior que o estoque disponivel.
            </p>
          ) : null}

          <div className="mt-5 flex justify-end">
            <button
              type="submit"
              disabled={!canSave}
              className="inline-flex items-center justify-center gap-2 rounded-md bg-emerald-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:bg-slate-300"
            >
              <Save className="h-4 w-4" aria-hidden="true" />
              Registrar venda
            </button>
          </div>
        </form>

        <SaleSummaryCard summary={summary} />
      </div>

      <SalesHistory
        sales={displayedSales}
        sellers={sellers}
        products={products}
        onApprove={handleApproveSale}
        onUpdate={handleUpdateSale}
        onDelete={handleDeleteSale}
      />
    </section>
  );
}
