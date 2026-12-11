import React, { useMemo, useState } from "react";
import { RotateCcw } from "lucide-react";
import { formatInr, formatIndianCompact } from "../data/indiaHealthcareData";
import { CityTier, CoverageTier, HealthShockType } from "../types/oope";

interface ShockSpec {
  id: HealthShockType;
  label: string;
  shortName: string;
  baseBillMetro: number;
  baseBillTier2: number;
  baseBillRural: number;
  nonPayablePct: number;
  opdSharePct: number;
  hasRoomRentRisk: boolean;
}

const SHOCK_SPECS: ShockSpec[] = [
  {
    id: "chronic_opd",
    label: "Daily Diabetes & BP Medicines Only (12 Months)",
    shortName: "chronic care & regular pills",
    baseBillMetro: 42000,
    baseBillTier2: 26000,
    baseBillRural: 16500,
    nonPayablePct: 0,
    opdSharePct: 100,
    hasRoomRentRisk: false,
  },
  {
    id: "dengue_4d",
    label: "Dengue Fever Hospital Stay (4 Days)",
    shortName: "a 4-day dengue hospitalization",
    baseBillMetro: 74000,
    baseBillTier2: 42000,
    baseBillRural: 24000,
    nonPayablePct: 14,
    opdSharePct: 10,
    hasRoomRentRisk: true,
  },
  {
    id: "maternity_csec",
    label: "Maternity C-Section Delivery & Baby Care",
    shortName: "a C-section delivery",
    baseBillMetro: 148000,
    baseBillTier2: 76000,
    baseBillRural: 38000,
    nonPayablePct: 15,
    opdSharePct: 12,
    hasRoomRentRisk: true,
  },
  {
    id: "cardiac_ptca",
    label: "Heart Stent Procedure (Angioplasty)",
    shortName: "a heart stent procedure",
    baseBillMetro: 285000,
    baseBillTier2: 175000,
    baseBillRural: 115000,
    nonPayablePct: 12,
    opdSharePct: 8,
    hasRoomRentRisk: true,
  },
  {
    id: "oncology_6m",
    label: "Cancer Surgery + 6 Months Treatment",
    shortName: "cancer surgery and treatment",
    baseBillMetro: 740000,
    baseBillTier2: 490000,
    baseBillRural: 310000,
    nonPayablePct: 11,
    opdSharePct: 24,
    hasRoomRentRisk: true,
  },
];

const COVERAGE_OPTIONS: {
  id: CoverageTier;
  label: string;
  sumInsured: number;
  copayPct: number;
  roomCapPenaltyPct: number;
}[] = [
  {
    id: "uninsured",
    label: "No Insurance (Pay 100% Yourself)",
    sumInsured: 0,
    copayPct: 0,
    roomCapPenaltyPct: 0,
  },
  {
    id: "pmjay",
    label: "Ayushman Bharat PM-JAY (₹5L Free Govt Cover)",
    sumInsured: 500000,
    copayPct: 0,
    roomCapPenaltyPct: 0,
  },
  {
    id: "employer_5l",
    label: "Office / Company Health Policy (₹5L)",
    sumInsured: 500000,
    copayPct: 10,
    roomCapPenaltyPct: 10,
  },
  {
    id: "retail_10l_cap",
    label: "Personal Family Policy (₹10L with Room Limit)",
    sumInsured: 1000000,
    copayPct: 0,
    roomCapPenaltyPct: 16,
  },
  {
    id: "comprehensive_25l",
    label: "Full Cover Policy (₹25L, No Room Limit)",
    sumInsured: 2500000,
    copayPct: 0,
    roomCapPenaltyPct: 0,
  },
];

interface FamilyPreset {
  id: string;
  title: string;
  subtitle: string;
  monthlyIncome: number;
  liquidSavings: number;
  chronicMembers: number;
  seniorInHousehold: boolean;
  cityTier: CityTier;
  coverageTier: CoverageTier;
  healthShock: HealthShockType;
}

