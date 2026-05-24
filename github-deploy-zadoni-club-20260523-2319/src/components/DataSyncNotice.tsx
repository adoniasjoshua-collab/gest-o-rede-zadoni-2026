import { AlertTriangle, Loader2 } from "lucide-react";

type DataSyncNoticeProps = {
  isLoading: boolean;
  error: string | null;
};

export function DataSyncNotice({ isLoading, error }: DataSyncNoticeProps) {
  if (isLoading) {
    return (
      <div className="flex items-center gap-2 rounded-md border border-slate-200 bg-white px-4 py-3 text-sm text-slate-600">
        <Loader2 className="h-4 w-4 animate-spin text-emerald-700" />
        Sincronizando dados...
      </div>
    );
  }

  if (!error) {
    return null;
  }

  return (
    <div className="flex items-start gap-2 rounded-md border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
      <div>
        <strong className="block font-semibold">
          Dados salvos neste aparelho, mas sem sincronizar com Supabase.
        </strong>
        <span className="mt-1 block text-amber-800">{error}</span>
      </div>
    </div>
  );
}
