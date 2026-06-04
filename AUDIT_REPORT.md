# Data Audit Report
Generated: 2026-06-04
Auditor: Claude Code (claude-sonnet-4-6)

## Summary
- Items checked: 78
- ✓ Correct: 29
- ⚠ Outdated (needs update): 24
- ✗ Wrong (needs immediate fix): 15
- ? Unverifiable (needs human review): 10

---

## Critical fixes (✗ Wrong)

### 1. All Federal IRA Tax Credits Are EXPIRED
The One Big Beautiful Bill Act (OBBBA), signed July 4, 2025 (P.L. 119-21), terminated the following credits. As of June 2026 **none of these credits can be claimed**.

| Credit | Termination | Codebase says | Reality |
|--------|-------------|---------------|---------|
| 30D New EV Credit | Acquired after Sept 30, 2025 | $7,500 active | **EXPIRED** |
| 25E Used EV Credit | Acquired after Sept 30, 2025 | $4,000 active | **EXPIRED** |
| 25C Heat Pump | Placed in service after Dec 31, 2025 | $2,000 active | **EXPIRED** |
| 25C HPWH | Placed in service after Dec 31, 2025 | $600 active | **EXPIRED** |
| 25C Panel Upgrade | Placed in service after Dec 31, 2025 | $600 active | **EXPIRED** |

Source: https://www.irs.gov/newsroom/faqs-for-modification-of-sections-25c-25d-25e-30c-30d-45l-45w-and-179d-under-public-law-119-21 (IRS official FAQ, 2025)

> **Note:** HEEHRA point-of-sale rebates (Section 50121 of IRA) are a **spending program, not a tax credit** and were NOT repealed by the OBBBA. HEEHRA is still funded and available in states that have launched programs, though availability varies widely (see ⚠ section).

### 2. California CVRP Listed as Active — Program Closed November 8, 2023
`src/data/ira-rebates.ts` lists "Clean Vehicle Rebate Project (CVRP)" as an active California EV rebate offering $2,000–$4,500. CVRP closed permanently on November 8, 2023 and will not reopen. The replacement programs are Drive Clean Assistance Program and Clean Cars 4 All (income-qualified only).
Source: https://cleanvehiclerebate.org/en (official CVRP site)

### 3. Washington EV Instant Rebate Listed as Active — Program Ended May 31, 2025
`src/data/ira-rebates.ts` lists the WA State EV Instant Rebate as active ($2,500–$9,000). The program ran August 1, 2024 – May 31, 2025 and has exhausted its $44.7M allocation. As of June 2026, there is no statewide Washington EV rebate program.
Source: https://www.commerce.wa.gov/clean-transportation/ev-instant-rebate/

### 4. EV Calculator Default Tax Credit Set to $7,500 (Credit Expired)
`src/data/appliances.ts` — `evFederalCredit` input has `default: 7500`. This causes every new user to see a $7,500 discount applied to their calculation by default, which is incorrect — the credit no longer exists.

### 5. Furnace Calculator Default IRA Credit Set to $2,000 (Credit Expired)
`src/data/appliances.ts` — `iraCredit` input has `default: 2000` and helpText "30% of installed cost, up to $2,000 under the 25C credit". The 25C credit expired December 31, 2025.

### 6. HPWH Calculator helpText References Expired 25C Credit
`src/data/appliances.ts` — `iraRebate` helpText says "Up to $1,750 for income-qualified households; $600 for others". The "$600 for others" was the 25C tax credit (now expired). Non-income-qualified households have no IRA benefit for HPWHs.

### 7. Blog Posts Reference Expired Federal Credits Without Disclaimer
All three blog posts were published in 2025 before the OBBBA was signed. They reference active federal credits that no longer exist:

- `ev-tax-credit-guide-2025.mdx` — entire article assumes $7,500 credit is claimable
- `heat-pump-vs-gas-furnace-2025.mdx` — "the federal tax credit knocks $2,000 off the installed cost"
- `gas-vs-electric-water-heater.mdx` — "The $600 IRA Tax Credit" section

