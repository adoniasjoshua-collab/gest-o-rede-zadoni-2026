import { createClient } from "@supabase/supabase-js";
import type { Database, HealthCheck } from "./database.types";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

export const supabase = isSupabaseConfigured
  ? createClient<Database>(supabaseUrl, supabaseAnonKey)
  : null;

export type HealthCheckResult =
  | {
      ok: true;
      data: HealthCheck | null;
    }
  | {
      ok: false;
      error: string;
    };

export async function testSupabaseHealthCheck(): Promise<HealthCheckResult> {
  if (!supabase) {
    return {
      ok: false,
      error:
        "Supabase nao configurado. Defina VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY.",
    };
  }

  const { data, error } = await supabase
    .from("health_check")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error) {
    return {
      ok: false,
      error: error.message,
    };
  }

  return {
    ok: true,
    data,
  };
}
