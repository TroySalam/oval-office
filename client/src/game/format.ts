export const fmtT = (v: number, d = 2) => `$${v.toFixed(d)}T`;
export const fmtB = (v: number, d = 1) => `$${v.toFixed(d)}B`;
export const fmtPct = (v: number, d = 1) => `${(v * 100).toFixed(d)}%`;
export const fmtPctVal = (v: number, d = 1) => `${v.toFixed(d)}%`;
export const fmtNumber = (v: number) => v.toLocaleString("en-US", { maximumFractionDigits: 1 });

export function monthName(m: number) {
  return ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"][m-1];
}

export function ratingColor(r: string) {
  if (r === "AAA") return "text-pos";
  if (r === "AA+" || r === "AA") return "text-gold";
  if (r === "A") return "text-orange-400";
  if (r === "BBB") return "text-orange-500";
  return "text-neg";
}