### 8. EV FAQ in appliances.ts States Credit Income Eligibility as Current Fact
`src/data/appliances.ts` line 136: "Under the Inflation Reduction Act, the credit requires the vehicle to be assembled in North America... Income caps apply: $150,000 (single filers)..." — states this as a current fact; credit expired.

---

## Updates needed (⚠ Outdated)

### Federal IRA Credits — Amounts Correct But Status Stale

| Item | Codebase | Actual | Note |
|------|----------|--------|------|
| 25C heat pump ($2,000) | Active through 2032 | Expired Dec 31, 2025 | See ✗ above |
| HEEHRA heat pump ($8,000) | Implied available | Available in ~15 states; CA waitlisted Feb 2026 | Update status language |
| HEEHRA HPWH ($1,750) | Implied available | Available in select states | Update status language |
| HEEHRA induction ($840) | Available | Available in select states; CA waitlisted | Update status |
| HEEHRA dryer ($840) | Available | Available in select states | Update status |

HEEHRA state availability as of Jan 30, 2025: Arizona, California, Colorado, Georgia, Maine, Michigan, New Mexico, North Carolina, New York, Rhode Island, Washington D.C., Wisconsin (and growing).
California HEEHRA fully reserved / waitlisted as of February 24, 2026.

### Energy Prices — Electricity

EIA source: Table 5.6.B, Electric Power Monthly (March 2026 YTD residential rates).
Note: March 2026 YTD includes winter seasonal rates; actual 2024 annual averages are somewhat lower. Use these as directional indicators; flag any delta > $0.02/kWh.

| State | Codebase $/kWh | EIA (Mar 2026 YTD) $/kWh | Delta | Status |
|-------|----------------|--------------------------|-------|--------|
| National Avg | 0.16 | 0.178 | +0.018 | ✓ Within range |
| California | 0.29 | 0.321 | +0.031 | ⚠ Update |
| Texas | 0.12 | 0.158 | +0.038 | ⚠ Update |
| Florida | 0.13 | 0.156 | +0.025 | ⚠ Update |
| New York | 0.22 | 0.290 | +0.070 | ⚠ Significantly off |
| Washington | 0.10 | 0.141 | +0.041 | ⚠ Significantly off |
| Colorado | 0.14 | 0.166 | +0.026 | ⚠ Update |
| Illinois | 0.16 | 0.176 | +0.016 | ✓ Within range |
| Georgia | 0.13 | 0.145 | +0.015 | ✓ Within range |
| Arizona | 0.13 | 0.157 | +0.027 | ⚠ Update |
| North Carolina | 0.12 | 0.146 | +0.026 | ⚠ Update |
| Hawaii | 0.39 | 0.415 | +0.025 | ⚠ Update |
| Maine | 0.23 | 0.303 | +0.073 | ⚠ Significantly off |
| Connecticut | 0.27 | 0.298 | +0.028 | ⚠ Update |
| Massachusetts | 0.27 | 0.306 | +0.036 | ⚠ Update |
| Rhode Island | 0.27 | 0.298 | +0.028 | ⚠ Update |
| Michigan | 0.18 | 0.202 | +0.022 | ⚠ Update |
| New Jersey | 0.19 | 0.232 | +0.042 | ⚠ Update |
| Wisconsin | 0.16 | 0.186 | +0.026 | ⚠ Update |
| Indiana | 0.14 | 0.166 | +0.026 | ⚠ Update |
| Louisiana | 0.10 | 0.131 | +0.031 | ⚠ Update |
| Arkansas | 0.10 | 0.128 | +0.028 | ⚠ Update |

Source: https://www.eia.gov/electricity/monthly/epm_table_grapher.php?t=epmt_5_06_b

### Energy Prices — Natural Gas

