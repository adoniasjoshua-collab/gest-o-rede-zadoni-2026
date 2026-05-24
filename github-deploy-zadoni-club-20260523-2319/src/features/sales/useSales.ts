import { useEffect, useRef, useState } from "react";
import { loadFromStorage, saveToStorage } from "../../lib/localStorage";
import { isSupabaseConfigured, supabase } from "../../lib/supabase";
import { mapSaleFromSupabase, mapSaleToSupabase } from "./saleMappers";
import type { Sale } from "./types";

const STORAGE_KEY = "zadoni-club:sales:renato-base-v1";

export function useSales() {
  const [sales, setSales] = useState<Sale[]>(() =>
    loadFromStorage<Sale[]>(STORAGE_KEY, []).map(normalizeSale),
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

    async function loadSales() {
      const { data, error } = await client
        .from("vendas")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) {
        setSyncError(error.message);
      } else {
        setSales(data.map(mapSaleFromSupabase).map(normalizeSale));
      }

      hasLoadedRemoteData.current = true;
      setIsLoading(false);
    }

    void loadSales();
  }, []);

  useEffect(() => {
    saveToStorage(STORAGE_KEY, sales);

    if (!isSupabaseConfigured || !supabase || !hasLoadedRemoteData.current) {
      return;
    }
    const client = supabase;

    async function syncSales() {
      if (sales.length === 0) {
        return;
      }

      const { error } = await client
        .from("vendas")
        .upsert(sales.map(mapSaleToSupabase), { onConflict: "id" });

      setSyncError(error?.message ?? null);
    }

    void syncSales();
  }, [sales]);

  return {
    sales,
    setSales,
    isLoading,
    syncError,
    deleteSaleFromSupabase,
  };

  async function deleteSaleFromSupabase(saleId: string) {
    if (!isSupabaseConfigured || !supabase) {
      return null;
    }

    const { error } = await supabase.from("vendas").delete().eq("id", saleId);
    setSyncError(error?.message ?? null);

    return error;
  }
}

function normalizeSale(sale: Sale): Sale {
  return {
    ...sale,
    status: sale.status ?? "paga",
    comprovantePixUrl: sale.comprovantePixUrl ?? "",
    tipoVendedor: sale.tipoVendedor ?? "seller",
  };
}