const FAMILY_PRESETS: FamilyPreset[] = [
  {
    id: "rural-uninsured",
    title: "Rural / Self-Employed",
    subtitle: "₹25k/mo · Uninsured · Dengue stay",
    monthlyIncome: 25000,
    liquidSavings: 40000,
    chronicMembers: 1,
    seniorInHousehold: false,
    cityTier: "rural",
    coverageTier: "uninsured",
    healthShock: "dengue_4d",
  },
  {
    id: "salaried-middle",
    title: "Salaried Tier-2 Family",
    subtitle: "₹65k/mo · ₹5L Office Cover · Heart Stent",
    monthlyIncome: 65000,
    liquidSavings: 150000,
    chronicMembers: 1,
    seniorInHousehold: true,
    cityTier: "tier2",
    coverageTier: "employer_5l",
    healthShock: "cardiac_ptca",
  },
  {
    id: "senior-couple",
    title: "Retired Senior Couple",
    subtitle: "₹40k/mo · PM-JAY · Daily Diabetes/BP",
    monthlyIncome: 40000,
    liquidSavings: 200000,
    chronicMembers: 2,
    seniorInHousehold: true,
    cityTier: "tier2",
    coverageTier: "pmjay",
    healthShock: "chronic_opd",
  },
  {
    id: "metro-family",
    title: "Metro Corporate Family",
    subtitle: "₹1.5L/mo · ₹10L Policy · C-Section",
    monthlyIncome: 150000,
    liquidSavings: 450000,
    chronicMembers: 0,
    seniorInHousehold: false,
    cityTier: "metro",
    coverageTier: "retail_10l_cap",
    healthShock: "maternity_csec",
  },
];

