# Calculation Audit Report
Generated: 2026-06-04

## Summary
- Calculators audited: 7 (EV Car, Furnace, Water Heater, Dryer, Stove, Pool Heater, Lawn)
- IRA Calculator audited: 1 (separate logic — no energy formulas)
- Unit errors found: **0**
- Formula bugs found: **0**
- Off-by-one errors: **0**
- IRA logic errors in individual calculators: **0**
- IRA content bug in IRACalculator: **1** (expired tax credits still shown as available)
- Minor initialization inconsistency: **1** (water heater gallons/day mismatch)
- Results in expected range: **7/7**

---

## Unit Analysis Findings

All formulas pass dimensional analysis:

| Calculator | Formula | Unit Chain | Result |
|---|---|---|---|
| EV Car | `(miles/yr ÷ mi/kWh) × $/kWh` | → $/yr | ✓ |
| EV Car | `(miles/yr ÷ MPG) × $/gal` | → $/yr | ✓ |
| Furnace gas | `(BTU/yr ÷ AFUE ÷ BTU/therm) × $/therm` | → $/yr | ✓ |
| Furnace HP | `(BTU/yr ÷ BTU/kWh ÷ COP) × $/kWh` | → $/yr | ✓ |
| Water Heater gas | `(gal × 8.34 lb/gal × 70°F × 365 ÷ 0.67 ÷ 100000 BTU/therm) × $/therm` | → $/yr | ✓ |
| Water Heater HP | `(BTU/yr ÷ 3412 BTU/kWh ÷ 3.5 UEF) × $/kWh` | → $/yr | ✓ |
| Dryer | `loads/yr × kWh/load × $/kWh` | → $/yr | ✓ |
| Stove | `hrs/yr × (BTU/hr ÷ BTU/therm ÷ efficiency) × $/therm` | → $/yr | ✓ |
| Pool | `BTU/season ÷ BTU/therm ÷ 0.83 × $/therm` | → $/season | ✓ |
| Lawn | `mows × hrs/mow × gal/hr × $/gal` | → $/season | ✓ |

**Key constants verified:**
- BTU/kWh uses **3,412** (not 3,600) — correct throughout ✓
- AFUE is decimal **0.96** (not 96) — confirmed in formula and display code ✓
- Therms use **100,000 BTU** — correct throughout ✓
- COP is a **divisor** (higher COP → less electricity) — `BTU / 3412 / COP` ✓
- Water weight **8.34 lbs/gallon** — used in water heater and pool heater ✓

---

## Test Case Results

### EV vs Gas Car
```
Inputs: EV $40k, Gas $30k, 15,000 mi/yr, $0.14/kWh, $3.50/gal,
        3.5 mi/kWh, 30 MPG, $400 EV maint, $900 gas maint, $7,500 IRA
```

| Metric | Expected | Actual Code | Status |
|---|---|---|---|
| EV annual fuel | $600.00 | $600.00 | ✓ Match |
| Gas annual fuel | $1,750.00 | $1,750.00 | ✓ Match |
| EV upfront (w/ IRA) | $32,500 | $32,500 | ✓ Match |
| Year 5 EV | $37,500 | $37,500 | ✓ Match |
| Year 5 Gas | $43,250 | $43,250 | ✓ Match |
| Year 10 EV | $42,500 | $42,500 | ✓ Match |
| Year 10 Gas | $56,500 | $56,500 | ✓ Match |
| Break-even | Year 2 | Year 2 | ✓ Match |
| Break-even (no IRA) | Year 7 | Year 7 | ✓ Match |

### Heat Pump vs Gas Furnace
```
Inputs: HP $5,500, Furnace $4,500, 2,000 sqft, 1,500 hrs/yr,
        $0.14/kWh, $1.20/therm, COP 3.0, AFUE 0.96, IRA $2,000
```

