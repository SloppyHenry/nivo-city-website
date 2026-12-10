// Proof of work for registering: find `loesung` so that SHA-256("aufgabe:loesung") starts with
// `bits` zero bits. Runs in a Web Worker (pow-worker.ts), or here in small async batches.

function zeroBits(h: Uint8Array): number {
  let n = 0;
  for (const b of h) {
    if (b === 0) n += 8;
    else return n + Math.clz32(b) - 24;
  }
  return n;
}

export async function solve(aufgabe: string, bits: number): Promise<string> {
  const enc = new TextEncoder();
  for (let i = 0; ; i++) {
    const h = new Uint8Array(await crypto.subtle.digest("SHA-256", enc.encode(`${aufgabe}:${i}`)));
    if (zeroBits(h) >= bits) return String(i);
    // Yield now and then so the page stays responsive when this runs without a worker.
    if (i % 2000 === 1999) await new Promise((r) => setTimeout(r, 0));
  }
}
