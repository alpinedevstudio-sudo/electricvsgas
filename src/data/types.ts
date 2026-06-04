export interface ApplianceInput {
  id: string;
  label: string;
  unit: string;
  min: number;
  max: number;
  default: number;
  step: number;
  helpText?: string;
}

export interface ApplianceConfig {
  id: string;
  slug: string;
  title: string;
  shortTitle: string;
  description: string;
  metaDescription: string;
  h1: string;
  icon: string;
  searchVolume: number;
  avgCPC: number;
  inputs: ApplianceInput[];
  electricLabel: string;
  gasLabel: string;
  faq: { q: string; a: string }[];
}

export interface EnergyPrices {
  state: string;
  code: string;
  electricityKwh: number;
  gasTherm: number;
}

export interface IRAFederal {
  applianceId: string;
  applianceName: string;
  creditType: string;
  maxAmount: number;
  percentage: number;
  notes: string;
}
