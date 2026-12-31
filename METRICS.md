# Metrics

Measured on December 31, 2026 on a Windows 11 laptop with Node.js 22.17.

## Duplicate finder

Command: `npm run evaluate`

`server/data/labeled-requests.json` has 150 made-up requests: 101 belong to 37 groups that ask for the same thing, and 49 are unique. I wrote them for this project, so real feedback may give different numbers.

Each request is compared with the other 149, and the top three above the threshold count as suggestions. Half of the groups chose the threshold. The other half was held out, and those are the numbers to quote.

| | Tuning half | Held-out half | All 150 |
| --- | --- | --- | --- |
| Duplicate pairs found (recall) | 52.2% (48/92) | **33.3% (32/96)** | 42.6% (80/188) |
| Wrong suggestions | 12.7% (7/55) | **28.9% (13/45)** | 20.0% (20/100) |
| Requests with at least one correct suggestion | 76.5% (39/51) | **60.0% (30/50)** | 68.3% (69/101) |

Choosing the threshold on the tuning half (F1 balances finding duplicates against wrong suggestions):

| Threshold | Recall | Wrong | F1 |
| --- | --- | --- | --- |
| 0.20 | 67.4% | 53.0% | 0.554 |
| 0.25 | 60.9% | 33.3% | 0.636 |
| **0.30** | 52.2% | 12.7% | **0.653** |
| 0.35 | 43.5% | 9.1% | 0.588 |

## Response times

Command: `npm run benchmark -w server`, against the Docker setup with 27 ideas and 646 votes. 200 requests per path, one at a time.

| Path | Median | 95th percentile |
| --- | --- | --- |
| `/api/ideas` | 11.4 ms | 17.3 ms |
| `/api/ideas/similar` | 13.9 ms | 20.9 ms |
| `/api/roadmap` | 10.0 ms | 13.6 ms |

## Tests

Command: `npm test`

31 passing: 27 API tests (Jest, Supertest) and 4 component tests (Vitest, React Testing Library).

## Demo usage data

Command: `npm run simulate`

Sends 208 `feature_used` events for four shipped ideas. The adoption percentages on the dashboard come from this simulation, so they show that the calculation works and say nothing about real users.
