// TF-IDF with cosine similarity. A word counts for more when it is frequent in
// one idea and rare across all the others.

const STOPWORDS = new Set(
  `a about after all also am an and any app are as at be because been before being but by can
  could did do does doing don for from get give had has have how i if in instead into is it its
  just know let like make me more my need no not of on one only option or our out please really
  see should so some such than that the their them then there these they this to too up us use
  very want was we were what when where which while who why will with would you your biterun`.split(/\s+/)
);

// Best F1 on the tuning half of data/labeled-requests.json, see METRICS.md.
const THRESHOLD = 0.3;

function stem(word) {
  return word
    .replace(/ies$/, 'y')
    .replace(/(ss|sh|ch|x)es$/, '$1')
    .replace(/([^s])s$/, '$1')
    .replace(/(.{3,})(?:ing|ed)$/, '$1')
    .replace(/(.{3,})er$/, '$1')
    .replace(/([bdgmnprt])\1$/, '$1')
    .replace(/(.{3,})e$/, '$1');
}

function getWords(text) {
  return text
    .toLowerCase()
    .replace(/['’]/g, '')
    .split(/[^a-z0-9]+/)
    .filter((word) => word.length > 1 && !STOPWORDS.has(word));
}

const tokenize = (text) => getWords(text).map(stem);

function termCounts(text) {
  const counts = new Map();
  for (const term of tokenize(text)) counts.set(term, (counts.get(term) || 0) + 1);
  return counts;
}

function toVector(counts, idf) {
  const vector = new Map();
  let sum = 0;
  for (const [term, count] of counts) {
    if (!idf.has(term)) continue;
    const weight = (1 + Math.log(count)) * idf.get(term);
    vector.set(term, weight);
    sum += weight * weight;
  }
  const length = Math.sqrt(sum) || 1;
  for (const [term, weight] of vector) vector.set(term, weight / length);
  return vector;
}

// The title is repeated so it weighs more than the description.
const ideaText = ({ title, description = '' }) => `${title} ${title} ${description}`;

function buildIndex(ideas) {
  const docs = ideas.map((idea) => ({ idea, counts: termCounts(ideaText(idea)) }));
  const docFrequency = new Map();
  for (const { counts } of docs) {
    for (const term of counts.keys()) docFrequency.set(term, (docFrequency.get(term) || 0) + 1);
  }
  // Stems like "schedul" are hard to read, so keep one real word for each.
  const words = new Map(ideas.flatMap((idea) => getWords(ideaText(idea)).map((word) => [stem(word), word])));
  const idf = new Map();
  for (const [term, df] of docFrequency) idf.set(term, Math.log((docs.length + 1) / (df + 1)) + 1);
  return {
    idf,
    words,
    docs: docs.map(({ idea, counts }) => ({ idea, vector: toVector(counts, idf) })),
  };
}

function compare(a, b, words) {
  const terms = [];
  let score = 0;
  for (const [term, weight] of a) {
    if (!b.has(term)) continue;
    const part = weight * b.get(term);
    score += part;
    terms.push([term, part]);
  }
  terms.sort((x, y) => y[1] - x[1]);
  return { score, terms: terms.slice(0, 3).map(([term]) => words.get(term)) };
}

function findSimilar(index, draft, { limit = 3, threshold = THRESHOLD, exclude } = {}) {
  const vector = toVector(termCounts(ideaText(draft)), index.idf);
  return index.docs
    .filter(({ idea }) => idea !== exclude)
    .map(({ idea, vector: other }) => ({ idea, ...compare(vector, other, index.words) }))
    .filter(({ score }) => score >= threshold)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}

function findPairs(index, threshold = THRESHOLD) {
  const pairs = [];
  index.docs.forEach((a, i) => {
    for (const b of index.docs.slice(i + 1)) {
      const { score, terms } = compare(a.vector, b.vector, index.words);
      if (score >= threshold) pairs.push({ a: a.idea, b: b.idea, score, terms });
    }
  });
  return pairs.sort((x, y) => y.score - x.score);
}

module.exports = { tokenize, buildIndex, findSimilar, findPairs, THRESHOLD };
