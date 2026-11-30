export const fmt = (n: number) => new Intl.NumberFormat("id-ID").format(Math.round(n));
export const gm = (n: number) =>
  new Intl.NumberFormat("id-ID", { maximumFractionDigits: 3 }).format(n);
export const rp = (n: number) => (n < 0 ? "−" : "") + "Rp " + fmt(Math.abs(n));
export const digits = (v: string) => +(v || "").replace(/\D/g, "") || 0;
export const dec = (v: string) => parseFloat(String(v || "").replace(",", ".")) || 0;
export const cap = (x: string) => (x ? x[0].toUpperCase() + x.slice(1) : "");

export const today = () => {
  const d = new Date();
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 10);
};

export const fd = (s?: string) => {
  const [y, m, d] = (s || "").split("-");
  return d ? `${d}/${m}/${y.slice(2)}` : "-";
};

export const uid = (prefix: string) =>
  prefix + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