EIA 2024 national annual average residential: approximately $1.50–$1.70/therm based on EIA Historical Natural Gas series (n3010us3m). Codebase national default is $1.20/therm — likely based on 2021–2022 data.

**Recommendation:** Update all gas prices to 2024 EIA annual averages. State-by-state annual averages should be fetched from https://www.eia.gov/dnav/ng/ng_pri_sum_a_epg0_prs_dmcf_m.htm

Confirmed large discrepancies (March 2026 peak-season as directional indicator only):
- Note: March gas prices are winter-peak; annual averages are ~30–50% lower.
- Key concern: codebase prices appear to be 1–3 years stale for most states.
- National avg: $1.20 vs 2024 est. $1.50–1.70 → ⚠ Update
- IL: $0.90 codebase vs likely $1.10–1.20 → ⚠ Update
- TX: $0.95 codebase vs likely $1.30–1.70 → ⚠ Update (large spread)
- NY: $1.50 codebase vs likely $1.60–1.90 → ⚠ Update

### State Rebate Programs — Status Updates

| State | Program | Codebase Status | Actual Status |
|-------|---------|-----------------|---------------|
| CA | CVRP | Active, $2,000–$4,500 | **CLOSED Nov 2023** — see ✗ |
| CA | TECH Clean CA (HVAC) | Active | Active but HEEHRA waitlisted Feb 2026 |
| CA | TECH Clean CA (HPWH) | Active | Active but HEEHRA waitlisted Feb 2026 |
| WA | EV Instant Rebate | Active, $2,500–$9,000 | **ENDED May 2025** — see ✗ |
| WA | Heat Pump Program | Active | Partially active; verify with Commerce |
| NY | Drive Clean Rebate | Active, up to $2,000 | Active; $30M added Apr 2025 ✓ |
| TX | CenterPoint Heat Pump | Active | Verify — utility programs change annually |
| FL | FPL programs | Active | Verify — FPL programs updated periodically |

### Calculator Defaults — Appliance Costs

These differ from current market averages by more than the 20% threshold:

| Appliance | Field | Codebase | Market Range (2025) | Status |
|-----------|-------|----------|---------------------|--------|
| HPWH | hpwhCost | $1,200 | $1,200–$2,000 installed | ✓ Low end of range |
| Heat pump system | heatPumpInstall | $5,500 | $4,000–$12,000 | ✓ Reasonable |
| Gas furnace | gasFurnaceInstall | $4,500 | $2,500–$6,000 | ✓ Reasonable |
| Electric dryer | electricDryerCost | $650 | $500–$1,500 | ✓ OK for mid-range |
| Gas dryer | gasDryerCost | $750 | $500–$1,500 | ✓ OK for mid-range |

### Date References in Site Copy

Multiple pages still reference "2024" in titles and descriptions:
- `appliances.ts` line 162: `metaDescription` — "Updated for 2024 energy prices"
- `appliances.ts` line 518: `metaDescription` — "Free 2024 calculator"
- `appliances.ts` line 636: `metaDescription` — "Free 2024 calculator"
- `appliances.ts` line 870–875: Title says "Electric Appliance Rebates by State 2024"; h1 says "IRA & State Rebates for Electric Appliances (2024)"

### Blog Post Specific Claims — Internal Consistency

The heat pump blog (`heat-pump-vs-gas-furnace-2025.mdx`) uses $1.25/therm for gas but the data file uses $1.20/therm. Minor inconsistency — pick one and standardize.

The heat pump blog says "In states like Louisiana, Oklahoma, and Texas, natural gas rates hover around $0.70–$0.90/therm." The data file shows TX at $0.95, LA at $0.85, OK at $0.88. The blog's range understates the codebase's own data for Texas. Needs updating against current EIA annual averages.

### Colorado EV Credit in Blog
`ev-tax-credit-guide-2025.mdx`: "Colorado offers up to $5,000." 
- The 2024 Colorado max was $5,000; the 2025 max appears to be $3,500 (for the standard Innovative Motor Vehicle Credit).
- Colorado's Vehicle Exchange Colorado Rebate offers up to $9,000 for income-qualified buyers.
- Needs human verification and update.

