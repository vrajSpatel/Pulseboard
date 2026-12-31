const IMPACTS = [0.25, 0.5, 1, 2, 3];

function riceScore({ reach, impact, confidence, effort }) {
  return Math.round(((reach * impact * (confidence / 100)) / effort) * 10) / 10;
}

function parseRice(body) {
  const reach = Number(body.reach);
  const impact = Number(body.impact);
  const confidence = Number(body.confidence);
  const effort = Number(body.effort);
  if (!(reach >= 0 && Number.isFinite(reach))) return { error: 'Reach must be 0 or more' };
  if (!IMPACTS.includes(impact)) return { error: `Impact must be one of ${IMPACTS.join(', ')}` };
  if (!(confidence >= 50 && confidence <= 100)) return { error: 'Confidence must be 50 to 100' };
  if (!(effort > 0 && Number.isFinite(effort))) return { error: 'Effort must be more than 0' };
  const rice = { reach, impact, confidence, effort };
  return { rice: { ...rice, score: riceScore(rice) } };
}

module.exports = { riceScore, parseRice };
