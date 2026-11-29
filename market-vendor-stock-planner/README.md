# Market Vendor Stock Planner

> Help a farmers' market stall decide how much to bring next Saturday.

**Build status:** Complete · Stage 1 · practice

**Repo:** https://github.com/techbrobolu/market-vendor-stock-planner

## Table of contents

- [The problem](#the-problem)
- [Who it's for](#who-its-for)
- [Features](#features)
- [Tech stack](#tech-stack)
- [Architecture](#architecture)
- [Getting started](#getting-started)
- [Testing](#testing)
- [Decision records](#decision-records)
- [Known limitations](#known-limitations)
- [What I learned](#what-i-learned)
- [Roadmap](#roadmap)
- [License and credits](#license-and-credits)

## The problem

Dana sells sourdough and preserves at a weekly market. She either sells out by 10am or drives home with unsold loaves. She has six weeks of handwritten sales tallies. This planner reads past weeks, accounts for weather, and recommends quantities per product with a waste estimate.

## Who it's for

| Persona | Role | Core need | How this project serves them |
| --- | --- | --- | --- |
| Dana | Stall owner | A number per product she can trust, plus why. | `recommend()` returns an amount to make and an estimated waste percentage per product, based on her sales history and the forecast weather. |
| Kofi | Weekend helper | A simple packing list to load the van. | `printPackingList()` prints a formatted list with quantities and waste estimates for every product. |

## Features

### Implemented

- Represent weekly sales as an array of `SaleRecord` objects: `{ week, productName, amountStocked, amountSold, isSoldOut, weather }`
- Compute sell-through rate and average demand per product
- Recommend next week's quantity with an adjustable safety margin
- Apply a weather modifier (rainy = −10%, cloudy = −5%, sunny = no change)
- Include a waste estimate (%) in every recommendation
- Print a formatted packing list with quantities and waste estimates

### Acceptance criteria

- ✅ Sold-out weeks are excluded from demand calculations — they skew averages upward
- ✅ Changing the margin changes recommendations predictably
- ✅ No product recommendation is negative or fractional (all values are `Math.round`ed)

## Tech stack

| Choice | Why |
| --- | --- |
| TypeScript | Catching shape mismatches at compile time — especially useful when every function passes records between each other |
| Vitest | Fast, zero-config test runner that works natively with the project's module setup |

## Architecture

```text
sampleData (SaleRecord[])
  → groupUnsoldOut()         filters sold-out weeks, groups by product
      → recommend()          computes amountToMake + amountToWaste per product
      → printPackingList()   formats and returns the full packing list string
```

**Data model:** A `SaleRecord` captures one product's performance for one market week — amount stocked, amount sold, whether it sold out, and the weather. A `Recommendation` is the output: product name, how much to make, and estimated waste percentage.

**Key constraint:** Sold-out weeks are excluded before any calculation. A sell-out means demand was at least X, not exactly X — including them would undercount true demand.

## Getting started

### Prerequisites

- Node.js (v18+)
- npm or pnpm

### Installation

```bash
git clone https://github.com/techbrobolu/market-vendor-stock-planner
cd market-vendor-stock-planner
npm install
```

### Usage

```ts
import { groupUnsoldOut, recommend, printPackingList } from './src/index';
import { sampleData } from './src/utils/sample-data';

// Get a recommendation for one product
const grouped = groupUnsoldOut(sampleData);
const rec = recommend(grouped, 'sourdough', { marginInDecimal: 0.2, weather: 'sunny' });
// → { productName: 'sourdough', amountToMake: 22, amountToWaste: 22 }

// Or print the full packing list
const list = printPackingList(sampleData, { marginInDecimal: 0.2, weather: 'rainy' });
// → "Your recommended packing list for a rainy weather is:\n\nsourdough: 19 with an estimated wastage of 22%\n..."
```

## Testing

```bash
npm test
```

| Area | What is covered |
| --- | --- |
| Unit | All pure functions — grouping, averages, sell-through rate, recommendations, packing list output |
| Edge cases | Sold-out-only input, unknown product names, empty sales data |

**26 tests, all passing.**

## Decision records

### ADR-001 — Exclude sold-out weeks from all demand calculations

- **Status:** Accepted
- **Context:** Sold-out weeks record `amountSold === amountStocked`, which understates true demand. Including them pulls averages down and produces conservative recommendations.
- **Decision:** `groupUnsoldOut()` filters sold-out records before any calculation. All downstream functions — `recommend()`, `printPackingList()` — receive pre-filtered data.
- **Consequences:** Recommendations are based on weeks where Dana had leftover stock. The tradeoff is a smaller sample size, but more honest demand signals.

### ADR-002 — Merge waste estimate into `recommend()` instead of a standalone function

- **Status:** Accepted
- **Context:** A standalone `estimateWastage()` required computing `getAverageSold` and `getAverageStocked` separately from `recommend()`, causing duplicate iterations over the same data.
- **Decision:** Waste estimate is calculated inline inside `recommend()` using the same `averageSold` and `averageStocked` values already computed there. `EstimateWastage` type was removed.
- **Consequences:** No duplicate computation. `Recommendation` now always includes `amountToWaste`. The tradeoff is that waste can't be queried independently without calling `recommend()`.

### ADR-003 — Rename `amountMade` → `amountStocked`

- **Status:** Accepted
- **Context:** `amountMade` was ambiguous — it could mean how much Dana baked or how much she brought to market. The relevant number is what she brought (stocked the stall with).
- **Decision:** Renamed to `amountStocked` across all files: types, sample data, functions, and tests.
- **Consequences:** More precise domain language. No functional change.

## Known limitations

- Weather modifier percentages are hardcoded (rainy = 0.9, cloudy = 0.95). There's no way to configure them without editing the source.
- `recommend()` calls `getAverageSold()` and `getAverageStocked()` with the full grouped sales object and extracts one product's value — both functions iterate all products to return one number.
- No trend detection — demand is treated as flat across all weeks regardless of direction.

## What I learned

### Learning goals

- Use `map`/`filter`/`reduce` confidently
- Separate calculation from formatting
- Name things clearly in a small domain

### Reflections

- Filtering sold-out weeks before grouping — rather than handling the flag inside each function — kept every downstream function simpler and more honest about what it's computing.
- Merging the waste estimate into `recommend()` was the right call once I saw the double-computation problem. The refactor also made the `Recommendation` type more useful as a single source of truth for the output.
- TypeScript function types (`type Recommend = ...`) caught signature mismatches early, especially when the `Recommendation` interface changed to include `amountToWaste`.

## Roadmap

### Stretch goals

- [ ] Detect trend (growing/shrinking demand) over the last 3 weeks
- [ ] Recommend ingredient purchasing from the packing list
- [ ] Make weather modifiers configurable via `Options`

## License and credits

MIT · Buildpath Stage 1 practice project
