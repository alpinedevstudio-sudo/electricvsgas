# Calculation Verification Prompt — electricvsgas

> Paste this entire prompt into Claude Code to audit every calculator's math.
> Run this after any change to calculator logic, or when adding a new appliance.
> No web search needed — this is pure logic and unit analysis.

---

## Prompt

You are auditing every calculator on the electricvsgas site for mathematical
correctness. Your job is to:

1. Read the actual implementation
2. Extract the exact formulas being used
3. Trace through each formula manually with known test inputs
4. Compare your expected output against what the code would produce
5. Check for common implementation bugs
6. Verify unit consistency throughout

Be a skeptic. Re-derive every formula from first principles and flag anything
that doesn't match. A wrong calculator is worse than no calculator.

---

### Step 1 — Read all calculator files

Use the Astro MCP server to read every file that contains calculation logic:

```
src/components/calculators/EvCarCalculator.tsx
src/components/calculators/FurnaceCalculator.tsx
src/components/calculators/WaterHeaterCalculator.tsx
src/components/calculators/DryerCalculator.tsx
src/components/calculators/StoveCalculator.tsx
src/components/calculators/PoolHeaterCalculator.tsx
src/components/calculators/LawnCalculator.tsx
src/components/calculators/IRACalculator.tsx
```

For each file, extract and document:
- Every formula as a mathematical expression
- Every constant or hardcoded value with its unit
- The cumulative cost loop logic
- The break-even year logic
- How the IRA credit/rebate is applied

---

### Step 2 — Unit consistency check (do this before running numbers)

Before touching any numbers, verify every formula is dimensionally consistent.
Units must cancel correctly at each step.

Reference unit chain for every calculator:

```
ELECTRIC PATH:
  Annual kWh consumed  × $/kWh  =  $/year          ✓

  BTU-based path:
  [BTU/year] ÷ [BTU/kWh] ÷ [COP or efficiency]  =  kWh/year
  kWh/year × $/kWh  =  $/year                        ✓
  
  Where: 1 kWh = 3,412 BTU  →  [BTU/year] ÷ 3412 = kWh of input energy
  COP divides input energy further:
  kWh_delivered = kWh_consumed × COP
  So: kWh_consumed = BTU_needed / 3412 / COP          ✓

GAS PATH:
  [BTU/year] ÷ [AFUE] ÷ 100,000  =  therms/year
  therms/year × $/therm  =  $/year                    ✓
  
  Where: 1 therm = 100,000 BTU
  AFUE is a decimal (0.96 not 96%)                    CHECK THIS
  
VEHICLE PATH:
  [miles/year] ÷ [miles/kWh]  =  kWh/year
  kWh/year × $/kWh  =  $/year                         ✓

  [miles/year] ÷ [MPG]  =  gallons/year
  gallons/year × $/gallon  =  $/year                  ✓
```

