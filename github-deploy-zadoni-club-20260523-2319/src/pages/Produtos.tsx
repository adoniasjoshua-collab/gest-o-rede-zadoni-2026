import { AlertTriangle, Boxes, PackagePlus } from "lucide-react";
import { useMemo, useState } from "react";
import { DataSyncNotice } from "../components/DataSyncNotice";
import { MetricCard } from "../components/MetricCard";
import { PageHeader } from "../components/PageHeader";
import { ProductForm } from "../features/products/components/ProductForm";
import { ProductTable } from "../features/products/components/ProductTable";
import {
  createProduct,
  deleteProduct,
  duplicateProduct,
  emptyProductForm,
  isLowStock,
  toggleProductStatus,
  updateProduct,
} from "../features/products/productUtils";
import type {
  Product,
  ProductFormValues,
} from "../features/products/types";
import { useProducts } from "../features/products/useProducts";
import { useSales } from "../features/sales/useSales";
import {
  isApprovedSale,
  recalculateSaleWithProduct,
} from "../features/sales/salesUtils";
import { useSellers } from "../features/sellers/useSellers";
import { adjustSellerPoints } from "../features/sellers/sellerUtils";

export function Produtos() {
  const {
    products,
    setProducts,
    isLoading,
    syncError,
    deleteProductFromSupabase,
  } = useProducts();
  const [formValues, setFormValues] =
    useState<ProductFormValues>(emptyProductForm);
  const [editingProductId, setEditingProductId] = useState<string | null>(null);

  const activeProductsCount = products.filter(
    (product) => product.status === "active",
  ).length;
  const lowStockCount = products.filter(isLowStock).length;
  const totalStock = products.reduce(
    (total, product) => total + product.estoqueAtual,
    0,
  );

  const sortedProducts = useMemo(
    () =>
      [...products].sort((a, b) => {
        if (isLowStock(a) !== isLowStock(b)) {
          return isLowStock(a) ? -1 : 1;
        }

        return a.nome.localeCompare(b.nome);
      }),
    [products],
  );

  const { sales, setSales } = useSales();
  const { sellers, setSellers } = useSellers();

  function handleSubmitProduct(opts?: { applyToSales?: boolean }) {
    const applyToSales = opts?.applyToSales ?? false;

    if (editingProductId) {
      const updatedProduct = {
        id: editingProductId,
        ...formValues,
      };

      setProducts((currentProducts) =>
        updateProduct(currentProducts, editingProductId, formValues),
      );

      if (applyToSales) {
        applyProductRulesToSales(editingProductId, updatedProduct);
      }

      setEditingProductId(null);
    } else {
      setProducts((currentProducts) => [
        createProduct(formValues),
        ...currentProducts,
      ]);
    }

    setFormValues(emptyProductForm);
  }

  function handleEditProduct(product: Product) {
    setEditingProductId(product.id);
    setFormValues({
      nome: product.nome,
      codigo: product.codigo,
      categoria: product.categoria,
      descricao: product.descricao,
      observacaoInterna: product.observacaoInterna,
      imagemUrl: product.imagemUrl,
      custoInternoAdmin: product.custoInternoAdmin,
      valorRepasseZadoni: product.valorRepasseZadoni,
      precoSugeridoVenda: product.precoSugeridoVenda,
      pontosPorVenda: product.pontosPorVenda,
      estoqueAtual: product.estoqueAtual,
      status: product.status,
    });
  }

  function handleCancelEdit() {
    setEditingProductId(null);
    setFormValues(emptyProductForm);
  }

  function handleToggleStatus(productId: string) {
    setProducts((currentProducts) =>
      toggleProductStatus(currentProducts, productId),
    );
  }

  function handleDuplicateProduct(product: Product) {
    setProducts((currentProducts) => [
      duplicateProduct(product),
      ...currentProducts,
    ]);
  }

  async function handleDeleteProduct(productId: string) {
    const product = products.find((currentProduct) => currentProduct.id === productId);
    const productName = product?.nome ?? "este produto";
    const shouldDelete = window.confirm(
      `Deseja excluir ${productName}? Esta acao nao pode ser desfeita.`,
    );

    if (!shouldDelete) {
      return;
    }

    const error = await deleteProductFromSupabase(productId);

    if (error) {
      window.alert(
        "Nao foi possivel excluir este produto. Verifique se ele possui vendas vinculadas. Nesse caso, use Inativar.",
      );
      return;
    }

    setProducts((currentProducts) => deleteProduct(currentProducts, productId));

    if (editingProductId === productId) {
      handleCancelEdit();
    }
  }

  function applyProductRulesToSales(productId: string, updatedProduct: Product) {
    const affected = sales.filter((sale) => sale.produtoId === productId).length;
    const proceed =
      affected === 0 ||
      window.confirm(
        `Aplicar alteracoes deste produto em ${affected} venda(s)? Esta acao ira recalcular os valores das vendas.`,
      );

    if (!proceed) {
      return;
    }

    const nextSales = sales.map((sale) =>
      sale.produtoId === productId
        ? recalculateSaleWithProduct(
            sale,
            updatedProduct,
            sellers.find((seller) => seller.id === sale.vendedorId),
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

  return (
    <section className="space-y-6">
      <PageHeader
        title="Produtos"
        description="Gerencie catalogo, categorias, precos, estoque e status comercial dos produtos."
      />

      <DataSyncNotice isLoading={isLoading} error={syncError} />

      <div className="grid gap-4 md:grid-cols-3">
        <MetricCard
          label="Produtos ativos"
          value={String(activeProductsCount)}
          helper="Disponiveis para venda"
          icon={<PackagePlus className="h-4 w-4" aria-hidden="true" />}
        />
        <MetricCard
          label="Estoque total"
          value={`${totalStock} un.`}
          helper="Soma de todos os produtos"
          icon={<Boxes className="h-4 w-4" aria-hidden="true" />}
        />
        <MetricCard
          label="Estoque baixo"
          value={String(lowStockCount)}
          helper="Produtos que precisam de atencao"
          icon={<AlertTriangle className="h-4 w-4" aria-hidden="true" />}
        />
      </div>

      <ProductForm
        values={formValues}
        isEditing={Boolean(editingProductId)}
        onChange={setFormValues}
        onSubmit={handleSubmitProduct}
        onCancelEdit={handleCancelEdit}
      />

      <ProductTable
        products={sortedProducts}
        onEdit={handleEditProduct}
        onDuplicate={handleDuplicateProduct}
        onToggleStatus={handleToggleStatus}
        onDelete={handleDeleteProduct}
      />
    </section>
  );
}