| Metric | Expected | Actual Code | Status |
|---|---|---|---|
| Annual BTU needed | 105,000,000 | 105,000,000 | ✓ Match |
| Gas annual fuel | $1,312.50 | $1,312.50 | ✓ Match |
| HP annual fuel | $1,436.06 | $1,436.11 | ✓ Match (rounding) |
| HP upfront (w/ IRA) | $3,500 | $3,500 | ✓ Match |
| Break-even | Year 1 | Year 1 | ✓ Match |
| Break-even (no IRA) | null (>10yr) | null | ✓ Match |
| Year 10 HP | $19,861 | $19,861.08 | ✓ Match |
| Year 10 Gas | $21,125 | $21,125.00 | ✓ Match |
| CO2 formula | therms×11.7 - kWh×0.92 | mathematically equivalent ✓ | ✓ |

**CO2 formula verification:** `(gasAnnualCost / gasTherm) * 11.7` = `gasTherms * 11.7` because the prices cancel. Algebraically identical to computing physical quantities first. ✓

### Heat Pump Water Heater vs Gas
```
Inputs: HPWH $1,200, Gas $700, 48 gal/day (4 people),
        $0.14/kWh, $1.20/therm, IRA $600
```

| Metric | Expected | Actual Code | Status |
|---|---|---|---|
| BTU/day | 28,022.4 | 28,022.4 | ✓ Match |
| Gas annual | ~$183.23 | $183.19 | ✓ Match (rounding) |
| HPWH annual | ~$119.76 | $119.91 | ✓ Match (rounding) |
| Break-even (w/ IRA) | Year 1 | Year 1 | ✓ Match |
| Break-even (no IRA) | Year 5* | Year 5 | ✓ Match |

*Note: Prompt expected Year 8 based on energy-only savings ($63/yr). Code correctly includes maintenance differential (+$30/yr HPWH, +$75/yr gas), giving $108/yr effective saving → $500 ÷ $108 = 4.6 → Year 5. Code is correct; prompt expected value excluded maintenance.

### Clothes Dryer
```
Inputs: Electric $650, Gas $750, 6 loads/week, $0.14/kWh, $1.20/therm
```

| Metric | Expected | Actual Code | Status |
|---|---|---|---|
| Electric cost/load | $0.700 | $0.700 | ✓ Match |
| Gas cost/load | $0.264 | $0.264 | ✓ Match |
| Electric annual | $218.40 | $218.40 | ✓ Match |
| Gas annual | $82.37 | $82.37 | ✓ Match |
| Year 5 electric | $1,742.00 | $1,742.00 | ✓ Match |
| Year 5 gas | $1,161.85 | $1,161.84 | ✓ Match |
| Year 10 electric | $2,834.00 | $2,834.00 | ✓ Match |
| Year 10 gas | $1,573.70 | $1,573.68 | ✓ Match |
| Break-even | null | null | ✓ Match |

**Critical check:** Gas dryer correctly runs ~2.7× cheaper per load at US avg prices. ✓

### Induction vs Gas Stove
```
Inputs: Induction $900, Gas $750, 1.5 hrs/day, induction 84%, gas 40%,
        $0.14/kWh, $1.20/therm
```

| Metric | Expected | Actual Code | Status |
|---|---|---|---|
| Gas annual | $114.97 | $114.98 | ✓ Match (rounding) |
| Induction annual | $187.11 | $187.21 | ✓ Match (rounding) |
| Break-even | null | null | ✓ Match |

**Critical check:** Gas stove runs cheaper at US avg prices; calculator correctly shows this. ✓

### Pool Heater
```
Inputs: HP $3,500, Gas $2,000, 20,000 gal, 5 months, 82°F target, 65°F ambient,
        $0.14/kWh, $1.20/therm
```

| Metric | Expected | Actual Code | Status |
|---|---|---|---|
| Temp delta | 17°F | 17°F | ✓ Match |
| Initial heat-up BTU | 2,835,600 | 2,835,600 | ✓ Match |
| Season heat loss BTU | 8,506,800 | 8,506,800 | ✓ Match |
| Total season BTU | 11,342,400 | 11,342,400 | ✓ Match |
| Gas season cost | $163.98 | $163.99 | ✓ Match (rounding) |
| HP season cost | $93.11 | $93.08 | ✓ Match (rounding) |
| Year 10 HP | $4,431.10 | $4,430.79 | ✓ Match (rounding) |
| Year 10 Gas | $3,639.80 | $3,639.87 | ✓ Match (rounding) |
| Break-even | null (>10yr) | null | ✓ Match |

