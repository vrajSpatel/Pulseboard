const { tokenize, buildIndex, findSimilar, findPairs } = require('../src/lib/similarity');
const { riceScore, parseRice } = require('../src/lib/rice');

const ideas = [
  { title: 'Schedule an order for later', description: 'Pick a pickup time' },
  { title: 'Scheduled pickup', description: 'Choose the time of my order' },
  { title: 'Vegan filter', description: 'Only show plant based dishes' },
];

test('tokenize drops stopwords and joins word forms', () => {
  expect(tokenize('The orders I ordered')).toEqual(tokenize('ordering an order'));
  expect(tokenize('allergies')).toEqual(tokenize('allergy'));
});

test('findSimilar ranks by score and explains the match', () => {
  const [first, ...rest] = findSimilar(buildIndex(ideas), { title: 'schedule my pickup' });
  expect(first.idea).toBe(ideas[1]);
  expect(first.terms).toContain('pickup');
  expect(rest.map((match) => match.idea)).not.toContain(ideas[2]);
});

test('an identical idea scores 1 and unrelated text finds nothing', () => {
  const index = buildIndex(ideas);
  expect(findSimilar(index, ideas[2])[0].score).toBeCloseTo(1);
  expect(findSimilar(index, { title: 'helicopter' })).toEqual([]);
});

test('findPairs lists each pair once', () => {
  expect(findPairs(buildIndex(ideas))).toHaveLength(1);
});

test('RICE is reach x impact x confidence / effort', () => {
  expect(riceScore({ reach: 40, impact: 2, confidence: 80, effort: 4 })).toBe(16);
});

test.each([
  [{ reach: -1 }, /Reach/],
  [{ impact: 5 }, /Impact/],
  [{ confidence: 40 }, /Confidence/],
  [{ effort: 0 }, /Effort/],
])('parseRice rejects %o', (change, message) => {
  const valid = { reach: 10, impact: 1, confidence: 80, effort: 1 };
  expect(parseRice(valid).error).toBeUndefined();
  expect(parseRice({ ...valid, ...change }).error).toMatch(message);
});
