import type { IRAFederal } from "./types";

export const IRA_FEDERAL: IRAFederal[] = [
  {
    applianceId: "car",
    applianceName: "New Electric Vehicle",
    creditType: "Tax Credit (30D) — EXPIRED",
    maxAmount: 0,
    percentage: 0,
    notes:
      "⚠ EXPIRED: The 30D clean vehicle credit was terminated for vehicles acquired after September 30, 2025 by P.L. 119-21 (One Big Beautiful Bill Act, signed July 4, 2025). No longer available for purchases made after that date. Historically: $7,500 for qualifying EVs assembled in North America with battery sourcing rules met; income limits $150K single / $225K HoH / $300K MFJ; MSRP cap $80K SUVs/trucks, $55K cars.",
  },
  {
    applianceId: "car",
    applianceName: "Used Electric Vehicle",
    creditType: "Tax Credit (25E) — EXPIRED",
    maxAmount: 0,
    percentage: 0,
    notes:
      "⚠ EXPIRED: The 25E previously-owned clean vehicle credit was terminated for vehicles acquired after September 30, 2025 by P.L. 119-21. Historically: lesser of $4,000 or 30% of sale price; vehicle must have been at least 2 model years old, sold by a licensed dealer, priced under $25,000; income limits $75K single / $112.5K HoH / $150K MFJ.",
  },
  {
    applianceId: "furnace",
    applianceName: "Heat Pump (Air Source or Ground Source)",
    creditType: "Tax Credit (25C) — EXPIRED",
    maxAmount: 0,
    percentage: 0,
    notes:
      "⚠ EXPIRED: The 25C Energy Efficient Home Improvement Credit was terminated for property placed in service after December 31, 2025 by P.L. 119-21. Historically: 30% of installed cost up to $2,000 per year for qualifying units meeting CEE Tier requirements. Not available for 2026+ installations. State and utility rebates may still be available.",
  },
  {
    applianceId: "water-heater",
    applianceName: "Heat Pump Water Heater",
    creditType: "Tax Credit (25C) — EXPIRED",
    maxAmount: 0,
    percentage: 0,
    notes:
      "⚠ EXPIRED: The 25C credit for heat pump water heaters was terminated for property placed in service after December 31, 2025 by P.L. 119-21. Historically: 30% of cost up to $600 for units meeting CEE Tier 3 (UEF ≥ 2.2 for 55-gallon). Note: the HEEHRA point-of-sale rebate (up to $1,750 for income-qualified households ≤150% AMI) is a separate spending program and remains available in states with active programs.",
  },
  {
    applianceId: "rebates",
    applianceName: "Electrical Panel Upgrade",
    creditType: "Tax Credit (25C) — EXPIRED",
    maxAmount: 0,
    percentage: 0,
    notes:
      "⚠ EXPIRED: The 25C panel upgrade credit was terminated for property placed in service after December 31, 2025 by P.L. 119-21. Historically: 30% of cost up to $600 when the panel upgrade was needed to support an eligible electrification project (heat pump, HPWH, EV charger). Part of the $1,200 annual 25C aggregate cap.",
  },
  {
    applianceId: "furnace",
    applianceName: "Heat Pump (HVAC) — HEEHRA Rebate",
    creditType: "Rebate (HEEHRA)",
    maxAmount: 8000,
    percentage: 0,
    notes:
      "Up to $8,000 point-of-sale rebate for income-qualified households (≤150% area median income) under the HEEHRA program — the largest single HEEHRA rebate. 100% of cost covered below 80% AMI, 50% between 80–150% AMI, $14,000 total HEEHRA cap per household. Available in states with active programs; funding varies — verify with your state energy office.",
  },
  {
    applianceId: "rebates",
    applianceName: "Electrical Panel Upgrade — HEEHRA Rebate",
    creditType: "Rebate (HEEHRA)",
    maxAmount: 4000,
    percentage: 0,
    notes:
      "Up to $4,000 point-of-sale rebate for an electrical load service center (panel) upgrade for income-qualified households (≤150% area median income) under HEEHRA. Counts toward the $14,000 total HEEHRA cap. Available in states with active programs.",
  },
  {
    applianceId: "stove",
    applianceName: "Induction Range or Cooktop",
    creditType: "Rebate (HEEHRA)",
    maxAmount: 840,
    percentage: 0,
    notes:
      "Up to $840 point-of-sale rebate for income-qualified households (≤150% area median income) under the HEEHRA program. No income-unlimited 25C tax credit is available for cooking appliances. State programs required to activate rebate; availability varies by state.",
  },
];

export interface StateRebate {
  state: string;
  code: string;
  applianceId: string;
  programName: string;
  amount: number;
  maxAmount: number;
  incomeLimit: boolean;
  notes: string;
}

