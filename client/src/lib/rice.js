export const IMPACTS = [
  [0.25, 'Minimal'],
  [0.5, 'Low'],
  [1, 'Medium'],
  [2, 'High'],
  [3, 'Massive'],
];

export function riceScore({ reach, impact, confidence, effort }) {
  if (!(effort > 0)) return 0;
  return Math.round(((reach * impact * (confidence / 100)) / effort) * 10) / 10;
}

// Ranks ideas by score, using draft inputs for one idea in place of its saved ones.
export function rankIdeas(ideas, draftId, draft) {
  return ideas
    .map((idea) => {
      if (idea._id === draftId) return { ...idea, score: riceScore(draft) };
      return { ...idea, score: idea.rice ? idea.rice.score : null };
    })
    .sort((a, b) => (b.score ?? -1) - (a.score ?? -1));
}