export const RiskCalculatorView: React.FC = () => {
  const [activePresetId, setActivePresetId] = useState<string>("salaried-middle");
  const [monthlyIncome, setMonthlyIncome] = useState<number>(65000);
  const [liquidSavings, setLiquidSavings] = useState<number>(150000);
  const [chronicMembers, setChronicMembers] = useState<number>(1);
  const [seniorInHousehold, setSeniorInHousehold] = useState<boolean>(true);
  const [cityTier, setCityTier] = useState<CityTier>("tier2");
  const [coverageTier, setCoverageTier] = useState<CoverageTier>("employer_5l");
  const [healthShock, setHealthShock] = useState<HealthShockType>("cardiac_ptca");

  // Mitigation Levers
  const [useJanAushadhi, setUseJanAushadhi] = useState<boolean>(false);
  const [addSuperTopUp, setAddSuperTopUp] = useState<boolean>(false);
  const [avoidRoomBreach, setAvoidRoomBreach] = useState<boolean>(false);
  const [usePublicFacility, setUsePublicFacility] = useState<boolean>(false);

  const applyPreset = (preset: FamilyPreset) => {
    setActivePresetId(preset.id);
    setMonthlyIncome(preset.monthlyIncome);
    setLiquidSavings(preset.liquidSavings);
    setChronicMembers(preset.chronicMembers);
    setSeniorInHousehold(preset.seniorInHousehold);
    setCityTier(preset.cityTier);
    setCoverageTier(preset.coverageTier);
    setHealthShock(preset.healthShock);
    setUseJanAushadhi(false);
    setAddSuperTopUp(false);
    setAvoidRoomBreach(false);
    setUsePublicFacility(false);
  };

  const resetDefaults = () => {
    applyPreset(FAMILY_PRESETS[1]);
  };

  const simulation = useMemo(() => {
    const shock =
      SHOCK_SPECS.find((s) => s.id === healthShock) ?? SHOCK_SPECS[3];
    const cov =
      COVERAGE_OPTIONS.find((c) => c.id === coverageTier) ??
      COVERAGE_OPTIONS[2];

    const annualIncome = monthlyIncome * 12;

    const opdCityMultiplier =
      cityTier === "metro" ? 1.25 : cityTier === "tier2" ? 1 : 0.72;
    const rawAnnualChronicOpd =
      chronicMembers * 24000 * opdCityMultiplier +
      (seniorInHousehold ? 12000 * opdCityMultiplier : 0);

    let eventGross =
      cityTier === "metro"
        ? shock.baseBillMetro
        : cityTier === "tier2"
          ? shock.baseBillTier2
          : shock.baseBillRural;

    if (usePublicFacility) {
      eventGross = Math.round(eventGross * 0.24);
    }

    const effectiveChronicOpd = useJanAushadhi
      ? Math.round(rawAnnualChronicOpd * 0.42)
      : Math.round(rawAnnualChronicOpd);

    const effectiveEventGross = useJanAushadhi
      ? Math.round(eventGross * 0.88)
      : eventGross;

    const totalGrossAnnualBill =
      healthShock === "chronic_opd"
        ? Math.max(effectiveChronicOpd, effectiveEventGross)
        : effectiveEventGross + effectiveChronicOpd;

    const effectiveSumInsured =
      cov.id === "uninsured"
        ? addSuperTopUp
          ? 1000000
          : 0
        : cov.sumInsured + (addSuperTopUp ? 1500000 : 0);

    let uncoveredOpd = effectiveChronicOpd;
    let nonPayableConsumables = 0;
    let roomAndCopayDeduction = 0;
    let sumInsuredShortfall = 0;
    let insurerPayout = 0;

    if (healthShock !== "chronic_opd") {
      const eventOpdPortion = Math.round(
        effectiveEventGross * (shock.opdSharePct / 100)
      );
      const inpatientPortion = effectiveEventGross - eventOpdPortion;
      uncoveredOpd += eventOpdPortion;

      if (cov.id === "uninsured" && !addSuperTopUp) {
        sumInsuredShortfall = inpatientPortion;
      } else if (cov.id === "uninsured" && addSuperTopUp) {
        const deductible = 300000;
        if (inpatientPortion > deductible) {
          const payableAboveDeductible = inpatientPortion - deductible;
          nonPayableConsumables = Math.round(
            payableAboveDeductible * (shock.nonPayablePct / 100)
          );
          insurerPayout = Math.max(
            0,
            payableAboveDeductible - nonPayableConsumables
          );
          sumInsuredShortfall = deductible;
        } else {
          sumInsuredShortfall = inpatientPortion;
        }
      } else {
        if (cov.id === "pmjay") {
          const covered = Math.min(inpatientPortion, effectiveSumInsured);
          insurerPayout = covered;
          sumInsuredShortfall = Math.max(0, inpatientPortion - covered);
        } else {
          nonPayableConsumables = usePublicFacility
            ? 0
            : Math.round(inpatientPortion * (shock.nonPayablePct / 100));

          const afterConsumables = Math.max(
            0,
            inpatientPortion - nonPayableConsumables
          );

          const roomPenalty =
            shock.hasRoomRentRisk && !avoidRoomBreach && !usePublicFacility
              ? Math.round(afterConsumables * (cov.roomCapPenaltyPct / 100))
              : 0;

          const seniorCopay =
            seniorInHousehold && cov.copayPct > 0
              ? Math.round(
                  (afterConsumables - roomPenalty) * (cov.copayPct / 100)
                )
              : 0;

          roomAndCopayDeduction = roomPenalty + seniorCopay;

          const eligibleClaim = Math.max(
            0,
            afterConsumables - roomAndCopayDeduction
          );

          insurerPayout = Math.min(eligibleClaim, effectiveSumInsured);
          sumInsuredShortfall = Math.max(0, eligibleClaim - insurerPayout);
        }
      }
    } else if (cov.id === "comprehensive_25l") {
      const opdRider = Math.min(uncoveredOpd, 15000);
      insurerPayout = opdRider;
      uncoveredOpd = uncoveredOpd - opdRider;
    }

    const netOope = Math.max(0, totalGrossAnnualBill - insurerPayout);
    const oopePctOfIncome = (netOope / annualIncome) * 100;
    const savingsPctUsed =
      liquidSavings > 0 ? Math.min(1, netOope / liquidSavings) * 100 : 100;
    const borrowingGap = Math.max(0, netOope - liquidSavings);

    let riskLabel = "Low Risk (Under 5% of Yearly Income)";
    let riskTone: "emerald" | "amber" | "crimson" = "emerald";
    if (oopePctOfIncome >= 25) {
      riskLabel = "Severe Debt Risk (Over 25% of Yearly Income)";
      riskTone = "crimson";
    } else if (oopePctOfIncome >= 10) {
      riskLabel = "Heavy Financial Shock (Over 10% of Yearly Income)";
      riskTone = "crimson";
    } else if (oopePctOfIncome >= 5) {
      riskLabel = "Moderate Strain (5%–10% of Yearly Income)";
      riskTone = "amber";
    }

    return {
      shock,
      annualIncome,
      totalGrossAnnualBill,
      insurerPayout,
      netOope,
      oopePctOfIncome,
      uncoveredOpd,
      nonPayableConsumables,
      roomAndCopayDeduction,
      sumInsuredShortfall,
      savingsPctUsed,
      borrowingGap,
      riskLabel,
      riskTone,
    };
  }, [
    monthlyIncome,
    liquidSavings,
    chronicMembers,
    seniorInHousehold,
    cityTier,
    coverageTier,
    healthShock,
    useJanAushadhi,
    addSuperTopUp,
    avoidRoomBreach,
    usePublicFacility,
  ]);

  const leakageItems = [
    {
      label: "Daily / Clinic Medicines & Lab Tests (Not Covered by Hospital Insurance)",
      amount: simulation.uncoveredOpd,
      color: "#1E3A8A",
    },
    {
      label: "Hospital Supplies (Gloves, Kits, Syringes Insurance Won't Pay)",
      amount: simulation.nonPayableConsumables,
      color: "#D97706",
    },
    {
      label: "Room-Rent Limit & Senior Citizen Co-Pay Cuts",
      amount: simulation.roomAndCopayDeduction,
      color: "#EA580C",
    },
    {
      label: "Uninsured Bill / Amount Above Your Policy Limit",
      amount: simulation.sumInsuredShortfall,
      color: "#DC2626",
    },
  ].filter((x) => x.amount > 0);

  return (
    <div className="mx-auto max-w-[1440px] px-6 py-10 lg:px-10 lg:py-12">
      <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-medium text-slate-500">
            Personal Medical Risk Calculator · Easy 1-Minute Family Check
          </p>
          <h1 className="mt-2 font-display text-3xl font-semibold text-slate-900 sm:text-4xl text-balance">
            How much cash would your family need if someone falls ill?
          </h1>
        </div>
        <button
          type="button"
          onClick={resetDefaults}
          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>Reset</span>
        </button>
      </div>

      {/* One-Click Family Example Presets */}
      <section aria-label="One-Click Family Examples" className="mt-6">
        <p className="text-xs font-medium text-slate-500">
          Start quickly with a sample Indian household (or customize below):
        </p>
        <div className="mt-2.5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {FAMILY_PRESETS.map((preset) => {
            const active = activePresetId === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => applyPreset(preset)}
                className={`flex flex-col items-start rounded-lg border px-4 py-3 text-left transition-colors cursor-pointer ${
                  active
                    ? "border-[#1E3A8A] bg-slate-50"
                    : "border-slate-200 bg-white hover:bg-slate-50"
                }`}
              >
                <span
                  className={`text-sm font-semibold ${
                    active ? "text-[#1E3A8A]" : "text-slate-900"
                  }`}
                >
                  {preset.title}
                </span>
                <span className="mt-1 text-xs text-slate-600">
                  {preset.subtitle}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left Controls */}
        <div className="space-y-6 lg:col-span-5">
          <div className="rounded-lg border border-slate-200 bg-white p-6 space-y-5">
            <h2 className="font-display text-lg font-semibold text-slate-900">
              1. Your Family Income &amp; Savings
            </h2>

            <div>
              <div className="flex justify-between text-xs">
                <label htmlFor="income-slider" className="font-medium text-slate-700">
                  Monthly Family Income
                </label>
                <span className="font-mono font-semibold text-slate-900 tabular-nums">
                  {formatInr(monthlyIncome)} / month
                </span>
              </div>
              <input
                id="income-slider"
                type="range"
                min={15000}
                max={300000}
                step={5000}
                value={monthlyIncome}
                onChange={(e) => {
                  setActivePresetId("");
                  setMonthlyIncome(Number(e.target.value));
                }}
                className="mt-2 w-full accent-[#1E3A8A] cursor-pointer"
              />
              <div className="mt-2 flex flex-wrap gap-1.5">
                {[25000, 65000, 125000, 220000].map((val) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => {
                      setActivePresetId("");
                      setMonthlyIncome(val);
                    }}
                    className={`rounded border px-2.5 py-1 text-[11px] font-mono cursor-pointer ${
                      monthlyIncome === val
                        ? "border-[#1E3A8A] bg-slate-100 text-[#1E3A8A] font-semibold"
                        : "border-slate-200 text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    {formatIndianCompact(val)}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs">
                <label htmlFor="savings-slider" className="font-medium text-slate-700">
                  Cash Savings Available for Emergencies
                </label>
                <span className="font-mono font-semibold text-slate-900 tabular-nums">
                  {formatInr(liquidSavings)}
                </span>
              </div>
              <input
                id="savings-slider"
                type="range"
                min={0}
                max={1000000}
                step={25000}
                value={liquidSavings}
                onChange={(e) => {
                  setActivePresetId("");
                  setLiquidSavings(Number(e.target.value));
                }}
                className="mt-2 w-full accent-[#1E3A8A] cursor-pointer"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className="block text-xs">
                <span className="font-medium text-slate-700">Where You Live</span>
                <select
                  value={cityTier}
                  onChange={(e) => {
                    setActivePresetId("");
                    setCityTier(e.target.value as CityTier);
                  }}
                  className="mt-1.5 h-10 w-full rounded-md border border-slate-300 bg-white px-3 text-xs text-slate-900"
                >
                  <option value="metro">Big Metro (Delhi, Mumbai, Blr)</option>
                  <option value="tier2">Tier-2 City (Jaipur, Kochi, Pune)</option>
                  <option value="rural">Town / Village Area</option>
                </select>
              </label>

              <label className="block text-xs">
                <span className="font-medium text-slate-700">
                  People Taking Daily Meds
                </span>
                <select
                  value={chronicMembers}
                  onChange={(e) => {
                    setActivePresetId("");
                    setChronicMembers(Number(e.target.value));
                  }}
                  className="mt-1.5 h-10 w-full rounded-md border border-slate-300 bg-white px-3 text-xs font-mono text-slate-900"
                >
                  <option value={0}>None (0 people)</option>
                  <option value={1}>1 person</option>
                  <option value={2}>2 people</option>
                  <option value={3}>3+ people</option>
                </select>
              </label>
            </div>

            <label className="flex min-h-[36px] items-center gap-2.5 text-xs text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={seniorInHousehold}
                onChange={(e) => {
                  setActivePresetId("");
                  setSeniorInHousehold(e.target.checked);
                }}
                className="h-4 w-4 rounded border-slate-300 accent-[#1E3A8A]"
              />
              <span>A senior citizen (age 60+) lives in our home</span>
            </label>
          </div>

          <div className="rounded-lg border border-slate-200 bg-white p-6 space-y-4">
            <h2 className="font-display text-lg font-semibold text-slate-900">
              2. Your Cover &amp; Medical Event
            </h2>

            <label className="block text-xs">
              <span className="font-medium text-slate-700">
                Insurance or Govt Scheme
              </span>
              <select
                value={coverageTier}
                onChange={(e) => {
                  setActivePresetId("");
                  setCoverageTier(e.target.value as CoverageTier);
                }}
                className="mt-1.5 h-10 w-full rounded-md border border-slate-300 bg-white px-3 text-xs text-slate-900"
              >
                {COVERAGE_OPTIONS.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="block text-xs">
              <span className="font-medium text-slate-700">
                Medical Situation to Test
              </span>
              <select
                value={healthShock}
                onChange={(e) => {
                  setActivePresetId("");
                  setHealthShock(e.target.value as HealthShockType);
                }}
                className="mt-1.5 h-10 w-full rounded-md border border-slate-300 bg-white px-3 text-xs text-slate-900"
              >
                {SHOCK_SPECS.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.label}
                  </option>
                ))}
              </select>
            </label>

            <div className="border-t border-slate-200 pt-4">
              <p className="text-xs font-semibold text-slate-900">
                3. Tick Smart Steps to Lower Your Cash Bill:
              </p>
              <div className="mt-3 space-y-3 text-xs text-slate-700">
                <label className="flex items-start gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={useJanAushadhi}
                    onChange={(e) => setUseJanAushadhi(e.target.checked)}
                    className="mt-0.5 h-4 w-4 rounded border-slate-300 accent-[#059669]"
                  />
                  <span>
                    <strong className="text-slate-900">Buy Jan Aushadhi generics</strong> — cuts regular medicine costs by ~58%
                  </span>
                </label>

                <label className="flex items-start gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={avoidRoomBreach}
                    onChange={(e) => setAvoidRoomBreach(e.target.checked)}
                    className="mt-0.5 h-4 w-4 rounded border-slate-300 accent-[#059669]"
                  />
                  <span>
                    <strong className="text-slate-900">Pick a room within policy limit</strong> — avoids surprise proportionate bill cuts
                  </span>
                </label>

                <label className="flex items-start gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={addSuperTopUp}
                    onChange={(e) => setAddSuperTopUp(e.target.checked)}
                    className="mt-0.5 h-4 w-4 rounded border-slate-300 accent-[#059669]"
                  />
                  <span>
                    <strong className="text-slate-900">Add a ₹15L Super Top-Up</strong> — affordable backup for large bills
                  </span>
                </label>

                <label className="flex items-start gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={usePublicFacility}
                    onChange={(e) => setUsePublicFacility(e.target.checked)}
                    className="mt-0.5 h-4 w-4 rounded border-slate-300 accent-[#059669]"
                  />
                  <span>
                    <strong className="text-slate-900">Use a Govt / Empanelled Medical College</strong> — drastically lowers base charges
                  </span>
                </label>
              </div>
            </div>
          </div>
        </div>

        {/* Right Output Dashboard */}
        <div className="space-y-6 lg:col-span-7">
          {/* Primary Verdict Card */}
          <div className="rounded-lg border border-slate-200 bg-white p-6 lg:p-8">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-5">
              <div>
                <p className="text-xs font-medium text-slate-500">
                  Cash Your Family Still Pays from Pocket
                </p>
                <p
                  className={`mt-1 font-mono text-4xl font-semibold tracking-tight tabular-nums ${
                    simulation.riskTone === "crimson"
                      ? "text-[#DC2626]"
                      : simulation.riskTone === "amber"
                        ? "text-[#D97706]"
                        : "text-[#059669]"
                  }`}
                >
                  {formatInr(simulation.netOope)}
                </p>
              </div>

              <div className="text-left sm:text-right">
                <span className="text-xs text-slate-500">
                  Out of {formatIndianCompact(simulation.annualIncome)} Yearly Income
                </span>
                <p className="mt-1 font-mono text-2xl font-semibold text-slate-900 tabular-nums">
                  {simulation.oopePctOfIncome.toFixed(1)}%
                </p>
                <p
                  className={`mt-1 text-xs font-semibold ${
                    simulation.riskTone === "crimson"
                      ? "text-[#DC2626]"
                      : simulation.riskTone === "amber"
                        ? "text-[#D97706]"
                        : "text-[#059669]"
                  }`}
                >
                  {simulation.riskLabel}
                </p>
              </div>
            </div>

            {/* Plain-English Verdict Summary */}
            <p className="mt-4 rounded-md bg-slate-50 px-4 py-3 text-xs leading-relaxed text-slate-700">
              <strong className="font-semibold text-slate-900">In simple words:</strong>{" "}
              If {simulation.shock.shortName} happens this year alongside regular family medicines, total bills reach{" "}
              <strong className="font-mono text-slate-900">
                {formatInr(simulation.totalGrossAnnualBill)}
              </strong>
              . Insurance or govt cover pays{" "}
              <strong className="font-mono text-[#059669]">
                {formatInr(simulation.insurerPayout)}
              </strong>
              , leaving{" "}
              <strong className="font-mono text-slate-900">
                {formatInr(simulation.netOope)}
              </strong>{" "}
              to arrange from your pocket.
            </p>

            {/* Gross vs Insurer vs OOPE Trio */}
            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="rounded-md bg-slate-50 p-4">
                <p className="text-xs text-slate-500">Total Medical Bill</p>
                <p className="mt-1 font-mono text-xl font-semibold text-slate-900 tabular-nums">
                  {formatInr(simulation.totalGrossAnnualBill)}
                </p>
              </div>
              <div className="rounded-md bg-slate-50 p-4">
                <p className="text-xs text-slate-500">Paid by Insurance / Scheme</p>
                <p className="mt-1 font-mono text-xl font-semibold text-[#059669] tabular-nums">
                  {formatInr(simulation.insurerPayout)}
                </p>
              </div>
              <div className="rounded-md bg-slate-50 p-4">
                <p className="text-xs text-slate-500">Impact on Savings</p>
                <p className="mt-1 font-mono text-xl font-semibold text-slate-900 tabular-nums">
                  {simulation.borrowingGap > 0
                    ? `${formatInr(simulation.borrowingGap)} loan needed`
                    : `${Math.round(simulation.savingsPctUsed)}% of savings`}
                </p>
              </div>
            </div>

            {/* Visual Proportion Bar: Insured vs OOPE */}
            <div className="mt-6">
              <div className="flex justify-between text-xs text-slate-600">
                <span>
                  Covered by Policy/Scheme (
                  {simulation.totalGrossAnnualBill > 0
                    ? Math.round(
                        (simulation.insurerPayout / simulation.totalGrossAnnualBill) * 100
                      )
                    : 0}
                  %)
                </span>
                <span>
                  Paid from Family Pocket (
                  {simulation.totalGrossAnnualBill > 0
                    ? Math.round(
                        (simulation.netOope / simulation.totalGrossAnnualBill) * 100
                      )
                    : 0}
                  %)
                </span>
              </div>
              <div className="mt-2 flex h-4 w-full overflow-hidden rounded-sm bg-slate-100">
                <div
                  className="h-full bg-[#059669] transition-all duration-200"
                  style={{
                    width: `${
                      simulation.totalGrossAnnualBill > 0
                        ? (simulation.insurerPayout / simulation.totalGrossAnnualBill) * 100
                        : 0
                    }%`,
                  }}
                />
                <div
                  className="h-full bg-[#DC2626] transition-all duration-200"
                  style={{
                    width: `${
                      simulation.totalGrossAnnualBill > 0
                        ? (simulation.netOope / simulation.totalGrossAnnualBill) * 100
                        : 0
                    }%`,
                  }}
                />
              </div>
            </div>
          </div>

          {/* Exact OOPE Leakage Drivers */}
          <div className="rounded-lg border border-slate-200 bg-white p-6">
            <h3 className="font-display text-lg font-semibold text-slate-900">
              Why you still have to pay {formatInr(simulation.netOope)} in cash
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              Each bar shows what caused the out-of-pocket expense. Try ticking the green steps on the left to reduce these.
            </p>

            {leakageItems.length === 0 ? (
              <p className="mt-4 rounded-md bg-slate-50 p-4 text-xs text-slate-700">
                Zero cash gap modeled under this setup.
              </p>
            ) : (
              <div className="mt-5 space-y-4">
                {leakageItems.map((item) => {
                  const share =
                    simulation.netOope > 0
                      ? (item.amount / simulation.netOope) * 100
                      : 0;
                  return (
                    <div key={item.label}>
                      <div className="flex items-baseline justify-between gap-3 text-xs sm:text-sm">
                        <span className="font-medium text-slate-700">{item.label}</span>
                        <span className="font-mono font-semibold text-slate-900 tabular-nums shrink-0">
                          {formatInr(item.amount)}{" "}
                          <span className="text-xs font-normal text-slate-500">
                            ({Math.round(share)}%)
                          </span>
                        </span>
                      </div>
                      <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-sm bg-slate-100">
                        <div
                          className="h-full transition-all duration-200"
                          style={{ width: `${share}%`, backgroundColor: item.color }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            <div className="mt-6 border-t border-slate-200 pt-4 text-xs leading-relaxed text-slate-600">
              {simulation.borrowingGap > 0 ? (
                <span>
                  <strong className="font-semibold text-[#DC2626]">
                    Debt Warning:
                  </strong>{" "}
                  This medical bill is{" "}
                  <strong className="font-mono text-slate-900">
                    {formatInr(simulation.borrowingGap)}
                  </strong>{" "}
                  higher than your emergency savings, which could force borrowing unless you use Jan Aushadhi generics, a public hospital, or a Super Top-Up policy.
                </span>
              ) : (
                <span>
                  <strong className="font-semibold text-[#059669]">
                    Savings Hold Up:
                  </strong>{" "}
                  Your emergency savings cover this cash bill without loans, leaving{" "}
                  <strong className="font-mono text-slate-900">
                    {formatInr(liquidSavings - simulation.netOope)}
                  </strong>{" "}
                  in reserve.
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
