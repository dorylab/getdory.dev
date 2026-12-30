export const rankingQuery = `SELECT i.domain, COUNT(DISTINCT r.item_id) AS distinct_posts
FROM hacker_news.top_rankings AS r
JOIN hacker_news.items AS i ON i.id = r.item_id
WHERE r.rank <= 10
  AND NULLIF(TRIM(i.domain), '') IS NOT NULL
GROUP BY i.domain
ORDER BY distinct_posts DESC, i.domain
LIMIT 5;`;

// Hacker News Demo, June 21 to July 21, 2026. Count each post once across all snapshots.
export const fullRankings = [
  ['github.com', 110],
  ['arxiv.org', 20],
  ['ycombinator.com', 19],
  ['economist.com', 14],
  ['bbc.com', 13],
] as const;

export const lastWeekRankings = [
  ['github.com', 19],
  ['bbc.com', 5],
  ['arxiv.org', 4],
  ['spectrum.ieee.org', 4],
  ['ycombinator.com', 4],
] as const;
