# Data Verification Prompt — electricvsgas

> Paste this entire prompt into Claude Code to run a full data audit.
> Run this monthly, or before any major content update.
> Claude Code needs web search enabled for this to work.

---

## Prompt

You are auditing the electricvsgas site for factual accuracy and data freshness.
Your job is to find anything that is wrong, outdated, or unverified — and output
a structured report with specific file locations and suggested corrections.

Be skeptical. If you cannot verify a number against an authoritative source, flag it.
Do not assume data from the codebase is correct just because it is there.

---

### Step 1 — Read all data files

Use the Astro MCP server to read every file that contains factual claims:

```
src/data/appliances.ts         ← default values, efficiency specs
src/data/energy-prices.ts      ← $/kWh and $/therm by state
src/data/ira-rebates.ts        ← federal + state rebate amounts
src/content/blog/*.mdx         ← all blog posts
src/pages/*.astro              ← any inline factual claims in page copy
```

Extract and list every factual claim you find. Group them into:
- Federal IRA credit amounts
- State rebate amounts and program names
- Energy prices by state
- Calculator default values (appliance costs, efficiency ratings)
- Blog post statistics and cited numbers

---

### Step 2 — Verify federal IRA credits

Search and verify each federal credit amount against official sources.
For each item, check: amount correct? income limits current? expiry date?

Search queries to run:
- "IRS form 5695 residential clean energy credit 2025 amounts"
- "IRS EV tax credit 30D 2025 income limits MSRP cap"
- "IRS EV used tax credit 25E 2025 amount"
- "IRA heat pump tax credit 25C 2025 maximum amount"
- "IRA heat pump water heater rebate 2025 federal amount"
- "IRA induction stove rebate 2025 HEEHRA amount"
- "IRA electric panel upgrade credit 2025 25C"
- "HOMES rebate program 2025 status update"
- "HEEHRA rebate program 2025 availability by state"

Authoritative sources to use (in order of trust):
1. irs.gov — for tax credit amounts and eligibility rules
2. energy.gov — for rebate program status and amounts
3. energystar.gov — for appliance eligibility lists
4. rewiringamerica.org — cross-reference calculator

For each federal item, output:
- What the codebase says
- What the authoritative source says
- Status: ✓ Correct / ⚠ Outdated / ✗ Wrong / ? Unverifiable
- Source URL and date retrieved

---

### Step 3 — Verify state rebate programs

Check each state program in src/data/ira-rebates.ts.
State programs change frequently — many have exhausted funding or changed amounts.

For each state in the data file, search:
- "[State] HEEHRA rebate program 2025 status"
- "[State] heat pump rebate 2025"
- "[State] EV rebate incentive 2025"
- "[State] electric appliance rebate 2025"

Check against:
- The state's official energy office website
- dsireusa.org (Database of State Incentives for Renewables & Efficiency)
- energysage.com/local-data/[state]/

Flag any program where:
- Funding has been exhausted or paused
- Amount has changed
- Eligibility rules have changed
- Program has ended
- New program exists that isn't in the data

---

### Step 4 — Verify energy prices

The site uses $/kWh and $/therm defaults by state. These should reflect
current EIA averages, not stale data.

Search: "EIA electricity prices by state 2025 average residential"
Search: "EIA natural gas prices by state 2025 residential"
Fetch: https://www.eia.gov/electricity/monthly/ (latest monthly data)
Fetch: https://www.eia.gov/dnav/ng/ng_pri_sum_dcu_nus_m.htm

For the national average and 10 highest-traffic states (CA, TX, FL, NY, WA,
CO, IL, GA, AZ, NC), compare the codebase value against the latest EIA figure.

Flag any state where the codebase value differs from EIA by more than $0.02/kWh
or $0.15/therm.

---

### Step 5 — Verify calculator physics and defaults

These are engineering constants and appliance specs. They change less often
but must be accurate.

Check each assumption:

**Conversions (should never change):**
- 1 therm = 100,000 BTU ✓ or ✗
- 1 kWh = 3,412 BTU ✓ or ✗

**Emission factors (update annually from EPA):**
Search: "EPA eGRID average US grid emissions factor 2024 lbs CO2 per kWh"
Search: "EPA natural gas combustion emission factor lbs CO2 per therm"
Compare against: epa.gov/egrid

**Appliance efficiency defaults:**
Search: "heat pump water heater UEF Energy Star minimum 2025"
Search: "heat pump COP cold climate minimum Energy Star 2025"
Search: "gas furnace AFUE minimum standard 2025"
Search: "induction cooktop efficiency percentage vs gas"
Check against: energystar.gov/products

Flag if any default in the codebase is outside the current Energy Star range
or contradicts a cited source.

**Appliance cost defaults:**
Search: "average heat pump installation cost 2025 US"
Search: "average gas furnace installation cost 2025"
Search: "heat pump water heater cost 2025 installed"
Search: "EV average price 2025 US new"
Check against: energysage.com, consumer reports, angi.com

Flag any default that differs from current market average by more than 20%.

---

### Step 6 — Audit blog posts

Read each MDX file in src/content/blog/.
For every specific statistic, credit amount, or cited fact, verify it.

Things to specifically check:
- EV tax credit income limits ($150k single / $300k joint — check current IRS rules)
- EV MSRP caps ($55k car / $80k SUV — check if still current)
- Cold climate heat pump operating temperature (cited as -13°F — verify)
- HPWH UEF rating cited (3.5 — check current Energy Star minimums)
- Any "studies show" or "according to" claims — find the actual source

For each blog post, output a list:
- Claim: (exact text)
- Status: ✓ Verified / ⚠ Outdated / ✗ Wrong / ? Needs source
- Source URL if found
- Suggested correction if wrong

---

### Step 7 — Output the audit report

Write the full report to a new file: `AUDIT_REPORT.md` in the project root.

Use this structure:

```markdown
# Data Audit Report
Generated: [date]
Auditor: Claude Code

## Summary
- Items checked: N
- ✓ Correct: N
- ⚠ Outdated (needs update): N
- ✗ Wrong (needs immediate fix): N
- ? Unverifiable (needs human review): N

## Critical fixes (✗ Wrong)
[List items that are factually incorrect with corrections]

## Updates needed (⚠ Outdated)
[List items that were correct but are now stale]

### Federal IRA Credits
[table: item | codebase value | actual value | source | status]

### State Rebates
[table: state | program | codebase value | actual value | status | source]

### Energy Prices
[table: state | codebase $/kWh | EIA $/kWh | delta | codebase $/therm | EIA $/therm | delta]

### Calculator Defaults
[table: appliance | field | codebase value | verified value | source | status]

### Blog Post Claims
[Per-post list of verified/flagged claims]

## Recommended code changes

For each ✗ or ⚠ item, provide the exact code change:

File: src/data/ira-rebates.ts
Line: ~42
Current:  maxAmount: 7500,
Correct:  maxAmount: 7500,   ← unchanged, or the corrected value
Source:   https://www.irs.gov/...

## Items requiring human review (?)
[List anything that couldn't be verified from web sources alone]
```

After writing AUDIT_REPORT.md, apply all ✗ Wrong fixes directly to the
source files using the Astro MCP server. Do not apply ⚠ Outdated changes
without listing them first — let the human decide which to update.

---

## How often to run this

| Trigger | Why |
|---|---|
| Monthly | Energy prices and state rebate funding change frequently |
| Before any deploy | Catch regressions from data edits |
| When IRS publishes tax year guidance | Usually Oct–Dec each year |
| When a state passes new energy legislation | Ad hoc |
| When users report incorrect numbers | Immediately |