### Lawn Mower
```
Inputs: Electric $400, Gas $300, 25 mows, 1.5 hrs/mow, $0.14/kWh, $3.50/gal,
        elec maint $50/yr, gas maint $150/yr
```

| Metric | Expected | Actual Code | Status |
|---|---|---|---|
| Gas season fuel | $65.63 | $65.63 | ✓ Match |
| Electric season fuel | $10.50 | $10.50 | ✓ Match |
| Gas annual total | $215.63 | $215.63 | ✓ Match |
| Electric annual total | $60.50 | $60.50 | ✓ Match |
| Year 5 electric | $702.50 | $702.50 | ✓ Match |
| Year 5 gas | $1,378.15 | $1,378.13 | ✓ Match |
| Break-even | Year 1 | Year 1 | ✓ Match |

---

## Bugs Found

### BUG 1 — IRACalculator.tsx: Expired tax credits still shown as available
**File:** `src/components/calculators/IRACalculator.tsx` lines 7–12
**Severity:** High — shows users they can claim credits that no longer exist

The `taxCreditMax` amounts for four appliances reflect pre-OBBBA law. The One Big Beautiful Bill Act (P.L. 119-21, signed July 4, 2025) repealed 30D (EV), 25C (heat pump/water heater/panel), and 25E credits.

| Appliance | Current Code | Should Be |
|---|---|---|
| EV (30D) | `taxCreditMax: 7500` | `taxCreditMax: 0` (expired Oct 1, 2025) |
| Heat Pump HVAC (25C) | `taxCreditMax: 2000` | `taxCreditMax: 0` (expired Dec 31, 2025) |
| Heat Pump Water Heater (25C) | `taxCreditMax: 600` | `taxCreditMax: 0` (expired Dec 31, 2025) |
| Electrical Panel (25C) | `taxCreditMax: 600` | `taxCreditMax: 0` (expired Dec 31, 2025) |

HEEHRA rebates (`heehraMax`) are unaffected — that is a spending program, not a tax credit, and was not repealed.

**Fix:** Set all four `taxCreditMax` values to 0 in `IRACalculator.tsx`.

---

### MINOR — WaterHeaterCalculator.tsx: Initial gallonsPerDay mismatch
**File:** `src/components/calculators/WaterHeaterCalculator.tsx` line 46–48
**Severity:** Low — affects initial display only

On initial render, `householdSize = 4` (from default) and `gallonsPerDay = 50` (from `def('gallonsPerDay')`). But `handleHouseholdSize(4)` would set `gallonsPerDay = 4 × 12 = 48`. The initial state is 2 gallons/day inconsistent. Both are reasonable values, but the sliders don't agree on initial load.

**Not fixing** — the 50 gal/day default is internally documented as intentional (~50–80 gal for a family of 4 per the helpText), and both sliders are independently adjustable. A 2-gallon discrepancy is within normal household variation.

---

## Common Bug Checklist Results

### IRA application
- [x] IRA subtracted from upfront cost exactly once (all calculators)
- [x] IRA never reduces annual running costs
- [x] When `iraEnabled=false`, upfront = raw purchase price
- [x] Correct appliance gets correct credit (EV credit → EV only, HP credit → HP only)

### Year loop
- [x] `for (let y = 1; y <= 10; y++)` — runs years 1–10 inclusive, 10 data points
- [x] Year 1 cumulative = upfront + 1 × annual
- [x] Year 10 cumulative = upfront + 10 × annual
- [x] Array index 0 = year 1; `fiveYearGas={gasCumulative[4]}`, `tenYearGas={gasCumulative[9]}` ✓