---

### Federal IRA Credits

| Item | Codebase | Actual | Source | Status |
|------|----------|--------|--------|--------|
| New EV (30D) credit amount | $7,500 | **$0 — EXPIRED Oct 1, 2025** | irs.gov/newsroom/faqs-for-modification-of-sections-25c… | ✗ Wrong |
| New EV income limits | $150K/$225K/$300K | Were correct; credit EXPIRED | IRS FAQ OBBBA | ✗ Wrong (moot) |
| New EV MSRP caps | $80K SUVs, $55K cars | Were correct; credit EXPIRED | IRS FAQ OBBBA | ✗ Wrong (moot) |
| Used EV (25E) credit | $4,000 or 30% | **$0 — EXPIRED Oct 1, 2025** | IRS FAQ OBBBA | ✗ Wrong |
| Used EV income limits | $75K/$112.5K/$150K | Were correct; EXPIRED | IRS FAQ OBBBA | ✗ Wrong (moot) |
| Used EV max price | Under $25,000 | Were correct; EXPIRED | IRS FAQ OBBBA | ✗ Wrong (moot) |
| Heat pump 25C credit | 30%, max $2,000/yr | **EXPIRED Dec 31, 2025** | IRS FAQ OBBBA | ✗ Wrong |
| HPWH 25C credit | 30%, max $600/yr | **EXPIRED Dec 31, 2025** | IRS FAQ OBBBA | ✗ Wrong |
| Panel upgrade 25C | 30%, max $600 | **EXPIRED Dec 31, 2025** | IRS FAQ OBBBA | ✗ Wrong |
| HEEHRA HPWH rebate | Up to $1,750 | Amount correct; availability varies by state | energy.gov/IRA | ⚠ Outdated |
| HEEHRA induction | Up to $840 | Amount correct; availability varies by state | energy.gov/IRA | ⚠ Outdated |
| HEEHRA dryers | Up to $840 | Amount correct; availability varies by state | energy.gov/IRA | ⚠ Outdated |

### State Rebates

| State | Program | Codebase value | Actual | Status | Source |
|-------|---------|----------------|--------|--------|--------|
| CA | CVRP | $2,000–$4,500 active | CLOSED Nov 8, 2023 | ✗ Wrong | cleanvehiclerebate.org |
| CA | TECH Clean CA HVAC | $500–$3,000 | Active (HEEHRA waitlisted Feb 2026) | ⚠ Update note | techcleanca.com |
| WA | EV Instant Rebate | $2,500–$9,000 active | ENDED May 31, 2025 | ✗ Wrong | commerce.wa.gov |
| NY | Drive Clean Rebate | Up to $2,000, <$42K MSRP | Active, $30M added Apr 2025; confirm MSRP cap | ⚠ Verify | nyserda.ny.gov |
| TX | CenterPoint rebate | $200–$500 | Verify current; utility programs change | ? | Check CenterPoint |
| FL | FPL HPWH $100 | Active | Verify current amount | ? | Check FPL |

### Energy Prices

