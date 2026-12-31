// Times three read endpoints of a running server, one request at a time.
const BASE = `http://localhost:${process.env.PORT || 5050}/api`;
const PATHS = ['/ideas', '/ideas/similar?title=order+lunch+ahead+of+time', '/roadmap'];
const RUNS = 200;

async function benchmark(path) {
  const times = [];
  for (let i = 0; i < RUNS; i++) {
    const start = performance.now();
    const res = await fetch(BASE + path);
    await res.text();
    if (!res.ok) throw new Error(`${path} returned ${res.status}`);
    times.push(performance.now() - start);
  }
  times.sort((a, b) => a - b);
  const at = (p) => `${times[Math.floor(RUNS * p)].toFixed(1)} ms`;
  return { path, median: at(0.5), p95: at(0.95) };
}

(async () => {
  const rows = [];
  for (const path of PATHS) rows.push(await benchmark(path));
  console.table(rows);
})();
