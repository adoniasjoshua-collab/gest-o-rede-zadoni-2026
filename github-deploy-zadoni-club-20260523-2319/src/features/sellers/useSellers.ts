import { useEffect, useRef, useState } from "react";
import { loadFromStorage, saveToStorage } from "../../lib/localStorage";
import { isSupabaseConfigured, supabase } from "../../lib/supabase";
import { initialSellers } from "./mockSellers";
import { mapSellerFromSupabase, mapSellerToSupabase } from "./sellerMappers";
import { getSellerLevelByPoints } from "./sellerUtils";
import type { Seller } from "./types";

const STORAGE_KEY = "zadoni-club:sellers:renato-base-v1";

export function useSellers() {
  const [sellers, setSellers] = useState<Seller[]>(() =>
    loadFromStorage(STORAGE_KEY, initialSellers).map(normalizeSellerLevel),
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

    async function loadSellers() {
      const { data, error } = await client
        .from("vendedores")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) {
        setSyncError(error.message);
      } else {
        setSellers(data.map(mapSellerFromSupabase).map(normalizeSellerLevel));
      }

      hasLoadedRemoteData.current = true;
      setIsLoading(false);
    }

    void loadSellers();
  }, []);

  useEffect(() => {
    saveToStorage(STORAGE_KEY, sellers);

    if (!isSupabaseConfigured || !supabase || !hasLoadedRemoteData.current) {
      return;
    }
    const client = supabase;

    async function syncSellers() {
      if (sellers.length === 0) {
        return;
      }

      const { error } = await client
        .from("vendedores")
        .upsert(sellers.map(mapSellerToSupabase), { onConflict: "id" });

      setSyncError(error?.message ?? null);
    }

    void syncSellers();
  }, [sellers]);

  return {
    sellers,
    setSellers,
    isLoading,
    syncError,
    deleteSellerFromSupabase,
  };

  async function deleteSellerFromSupabase(sellerId: string) {
    if (!isSupabaseConfigured || !supabase) {
      return null;
    }

    const { error } = await supabase.from("vendedores").delete().eq("id", sellerId);
    setSyncError(error?.message ?? null);

    return error;
  }
}

function normalizeSellerLevel(seller: Seller): Seller {
  return {
    ...seller,
    tipo: seller.tipo ?? "seller",
    nivelAtual: getSellerLevelByPoints(seller.pontosAcumulados),
  };
}
