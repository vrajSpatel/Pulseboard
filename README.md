# Pulseboard

A feedback portal that follows a feature request from the first vote to whether people used it after it shipped.

![Public board with ideas and votes](docs/images/board.png)
![PM dashboard with adoption, weekly votes and RICE scores](docs/images/dashboard.png)

## What it is, without the jargon

Imagine a campus food ordering app called BiteRun (it's made up for this project). Students keep asking for things: "let me order ahead", "show me what has nuts in it". Those requests usually end up scattered across emails and chats, the same one arrives ten times, and nobody who asked ever hears back.

Pulseboard gives them one place:

1. **Students post ideas and vote.** While someone types, the site shows similar ideas that already exist, so they can vote instead of posting a copy.
2. **The product manager decides what comes first.** A product manager (PM) is the person who chooses what a team builds. Each idea gets a score based on how many people it helps, how much, and how long it takes.
3. **Everyone sees the plan.** A public roadmap has three columns: Now, Next and Later.
4. **People hear back.** When an idea ships, everyone who voted for it or followed it gets a message.
5. **The team checks whether it worked.** Pulseboard counts how many of the people who asked for a feature used it within 14 days.

Step 5 is why I built this. A feature with lots of votes can still go unused, and a vote count alone won't tell you.

## Features

- Public board with voting, comments, following, search and categories
- Duplicate finder based on TF-IDF, a way of comparing texts by their distinctive words
- Merging that moves votes, followers and comments, and counts a person once if they voted for both ideas
- RICE scoring (reach × impact × confidence ÷ effort) that shows the new ranking before you save
- Drag-and-drop roadmap, changelog, in-app notifications and email
- An events API that receives usage data, and an adoption chart built from it

## Results

| What | Result |
| --- | --- |
| Duplicate requests that got at least one correct suggestion | 60% (30 of 50) |
| All duplicate pairs found in the top three | 33% (32 of 96) |
| Suggestions that were wrong | 29% (13 of 45) |
| Similar-idea search, median response | 13.9 ms |
| Automated tests | 31 passing |

The duplicate numbers come from the half of a 150-request test set that wasn't used for tuning. The finder matches words, not meaning, so it misses pairs like "Dark mode" and "Night theme". The test set and the usage data are made up. [METRICS.md](METRICS.md) has the method and commands.

## How it works

```mermaid
flowchart LR
  Student & PM --> Web[React app]
  Web --> API[Express API]
  BiteRun[BiteRun simulator] -- feature_used events --> API
  API --> DB[(MongoDB)]
  API --> Similarity[TF-IDF duplicate finder]
  API --> Mail[Mailpit test inbox]
```

React, Vite, Tailwind CSS, Node.js, Express, MongoDB, Jest, Vitest, Docker and GitHub Actions. Everything is free and runs on your own computer.

```
client/src     pages, components and the live RICE ranking
server/src     models, routes, and lib/ for similarity, RICE, adoption and notifications
server/scripts demo data, BiteRun simulator, evaluation and benchmark
server/data    labelled duplicate requests
docs           PRD and prioritization guide
```

## Run it

You need [Docker Desktop](https://www.docker.com/products/docker-desktop/). On Windows, double-click `run.bat`. Otherwise:

```
cp .env.example .env
docker compose up -d --build --wait
docker compose exec app node server/scripts/seed.js
docker compose exec app node server/scripts/simulate.js
```

Open http://localhost:5050 and log in with password `biterun123` as `pm@pulseboard.dev` (product manager) or `user@pulseboard.dev` (student). [HOW_TO_RUN.md](HOW_TO_RUN.md) covers development setup, tests and troubleshooting.

## Tests

```
npm ci
docker compose up -d mongo
npm run lint
npm test
```

## Product docs

- [PRD](docs/PRD.md): the problem, users, goals and success metrics
- [Prioritization](docs/prioritization.md): RICE with a worked example

## What I would build next

- Let PMs dismiss a suggested duplicate so it doesn't come back
- Compare ideas by meaning with a small local embedding model, measured on the same test set
- Limit login attempts and add password reset before putting it online
