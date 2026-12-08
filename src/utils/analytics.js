export const currency = (value) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(Number(value) || 0);

export function parseDate(value) {
  if (!value) return null;
  const direct = new Date(value);
  if (!Number.isNaN(direct.getTime())) return direct;
  const match = String(value).match(/^(\d{1,2})\s+([A-Za-z]{3})\s+(\d{4})(?:,?\s+(\d{1,2}):(\d{2})\s*(AM|PM))?/i);
  if (!match) return null;
  const months = ["jan","feb","mar","apr","may","jun","jul","aug","sep","oct","nov","dec"];
  let hour = Number(match[4] || 0);
  if (match[6]?.toUpperCase() === "PM" && hour < 12) hour += 12;
  if (match[6]?.toUpperCase() === "AM" && hour === 12) hour = 0;
  const date = new Date(Number(match[3]), months.indexOf(match[2].toLowerCase()), Number(match[1]), hour, Number(match[5] || 0));
  return Number.isNaN(date.getTime()) ? null : date;
}

export function periodStart(period, now = new Date()) {
  const start = new Date(now);
  if (period === "7d" || period === "30d") start.setDate(start.getDate() - (period === "7d" ? 6 : 29));
  else if (period === "3m" || period === "6m") start.setMonth(start.getMonth() - (period === "3m" ? 3 : 6));
  else { start.setMonth(0, 1); }
  start.setHours(0, 0, 0, 0);
  return start;
}

export function aggregateSales(sales, start, end, period) {
  const map = new Map();
  for (const sale of sales) {
    const date = parseDate(sale.date);
    if (!date || date < start || date > end) continue;
    const bucket = new Date(date);
    if (period === "year" || period.endsWith("m")) bucket.setDate(1);
    else if (period === "30d") bucket.setDate(bucket.getDate() - ((bucket.getDay() + 6) % 7));
    bucket.setHours(0, 0, 0, 0);
    const key = bucket.toISOString().slice(0, 10);
    map.set(key, (map.get(key) || 0) + Number(sale.amount || 0));
  }
  const cursor = new Date(start); cursor.setHours(0,0,0,0);
  if (period === "year" || period.endsWith("m")) cursor.setDate(1);
  else if (period === "30d") cursor.setDate(cursor.getDate() - ((cursor.getDay() + 6) % 7));
  const result = [];
  while (cursor <= end && result.length < 400) {
    const key = cursor.toISOString().slice(0,10);
    result.push({ key, date: new Date(cursor), amount: map.get(key) || 0 });
    if (period === "year" || period.endsWith("m")) cursor.setMonth(cursor.getMonth() + 1, 1);
    else if (period === "30d") cursor.setDate(cursor.getDate() + 7);
    else cursor.setDate(cursor.getDate() + 1);
  }
  return result;
}
