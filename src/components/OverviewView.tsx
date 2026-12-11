import React, { useState } from "react";
import { ArrowRight } from "lucide-react";
import {
  EDITORIAL_IMAGES,
  NHA_TREND_SERIES,
  OOPE_COMPONENT_SPLITS,
  formatInr,
} from "../data/indiaHealthcareData";
import { AppView } from "../types/oope";

interface OverviewViewProps {
  onNavigate: (view: AppView) => void;
}

type SeriesKey = "oopeSharePct" | "govtHealthSharePct" | "privateInsuranceSharePct";

const SERIES_META: {
  key: SeriesKey;
  label: string;
  color: string;
}[] = [
  { key: "oopeSharePct", label: "Paid from Family Pocket (%)", color: "#DC2626" },
  { key: "govtHealthSharePct", label: "Paid by Government (%)", color: "#1E3A8A" },
  { key: "privateInsuranceSharePct", label: "Paid by Private Insurance (%)", color: "#059669" },
];

export const OverviewView: React.FC<OverviewViewProps> = ({ onNavigate }) => {
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [clinicImgFailed, setClinicImgFailed] = useState(false);
  const [ledgerImgFailed, setLedgerImgFailed] = useState(false);

  const [selectedYearIdx, setSelectedYearIdx] = useState<number>(NHA_TREND_SERIES.length - 1);
  const [visibleSeries, setVisibleSeries] = useState<Record<SeriesKey, boolean>>({
    oopeSharePct: true,
    govtHealthSharePct: true,
    privateInsuranceSharePct: true,
  });

  const activePoint = NHA_TREND_SERIES[selectedYearIdx];

  const toggleSeries = (key: SeriesKey) => {
    setVisibleSeries((prev) => {
      const next = { ...prev, [key]: !prev[key] };
      if (!next.oopeSharePct && !next.govtHealthSharePct && !next.privateInsuranceSharePct) {
        return prev;
      }
      return next;
    });
  };

  // SVG chart dimensions
  const chartW = 760;
  const chartH = 290;
  const padL = 46;
  const padR = 24;
  const padT = 20;
  const padB = 34;
  const plotW = chartW - padL - padR;
  const plotH = chartH - padT - padB;
  const maxY = 70;

  const getX = (idx: number) =>
    padL + (idx / (NHA_TREND_SERIES.length - 1)) * plotW;
  const getY = (val: number) => padT + plotH - (val / maxY) * plotH;

  const buildPath = (key: SeriesKey) =>
    NHA_TREND_SERIES.map(
      (pt, i) => `${i === 0 ? "M" : "L"} ${getX(i).toFixed(1)} ${getY(pt[key]).toFixed(1)}`
    ).join(" ");

  return (
    <div className="mx-auto max-w-[1440px] px-6 py-10 lg:px-10 lg:py-12">
      {/* 2-Column Hero Split */}
      <section className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-stretch">
        <div className="flex flex-col justify-between lg:col-span-6 lg:pr-4">
          <div>
            <p className="text-xs font-medium tracking-wide text-slate-500">
              India Healthcare Cost Guide · Based on National Health Accounts &amp; Govt Surveys
            </p>
            <h1 className="mt-4 font-display text-4xl font-semibold leading-[1.12] tracking-tight text-slate-900 sm:text-5xl text-balance">
              Why Indian families still pay nearly half of every medical bill from their own pocket
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-600">
              Even though government spending has grown since 2014, fast-rising hospital fees (14% every year) and everyday clinic medicines—which most insurance plans do not cover—still push over 5.5 crore Indians toward financial distress annually.
            </p>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => onNavigate("calculator")}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-md bg-[#1E3A8A] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#172E6E] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Check Your Family Risk</span>
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate("drivers")}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-md border border-slate-300 bg-white px-5 py-2.5 text-sm font-medium text-slate-800 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>See Treatment &amp; Medicine Costs</span>
            </button>
          </div>
        </div>

        <div className="lg:col-span-6">
          <figure className="flex h-full flex-col overflow-hidden rounded-lg border border-slate-200 bg-white">
            <div className="relative min-h-[280px] flex-1 bg-slate-900">
              {!heroImgFailed ? (
                <img
                  src={EDITORIAL_IMAGES.heroCorridor}
                  alt="Patients and families reviewing prescriptions and pharmacy bills at an Indian hospital outpatient counter"
                  referrerPolicy="no-referrer"
                  onError={() => setHeroImgFailed(true)}
                  className="h-full w-full object-cover lg:h-full"
                />
              ) : (
                <div className="flex h-full min-h-[280px] flex-col items-center justify-center bg-gradient-to-br from-slate-800 to-slate-900 p-8 text-center text-slate-200">
                  <p className="font-display text-lg font-medium">
                    Outpatient Pharmacy &amp; Hospital Billing Corridor
                  </p>
                  <p className="mt-1 text-xs text-slate-400">
                    Medicines and clinic tests make up nearly 58% of cash paid by families
                  </p>
                </div>
              )}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/65 via-transparent to-transparent"
              />
            </div>
            <figcaption className="border-t border-slate-200 bg-white px-4 py-3 text-xs leading-relaxed text-slate-600">
              Fig. 1 · Buying medicines at retail chemists and paying for clinic lab tests accounts for over half of all medical cash spent by Indian households.
            </figcaption>
          </figure>
        </div>
      </section>

      {/* 4-Column National KPI Strip */}
      <section
        aria-label="Key Healthcare Cost Facts"
        className="mt-10 grid grid-cols-1 divide-y divide-slate-200 rounded-lg border border-slate-200 bg-white sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x"
      >
        <div className="p-6">
          <p className="text-xs font-medium text-slate-500">
            Paid Directly from Pocket (FY22)
          </p>
          <p className="mt-2 font-mono text-3xl font-semibold tracking-tight text-[#DC2626] tabular-nums">
            45.4%
          </p>
          <p className="mt-2 text-xs leading-relaxed text-slate-600">
            For every ₹100 spent on healthcare in India, ₹45.40 still comes straight from a family’s cash or savings.
          </p>
        </div>

        <div className="p-6">
          <p className="text-xs font-medium text-slate-500">
            Yearly Medical Price Rise
          </p>
          <p className="mt-2 font-mono text-3xl font-semibold tracking-tight text-slate-900 tabular-nums">
            14.1%
          </p>
          <p className="mt-2 text-xs leading-relaxed text-slate-600">
            Hospital bills and lab tests are getting costlier ~2.6× faster than everyday food and household inflation.
          </p>
        </div>

        <div className="p-6">
          <p className="text-xs font-medium text-slate-500">
            Uncovered Medicines &amp; Tests
          </p>
          <p className="mt-2 font-mono text-3xl font-semibold tracking-tight text-[#1E3A8A] tabular-nums">
            57.8%
          </p>
          <p className="mt-2 text-xs leading-relaxed text-slate-600">
            Almost 6 out of 10 rupees spent out of pocket go to everyday chemist pills and lab tests not covered by hospital insurance.
          </p>
        </div>

        <div className="p-6">
          <p className="text-xs font-medium text-slate-500">
            Families Hit by Medical Shock
          </p>
          <p className="mt-2 font-mono text-3xl font-semibold tracking-tight text-slate-900 tabular-nums">
            5.5 Cr+
          </p>
          <p className="mt-2 text-xs leading-relaxed text-slate-600">
            Indians pushed toward poverty or debt each year after spending over 10% of their income on treatment.
          </p>
        </div>
      </section>

      {/* Easy 3-Step Quick Pathway Guide */}
      <section aria-label="Quick Start Pathways" className="mt-8">
        <p className="text-xs font-medium text-slate-500">
          Where would you like to start?
        </p>
        <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <button
            type="button"
            onClick={() => onNavigate("dataset")}
            className="flex flex-col items-start justify-between rounded-lg border border-slate-200 bg-white p-5 text-left transition-colors hover:border-[#1E3A8A] hover:bg-slate-50/70 cursor-pointer"
          >
            <div>
              <span className="text-xs font-medium text-[#1E3A8A]">01. Patient Bill Dataset</span>
              <h2 className="mt-1 font-display text-lg font-semibold text-slate-900">
                Explore 100 hospital &amp; clinic bills
              </h2>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                Filter private vs. public visits, departments, medicines, and patient out-of-pocket costs.
              </p>
            </div>
            <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[#1E3A8A]">
              Open Patient Dataset <ArrowRight className="h-3.5 w-3.5" />
            </span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate("drivers")}
            className="flex flex-col items-start justify-between rounded-lg border border-slate-200 bg-white p-5 text-left transition-colors hover:border-[#1E3A8A] hover:bg-slate-50/70 cursor-pointer"
          >
            <div>
              <span className="text-xs font-medium text-[#1E3A8A]">02. Compare Real Costs</span>
              <h2 className="mt-1 font-display text-lg font-semibold text-slate-900">
                What do treatments &amp; medicines cost?
              </h2>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                See public vs. private hospital bills and how much you save at Jan Aushadhi stores.
              </p>
            </div>
            <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[#1E3A8A]">
              Open Treatment Costs <ArrowRight className="h-3.5 w-3.5" />
            </span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate("states")}
            className="flex flex-col items-start justify-between rounded-lg border border-slate-200 bg-white p-5 text-left transition-colors hover:border-[#1E3A8A] hover:bg-slate-50/70 cursor-pointer"
          >
            <div>
              <span className="text-xs font-medium text-[#1E3A8A]">03. Check Your State</span>
              <h2 className="mt-1 font-display text-lg font-semibold text-slate-900">
                How does your state protect families?
              </h2>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                Compare 18 Indian states on cash burden, govt hospital bills, and state health schemes.
              </p>
            </div>
            <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[#1E3A8A]">
              Open State Compare <ArrowRight className="h-3.5 w-3.5" />
            </span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate("calculator")}
            className="flex flex-col items-start justify-between rounded-lg border border-slate-200 bg-white p-5 text-left transition-colors hover:border-[#1E3A8A] hover:bg-slate-50/70 cursor-pointer"
          >
            <div>
              <span className="text-xs font-medium text-[#1E3A8A]">04. Plan Your Protection</span>
              <h2 className="mt-1 font-display text-lg font-semibold text-slate-900">
                Would your savings survive a hospital bill?
              </h2>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                Pick a family profile or enter your income to calculate exact cash gaps and savings tips.
              </p>
            </div>
            <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[#1E3A8A]">
              Open Risk Check <ArrowRight className="h-3.5 w-3.5" />
            </span>
          </button>
        </div>
      </section>

      {/* Section 01: Interactive National Health Accounts Trajectory + Selected Year Inspector */}
      <section className="mt-10 rounded-lg border border-slate-200 bg-white p-6 lg:p-8">
        <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 lg:flex-row lg:items-end">
          <div>
            <p className="text-xs font-medium text-slate-500">
              01. 10-Year National Trend (FY14 – FY24 Projected)
            </p>
            <h2 className="mt-1 font-display text-2xl font-semibold text-slate-900 text-balance">
              Who pays for India’s healthcare: families, government, or insurers?
            </h2>
          </div>

          {/* Series Toggles */}
          <div className="flex flex-wrap items-center gap-2">
            {SERIES_META.map((series) => {
              const active = visibleSeries[series.key];
              return (
                <button
                  key={series.key}
                  type="button"
                  aria-pressed={active}
                  onClick={() => toggleSeries(series.key)}
                  className={`inline-flex items-center gap-2 rounded-md border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? "border-slate-300 bg-slate-50 text-slate-900"
                      : "border-slate-200 bg-white text-slate-400"
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className="h-2.5 w-2.5 rounded-xs"
                    style={{
                      backgroundColor: active ? series.color : "#CBD5E1",
                    }}
                  />
                  <span>{series.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <div className="overflow-x-auto">
              <svg
                viewBox={`0 0 ${chartW} ${chartH}`}
                role="img"
                aria-label="10-year trend from FY14 to FY24 comparing family pocket share, government share, and private insurance share"
                className="w-full min-w-[540px]"
              >
                {/* Horizontal gridlines */}
                {[0, 20, 40, 60].map((tick) => {
                  const y = getY(tick);
                  return (
                    <g key={tick}>
                      <line
                        x1={padL}
                        x2={chartW - padR}
                        y1={y}
                        y2={y}
                        stroke="#E2E8F0"
                        strokeDasharray={tick === 0 ? undefined : "3 3"}
                      />
                      <text
                        x={padL - 10}
                        y={y + 4}
                        textAnchor="end"
                        className="fill-slate-500 font-mono text-[11px]"
                      >
                        {tick}%
                      </text>
                    </g>
                  );
                })}

                {/* Active year vertical guide */}
                <line
                  x1={getX(selectedYearIdx)}
                  x2={getX(selectedYearIdx)}
                  y1={padT}
                  y2={chartH - padB}
                  stroke="#94A3B8"
                  strokeWidth={1}
                  strokeDasharray="4 4"
                />

                {/* Data lines */}
                {SERIES_META.map((series) => {
                  if (!visibleSeries[series.key]) return null;
                  return (
                    <g key={series.key}>
                      <path
                        d={buildPath(series.key)}
                        fill="none"
                        stroke={series.color}
                        strokeWidth={2.5}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                      {NHA_TREND_SERIES.map((pt, idx) => {
                        const isSelected = idx === selectedYearIdx;
                        return (
                          <circle
                            key={pt.fiscalYear}
                            cx={getX(idx)}
                            cy={getY(pt[series.key])}
                            r={isSelected ? 5.5 : 3.5}
                            fill={isSelected ? series.color : "#FFFFFF"}
                            stroke={series.color}
                            strokeWidth={2}
                          />
                        );
                      })}
                    </g>
                  );
                })}

                {/* Interactive hover/click hit columns and X labels */}
                {NHA_TREND_SERIES.map((pt, idx) => {
                  const x = getX(idx);
                  const colW = plotW / (NHA_TREND_SERIES.length - 1);
                  const isSelected = idx === selectedYearIdx;
                  return (
                    <g key={pt.fiscalYear}>
                      <text
                        x={x}
                        y={chartH - 10}
                        textAnchor="middle"
                        className={`font-mono text-[11px] ${
                          isSelected
                            ? "fill-slate-900 font-semibold"
                            : "fill-slate-500"
                        }`}
                      >
                        {pt.fiscalYear}
                      </text>
                      <rect
                        x={x - colW / 2}
                        y={padT}
                        width={colW}
                        height={plotH + 22}
                        fill="transparent"
                        className="cursor-pointer"
                        onMouseEnter={() => setSelectedYearIdx(idx)}
                        onClick={() => setSelectedYearIdx(idx)}
                      />
                    </g>
                  );
                })}
              </svg>
            </div>
            <p className="mt-2 text-xs text-slate-500">
              Click or hover any year above to read its breakdown on the right. (*FY23–FY24 are projected trends).
            </p>
          </div>

          {/* Selected Year Plain-Language Inspector */}
          <div className="flex flex-col justify-between rounded-md border border-slate-200 bg-slate-50 p-5 lg:col-span-4">
            <div>
              <div className="flex items-baseline justify-between border-b border-slate-200 pb-3">
                <span className="text-xs font-medium text-slate-500">
                  Selected Year
                </span>
                <span className="font-mono text-lg font-semibold text-slate-900 tabular-nums">
                  {activePoint.fiscalYear}
                </span>
              </div>

              <p className="mt-3 text-xs leading-relaxed text-slate-700">
                In <strong className="text-slate-900">{activePoint.fiscalYear}</strong>, for every ₹100 spent on healthcare in India, families paid{" "}
                <strong className="font-mono text-[#DC2626]">
                  ₹{activePoint.oopeSharePct.toFixed(1)}
                </strong>{" "}
                from pocket and the government paid{" "}
                <strong className="font-mono text-[#1E3A8A]">
                  ₹{activePoint.govtHealthSharePct.toFixed(1)}
                </strong>
                .
              </p>

              <dl className="mt-4 space-y-3 border-t border-slate-200 pt-3 text-sm">
                <div className="flex items-center justify-between">
                  <dt className="text-slate-600">Paid from Family Pocket</dt>
                  <dd className="font-mono font-semibold text-[#DC2626] tabular-nums">
                    {activePoint.oopeSharePct.toFixed(1)}%
                  </dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="text-slate-600">Paid by Government</dt>
                  <dd className="font-mono font-semibold text-[#1E3A8A] tabular-nums">
                    {activePoint.govtHealthSharePct.toFixed(1)}%
                  </dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="text-slate-600">Paid by Private Insurance</dt>
                  <dd className="font-mono font-semibold text-[#059669] tabular-nums">
                    {activePoint.privateInsuranceSharePct.toFixed(1)}%
                  </dd>
                </div>
                <div className="border-t border-slate-200 pt-3 flex items-center justify-between">
                  <dt className="text-slate-600">Total Spend per Person/Yr</dt>
                  <dd className="font-mono font-medium text-slate-900 tabular-nums">
                    {formatInr(activePoint.perCapitaTotalInr)}
                  </dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="text-slate-600">Cash Paid per Person/Yr</dt>
                  <dd className="font-mono font-semibold text-slate-900 tabular-nums">
                    {formatInr(activePoint.perCapitaOopeInr)}
                  </dd>
                </div>
              </dl>
            </div>

            <div className="mt-4 border-t border-slate-200 pt-3 text-xs leading-relaxed text-slate-600">
              Notice the catch: even though the family percentage dropped since FY14, rising prices meant the actual rupee amount paid per person grew from ₹2,336 to {formatInr(activePoint.perCapitaOopeInr)}.
            </div>
          </div>
        </div>
      </section>

      {/* Section 02: Where Every Out-of-Pocket Rupee Goes + Editorial Field Reports */}
      <section className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="rounded-lg border border-slate-200 bg-white p-6 lg:col-span-7 lg:p-8">
          <p className="text-xs font-medium text-slate-500">
            02. Where the Money Goes
          </p>
          <h2 className="mt-1 font-display text-2xl font-semibold text-slate-900">
            What Indian families actually spend cash on
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            Most people think big surgeries cause all medical debt. In reality, regular medicines and outpatient lab tests make up the largest share of cash spending.
          </p>

          <div className="mt-6 divide-y divide-slate-200">
            {OOPE_COMPONENT_SPLITS.map((item) => (
              <div key={item.id} className="py-4 first:pt-0 last:pb-0">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="text-sm font-semibold text-slate-900">
                    {item.category}
                  </h3>
                  <div className="flex items-center gap-3 text-xs text-slate-500">
                    <span>{item.insuranceCovered}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono text-sm font-semibold text-slate-900 tabular-nums">
                      {item.sharePct.toFixed(1)}%
                    </span>
                  </div>
                </div>
                <div className="mt-2 h-2.5 w-full overflow-hidden rounded-sm bg-slate-100">
                  <div
                    className="h-full bg-[#1E3A8A]"
                    style={{ width: `${item.sharePct}%` }}
                  />
                </div>
                <p className="mt-2 text-xs leading-relaxed text-slate-600">
                  {item.summary}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-6 lg:col-span-5">
          <article className="flex flex-col overflow-hidden rounded-lg border border-slate-200 bg-white">
            <div className="aspect-[16/9] bg-slate-100">
              {!clinicImgFailed ? (
                <img
                  src={EDITORIAL_IMAGES.janAushadhiClinic}
                  alt="Indian Jan Aushadhi generic medicine dispensary counter and prescription ledger"
                  referrerPolicy="no-referrer"
                  onError={() => setClinicImgFailed(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full items-center justify-center bg-slate-100 text-xs text-slate-500">
                  Jan Aushadhi Generic Dispensary
                </div>
              )}
            </div>
            <div className="p-5">
              <p className="text-xs text-slate-500">
                How to Cut Drug Bills · Generic vs. Branded
              </p>
              <h3 className="mt-1 font-display text-lg font-semibold text-slate-900">
                Same medicine, up to 80% lower price
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-slate-600">
                Branded tablets for diabetes, blood pressure, and cholesterol often cost 4× to 8× more than identical unbranded medicines sold at government Jan Aushadhi stores.
              </p>
              <button
                type="button"
                onClick={() => onNavigate("drivers")}
                className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[#1E3A8A] hover:underline cursor-pointer"
              >
                <span>Compare medicine prices</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </article>

          <article className="flex flex-col overflow-hidden rounded-lg border border-slate-200 bg-white">
            <div className="aspect-[16/9] bg-slate-100">
              {!ledgerImgFailed ? (
                <img
                  src={EDITORIAL_IMAGES.hospitalLedger}
                  alt="Itemized Indian hospital bill, stethoscope, consumable pack, and Rupee notes"
                  referrerPolicy="no-referrer"
                  onError={() => setLedgerImgFailed(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full items-center justify-center bg-slate-100 text-xs text-slate-500">
                  Hospital Billing Statement &amp; Consumables
                </div>
              )}
            </div>
            <div className="p-5">
              <p className="text-xs text-slate-500">
                Insurance Surprises · Hidden Deductions
              </p>
              <h3 className="mt-1 font-display text-lg font-semibold text-slate-900">
                Why even insured patients still pay 15–30% in cash
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-slate-600">
                Room-rent limits, co-pay clauses, and items like gloves or admission kits often get deducted from final claims, leaving families paying extra at discharge.
              </p>
              <button
                type="button"
                onClick={() => onNavigate("schemes")}
                className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[#1E3A8A] hover:underline cursor-pointer"
              >
                <span>See govt schemes &amp; patient rights</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </article>
        </div>
      </section>
    </div>
  );
};
