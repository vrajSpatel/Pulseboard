# Pulseboard PRD

A PRD (product requirements document) says what a product should do, for whom, and how you will know it worked.

## Problem

BiteRun is a fictional campus food ordering app. Its students send requests by email, in chats and in app reviews. The team can't tell how many people want the same thing, students never hear what happened to their request, and nobody checks whether a finished feature gets used by the people who asked for it.

## Users

- **Students** want to be heard without much effort and to know when something changes.
- **The product manager** needs to see demand, defend an order of work, and learn from past decisions.

## Goals

1. Collect requests in one place with as few copies as possible.
2. Make priorities explainable: anyone can see the inputs behind a rank.
3. Tell everyone who asked when their idea ships.
4. Measure whether they used it.

## Non-goals

- Replacing a task tracker for engineers
- Several products or companies in one installation
- Private feedback or customer support
- Automatic merging. A person always decides.

## User stories

| As a | I want to | So that |
| --- | --- | --- |
| Student | see similar ideas while I type | I can vote instead of posting a copy |
| Student | follow an idea | I hear when it moves or ships |
| Visitor | read the roadmap without an account | I know what is coming |
| PM | merge duplicates without losing votes | demand is counted correctly |
| PM | change one RICE input and see the new rank | I know which estimate matters most |
| PM | write one release note | the changelog and all notifications are done in one step |
| PM | see adoption for each shipped idea | I learn which requests were worth building |

## Success metrics

The **north star metric** is the one number that best shows the product is doing its job. Here it is **requester adoption**: the share of people who voted for or followed an idea and used the feature within 14 days of release.

| Metric | Target | Where it stands |
| --- | --- | --- |
| Requester adoption, averaged over shipped ideas | 50% | Needs real users. Demo data is simulated. |
| Duplicate requests that get a correct suggestion | 75% | 60% on the held-out test set |
| Wrong suggestions | Under 30% | 29% on the held-out test set |
| Open ideas with a RICE score | 80% | 17 of 23 in the demo data |

The targets are my starting guesses, to be revised after a first month with real users.

## Risks

- **Votes come from the loudest users.** Reach starts from votes and followers, but the PM can replace it with a better estimate.
- **Word matching misses paraphrases.** The PM can only merge pairs the finder suggests, so some copies will stay. The labelled test set makes any improvement measurable.
- **Use within 14 days is not the same as value.** Someone may try a feature once and leave. Repeat use would be the next thing to measure.
- **Scores look more exact than they are.** RICE is built from estimates, so close scores should be treated as a tie.
