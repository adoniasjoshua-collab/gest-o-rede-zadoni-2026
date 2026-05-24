import type { ReferralStatus } from "../types";

type ReferralStatusBadgeProps = {
  status: ReferralStatus;
};

export function ReferralStatusBadge({ status }: ReferralStatusBadgeProps) {
  const isPaid = status === "pago";

  return (
    <span
      className={[
        "inline-flex rounded-full px-2.5 py-1 text-xs font-semibold",
        isPaid
          ? "bg-emerald-50 text-emerald-700"
          : "bg-amber-50 text-amber-700",
      ].join(" ")}
    >
      {isPaid ? "Pago" : "Pendente"}
    </span>
  );
}
