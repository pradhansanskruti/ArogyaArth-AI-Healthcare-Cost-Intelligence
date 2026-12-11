export type AppView =
  | "overview"
  | "dataset"
  | "drivers"
  | "states"
  | "calculator"
  | "schemes";

export interface HospitalBillRecord {
  patientId: string;
  ageGroup: string;
  department: string;
  hospitalType: "Private" | "Public";
  admissionType: "IPD" | "OPD";
  treatmentCategory: string;
  medicineCostInr: number;
  diagnosticCostInr: number;
  roomChargesInr: number;
  procedureChargesInr: number;
  totalHospitalBillInr: number;
  insuranceCoveredInr: number;
  patientPaidOopeInr: number;
}

export interface NhaTrendPoint {
  fiscalYear: string;
  oopeSharePct: number;
  govtHealthSharePct: number;
  privateInsuranceSharePct: number;
  ghePctOfGdp: number;
  perCapitaTotalInr: number;
  perCapitaOopeInr: number;
}

export interface OopeComponentSplit {
  id: string;
  category: string;
  sharePct: number;
  annualNationalCrores: number;
  insuranceCovered: "Excluded in standard policies" | "Partially covered" | "Covered inpatient only";
  summary: string;
}

export type ProcedureCategory =
  | "All"
  | "Cardiac & Tertiary"
  | "Chronic OPD"
  | "Maternity & Surgical"
  | "Infectious & Acute";

export interface ProcedureCostBreakdown {
  id: string;
  name: string;
  category: Exclude<ProcedureCategory, "All">;
  settingLabel: string;
  avgStayDays: number;
  publicHospitalInr: number;
  tier2PrivateInr: number;
  metroCorporateInr: number;
  nonPayableSharePct: number;
  costAnatomy: {
    medicinesAndPharmacyPct: number;
    diagnosticsAndLabsPct: number;
    roomAndIcuPct: number;
    surgeonAndConsultPct: number;
    consumablesAndImplantsPct: number;
  };
  keyOopeDriver: string;
}

export interface MedicinePriceComparison {
  id: string;
  molecule: string;
  therapyArea: string;
  packSize: string;
  brandedMrpInr: number;
  janAushadhiInr: number;
  monthlyUnitsTypical: number;
}

export type IndiaRegion =
  | "All"
  | "South"
  | "North & Central"
  | "West"
  | "East & North-East";

export interface StateOopeRecord {
  code: string;
  state: string;
  region: Exclude<IndiaRegion, "All">;
  oopeSharePct: number;
  perCapitaOopeInr: number;
  govtHealthSpendPctGSDP: number;
  catastrophicSpendPct: number;
  insuranceCoveragePct: number;
  publicHospitalAvgInr: number;
  privateHospitalAvgInr: number;
  privateCareSharePct: number;
  keyScheme: string;
  structuralDriver: string;
}

export type PolicyCategory =
  | "All"
  | "Public Insurance"
  | "Drug & Device Pricing"
  | "IRDAI Consumer Rules";

export interface PolicyIntervention {
  id: string;
  name: string;
  category: Exclude<PolicyCategory, "All">;
  agency: string;
  coverageLimit: string;
  targetBeneficiaries: string;
  oopeImpact: string;
  whatItCovers: string;
  whereOopePersists: string;
}

export type CityTier = "metro" | "tier2" | "rural";
export type CoverageTier =
  | "uninsured"
  | "pmjay"
  | "employer_5l"
  | "retail_10l_cap"
  | "comprehensive_25l";
export type HealthShockType =
  | "chronic_opd"
  | "dengue_4d"
  | "maternity_csec"
  | "cardiac_ptca"
  | "oncology_6m";
