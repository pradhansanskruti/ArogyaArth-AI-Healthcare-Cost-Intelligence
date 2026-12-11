import React, { useMemo, useState } from "react";
import { ArrowUpDown, Download, Search } from "lucide-react";
import {
  MEDICINE_PRICE_COMPARISONS,
  PROCEDURE_COST_BREAKDOWNS,
  formatInr,
  formatIndianCompact,
} from "../data/indiaHealthcareData";
import { ProcedureCategory } from "../types/oope";

const PROCEDURE_CATEGORIES: { id: ProcedureCategory; label: string }[] = [
  { id: "All", label: "All Treatments" },
  { id: "Cardiac & Tertiary", label: "Heart & Bone Surgery" },
  { id: "Chronic OPD", label: "Long-Term Daily Care" },
  { id: "Maternity & Surgical", label: "Maternity" },
  { id: "Infectious & Acute", label: "Fever & Infection" },
];

type SortField = "molecule" | "brandedMrpInr" | "janAushadhiInr" | "annualSavingsInr";

export const CostDriversView: React.FC = () => {
  const [selectedCategory, setSelectedCategory] = useState<ProcedureCategory>("All");
  const [selectedProcedureId, setSelectedProcedureId] = useState<string>(
    PROCEDURE_COST_BREAKDOWNS[0].id
  );
  const [inflationRatePct, setInflationRatePct] = useState<number>(14);
  const [policyCoverInr, setPolicyCoverInr] = useState<number>(500000);

  const [medSearch, setMedSearch] = useState("");
  const [sortField, setSortField] = useState<SortField>("annualSavingsInr");
  const [sortAsc, setSortAsc] = useState(false);

  const filteredProcedures = useMemo(() => {
    if (selectedCategory === "All") return PROCEDURE_COST_BREAKDOWNS;
    return PROCEDURE_COST_BREAKDOWNS.filter((p) => p.category === selectedCategory);
  }, [selectedCategory]);

  const activeProcedure = useMemo(() => {
    const found = filteredProcedures.find((p) => p.id === selectedProcedureId);
    return found ?? filteredProcedures[0] ?? PROCEDURE_COST_BREAKDOWNS[0];
  }, [filteredProcedures, selectedProcedureId]);

  const maxSectorCost = Math.max(
    activeProcedure.metroCorporateInr,
    activeProcedure.tier2PrivateInr,
    activeProcedure.publicHospitalInr
  );

  // 10-year inflation projection (2026 to 2035)
  const projectionYears = useMemo(() => {
    const baseCost = activeProcedure.metroCorporateInr;
    return Array.from({ length: 10 }, (_, idx) => {
      const year = 2026 + idx;
      const projectedCost = Math.round(
        baseCost * Math.pow(1 + inflationRatePct / 100, idx)
      );
      return { year, projectedCost };
    });
  }, [activeProcedure, inflationRatePct]);

  const breachYear = projectionYears.find((y) => y.projectedCost > policyCoverInr)?.year;

  const medicineRows = useMemo(() => {
    const enriched = MEDICINE_PRICE_COMPARISONS.map((m) => {
      const savingsPct = Math.round(
        ((m.brandedMrpInr - m.janAushadhiInr) / m.brandedMrpInr) * 100
      );
      const annualSavingsInr =
        (m.brandedMrpInr - m.janAushadhiInr) * m.monthlyUnitsTypical * 12;
      return { ...m, savingsPct, annualSavingsInr };
    }).filter((m) => {
      const q = medSearch.trim().toLowerCase();
      if (!q) return true;
      return (
        m.molecule.toLowerCase().includes(q) ||
        m.therapyArea.toLowerCase().includes(q)
      );
    });

    return enriched.sort((a, b) => {
      const dir = sortAsc ? 1 : -1;
      if (sortField === "molecule") {
        return a.molecule.localeCompare(b.molecule) * dir;
      }
      return (a[sortField] - b[sortField]) * dir;
    });
  }, [medSearch, sortField, sortAsc]);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortAsc((prev) => !prev);
    } else {
      setSortField(field);
      setSortAsc(false);
    }
  };

  const handleExportMedicineCsv = () => {
    const header = [
      "Medicine",
      "Condition",
      "Pack Size",
      "Normal Chemist Price (INR)",
      "Jan Aushadhi Price (INR)",
      "Discount (%)",
      "Yearly Savings (INR)",
    ];
    const lines = medicineRows.map((r) => [
      `"${r.molecule}"`,
      `"${r.therapyArea}"`,
      `"${r.packSize}"`,
      r.brandedMrpInr,
      r.janAushadhiInr,
      `${r.savingsPct}%`,
      r.annualSavingsInr,
    ]);
    const csv = [header.join(","), ...lines.map((l) => l.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "india-medicine-price-gap.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  const anatomySegments = [
    {
      label: "Supplies & Implants",
      pct: activeProcedure.costAnatomy.consumablesAndImplantsPct,
      color: "#DC2626",
    },
    {
      label: "Medicines & Pharmacy",
      pct: activeProcedure.costAnatomy.medicinesAndPharmacyPct,
      color: "#1E3A8A",
    },
    {
      label: "Room & ICU Bed",
      pct: activeProcedure.costAnatomy.roomAndIcuPct,
      color: "#D97706",
    },
    {
      label: "Doctor & Surgery Fee",
      pct: activeProcedure.costAnatomy.surgeonAndConsultPct,
      color: "#0F766E",
    },
    {
      label: "Lab Tests & Scans",
      pct: activeProcedure.costAnatomy.diagnosticsAndLabsPct,
      color: "#64748B",
    },
  ].filter((s) => s.pct > 0);

  // Inflation SVG chart dimensions
  const projW = 640;
  const projH = 220;
  const pPadL = 56;
  const pPadR = 20;
  const pPadT = 18;
  const pPadB = 28;
  const pPlotW = projW - pPadL - pPadR;
  const pPlotH = projH - pPadT - pPadB;
  const projMax = Math.max(
    policyCoverInr * 1.15,
    projectionYears[projectionYears.length - 1].projectedCost * 1.08
  );
  const getPX = (idx: number) => pPadL + (idx / (projectionYears.length - 1)) * pPlotW;
  const getPY = (val: number) => pPadT + pPlotH - (val / projMax) * pPlotH;

  const projPath = projectionYears
    .map((pt, i) => `${i === 0 ? "M" : "L"} ${getPX(i).toFixed(1)} ${getPY(pt.projectedCost).toFixed(1)}`)
    .join(" ");

  return (
    <div className="mx-auto max-w-[1440px] px-6 py-10 lg:px-10 lg:py-12">
      <div className="border-b border-slate-200 pb-6">
        <p className="text-xs font-medium text-slate-500">
          Step-by-Step Cost Breakdown · Public vs. Private Hospitals &amp; Medicine Prices
        </p>
        <h1 className="mt-2 font-display text-3xl font-semibold text-slate-900 sm:text-4xl text-balance">
          What common medical treatments and medicines really cost
        </h1>
        <p className="mt-3 max-w-3xl text-sm leading-relaxed text-slate-600">
          Select any treatment below to compare what a government hospital charges versus a private hospital, see which parts of the bill insurance skips, and check how fast prices rise over 10 years.
        </p>
      </div>

      {/* Interactive Filter Bar */}
      <div className="mt-6 flex flex-wrap items-center gap-1.5 rounded-lg border border-slate-200 bg-white p-1.5 w-fit">
        {PROCEDURE_CATEGORIES.map((cat) => {
          const active = selectedCategory === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(cat.id)}
              className={`rounded-md px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                active
                  ? "bg-[#1E3A8A] text-white"
                  : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
              }`}
            >
              {cat.label}
            </button>
          );
        })}
      </div>

      {/* Procedure Selector + Breakdown */}
      <section className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <p className="mb-2 text-xs font-medium text-slate-500">
            1. Choose a treatment to inspect:
          </p>
          <div className="divide-y divide-slate-200 rounded-lg border border-slate-200 bg-white">
            {filteredProcedures.map((proc) => {
              const isSelected = proc.id === activeProcedure.id;
              return (
                <button
                  key={proc.id}
                  type="button"
                  onClick={() => setSelectedProcedureId(proc.id)}
                  className={`flex w-full flex-col items-start px-5 py-4 text-left transition-colors cursor-pointer ${
                    isSelected ? "bg-slate-50" : "hover:bg-slate-50/70"
                  }`}
                >
                  <span className="text-xs text-slate-500">
                    {proc.settingLabel}
                  </span>
                  <span
                    className={`mt-1 text-sm font-semibold ${
                      isSelected ? "text-[#1E3A8A]" : "text-slate-900"
                    }`}
                  >
                    {proc.name}
                  </span>
                  <div className="mt-2 flex items-center gap-3 text-xs font-mono text-slate-600 tabular-nums">
                    <span>Govt: {formatInr(proc.publicHospitalInr)}</span>
                    <span aria-hidden="true">/</span>
                    <span>Big Private: {formatInr(proc.metroCorporateInr)}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-6 lg:col-span-8">
          {/* Sector Comparison & Cost Anatomy Card */}
          <div className="rounded-lg border border-slate-200 bg-white p-6">
            <div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-slate-200 pb-4">
              <div>
                <p className="text-xs text-slate-500">
                  {activeProcedure.settingLabel}
                </p>
                <h2 className="mt-1 font-display text-xl font-semibold text-slate-900">
                  {activeProcedure.name}
                </h2>
              </div>
              <div className="text-right">
                <span className="text-xs text-slate-500">
                  Private vs. Govt Price Gap
                </span>
                <p className="font-mono text-xl font-semibold text-[#DC2626] tabular-nums">
                  {(
                    activeProcedure.metroCorporateInr /
                    activeProcedure.publicHospitalInr
                  ).toFixed(1)}
                  × higher
                </p>
              </div>
            </div>

            {/* Public vs Tier-2 vs Metro Bars */}
            <div className="mt-5 space-y-4">
              {[
                {
                  label: "Government Hospital / AIIMS / State Medical College",
                  amount: activeProcedure.publicHospitalInr,
                  barColor: "#059669",
                },
                {
                  label: "Smaller City Private / Trust Hospital (Tier-2)",
                  amount: activeProcedure.tier2PrivateInr,
                  barColor: "#1E3A8A",
                },
                {
                  label: "Big Metro Corporate Hospital",
                  amount: activeProcedure.metroCorporateInr,
                  barColor: "#DC2626",
                },
              ].map((tier) => (
                <div key={tier.label}>
                  <div className="flex items-baseline justify-between text-xs sm:text-sm">
                    <span className="font-medium text-slate-700">{tier.label}</span>
                    <span className="font-mono font-semibold text-slate-900 tabular-nums">
                      {formatInr(tier.amount)}
                    </span>
                  </div>
                  <div className="mt-1.5 h-3 w-full overflow-hidden rounded-sm bg-slate-100">
                    <div
                      className="h-full transition-all duration-300"
                      style={{
                        width: `${Math.max(4, (tier.amount / maxSectorCost) * 100)}%`,
                        backgroundColor: tier.barColor,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>

            {/* Bill Component Anatomy */}
            <div className="mt-7 border-t border-slate-200 pt-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-semibold text-slate-900">
                  Where the bill money goes
                </h3>
                <span className="font-mono text-xs font-medium text-slate-600 tabular-nums">
                  Typical cash not paid by insurance: {activeProcedure.nonPayableSharePct}%
                </span>
              </div>

              <div className="mt-3 flex h-4 w-full overflow-hidden rounded-sm">
                {anatomySegments.map((seg) => (
                  <div
                    key={seg.label}
                    title={`${seg.label}: ${seg.pct}%`}
                    style={{
                      width: `${seg.pct}%`,
                      backgroundColor: seg.color,
                    }}
                  />
                ))}
              </div>

              <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
                {anatomySegments.map((seg) => (
                  <div key={seg.label} className="text-xs">
                    <div className="flex items-center gap-1.5 text-slate-600">
                      <span
                        aria-hidden="true"
                        className="h-2.5 w-2.5 shrink-0 rounded-xs"
                        style={{ backgroundColor: seg.color }}
                      />
                      <span className="truncate">{seg.label}</span>
                    </div>
                    <p className="mt-0.5 pl-4 font-mono font-semibold text-slate-900 tabular-nums">
                      {seg.pct}%
                    </p>
                  </div>
                ))}
              </div>

              <p className="mt-4 rounded-md bg-slate-50 px-4 py-3 text-xs leading-relaxed text-slate-700">
                <strong className="font-semibold text-slate-900">Why families still pay cash:</strong>{" "}
                {activeProcedure.keyOopeDriver}
              </p>
            </div>
          </div>

          {/* 10-Year Medical Inflation Erosion Chart */}
          <div className="rounded-lg border border-slate-200 bg-white p-6">
            <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-4 sm:flex-row sm:items-end">
              <div>
                <p className="text-xs text-slate-500">
                  Future Cost Check (2026 – 2035)
                </p>
                <h3 className="mt-1 font-display text-lg font-semibold text-slate-900">
                  Will a {formatIndianCompact(policyCoverInr)} insurance cover still be enough?
                </h3>
              </div>

              <div className="flex flex-wrap items-center gap-4">
                <label className="flex flex-col gap-1 text-xs text-slate-600">
                  <span>
                    Price rise/year: <strong className="font-mono text-slate-900">{inflationRatePct}%</strong>
                  </span>
                  <input
                    type="range"
                    min={8}
                    max={18}
                    step={1}
                    value={inflationRatePct}
                    onChange={(e) => setInflationRatePct(Number(e.target.value))}
                    className="w-32 accent-[#1E3A8A] cursor-pointer"
                  />
                </label>

                <label className="flex flex-col gap-1 text-xs text-slate-600">
                  <span>Your Insurance Cover</span>
                  <select
                    value={policyCoverInr}
                    onChange={(e) => setPolicyCoverInr(Number(e.target.value))}
                    className="rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-mono font-medium text-slate-900"
                  >
                    <option value={300000}>₹3,00,000</option>
                    <option value={500000}>₹5,00,000 (PM-JAY / Standard)</option>
                    <option value={1000000}>₹10,00,000</option>
                    <option value={1500000}>₹15,00,000</option>
                  </select>
                </label>
              </div>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-center">
              <div className="overflow-x-auto lg:col-span-8">
                <svg
                  viewBox={`0 0 ${projW} ${projH}`}
                  role="img"
                  aria-label="10-year projected treatment cost against fixed insurance limit"
                  className="w-full min-w-[460px]"
                >
                  {/* Sum Insured threshold line */}
                  <line
                    x1={pPadL}
                    x2={projW - pPadR}
                    y1={getPY(policyCoverInr)}
                    y2={getPY(policyCoverInr)}
                    stroke="#059669"
                    strokeWidth={1.75}
                    strokeDasharray="5 4"
                  />
                  <text
                    x={projW - pPadR}
                    y={getPY(policyCoverInr) - 6}
                    textAnchor="end"
                    className="fill-[#059669] font-mono text-[10px] font-semibold"
                  >
                    Your Cover: {formatIndianCompact(policyCoverInr)}
                  </text>

                  {/* Baseline grid */}
                  <line
                    x1={pPadL}
                    x2={projW - pPadR}
                    y1={projH - pPadB}
                    y2={projH - pPadB}
                    stroke="#E2E8F0"
                  />

                  <path
                    d={projPath}
                    fill="none"
                    stroke="#DC2626"
                    strokeWidth={2.5}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />

                  {projectionYears.map((pt, idx) => (
                    <g key={pt.year}>
                      <circle
                        cx={getPX(idx)}
                        cy={getPY(pt.projectedCost)}
                        r={3.5}
                        fill={pt.projectedCost > policyCoverInr ? "#DC2626" : "#FFFFFF"}
                        stroke="#DC2626"
                        strokeWidth={2}
                      />
                      <text
                        x={getPX(idx)}
                        y={projH - 8}
                        textAnchor="middle"
                        className="fill-slate-500 font-mono text-[10px]"
                      >
                        {pt.year}
                      </text>
                    </g>
                  ))}
                </svg>
              </div>

              <div className="space-y-3 rounded-md border border-slate-200 bg-slate-50 p-4 text-xs lg:col-span-4">
                <div>
                  <span className="text-slate-500">Today’s Metro Bill (2026)</span>
                  <p className="font-mono text-base font-semibold text-slate-900 tabular-nums">
                    {formatInr(projectionYears[0].projectedCost)}
                  </p>
                </div>
                <div>
                  <span className="text-slate-500">Expected in 5 Years (2031)</span>
                  <p className="font-mono text-base font-semibold text-slate-900 tabular-nums">
                    {formatInr(projectionYears[5].projectedCost)}
                  </p>
                </div>
                <div>
                  <span className="text-slate-500">Expected in 2035</span>
                  <p className="font-mono text-base font-semibold text-[#DC2626] tabular-nums">
                    {formatInr(projectionYears[9].projectedCost)}
                  </p>
                </div>
                <div className="border-t border-slate-200 pt-2.5 text-slate-700 leading-relaxed">
                  {breachYear ? (
                    <span>
                      Takeaway: At {inflationRatePct}% annual price rise, this treatment will cross your{" "}
                      {formatIndianCompact(policyCoverInr)} policy limit by{" "}
                      <strong className="font-mono text-[#DC2626]">{breachYear}</strong>.
                    </span>
                  ) : (
                    <span>
                      Takeaway: A {formatIndianCompact(policyCoverInr)} policy covers this procedure even at 2035 prices.
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 03: Branded MRP vs Jan Aushadhi Generic Price Ledger */}
      <section className="mt-10 rounded-lg border border-slate-200 bg-white p-6 lg:p-8">
        <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-5 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-medium text-slate-500">
              Everyday Savings · Normal Retail Chemist vs. Govt Jan Aushadhi Store
            </p>
            <h2 className="mt-1 font-display text-2xl font-semibold text-slate-900">
              Compare medicine prices and save thousands every year
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={medSearch}
                onChange={(e) => setMedSearch(e.target.value)}
                placeholder="Search diabetes, heart, inhaler..."
                aria-label="Search medicine or health condition"
                className="h-10 w-60 rounded-md border border-slate-300 bg-white pl-9 pr-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-[#1E3A8A] focus:outline-none"
              />
            </div>
            <button
              type="button"
              onClick={handleExportMedicineCsv}
              className="inline-flex h-10 items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3.5 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Download CSV</span>
            </button>
          </div>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[720px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs font-medium text-slate-500">
                <th className="py-3 pr-4">
                  <button
                    type="button"
                    onClick={() => handleSort("molecule")}
                    className="inline-flex items-center gap-1 hover:text-slate-900 cursor-pointer"
                  >
                    <span>Medicine &amp; Pack</span>
                    <ArrowUpDown className="h-3 w-3" />
                  </button>
                </th>
                <th className="px-4 py-3">Used For</th>
                <th className="px-4 py-3 text-right">
                  <button
                    type="button"
                    onClick={() => handleSort("brandedMrpInr")}
                    className="inline-flex items-center justify-end gap-1 hover:text-slate-900 cursor-pointer"
                  >
                    <span>Chemist Brand MRP</span>
                    <ArrowUpDown className="h-3 w-3" />
                  </button>
                </th>
                <th className="px-4 py-3 text-right">
                  <button
                    type="button"
                    onClick={() => handleSort("janAushadhiInr")}
                    className="inline-flex items-center justify-end gap-1 hover:text-slate-900 cursor-pointer"
                  >
                    <span>Jan Aushadhi Price</span>
                    <ArrowUpDown className="h-3 w-3" />
                  </button>
                </th>
                <th className="px-4 py-3 text-right">Lower By</th>
                <th className="pl-4 py-3 text-right">
                  <button
                    type="button"
                    onClick={() => handleSort("annualSavingsInr")}
                    className="inline-flex items-center justify-end gap-1 hover:text-slate-900 cursor-pointer"
                  >
                    <span>Saved Each Year</span>
                    <ArrowUpDown className="h-3 w-3" />
                  </button>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {medicineRows.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-xs text-slate-500">
                    No medicines match "{medSearch}". Clear the search box to see all medicines.
                  </td>
                </tr>
              ) : (
                medicineRows.map((row) => (
                  <tr key={row.id} className="hover:bg-slate-50/80">
                    <td className="py-2.5 pr-4">
                      <p className="font-medium text-slate-900">{row.molecule}</p>
                      <p className="text-xs text-slate-500">{row.packSize}</p>
                    </td>
                    <td className="px-4 py-2.5 text-xs text-slate-600">
                      {row.therapyArea}
                    </td>
                    <td className="px-4 py-2.5 text-right font-mono text-slate-900 tabular-nums">
                      {formatInr(row.brandedMrpInr)}
                    </td>
                    <td className="px-4 py-2.5 text-right font-mono font-semibold text-[#059669] tabular-nums">
                      {formatInr(row.janAushadhiInr)}
                    </td>
                    <td className="px-4 py-2.5 text-right font-mono text-xs font-medium text-[#1E3A8A] tabular-nums">
                      {row.savingsPct}% less
                    </td>
                    <td className="pl-4 py-2.5 text-right font-mono font-semibold text-slate-900 tabular-nums">
                      {formatInr(row.annualSavingsInr)}/yr
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
