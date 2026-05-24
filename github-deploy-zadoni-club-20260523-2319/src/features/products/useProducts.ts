import { useEffect, useRef, useState } from "react";
import { isSupabaseConfigured, supabase } from "../../lib/supabase";
import { loadFromStorage, saveToStorage } from "../../lib/localStorage";
import { initialProducts } from "./mockProducts";
import { mapProductFromSupabase, mapProductToSupabase } from "./productMappers";
import type { Product } from "./types";

const STORAGE_KEY = "zadoni-club:products";

export function useProducts() {
  const [products, setProducts] = useState<Product[]>(() =>
    loadFromStorage(STORAGE_KEY, initialProducts).map(normalizeProduct),
  );
  const [isLoading, setIsLoading] = useState(isSupabaseConfigured);
  const [syncError, setSyncError] = useState<string | null>(null);
  const hasLoadedRemoteData = useRef(!isSupabaseConfigured);

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      hasLoadedRemoteData.current = true;
      return;
    }
    const client = supabase;

    async function loadProducts() {
      const { data, error } = await client
        .from("produtos")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) {
        setSyncError(error.message);
      } else {
        setProducts(data.map(mapProductFromSupabase).map(normalizeProduct));
      }

      hasLoadedRemoteData.current = true;
      setIsLoading(false);
    }

    void loadProducts();
  }, []);

  useEffect(() => {
    saveToStorage(STORAGE_KEY, products);

    if (!isSupabaseConfigured || !supabase || !hasLoadedRemoteData.current) {
      return;
    }
    const client = supabase;

    async function syncProducts() {
      if (products.length === 0) {
        return;
      }

      const { error } = await client
        .from("produtos")
        .upsert(products.map(mapProductToSupabase), { onConflict: "id" });

      setSyncError(error?.message ?? null);
    }

    void syncProducts();
  }, [products]);

  return {
    products,
    setProducts,
    isLoading,
    syncError,
    deleteProductFromSupabase,
  };

  async function deleteProductFromSupabase(productId: string) {
    if (!isSupabaseConfigured || !supabase) {
      return null;
    }

    const { error } = await supabase.from("produtos").delete().eq("id", productId);
    setSyncError(error?.message ?? null);

    return error;
  }
}

function normalizeProduct(product: Product): Product {
  const normalizedProduct = {
    ...product,
    codigo: product.codigo ?? "",
    observacaoInterna: product.observacaoInterna ?? "",
    imagemUrl: product.imagemUrl ?? "",
    custoInternoAdmin:
      product.custoInternoAdmin ?? (product as unknown as { precoCusto?: number }).precoCusto ?? 0,
    valorRepasseZadoni:
      product.valorRepasseZadoni ??
      (product as unknown as { precoSugerido?: number }).precoSugerido ??
      0,
    precoSugeridoVenda:
      product.precoSugeridoVenda ??
      (product as unknown as { precoSugerido?: number }).precoSugerido ??
      0,
    pontosPorVenda: product.pontosPorVenda ?? 0,
  };

  return normalizedProduct;
}