export const IRA_STATES: StateRebate[] = [
  // California
  {
    state: "California",
    code: "CA",
    applianceId: "furnace",
    programName: "TECH Clean California",
    amount: 1000,
    maxAmount: 3000,
    incomeLimit: false,
    notes:
      "California's TECH Clean California program offers $500–$3,000 rebates for heat pump HVAC systems statewide. Higher rebates for income-qualified households and multi-family buildings. Administered by Southern California Edison, PG&E, and other IOUs.",
  },
  {
    state: "California",
    code: "CA",
    applianceId: "water-heater",
    programName: "TECH Clean California — HPWH",
    amount: 600,
    maxAmount: 1000,
    incomeLimit: false,
    notes:
      "Heat pump water heater rebates of $500–$1,000 statewide through TECH Clean California. Income-qualified households may receive up to $1,000. Note: the federal 25C tax credit expired December 31, 2025 and can no longer be stacked.",
  },
  {
    state: "California",
    code: "CA",
    applianceId: "car",
    programName: "Clean Vehicle Rebate Project (CVRP) — CLOSED",
    amount: 0,
    maxAmount: 0,
    incomeLimit: false,
    notes:
      "⚠ CLOSED: CVRP permanently closed November 8, 2023. All funding was reserved and the program will not reopen. Replaced by the Drive Clean Assistance Program and Clean Cars 4 All (income-qualified buyers ≤400% FPL). Check cleanvehiclerebate.org and arb.ca.gov for current California EV programs.",
  },
  {
    state: "California",
    code: "CA",
    applianceId: "stove",
    programName: "Bay Area Air Quality Induction Rebate",
    amount: 250,
    maxAmount: 500,
    incomeLimit: false,
    notes:
      "The Bay Area Air Quality Management District offers rebates for replacing gas appliances with electric alternatives including induction stoves. Amounts vary by appliance and income level. Check baaqmd.gov for current availability.",
  },

  // New York
  {
    state: "New York",
    code: "NY",
    applianceId: "furnace",
    programName: "NY State Clean Heat",
    amount: 500,
    maxAmount: 1500,
    incomeLimit: false,
    notes:
      "NYSERDA's Clean Heat program provides rebates of $500–$1,500 for heat pump HVAC installations. Low-income customers may qualify for enhanced rebates through the EmPower+ program. Available through participating utilities including Con Edison and National Grid.",
  },
  {
    state: "New York",
    code: "NY",
    applianceId: "car",
    programName: "Drive Clean Rebate",
    amount: 500,
    maxAmount: 2000,
    incomeLimit: false,
    notes:
      "NYSERDA's Drive Clean Rebate provides up to $2,000 for new EVs at the point of sale at participating dealers. The rebate is applied directly as a price discount. Eligible vehicles must be under $42,000 MSRP for the full rebate amount.",
  },
  {
    state: "New York",
    code: "NY",
    applianceId: "water-heater",
    programName: "ConEdison / National Grid HPWH Rebate",
    amount: 250,
    maxAmount: 700,
    incomeLimit: false,
    notes:
      "Con Edison and National Grid offer rebates of $250–$700 for heat pump water heaters for their residential customers. Income-qualified customers may receive higher rebates. Contact your utility for current availability and application process.",
  },

  // Texas
  {
    state: "Texas",
    code: "TX",
    applianceId: "furnace",
    programName: "CenterPoint Energy Heat Pump Rebate",
    amount: 200,
    maxAmount: 500,
    incomeLimit: false,
    notes:
      "Texas has no statewide heat pump rebate program. CenterPoint Energy and some local utilities offer modest rebates of $200–$500 for high-efficiency HVAC upgrades. Oncor, AEP Texas, and other TDUs have limited programs. Check your utility's website for current offers.",
  },
  {
    state: "Texas",
    code: "TX",
    applianceId: "car",
    programName: "Austin Energy EV Rebate",
    amount: 200,
    maxAmount: 200,
    incomeLimit: false,
    notes:
      "Austin Energy offers a $200 rebate for EV charging equipment. No statewide Texas EV rebate program exists. Some Texas utilities offer time-of-use rates with lower overnight rates to reduce EV charging costs.",
  },

  // Florida
  {
    state: "Florida",
    code: "FL",
    applianceId: "water-heater",
    programName: "FPL Heat Pump Water Heater Rebate",
    amount: 100,
    maxAmount: 100,
    incomeLimit: false,
    notes:
      "Florida Power & Light offers a $100 rebate for ENERGY STAR certified heat pump water heaters for FPL residential customers. Duke Energy Florida and Tampa Electric have similar programs. Florida has no statewide HPWH program; check your specific utility.",
  },
  {
    state: "Florida",
    code: "FL",
    applianceId: "furnace",
    programName: "FPL / Duke Heat Pump Rebate",
    amount: 300,
    maxAmount: 500,
    incomeLimit: false,
    notes:
      "Florida Power & Light and Duke Energy Florida offer rebates of $300–$500 for qualifying heat pump HVAC systems. Florida's warm climate means heat pumps are already standard; rebates are smaller than in colder states. Check your utility for current program details.",
  },

  // Washington
  {
    state: "Washington",
    code: "WA",
    applianceId: "car",
    programName: "WA State EV Instant Rebate — PROGRAM ENDED",
    amount: 0,
    maxAmount: 0,
    incomeLimit: true,
    notes:
      "⚠ ENDED: Washington's EV Instant Rebate ran August 1, 2024 – May 31, 2025 and exhausted its $44.7M allocation. As of June 2026, there is no statewide Washington EV rebate program. The program may return if the legislature funds another round. Check commerce.wa.gov/clean-transportation/ev-instant-rebate/ for updates. Washington's EV sales tax exemption (for EVs under $45,000) may still apply separately.",
  },
  {
    state: "Washington",
    code: "WA",
    applianceId: "furnace",
    programName: "WA State Heat Pump Program",
    amount: 800,
    maxAmount: 2400,
    incomeLimit: false,
    notes:
      "Washington's Department of Commerce administers heat pump rebates through the Weatherization Plus Health program and utility partners. PSE, Seattle City Light, and Puget Sound Energy offer $800–$2,400 for central heat pump installations. Income-qualified households may qualify for no-cost installations.",
  },
  {
    state: "Washington",
    code: "WA",
    applianceId: "water-heater",
    programName: "Puget Sound Energy HPWH Rebate",
    amount: 200,
    maxAmount: 600,
    incomeLimit: false,
    notes:
      "Puget Sound Energy and Seattle City Light offer $200–$600 rebates for heat pump water heaters. Washington's below-average electricity rates (~14¢/kWh) make HPWHs especially cost-effective. Note: the federal 25C tax credit expired December 31, 2025 and can no longer be stacked.",
  },
];
