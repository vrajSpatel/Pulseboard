// Measures the duplicate finder on data/labeled-requests.json.
// Even groups choose the threshold, odd groups are held out for the final numbers.
const requests = require('../data/labeled-requests.json');
const { buildIndex, findSimilar, THRESHOLD } = require('../src/lib/similarity');

const index = buildIndex(requests);
const groups = [...new Set(requests.map((r) => r.group).filter(Boolean))];
const singles = requests.filter((r) => !r.group);

function half(remainder) {
  return requests.filter((r) =>
    r.group ? groups.indexOf(r.group) % 2 === remainder : singles.indexOf(r) % 2 === remainder
  );
}

const percent = (part, whole) => (whole ? ((part / whole) * 100).toFixed(1) + '%' : '-');

function measure(queries, threshold) {
  let total = 0;
  let found = 0;
  let shown = 0;
  let withDuplicate = 0;
  let helped = 0;
  for (const request of queries) {
    const duplicates = request.group
      ? requests.filter((r) => r !== request && r.group === request.group)
      : [];
    const suggestions = findSimilar(index, request, { threshold, exclude: request });
    const correct = suggestions.filter(({ idea }) => duplicates.includes(idea)).length;
    total += duplicates.length;
    found += correct;
    shown += suggestions.length;
    if (duplicates.length) withDuplicate += 1;
    if (correct) helped += 1;
  }
  const recall = found / total;
  const precision = shown ? found / shown : 0;
  return {
    threshold,
    recall: `${percent(found, total)} (${found}/${total})`,
    wrong: `${percent(shown - found, shown)} (${shown - found}/${shown})`,
    'at least one hit': `${percent(helped, withDuplicate)} (${helped}/${withDuplicate})`,
    F1: ((2 * precision * recall) / (precision + recall)).toFixed(3),
  };
}

const thresholds = [0.05, 0.1, 0.15, 0.2, 0.25, 0.3, 0.35, 0.4];
console.log(`${requests.length} requests, ${groups.length} duplicate groups`);
console.log('\nTuning half');
console.table(thresholds.map((t) => measure(half(0), t)));
console.log(`Held-out half at the chosen threshold (${THRESHOLD})`);
console.table([measure(half(1), THRESHOLD)]);
console.log('All requests');
console.table([measure(requests, THRESHOLD)]);
