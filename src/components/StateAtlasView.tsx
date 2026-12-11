import React, { useMemo, useState } from "react";
import { ArrowUpDown, Download, Search } from "lucide-react";
import { STATE_OOPE_RECORDS, formatInr } from "../data/indiaHealthcareData";
import { IndiaRegion, StateOopeRecord } from "../types/oope";

const REGIONS: IndiaRegion[] = [
  "All",
  "South",
  "North & Central",
  "West",
  "East & North-East",
];

type StateSortKey =
  | "state"
  | "oopeSharePct"
  | "perCapitaOopeInr"
  | "govtHealthSpendPctGSDP"
  | "catastrophicSpendPct"
  | "privateHospitalAvgInr";

export const StateAtlasView: React.FC = () => {
  const [regionFilter, setRegionFilter] = useState<IndiaRegion>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortKey, setSortKey] = useState<StateSortKey>("oopeSharePct");
  const [sortAsc, setSortAsc] = useState(false);
  const [selectedCode, setSelectedCode] = useState<string>("KL");

  const filteredStates = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return STATE_OOPE_RECORDS.filter((rec) => {
      if (regionFilter !== "All" && rec.region !== regionFilter) return false;
      if (
        q &&
        !rec.state.toLowerCase().includes(q) &&
        !rec.keyScheme.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    }).sort((a, b) => {
      const dir = sortAsc ? 1 : -1;
      if (sortKey === "state") return a.state.localeCompare(b.state) * dir;
      return (a[sortKey] - b[sortKey]) * dir;
    });
  }, [regionFilter, searchQuery, sortKey, sortAsc]);

  const selectedState: StateOopeRecord = useMemo(() => {
    return (
      STATE_OOPE_RECORDS.find((s) => s.code === selectedCode) ??
      filteredStates[0] ??
      STATE_OOPE_RECORDS[0]
    );
  }, [selectedCode, filteredStates]);

  const sortedStateNames = useMemo(
    () => [...STATE_OOPE_RECORDS].sort((a, b) => a.state.localeCompare(b.state)),
    []
  );

  const handleSort = (key: StateSortKey) => {
    if (sortKey === key) {
      setSortAsc((prev) => !prev);
    } else {
      setSortKey(key);
      setSortAsc(false);
    }
  };

  const handleExportCsv = () => {
    const header = [
      "Code",
      "State",
      "Region",
      "Family Cash Share (%)",
      "Cash Paid per Person Yearly (INR)",
      "Govt Health Budget (% State Economy)",
      "Families Hit by Heavy Medical Bills (%)",
      "Insurance Coverage (%)",
      "Govt Hospital Avg Bill (INR)",
      "Private Hospital Avg Bill (INR)",
      "Key State Scheme",
    ];
    const rows = filteredStates.map((s) => [
      s.code,
      `"${s.state}"`,
      `"${s.region}"`,
      s.oopeSharePct,
      s.perCapitaOopeInr,
      s.govtHealthSpendPctGSDP,
      s.catastrophicSpendPct,
      s.insuranceCoveragePct,
      s.publicHospitalAvgInr,
      s.privateHospitalAvgInr,
      `"${s.keyScheme}"`,
    ]);
    const csv = [header.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "india-state-oope-atlas.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  // Scatter plot coordinates: X = Govt Health Spend % GSDP (0.8 to 2.1), Y = OOPE Share % (30 to 70)
  const scatterW = 680;
  const scatterH = 300;
  const sPadL = 50;
  const sPadR = 24;
  const sPadT = 20;
  const sPadB = 38;
  const sPlotW = scatterW - sPadL - sPadR;
  const sPlotH = scatterH - sPadT - sPadB;

  const minX = 0.8;
  const maxX = 2.1;
  const minY = 30;
  const maxY = 70;

  const getSX = (gsdp: number) =>
    sPadL + ((gsdp - minX) / (maxX - minX)) * sPlotW;
  const getSY = (oope: number) =>
    sPadT + sPlotH - ((oope - minY) / (maxY - minY)) * sPlotH;

  return (
    <div className="mx-auto max-w-[1440px] px-6 py-10 lg:px-10 lg:py-12">
      <div className="border-b border-slate-200 pb-6">
        <p className="text-xs font-medium text-slate-500">
          State-by-State Comparison · Based on State Health Accounts &amp; Govt Surveys
        </p>
        <h1 className="mt-2 font-display text-3xl font-semibold text-slate-900 sm:text-4xl text-balance">
          How much families pay out of pocket across 18 Indian states
        </h1>
        <p className="mt-3 max-w-3xl text-sm leading-relaxed text-slate-600">
          Depending on where you live, cash burden varies sharply—from 34.2% in Tamil Nadu (where free public medicines keep bills down) to over 62% in Kerala and Uttar Pradesh. Pick your state below to see its numbers.
        </p>
      </div>

      {/* Controls Bar */}
      <div className="mt-6 flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex flex-wrap items-center gap-1.5 rounded-lg border border-slate-200 bg-white p-1.5 w-fit">
            {REGIONS.map((reg) => {
              const active = regionFilter === reg;
              return (
                <button
                  key={reg}
                  type="button"
                  onClick={() => setRegionFilter(reg)}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? "bg-[#1E3A8A] text-white"
                      : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                  }`}
                >
                  {reg}
                </button>
              );
            })}
          </div>

          <label className="flex items-center gap-2 text-xs text-slate-600">
            <span className="font-medium whitespace-nowrap">Jump to State:</span>
            <select
              value={selectedState.code}
              onChange={(e) => setSelectedCode(e.target.value)}
              className="h-10 rounded-md border border-slate-300 bg-white px-3 text-xs font-medium text-slate-900"
            >
              {sortedStateNames.map((st) => (
                <option key={st.code} value={st.code}>
                  {st.state}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search state or scheme..."
              aria-label="Filter state or health scheme"
              className="h-10 w-56 rounded-md border border-slate-300 bg-white pl-9 pr-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-[#1E3A8A] focus:outline-none"
            />
          </div>
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex h-10 items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3.5 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Scatter Plot + Selected State Inspector */}
      <section className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="rounded-lg border border-slate-200 bg-white p-6 lg:col-span-7">
          <div className="flex flex-col justify-between gap-3 border-b border-slate-200 pb-4 sm:flex-row sm:items-end">
            <div>
              <h2 className="font-display text-lg font-semibold text-slate-900">
                Does higher state health spending lower family cash burden?
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Click any circle to view that state. Bigger circles mean higher yearly cash paid per person.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-600 shrink-0">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-[#059669]" />
                Lower (&le;42%)
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-[#1E3A8A]" />
                Moderate
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-[#DC2626]" />
                High (&ge;55%)
              </span>
            </div>
          </div>

          <div className="mt-4 overflow-x-auto">
            <svg
              viewBox={`0 0 ${scatterW} ${scatterH}`}
              role="img"
              aria-label="Scatter chart comparing state government health budget against family out-of-pocket share"
              className="w-full min-w-[500px]"
            >
              {/* Grid lines */}
              {[35, 45, 55, 65].map((yTick) => (
                <g key={yTick}>
                  <line
                    x1={sPadL}
                    x2={scatterW - sPadR}
                    y1={getSY(yTick)}
                    y2={getSY(yTick)}
                    stroke="#E2E8F0"
                    strokeDasharray="3 3"
                  />
                  <text
                    x={sPadL - 8}
                    y={getSY(yTick) + 4}
                    textAnchor="end"
                    className="fill-slate-500 font-mono text-[10px]"
                  >
                    {yTick}%
                  </text>
                </g>
              ))}

              {[1.0, 1.25, 1.5, 1.75, 2.0].map((xTick) => (
                <g key={xTick}>
                  <line
                    x1={getSX(xTick)}
                    x2={getSX(xTick)}
                    y1={sPadT}
                    y2={scatterH - sPadB}
                    stroke="#E2E8F0"
                    strokeDasharray="3 3"
                  />
                  <text
                    x={getSX(xTick)}
                    y={scatterH - 18}
                    textAnchor="middle"
                    className="fill-slate-500 font-mono text-[10px]"
                  >
                    {xTick.toFixed(2)}%
                  </text>
                </g>
              ))}

              {/* Axis titles */}
              <text
                x={sPadL + sPlotW / 2}
                y={scatterH - 3}
                textAnchor="middle"
                className="fill-slate-500 text-[10px] font-medium"
              >
                State Govt Health Spending (% of State Economy — Further right = more public funding)
              </text>

              {/* National 45.4% OOPE reference */}
              <line
                x1={sPadL}
                x2={scatterW - sPadR}
                y1={getSY(45.4)}
                y2={getSY(45.4)}
                stroke="#94A3B8"
                strokeWidth={1}
              />
              <text
                x={scatterW - sPadR}
                y={getSY(45.4) - 5}
                textAnchor="end"
                className="fill-slate-600 font-mono text-[10px]"
              >
                India Avg: 45.4%
              </text>

              {/* State bubbles */}
              {filteredStates.map((st) => {
                const cx = getSX(st.govtHealthSpendPctGSDP);
                const cy = getSY(st.oopeSharePct);
                const r = 6 + (st.perCapitaOopeInr / 7000) * 9;
                const isSelected = st.code === selectedState.code;
                const fill =
                  st.oopeSharePct >= 55
                    ? "#DC2626"
                    : st.oopeSharePct <= 42
                      ? "#059669"
                      : "#1E3A8A";

                return (
                  <g
                    key={st.code}
                    onClick={() => setSelectedCode(st.code)}
                    className="cursor-pointer"
                  >
                    <circle
                      cx={cx}
                      cy={cy}
                      r={r}
                      fill={fill}
                      fillOpacity={isSelected ? 0.92 : 0.28}
                      stroke={isSelected ? "#0F172A" : fill}
                      strokeWidth={isSelected ? 2 : 1.25}
                    />
                    <text
                      x={cx}
                      y={cy - r - 4}
                      textAnchor="middle"
                      className={`font-mono text-[10px] ${
                        isSelected
                          ? "fill-slate-900 font-semibold"
                          : "fill-slate-600"
                      }`}
                    >
                      {st.code}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </div>

        {/* Selected State Deep-Dive Inspector */}
        <div className="flex flex-col justify-between rounded-lg border border-slate-200 bg-white p-6 lg:col-span-5">
          <div>
            <div className="flex items-start justify-between gap-4 border-b border-slate-200 pb-4">
              <div>
                <p className="text-xs text-slate-500">
                  Selected State · {selectedState.region} India
                </p>
                <h2 className="mt-1 font-display text-2xl font-semibold text-slate-900">
                  {selectedState.state}
                </h2>
              </div>
              <div className="text-right">
                <span className="text-xs text-slate-500">Paid from Pocket</span>
                <p
                  className={`font-mono text-2xl font-semibold tabular-nums ${
                    selectedState.oopeSharePct >= 55
                      ? "text-[#DC2626]"
                      : selectedState.oopeSharePct <= 42
                        ? "text-[#059669]"
                        : "text-[#1E3A8A]"
                  }`}
                >
                  {selectedState.oopeSharePct.toFixed(1)}%
                </p>
              </div>
            </div>

            <dl className="mt-4 grid grid-cols-2 gap-x-6 gap-y-4 text-xs">
              <div>
                <dt className="text-slate-500">Cash Paid per Person / Yr</dt>
                <dd className="mt-0.5 font-mono text-base font-semibold text-slate-900 tabular-nums">
                  {formatInr(selectedState.perCapitaOopeInr)}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500">State Health Budget Share</dt>
                <dd className="mt-0.5 font-mono text-base font-semibold text-slate-900 tabular-nums">
                  {selectedState.govtHealthSpendPctGSDP.toFixed(2)}%
                </dd>
              </div>
              <div>
                <dt className="text-slate-500">Families Hit by Heavy Bills</dt>
                <dd className="mt-0.5 font-mono text-base font-semibold text-[#DC2626] tabular-nums">
                  {selectedState.catastrophicSpendPct.toFixed(1)}% of homes
                </dd>
              </div>
              <div>
                <dt className="text-slate-500">People with Health Cover</dt>
                <dd className="mt-0.5 font-mono text-base font-semibold text-slate-900 tabular-nums">
                  {selectedState.insuranceCoveragePct.toFixed(1)}% pop.
                </dd>
              </div>
            </dl>

            {/* Public vs Private Inpatient Cost Bar */}
            <div className="mt-5 border-t border-slate-200 pt-4">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-slate-700">
                  Average Hospital Bill: Govt vs. Private
                </span>
                <span className="font-mono text-slate-500 tabular-nums">
                  {(
                    selectedState.privateHospitalAvgInr /
                    selectedState.publicHospitalAvgInr
                  ).toFixed(1)}
                  × higher in private
                </span>
              </div>
              <div className="mt-3 space-y-2.5 text-xs">
                <div>
                  <div className="flex justify-between text-slate-600">
                    <span>Government Hospital Stay</span>
                    <span className="font-mono font-semibold text-slate-900 tabular-nums">
                      {formatInr(selectedState.publicHospitalAvgInr)}
                    </span>
                  </div>
                  <div className="mt-1 h-2 w-full rounded-sm bg-slate-100">
                    <div
                      className="h-full bg-[#059669]"
                      style={{
                        width: `${Math.max(
                          5,
                          (selectedState.publicHospitalAvgInr / 55000) * 100
                        )}%`,
                      }}
                    />
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-slate-600">
                    <span>
                      Private Hospital Stay ({selectedState.privateCareSharePct}% of all visits)
                    </span>
                    <span className="font-mono font-semibold text-slate-900 tabular-nums">
                      {formatInr(selectedState.privateHospitalAvgInr)}
                    </span>
                  </div>
                  <div className="mt-1 h-2 w-full rounded-sm bg-slate-100">
                    <div
                      className="h-full bg-[#DC2626]"
                      style={{
                        width: `${Math.min(
                          100,
                          (selectedState.privateHospitalAvgInr / 55000) * 100
                        )}%`,
                      }}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-5 rounded-md bg-slate-50 p-4 text-xs leading-relaxed text-slate-700">
            <p>
              <strong className="font-semibold text-slate-900">Main State Health Scheme:</strong>{" "}
              {selectedState.keyScheme}
            </p>
            <p className="mt-1.5">
              <strong className="font-semibold text-slate-900">Why costs look like this:</strong>{" "}
              {selectedState.structuralDriver}
            </p>
          </div>
        </div>
      </section>

      {/* High-Density State Comparison Table */}
      <section className="mt-10 rounded-lg border border-slate-200 bg-white p-6">
        <div className="flex items-baseline justify-between border-b border-slate-200 pb-4">
          <h2 className="font-display text-xl font-semibold text-slate-900">
            All States Side-by-Side ({filteredStates.length} shown)
          </h2>
          <span className="text-xs text-slate-500">
            Click any state row to inspect details above
          </span>
        </div>

        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[840px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs font-medium text-slate-500">
                <th className="py-3 pr-4">
                  <button
                    type="button"
                    onClick={() => handleSort("state")}
                    className="inline-flex items-center gap-1 hover:text-slate-900 cursor-pointer"
                  >
                    <span>State</span>
                    <ArrowUpDown className="h-3 w-3" />
                  </button>
                </th>
                <th className="px-3 py-3 text-right">
                  <button
                    type="button"
                    onClick={() => handleSort("oopeSharePct")}
                    className="inline-flex items-center justify-end gap-1 hover:text-slate-900 cursor-pointer"
                  >
                    <span>Paid from Pocket</span>
                    <ArrowUpDown className="h-3 w-3" />
                  </button>
                </th>
                <th className="px-3 py-3 text-right">
                  <button
                    type="button"
                    onClick={() => handleSort("perCapitaOopeInr")}
                    className="inline-flex items-center justify-end gap-1 hover:text-slate-900 cursor-pointer"
                  >
                    <span>Cash / Person / Yr</span>
                    <ArrowUpDown className="h-3 w-3" />
                  </button>
                </th>
                <th className="px-3 py-3 text-right">
                  <button
                    type="button"
                    onClick={() => handleSort("govtHealthSpendPctGSDP")}
                    className="inline-flex items-center justify-end gap-1 hover:text-slate-900 cursor-pointer"
                  >
                    <span>State Budget %</span>
                    <ArrowUpDown className="h-3 w-3" />
                  </button>
                </th>
                <th className="px-3 py-3 text-right">
                  <button
                    type="button"
                    onClick={() => handleSort("catastrophicSpendPct")}
                    className="inline-flex items-center justify-end gap-1 hover:text-slate-900 cursor-pointer"
                  >
                    <span>Heavy Shock %</span>
                    <ArrowUpDown className="h-3 w-3" />
                  </button>
                </th>
                <th className="px-3 py-3 text-right">Govt Hospital</th>
                <th className="pl-3 py-3 text-right">
                  <button
                    type="button"
                    onClick={() => handleSort("privateHospitalAvgInr")}
                    className="inline-flex items-center justify-end gap-1 hover:text-slate-900 cursor-pointer"
                  >
                    <span>Private Hospital</span>
                    <ArrowUpDown className="h-3 w-3" />
                  </button>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredStates.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-xs text-slate-500">
                    No states match your filter criteria.
                  </td>
                </tr>
              ) : (
                filteredStates.map((st) => {
                  const active = st.code === selectedState.code;
                  return (
                    <tr
                      key={st.code}
                      onClick={() => setSelectedCode(st.code)}
                      className={`h-10 cursor-pointer transition-colors ${
                        active ? "bg-slate-100/90" : "hover:bg-slate-50"
                      }`}
                    >
                      <td className="py-2 pr-4">
                        <span className="font-medium text-slate-900">{st.state}</span>
                        <span className="ml-2 text-xs text-slate-500">{st.region}</span>
                      </td>
                      <td className="px-3 py-2 text-right font-mono font-semibold text-slate-900 tabular-nums">
                        {st.oopeSharePct.toFixed(1)}%
                      </td>
                      <td className="px-3 py-2 text-right font-mono text-slate-800 tabular-nums">
                        {formatInr(st.perCapitaOopeInr)}
                      </td>
                      <td className="px-3 py-2 text-right font-mono text-slate-700 tabular-nums">
                        {st.govtHealthSpendPctGSDP.toFixed(2)}%
                      </td>
                      <td className="px-3 py-2 text-right font-mono text-slate-800 tabular-nums">
                        {st.catastrophicSpendPct.toFixed(1)}%
                      </td>
                      <td className="px-3 py-2 text-right font-mono text-[#059669] tabular-nums">
                        {formatInr(st.publicHospitalAvgInr)}
                      </td>
                      <td className="pl-3 py-2 text-right font-mono text-slate-900 tabular-nums">
                        {formatInr(st.privateHospitalAvgInr)}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