For each calculator file, confirm:
- [ ] All divisions use the correct unit (dividing BY efficiency, not multiplying)
- [ ] AFUE/efficiency is used as decimal (0.96) not percentage (96)
- [ ] BTU-to-kWh conversion uses 3,412 (not 3,600 — that's joules)
- [ ] Therms use 100,000 BTU (not 105,500 — that's HHV; use LHV = 100,000)
- [ ] COP is applied as a divisor on input energy (higher COP = less electricity)

Flag any formula where units do not cancel to $/year.

---

### Step 3 — Manual test cases

Run each calculator with these exact inputs and verify the output matches
your independent hand calculation. Show your working at each step.

---

#### 3A — EV vs Gas Car

**Test inputs:**
```
evPrice:                  $40,000
gasCarPrice:              $30,000
annualMiles:              15,000
electricityKwh:           $0.14
gasPriceGallon:           $3.50
evEfficiencyMilesPerKwh:  3.5
iceEfficiencyMpg:         30
evMaintenanceYear:        $400
iceMaintenanceYear:       $900
evFederalCredit:          $7,500
iraEnabled:               true
```

**Expected calculation (verify your code matches this):**
```
EV annual fuel    = 15,000 ÷ 3.5 × $0.14 = $600.00
Gas annual fuel   = 15,000 ÷ 30  × $3.50 = $1,750.00
EV annual total   = $600 + $400            = $1,000/yr
Gas annual total  = $1,750 + $900          = $2,650/yr
Annual savings    = $2,650 - $1,000        = $1,650/yr

EV upfront (IRA)  = $40,000 - $7,500      = $32,500
Gas upfront       = $30,000
Upfront premium   = $32,500 - $30,000     = $2,500

Break-even        = $2,500 ÷ $1,650       ≈ 1.52 → Year 2

Year 1:  EV = $32,500 + $1,000  = $33,500 | Gas = $30,000 + $2,650 = $32,650
Year 2:  EV = $32,500 + $2,000  = $34,500 | Gas = $30,000 + $5,300 = $35,300  ← EV wins
Year 5:  EV = $32,500 + $5,000  = $37,500 | Gas = $30,000 + $13,250 = $43,250
Year 10: EV = $32,500 + $10,000 = $42,500 | Gas = $30,000 + $26,500 = $56,500

5-year savings:  $43,250 - $37,500 = $5,750
10-year savings: $56,500 - $42,500 = $14,000
```

**Checks to run:**
- [ ] IRA credit is subtracted from EV upfront cost ONCE, not per year
- [ ] Year 1 cumulative includes the full upfront cost
- [ ] Break-even is the first year where EV cumulative ≤ Gas cumulative
- [ ] Without IRA (iraEnabled: false): EV upfront = $40,000, break-even shifts to Year 7
- [ ] At annualMiles = 0: both costs equal their upfront price only, no running costs

---

#### 3B — Furnace / Heat Pump

**Test inputs:**
```
heatPumpInstall:    $5,500
gasFurnaceInstall:  $4,500
homeSqft:           2,000
heatingHoursYear:   1,500
electricityKwh:     $0.14
gasTherm:           $1.20
heatPumpCOP:        3.0
gasFurnaceAFUE:     0.96
iraCredit:          $2,000
iraEnabled:         true
maintenanceHP:      $200/yr  (hardcoded)
maintenanceGas:     $350/yr  (hardcoded)
```

**Expected calculation:**
```
Annual BTU needed = 2,000 × 35 × 1,500 = 105,000,000 BTU

Gas annual:
  Raw therms needed = 105,000,000 ÷ 0.96 ÷ 100,000 = 1,093.75 therms
  Gas fuel cost     = 1,093.75 × $1.20              = $1,312.50/yr
  Gas total annual  = $1,312.50 + $350               = $1,662.50/yr

Heat pump annual:
  kWh input needed = 105,000,000 ÷ 3,412 ÷ 3.0  = 10,257.6 kWh
  HP fuel cost     = 10,257.6 × $0.14             = $1,436.06/yr
  HP total annual  = $1,436.06 + $200              = $1,636.06/yr

HP upfront (IRA) = $5,500 - $2,000 = $3,500
Gas upfront      = $4,500
HP upfront premium = $3,500 - $4,500 = -$1,000  ← HP is CHEAPER upfront with IRA

Annual HP saving  = $1,662.50 - $1,636.06 = $26.44/yr
(very small — at US avg prices, cost parity is close)

Break-even: HP is already cheaper upfront with IRA → Year 1

Year 10: HP  = $3,500  + 10 × $1,636.06 = $19,860.60
         Gas = $4,500  + 10 × $1,662.50 = $21,125.00
10yr savings = $1,264.40

Without IRA: HP upfront = $5,500 (more expensive)
  Annual saving = $26.44
  Upfront premium = $5,500 - $4,500 = $1,000
  Break-even = $1,000 ÷ $26.44 = 37.8 years → effectively never at US avg prices
  This reveals the IRA credit is the deciding factor — the calculator should show this clearly.
```

**Checks to run:**
- [ ] COP divides kWh (higher COP = LESS electricity used)
- [ ] AFUE divides BTU (lower AFUE = MORE gas used)
- [ ] Maintenance is added annually, not upfront
- [ ] IRA is applied to HP upfront only, not gas
- [ ] Without IRA at US avg prices: break-even should be 30-40 years
- [ ] At electricityKwh = $0.10 (cheap electricity): HP wins clearly even without IRA
- [ ] At electricityKwh = $0.35 (Hawaii): gas wins — verify the calculator shows this

---

#### 3C — Water Heater

**Test inputs:**
```
hpwhCost:         $1,200
gasTankCost:      $700
householdSize:    4
gallonsPerDay:    48  (= 4 × 12)
electricityKwh:   $0.14
gasTherm:         $1.20
iraRebate:        $600
iraEnabled:       true
```

**Expected calculation:**
```
BTU/day = 48 × 8.34 × 70 = 28,022.4 BTU/day

Gas annual:
  Gas BTU/year  = 28,022.4 × 365 ÷ 0.67  = 15,268,921 BTU
  Gas therms    = 15,268,921 ÷ 100,000    = 152.69 therms
  Gas annual    = 152.69 × $1.20          = $183.23/yr

HPWH annual:
  kWh/year = 28,022.4 × 365 ÷ 3,412 ÷ 3.5 = 855.4 kWh
  HPWH annual = 855.4 × $0.14             = $119.76/yr

Annual saving = $183.23 - $119.76 = $63.47/yr

HPWH upfront (IRA) = $1,200 - $600 = $600
Gas upfront        = $700
HPWH upfront premium = $600 - $700 = -$100 ← HPWH cheaper upfront with IRA

Break-even: Year 1 (HPWH cheaper both upfront and annually with IRA)
Without IRA: upfront premium = $500, break-even = $500 ÷ $63.47 ≈ 7.9 → Year 8
```

**Checks to run:**
- [ ] householdSize slider correctly sets gallonsPerDay = size × 12
- [ ] Water weight constant is 8.34 lbs/gallon (not 8.0 or 10)
- [ ] Temperature rise is 70°F (55°F groundwater to 120°F setpoint)
- [ ] HPWH UEF = 3.5 used as divisor (more UEF = less electricity)

---

#### 3D — Clothes Dryer

**Test inputs:**
```
electricDryerCost:  $650
gasDryerCost:       $750
loadsPerWeek:       6
electricityKwh:     $0.14
gasTherm:           $1.20
```

**Expected calculation:**
```
Annual loads = 6 × 52 = 312

Electric annual = 312 × 5 kWh × $0.14 = $218.40/yr
Gas annual      = 312 × 0.22 therms × $1.20 = $82.37/yr

Cost per load (electric) = 5 × $0.14 = $0.70
Cost per load (gas)      = 0.22 × $1.20 = $0.264

Note: Gas dryer is CHEAPER to run but costs more upfront.
Gas upfront premium = $750 - $650 = $100
Annual gas saving   = $218.40 - $82.37 = $136.03
Gas break-even      = $100 ÷ $136.03 ≈ 0.74 → Year 1

Year 5:  Electric = $650  + 5 × $218.40 = $1,742.00
         Gas      = $750  + 5 × $82.37  = $1,161.85
5yr:  Gas is cheaper by $580.15
Year 10: Electric = $650  + 10 × $218.40 = $2,834.00
         Gas      = $750  + 10 × $82.37  = $1,573.70
10yr: Gas is cheaper by $1,260.30
```

**Critical check:** The dryer calculator should show gas winning on running costs.
If your calculator shows electric winning on a per-year basis, the formula is wrong.
Electric dryers cost ~2.7× more per load at US average prices.

---

#### 3E — Stove / Range

**Test inputs:**
```
inductionCost:       $900
gasRangeCost:        $750
cookingHoursDay:     1.5
inductionEfficiency: 0.84
gasEfficiency:       0.40
electricityKwh:      $0.14
gasTherm:            $1.20
```

**Expected calculation:**
```
Burner output: 7,000 BTU/hr (constant)
Cooking hours/year: 1.5 × 365 = 547.5 hrs

Induction annual:
  Input kWh = 547.5 × (7,000 ÷ 3,412) ÷ 0.84 = 547.5 × 2.051 ÷ 0.84
            = 547.5 × 2.441 = 1,336.5 kWh
  Cost = 1,336.5 × $0.14 = $187.11/yr

Gas annual:
  Input therms = 547.5 × (7,000 ÷ 100,000) ÷ 0.40
               = 547.5 × 0.07 ÷ 0.40
               = 547.5 × 0.175 = 95.8 therms
  Cost = 95.8 × $1.20 = $114.97/yr

Note: Gas is cheaper to run. Induction wins on efficiency narrative but
the dollar cost favors gas at US avg prices.
Upfront premium (induction) = $900 - $750 = $150
Annual induction premium = $187.11 - $114.97 = $72.14
Induction never pays back on energy cost alone.

Year 5:  Induction = $900  + 5 × $187.11 = $1,835.55
         Gas       = $750  + 5 × $114.97 = $1,324.85
5yr: Gas cheaper by $510.70
```

**Critical check:** At US avg prices, gas stoves run cheaper than induction.
If your calculator shows induction winning on pure cost, the formula is wrong.
The induction case rests on upfront cost similarity + air quality + safety.

---

#### 3F — Pool Heater

**Test inputs:**
```
electricHPCost:  $3,500
gasHeaterCost:   $2,000
poolGallons:     20,000
seasonMonths:    5
targetTempF:     82
ambientTempF:    65
electricityKwh:  $0.14
gasTherm:        $1.20
```

**Expected calculation:**
```
tempDelta = 82 - 65 = 17°F

Initial heat-up BTU = 20,000 × 8.34 × 17 = 2,835,600 BTU
Daily heat loss BTU = 20,000 × 8.34 × 17 × 0.02 = 56,712 BTU/day
Season days         = 5 × 30 = 150 days
Season loss BTU     = 56,712 × 150 = 8,506,800 BTU

Total season BTU    = 2,835,600 + 8,506,800 = 11,342,400 BTU

Gas season:
  Therms = 11,342,400 ÷ 0.83 ÷ 100,000 = 136.65 therms
  Cost   = 136.65 × $1.20 = $163.98/season

Electric HP season (COP 5.0):
  kWh = 11,342,400 ÷ 3,412 ÷ 5.0 = 665.1 kWh
  Cost = 665.1 × $0.14 = $93.11/season

Annual saving (electric HP) = $163.98 - $93.11 = $70.87/yr
Upfront premium (electric HP) = $3,500 - $2,000 = $1,500
Break-even = $1,500 ÷ $70.87 ≈ 21.2 → Year 22

Year 10: Gas HP  = $3,500 + 10 × $93.11  = $4,431.10
         Gas     = $2,000 + 10 × $163.98 = $3,639.80
10yr: Gas cheaper by $791.30 ← long payback is realistic for pool heaters
```

---

#### 3G — Lawn Equipment

**Test inputs:**
```
electricMowerCost:       $400
gasMowerCost:            $300
mowsPerSeason:           25
hoursPerMow:             1.5
electricityKwh:          $0.14
gasPriceGallon:          $3.50
electricMaintenanceYear: $50
gasMaintenanceYear:      $150
```

**Expected calculation:**
```
Gas season fuel  = 25 × 1.5 × 0.5 gal × $3.50 = $65.63
Elec season fuel = 25 × 1.5 × 2.0 kWh × $0.14 = $10.50

Gas annual total  = $65.63 + $150 = $215.63
Elec annual total = $10.50 + $50  = $60.50

Annual saving (electric) = $215.63 - $60.50 = $155.13
Upfront premium (electric) = $400 - $300 = $100
Break-even = $100 ÷ $155.13 ≈ 0.65 → Year 1

Year 5:  Electric = $400 + 5 × $60.50  = $702.50
         Gas      = $300 + 5 × $215.63 = $1,378.15
5yr: Electric cheaper by $675.65
```

---

### Step 4 — Common bug checklist

For every calculator, check each of these explicitly:

**IRA application:**
- [ ] IRA credit/rebate is subtracted from upfront cost exactly once
- [ ] IRA never reduces annual running costs (it's a purchase incentive, not a rebate on energy)
- [ ] When iraEnabled is false, upfront cost equals the raw purchase price
- [ ] IRA amount matches the correct appliance (car gets EV credit, not HP credit)

**Year loop:**
- [ ] Year 1 cumulative = upfront + 1 × annual (not upfront + 0)
- [ ] Year 10 cumulative = upfront + 10 × annual (not 9 or 11)
- [ ] Loop runs from year 1 to 10 inclusive (10 data points for the chart)
- [ ] Array index 0 = year 1 OR the chart labels match the array correctly

**Break-even:**
- [ ] Break-even uses ≤ not < (the year costs become equal counts)
- [ ] Returns null (not 0 or undefined) when the cheaper option never pays back
- [ ] Returns null when the switch option is more expensive in year 10
- [ ] Year 1 break-even means the switch option wins from the very first year

**Division safety:**
- [ ] No division by a value that could be 0 (efficiency, COP, MPG, mi/kWh)
- [ ] Slider minimums in appliances.ts prevent zero values for divisors
- [ ] Result is not NaN or Infinity when checked in the UI

**Display:**
- [ ] Negative savings (gas cheaper) display correctly — not as a positive saving
- [ ] Dollar amounts use Intl.NumberFormat — never .toFixed(2) which loses locale
- [ ] Chart bars are non-negative — a $0 bar is fine, a negative bar is a bug
- [ ] Break-even "null" renders as "Never pays back" not as blank or 0

---

### Step 5 — Cross-check outputs against external calculators

Run the following spot checks against external tools to validate your results
are in the right ballpark. You do not need exact matches — within 10% is fine.
Large discrepancies indicate a formula error.

Search and compare:

**EV calculator:**
- Search: "EV vs gas car total cost of ownership calculator"
- Use the US DOE vehicle cost comparison tool (fueleconomy.gov/feg/bymodel)
- Input similar values — compare 10-year totals

**Furnace calculator:**
- Search: "heat pump vs gas furnace savings calculator energysage"
- Compare annual running costs at similar inputs

**Water heater:**
- Search: "heat pump water heater savings calculator energy.gov"
- Compare annual operating costs

For each comparison, output:
- Your calculator's result
- External calculator's result
- Delta (%)
- Flag if delta > 15%

---

### Step 6 — Output the calculation audit report

Write the full report to `CALC_AUDIT_REPORT.md` in the project root.

```markdown
# Calculation Audit Report
Generated: [date]

## Summary
- Calculators audited: 7
- Unit errors found: N
- Formula bugs found: N
- Off-by-one errors: N
- IRA logic errors: N
- Results in expected range: N/7

## Unit analysis findings
[Any formula where units don't cancel correctly]

## Test case results

### EV vs Gas Car
Expected year 5 EV total:  $37,500
Actual code output:         $[X]
Status: ✓ Match / ✗ Mismatch
[If mismatch: show the line in the code that produces the wrong value]

[Repeat for each calculator]

## Bugs found
[Exact file:line + what the bug is + suggested fix]

## External cross-check results
[Table of your output vs external tool output]

## Passed checks
[List everything that was verified correct]
```

After writing the report, fix all bugs found directly in the source files
using the Astro MCP server. Show the before/after diff for each fix.
