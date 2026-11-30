/**
 * Evaluator rumus sederhana (tanpa eval). Mendukung + - × ÷ ( ) dan %.
 * Format Indonesia: koma = desimal, titik = pemisah ribuan ("1.000.000" = 1000000).
 * Operator yang dikenali: + - − * x × / ÷ :
 */
function parseNum(raw: string): number | null {
  let t = raw;
  if (t.includes(",")) t = t.replace(/\./g, "").replace(",", ".");
  else if (/^\d{1,3}(\.\d{3})+$/.test(t)) t = t.replace(/\./g, "");
  else if ((t.match(/\./g) || []).length > 1) return null;
  const n = parseFloat(t);
  return Number.isFinite(n) ? n : null;
}

export function evalExpr(src: string): number | null {
  const s = src
    .replace(/^\s*=/, "")
    .replace(/[×xX]/g, "*")
    .replace(/[÷:]/g, "/")
    .replace(/[−–]/g, "-")
    .replace(/\s+/g, "");
  if (!s) return null;
  let i = 0;
  const peek = () => s[i];

  function num(): number | null {
    const m = /^(?:\d[\d.]*(?:,\d+)?|,\d+)/.exec(s.slice(i));
    if (!m) return null;
    i += m[0].length;
    return parseNum(m[0]);
  }
  function primary(): number | null {
    if (peek() === "(") {
      i++;
      const v = expr();
      if (v === null || peek() !== ")") return null;
      i++;
      return v;
    }
    return num();
  }
  function postfix(): number | null {
    let v = primary();
    while (v !== null && peek() === "%") { i++; v = v / 100; }
    return v;
  }
  function unary(): number | null {
    if (peek() === "-") { i++; const v = unary(); return v === null ? null : -v; }
    if (peek() === "+") { i++; return unary(); }
    return postfix();
  }
  function term(): number | null {
    let v = unary();
    while (v !== null && (peek() === "*" || peek() === "/")) {
      const op = s[i++];
      const r = unary();
      if (r === null) return null;
      if (op === "/") { if (r === 0) return null; v = v / r; } else v = v * r;
    }
    return v;
  }
  function expr(): number | null {
    let v = term();
    while (v !== null && (peek() === "+" || peek() === "-")) {
      const op = s[i++];
      const r = term();
      if (r === null) return null;
      v = op === "+" ? v + r : v - r;
    }
    return v;
  }

  const v = expr();
  if (v === null || i !== s.length || !Number.isFinite(v)) return null;
  return Number(v.toFixed(10));
}