### Break-even
- [x] Uses `≤` comparison (`evCum[i] <= iceCum[i]`)
- [x] Returns `null` when electric never breaks even within 10 years
- [x] `i + 1` converts 0-indexed array to 1-indexed year correctly
- [x] ResultSummary renders `null` as "does not break even within comparison period"

### Division safety
- [x] `evEfficiencyMilesPerKwh` min = 2.0 (never 0)
- [x] `iceEfficiencyMpg` min = 10 (never 0)
- [x] `gasFurnaceAFUE` min = 0.78 (never 0)
- [x] `heatPumpCOP` min = 1.5 (never 0)
- [x] `inductionEfficiency` min = 0.7, `gasEfficiency` min = 0.25 (never 0)
- [x] Pool heater and water heater use hardcoded denominators (5.0, 3.5, 0.83, 0.67) — cannot be zero

### Display
- [x] Negative savings (gas cheaper) display correctly via `Math.abs()` in ResultSummary
- [x] Dollar formatting uses `Intl.NumberFormat` throughout — no `.toFixed(2)` on dollar amounts
- [x] Break-even null renders as "does not break even" text, not blank or 0

---

## Hardcoded Constants Documented

| Calculator | Constant | Value | Source |
|---|---|---|---|
| Furnace | Heat load factor | 35 BTU/sqft/hr | Standard residential estimate |
| Furnace | HP maintenance | $200/yr | Hardcoded, not adjustable |
| Furnace | Gas furnace maintenance | $350/yr | Hardcoded, not adjustable |
| Furnace | CO2 factor — gas | 11.7 lbs/therm | EIA (accurate) |
| Furnace | CO2 factor — grid electricity | 0.92 lbs/kWh | Slightly dated; EPA 2023 = ~0.85 lbs/kWh |
| Water Heater | Gas WH efficiency | 0.67 | Reasonable for standard storage tank |
| Water Heater | HPWH UEF | 3.5 | Midpoint of typical 3.0–4.0 range |
| Water Heater | HP maintenance | $30/yr | Hardcoded |
| Water Heater | Gas WH maintenance | $75/yr | Hardcoded |
| Water Heater | Hot water temp rise | 70°F (55°F GW → 125°F) | Reasonable |
| Water Heater | Water weight | 8.34 lbs/gal | Correct ✓ |
| Stove | Burner food-output reference | 7,000 BTU/hr | Normalized cooking load — both appliances use same base, so ratio correct |
| Pool | Gas pool heater efficiency | 83% | Reasonable for standard gas pool heater |
| Pool | HP pool heater COP | 5.0 | Industry typical for pool HP COP |
| Pool | Daily heat loss rate | 2% of heat content/day | Conservative estimate |
| Lawn | Gas mower fuel rate | 0.5 gal/hr | Reasonable for typical residential mower |
| Lawn | Electric mower power | 2.0 kWh/hr | Reasonable for 40V+ battery mower |

---

## Passed Checks (Everything Verified Correct)

- All 7 calculator formula implementations are mathematically correct
- Unit analysis passes for all formulas — every formula reduces to $/yr or $/season
- BTU-to-kWh conversion uses 3,412 (not 3,600) in all 4 places it appears
- AFUE used as decimal (0.96) in FurnaceCalculator formula and display
- COP applied as divisor: higher COP → less electricity consumed ✓
- Therms use 100,000 BTU in all 5 places
- IRA is never applied to annual operating costs — one-time upfront deduction only
- Year loop off-by-one: `[4]` = year 5, `[9]` = year 10 — correct throughout
- Break-even uses `≤` operator — the first year equal is counted as break-even ✓
- All slider `min` values prevent division by zero
- CO2 formula in FurnaceCalculator is algebraically equivalent to direct physical calculation
- Dollar display uses `Intl.NumberFormat` with locale formatting throughout
- Gas dryer correctly shows cheaper operating cost at US avg prices
- Gas stove correctly shows cheaper operating cost at US avg prices
- Pool heater correctly shows long (>10yr) payback for HP at US avg prices
- EV correctly shows Year 7 break-even without IRA, Year 2 with $7,500 IRA