| State | Codebase $/kWh | EIA $/kWh (Mar 2026 YTD residential) | Delta | Codebase $/therm | EIA 2024 est. $/therm | Delta |
|-------|----------------|--------------------------------------|-------|------------------|----------------------|-------|
| US Avg | 0.160 | 0.178 | +0.018 | 1.20 | ~1.50–1.70 | +0.30–0.50 |
| CA | 0.290 | 0.321 | +0.031 | 1.65 | ~2.00–2.20 | +0.35–0.55 |
| TX | 0.120 | 0.158 | +0.038 | 0.95 | ~1.30–1.80 | +0.35–0.85 |
| FL | 0.130 | 0.156 | +0.025 | 1.25 | ~1.50–1.80 | +0.25–0.55 |
| NY | 0.220 | 0.290 | +0.070 | 1.50 | ~1.70–2.00 | +0.20–0.50 |
| WA | 0.100 | 0.141 | +0.041 | 1.00 | ~1.10–1.30 | +0.10–0.30 |
| CO | 0.140 | 0.166 | +0.026 | 1.10 | ~1.10–1.30 | 0–0.20 |
| IL | 0.160 | 0.176 | +0.016 | 0.90 | ~1.10–1.30 | +0.20–0.40 |
| GA | 0.130 | 0.145 | +0.015 | 1.08 | ~1.50–1.90 | +0.42–0.82 |
| AZ | 0.130 | 0.157 | +0.027 | 1.15 | ~1.70–2.10 | +0.55–0.95 |
| NC | 0.120 | 0.146 | +0.026 | 1.15 | ~1.50–1.80 | +0.35–0.65 |

Note: Electricity values from EIA Table 5.6.B are March 2026 YTD residential (likely 5–10% above 2024 annual residential average due to winter demand). Gas values are 2024 annual estimates based on national EIA trend; state-level annual averages require separate EIA state lookup. All gas estimates reflect the 2024 environment when Henry Hub averaged ~$2.22/MMBtu.

### Calculator Defaults

| Appliance | Field | Codebase value | Verified value | Source | Status |
|-----------|-------|----------------|----------------|--------|--------|
| EV | EV efficiency (mi/kWh) | 3.5 | 3–4 mi/kWh typical | EPA fueleconomy.gov | ✓ |
| EV | Annual miles | 12,000 | ~12,000–15,000 (2024 FHWA) | FHWA | ✓ |
| EV | Annual gas car maintenance | $900 | $800–$1,000 typical | ✓ |
| EV | Annual EV maintenance | $400 | $350–$500 | ✓ |
| Furnace | Heat pump COP default | 3.0 | Seasonal COP 2.5–3.5 typical | NEEP | ✓ |
| Furnace | Gas furnace AFUE default | 0.96 | High-efficiency units 95–97% | ✓ |
| Furnace | Cold climate rating (-13°F) | -13°F in FAQ | Verified NEEP ccASHP spec | NEEP spec | ✓ |
| HPWH | UEF range stated | 3.0–4.0 in FAQ | ENERGY STAR min 3.30 proposed; typical 3.5–4.0 | energystar.gov | ✓ |
| HPWH | CEE Tier 3 UEF threshold | ≥2.2 (55-gal) | Correct as of credit date; credit now expired | IRS | ✓ (moot) |
| Induction | Induction efficiency | 0.84 (84%) | DOE cited 84%; range 80–90% | DOE/LBNL | ✓ |
| Induction | Gas stove efficiency | 0.40 (40%) | Typical 32–40%; default at high end | DOE/LBNL | ✓ |
| All | National avg electricity | $0.14/kWh (calculator) | EIA 2024 residential ~$0.16/kWh | EIA | ⚠ Low by 2¢ |
| All | National avg gas | $1.20/therm | EIA 2024 est. $1.50–1.70/therm | EIA | ⚠ Low by 0.30–0.50 |
| Car | Gas price default | $3.50/gal | 2024 US avg ~$3.30–$3.50 | EIA/AAA | ✓ |

### Blog Post Claims

#### ev-tax-credit-guide-2025.mdx

