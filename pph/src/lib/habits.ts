const shift = (key: string, days: number) => {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d + days)).toISOString().slice(0, 10);
};
// Streak = hari berturut-turut sampai hari ini; jika hari ini belum dicentang, dihitung dari kemarin.
export function calcStreak(dates: string[], today: string) {
  const set = new Set(dates);
  let cur = set.has(today) ? today : shift(today, -1);
  let n = 0;
  while (set.has(cur)) { n++; cur = shift(cur, -1); }
  return n;
}
