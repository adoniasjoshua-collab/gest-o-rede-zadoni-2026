import { useEffect, useRef, useState } from "react";
import { loadFromStorage, saveToStorage } from "../../lib/localStorage";
import { isSupabaseConfigured, supabase } from "../../lib/supabase";
import {
  mapReferralFromSupabase,
  mapReferralToSupabase,
} from "./referralMappers";
import type { Referral } from "./types";

const STORAGE_KEY = "zadoni-club:referrals:renato-base-v1";

export function useReferrals() {
  const [referrals, setReferrals] = useState<Referral[]>(() =>
    loadFromStorage<Referral[]>(STORAGE_KEY, []),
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

    async function loadReferrals() {
      const { data, error } = await client
        .from("indicacoes")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) {
        setSyncError(error.message);
      } else {
        setReferrals(data.map(mapReferralFromSupabase));
      }

      hasLoadedRemoteData.current = true;
      setIsLoading(false);
    }

    void loadReferrals();
  }, []);

  useEffect(() => {
    saveToStorage(STORAGE_KEY, referrals);

    if (!isSupabaseConfigured || !supabase || !hasLoadedRemoteData.current) {
      return;
    }
    const client = supabase;

    async function syncReferrals() {
      if (referrals.length === 0) {
        return;
      }

      const { error } = await client
        .from("indicacoes")
        .upsert(referrals.map(mapReferralToSupabase), { onConflict: "id" });

      setSyncError(error?.message ?? null);
    }

    void syncReferrals();
  }, [referrals]);

  return {
    referrals,
    setReferrals,
    isLoading,
    syncError,
  };
}