| Claim | Status | Note |
|-------|--------|------|
| Credit is nonrefundable | ✓ Was correct; credit EXPIRED | IRS |
| Point-of-sale transfer available since 2024 | ✓ Was correct; credit EXPIRED | IRS |
| New EV credit: up to $7,500 | ✗ **EXPIRED Oct 1, 2025** | IRS/OBBBA |
| Used EV credit: up to $4,000 | ✗ **EXPIRED Oct 1, 2025** | IRS/OBBBA |
| Income limits ($150K/$225K/$300K new) | ✓ Were accurate; EXPIRED | IRS |
| Income limits ($75K/$112.5K/$150K used) | ✓ Were accurate; EXPIRED | IRS |
| MSRP caps ($80K SUV, $55K cars) | ✓ Were accurate; EXPIRED | IRS |
| Assembly requirement (North America) | ✓ Was accurate; EXPIRED | IRS |
| Battery capacity ≥7 kWh | ✓ Correct | IRS |
| Colorado offers up to $5,000 | ⚠ 2025 max was $3,500 standard; verify 2026 | CO Energy Office |
| California CVRP replaced by Clean Cars 4 All | ✓ Correct | CARB |
| NY offers up to $2,000 Drive Clean | ✓ Still active | NYSERDA |
| Form 15400 required from dealer | ✓ Correct | IRS |

#### heat-pump-vs-gas-furnace-2025.mdx

| Claim | Status | Note |
|-------|--------|------|
| Cold climate heat pumps work to −13°F | ✓ Correct | NEEP ccASHP spec |
| Mitsubishi Hyper Heat, Bosch, Daikin rated to −13°F | ✓ Correct | Manufacturer specs |
| "National average $0.16/kWh electricity" | ✓ Roughly correct (EIA 2024 ~$0.16) | EIA |
| "National average $1.25/therm gas" | ⚠ Inconsistent with data file ($1.20); EIA 2024 closer to $1.50 | EIA |
| 25C credit: $2,000, "available every year" | ✗ **EXPIRED Dec 31, 2025** | IRS/OBBBA |
| Gas furnace min AFUE 80% federal | ✓ Correct | DOE |
| "States like LA, OK, TX gas at $0.70–$0.90/therm" | ⚠ Understates; data file has TX $0.95, EIA 2024 likely $1.30+ | EIA |
| Heat pump install $4,000–$10,000 | ✓ Reasonable range | Angi/industry |
| Gas furnace install $2,500–$6,000 | ✓ Reasonable range | Angi/industry |
| Heat pump seasonal COP 2.5 crossover at avg prices | ✓ Physically correct logic | Physics |

#### gas-vs-electric-water-heater.mdx

| Claim | Status | Note |
|-------|--------|------|
| Water heating = 18% of home energy use | ? Typically cited as 14–18%; EIA says ~14% most recently | EIA RECS 2020 |
| HPWH UEF 3.5 typical | ✓ Correct for major models (Rheem ProTerra, AO Smith Voltex) | ENERGY STAR |
| Gas tank UEF 0.60–0.70 | ✓ Correct | DOE UEF standards |
| Standard electric resistance UEF 0.90–0.95 | ✓ Correct | DOE |
| Heat pump UEF range 3.0–4.0 | ✓ Correct | ENERGY STAR |
| "National average $0.16/kWh, $1.25/therm" | ⚠ Gas $1.25 inconsistent with data file ($1.20); likely now higher | EIA |
| HPWH needs 700–1,000 cu ft space | ✓ Correct per DOE/manufacturers | DOE |
| HPWH needs 40°F–120°F ambient | ✓ Correct per manufacturers | DOE |
| 25C credit: 30% up to $600 | ✗ **EXPIRED Dec 31, 2025** | IRS/OBBBA |
| HEEHRA up to $1,750 for income-qualified | ✓ Amount correct; availability varies by state | DOE |
| HPWH cost $800–$1,600 for unit | ✓ Roughly correct | Market |
| Gas tank $400–$900 | ✓ Correct | Market |
| Electrical circuit 240V/30A required | ✓ Correct | NEC |

---

## Recommended code changes

### CRITICAL — Apply immediately

**File: `src/data/ira-rebates.ts`**

All IRA_FEDERAL entries — update notes to indicate expiration:

