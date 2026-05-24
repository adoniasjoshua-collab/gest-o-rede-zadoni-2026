import type { Sale } from "./types";

export type HourlyProfitPoint = {
  hour: number;
  label: string;
  salesCount: number;
  profit: number;
  accumulatedProfit: number;
};

export function getSalesFromDay(sales: Sale[], date = new Date()) {
  const targetDay = toLocalDateKey(date);

  return sales.filter((sale) => toLocalDateKey(new Date(sale.createdAt)) === targetDay);
}

export function getHourlyProfitTimeline(sales: Sale[]): HourlyProfitPoint[] {
  const profitByHour = sales.reduce<Record<number, { profit: number; count: number }>>(
    (acc, sale) => {
      const hour = new Date(sale.createdAt).getHours();
      const current = acc[hour] ?? { profit: 0, count: 0 };

      acc[hour] = {
        profit: current.profit + sale.saldoVendedor,
        count: current.count + 1,
      };

      return acc;
    },
    {},
  );

  let accumulatedProfit = 0;

  return Object.entries(profitByHour)
    .map(([hour, value]) => ({
      hour: Number(hour),
      salesCount: value.count,
      profit: value.profit,
    }))
    .sort((a, b) => a.hour - b.hour)
    .map((point) => {
      accumulatedProfit += point.profit;

      return {
        ...point,
        label: `${String(point.hour).padStart(2, "0")}:00`,
        accumulatedProfit,
      };
    });
}

function toLocalDateKey(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}
