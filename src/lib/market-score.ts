export function scoreOutOfTen(criteria: readonly { score: number }[]) {
  return criteria.reduce((sum, { score }) => sum + score, 0) * 10 / (criteria.length * 2);
}

export function displayMarketScore(score: number) {
  return score.toLocaleString("vi-VN", { maximumFractionDigits: 1 });
}