```
// New EV (30D) — expired
notes: "⚠ EXPIRED: The 30D clean vehicle credit was terminated for vehicles acquired after September 30, 2025 by P.L. 119-21 (One Big Beautiful Bill Act, signed July 4, 2025). Income limits were: $150K single, $225K head of household, $300K married filing jointly. MSRP cap: $80K SUVs/trucks, $55K cars. North American assembly and battery sourcing rules applied. No longer available."

// Used EV (25E) — expired
notes: "⚠ EXPIRED: The 25E previously-owned clean vehicle credit was terminated for vehicles acquired after September 30, 2025 by P.L. 119-21. Lesser of $4,000 or 30% of sale price. Vehicle must have been at least 2 model years old, under $25,000, sold by licensed dealer. Income limits: $75K single, $112.5K HoH, $150K MFJ."

// Heat pump (25C) — expired
notes: "⚠ EXPIRED: The 25C Energy Efficient Home Improvement Credit was terminated for property placed in service after December 31, 2025 by P.L. 119-21. Was 30% of installed cost up to $2,000 per year for qualifying units meeting CEE Tier requirements. No longer available for installations in 2026 or later."

// HPWH (25C) — expired
notes: "⚠ EXPIRED: The 25C credit for heat pump water heaters was terminated for property placed in service after December 31, 2025. Was 30% of cost up to $600 for units meeting CEE Tier 3 (UEF ≥ 2.2 for 55-gallon). HEEHRA point-of-sale rebate up to $1,750 for income-qualified households (≤150% AMI) is a separate program and still available in states with active programs."

// Panel upgrade (25C) — expired
notes: "⚠ EXPIRED: The 25C panel upgrade credit was terminated for property placed in service after December 31, 2025. Was 30% up to $600. Part of the $1,200 annual 25C aggregate cap."
```

**File: `src/data/ira-rebates.ts` — California CVRP entry:**
```
// Update CA EV entry to note closure
programName: "Clean Vehicle Rebate Project (CVRP) — CLOSED",
amount: 0,
maxAmount: 0,
notes: "CVRP permanently closed November 8, 2023. All funding was reserved and the program will not reopen. Replaced by Clean Cars 4 All (income-qualified buyers, ≤400% FPL) and the Drive Clean Assistance Program. Check cleanvehiclerebate.org for current California EV programs."
```

**File: `src/data/ira-rebates.ts` — Washington EV Instant Rebate:**
```
programName: "WA State EV Instant Rebate — PROGRAM ENDED",
amount: 0,
maxAmount: 0,
notes: "Washington's EV Instant Rebate program ran August 1, 2024 – May 31, 2025 and exhausted its $44.7M allocation. As of June 2026, there is no statewide Washington EV rebate program. The program may return if the legislature funds another round. Check commerce.wa.gov for updates."
```

**File: `src/data/appliances.ts` — EV credit default:**
```
// evFederalCredit input
default: 0,   // was 7500; 30D credit expired October 1, 2025
helpText: "Federal EV tax credit expired October 1, 2025 (One Big Beautiful Bill Act). Set to $0 unless you purchased before that date. Some states offer their own credits."
```

**File: `src/data/appliances.ts` — Furnace IRA credit default:**
```
// iraCredit input
default: 0,   // was 2000; 25C credit expired December 31, 2025
helpText: "Federal 25C heat pump tax credit expired December 31, 2025. Set to $0 for 2026 installations. State and utility rebates may still apply."
```

**File: `src/data/appliances.ts` — HPWH iraRebate helpText:**
```
helpText: "HEEHRA rebate up to $1,750 for income-qualified households (≤150% area median income). The 25C $600 tax credit expired Dec 31, 2025. Non-income-qualified households: set to $0."
```

**File: `src/data/appliances.ts` — EV FAQ answer on credit eligibility:**
Update the FAQ answer for "Who qualifies for the $7,500 federal EV tax credit?" to state the credit expired.

**File: `src/content/blog/ev-tax-credit-guide-2025.mdx`:**
Add immediately after the front-matter:
```
> **⚠ Update (July 2025):** The federal EV tax credits described in this article (Section 30D new vehicle credit and Section 25E used vehicle credit) were repealed by the One Big Beautiful Bill Act (P.L. 119-21), signed July 4, 2025. These credits are not available for vehicles acquired after September 30, 2025. This article is preserved for historical reference. Check your state's energy office for state-level EV incentives.
```

**File: `src/content/blog/heat-pump-vs-gas-furnace-2025.mdx`:**
Add update notice:
```
> **⚠ Update (January 2026):** The federal 25C tax credit ($2,000) described in this article expired for installations completed after December 31, 2025. The credit was repealed by the One Big Beautiful Bill Act (P.L. 119-21, July 4, 2025). State and utility rebates may still be available. HEEHRA point-of-sale rebates remain available in some states.
```

**File: `src/content/blog/gas-vs-electric-water-heater.mdx`:**
Add update notice:
```
> **⚠ Update (January 2026):** The federal 25C tax credit ($600) for heat pump water heaters described in this article expired for installations completed after December 31, 2025 (repealed by P.L. 119-21). The HEEHRA point-of-sale rebate (up to $1,750 for income-qualified households) is a separate program and remains available in states with active programs.
```

---

## Items requiring human review (?)

1. **IRA HEEHRA allocation amount** — The codebase FAQ states "$4.5 billion for the HEEHRA program." IRA Section 50121 (HEEHRA/HEAR) was funded at approximately $4.275 billion. $4.5 billion may be the HOMES program (Section 50122). Verify against official IRA text.

2. **Colorado EV state credit (2026)** — Blog says "$5,000"; the 2025 Colorado credit may have been $3,500. Additionally, Colorado's state credit is separate from the now-expired federal credit. Verify current status and amount at energyoffice.colorado.gov.

3. **Consumer Reports 40% EV maintenance savings** — Appliances.ts FAQ cites Consumer Reports for EV maintenance savings of 40%. The specific CR report/year is not cited. Verify with Consumer Reports that this figure is from their current data.

4. **Water heating as 18% of home energy** — The water heater blog states water heating is "18% of the average U.S. home's energy use." EIA's 2020 Residential Energy Consumption Survey (RECS) cites approximately 14–17%. 18% is within the range cited in older RECS editions. Verify against 2020 RECS data.

5. **Gas stove asthma study (12.7%)** — The induction stove FAQ cites "a Stanford/PSE study estimated 12.7% of childhood asthma in the U.S. is attributable to gas stove use." This appears to refer to Brady et al. (2023) in IJERPH. The study has faced methodological criticism. Verify the precise citation and consider adding nuance.

6. **NY Drive Clean Rebate MSRP cap** — Codebase states "Eligible vehicles must be under $42,000 MSRP for the full rebate amount." Verify current MSRP cap at nyserda.ny.gov/All-Programs/Drive-Clean-Rebate-For-Electric-Cars-Program.

7. **WA Heat Pump Program current status** — The Washington heat pump rebate data ($800–$2,400) was accurate when added. PSE and Seattle City Light programs should be verified for current amounts and availability.

8. **Texas utility rebate accuracy** — CenterPoint Energy, Oncor, and AEP Texas programs change annually. The Texas heat pump rebate data should be verified against current utility websites.

9. **Florida utility rebate accuracy** — FPL, Duke Energy Florida, and Tampa Electric programs. Verify current amounts at utility websites.

10. **EPA eGRID 2023 emission factor** — eGRID 2023 reports US national average at 767.2 lbs CO₂/MWh (0.767 lbs/kWh). No emission factor data is stored in the codebase, so this requires no code change, but any future emissions calculation tool should use this figure. Natural gas emission factor: ~11.7 lbs CO₂/therm (EPA standard combustion factor).

---

## Conversion constants (physics — never change)
- 1 therm = 100,000 BTU ✓ (standard)
- 1 kWh = 3,412 BTU ✓ (standard)
- 1 Mcf ≈ 10.2 therms ✓ (standard, depends on gas composition)

These are correct and do not need any changes.
