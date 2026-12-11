import React, { useEffect, useMemo, useState } from "react";
import { ArrowUpDown, Download, RotateCcw, Search } from "lucide-react";
import { formatInr } from "../data/indiaHealthcareData";
import { HospitalBillRecord } from "../types/oope";

const DATASET_CSV_PATH =
  "/assets/aistudio/ArogyaArth_Synthetic_Hospital_Expenditure_Dataset_124028fc.csv";

type SortColumn =
  | "patientId"
  | "department"
  | "totalHospitalBillInr"
  | "insuranceCoveredInr"
  | "patientPaidOopeInr"
  | "medicineCostInr";

function parseHospitalCsv(csvText: string): HospitalBillRecord[] {
  const lines = csvText
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);

  if (lines.length < 2) return [];

  const records: HospitalBillRecord[] = [];
  for (let i = 1; i < lines.length; i++) {
    const cols = lines[i].split(",").map((c) => c.trim());
    if (cols.length < 13) continue;

    records.push({
      patientId: cols[0],
      ageGroup: cols[1],
      department: cols[2],
      hospitalType: cols[3] === "Public" ? "Public" : "Private",
      admissionType: cols[4] === "IPD" ? "IPD" : "OPD",
      treatmentCategory: cols[5],
      medicineCostInr: Number(cols[6]) || 0,
      diagnosticCostInr: Number(cols[7]) || 0,
      roomChargesInr: Number(cols[8]) || 0,
      procedureChargesInr: Number(cols[9]) || 0,
      totalHospitalBillInr: Number(cols[10]) || 0,
      insuranceCoveredInr: Number(cols[11]) || 0,
      patientPaidOopeInr: Number(cols[12]) || 0,
    });
  }
  return records;
}

export const PatientDatasetView: React.FC = () => {
  const [records, setRecords] = useState<HospitalBillRecord[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [hospitalFilter, setHospitalFilter] = useState<"All" | "Private" | "Public">("All");
  const [admissionFilter, setAdmissionFilter] = useState<"All" | "IPD" | "OPD">("All");
  const [departmentFilter, setDepartmentFilter] = useState<string>("All");
  const [ageFilter, setAgeFilter] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [sortColumn, setSortColumn] = useState<SortColumn>("patientPaidOopeInr");
  const [sortAsc, setSortAsc] = useState<boolean>(false);
  const [selectedId, setSelectedId] = useState<string>("SYN006");
  const [showAllRows, setShowAllRows] = useState<boolean>(false);

  const loadDataset = async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const response = await fetch(DATASET_CSV_PATH);
      if (!response.ok) {
        throw new Error(`Could not load dataset (HTTP ${response.status}).`);
      }
      const text = await response.text();
      const parsed = parseHospitalCsv(text);
      if (parsed.length === 0) {
        throw new Error("The CSV dataset was empty or could not be parsed.");
      }
      setRecords(parsed);
    } catch (err) {
      setLoadError(
        err instanceof Error ? err.message : "Failed to load hospital expenditure CSV."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDataset();
  }, []);

  const departments = useMemo(() => {
    const set = new Set(records.map((r) => r.department));
    return ["All", ...Array.from(set).sort()];
  }, [records]);

  const ageGroups = useMemo(() => {
    const order = ["0-17", "18-35", "36-50", "51-65", "66+"];
    const set = new Set(records.map((r) => r.ageGroup));
    return ["All", ...order.filter((g) => set.has(g))];
  }, [records]);

  const filteredRecords = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return records
      .filter((rec) => {
        if (hospitalFilter !== "All" && rec.hospitalType !== hospitalFilter) return false;
        if (admissionFilter !== "All" && rec.admissionType !== admissionFilter) return false;
        if (departmentFilter !== "All" && rec.department !== departmentFilter) return false;
        if (ageFilter !== "All" && rec.ageGroup !== ageFilter) return false;
        if (
          q &&
          !rec.patientId.toLowerCase().includes(q) &&
          !rec.treatmentCategory.toLowerCase().includes(q) &&
          !rec.department.toLowerCase().includes(q)
        ) {
          return false;
        }
        return true;
      })
      .sort((a, b) => {
        const dir = sortAsc ? 1 : -1;
        if (sortColumn === "patientId") {
          return a.patientId.localeCompare(b.patientId) * dir;
        }
        if (sortColumn === "department") {
          return a.department.localeCompare(b.department) * dir;
        }
        return (a[sortColumn] - b[sortColumn]) * dir;
      });
  }, [
    records,
    hospitalFilter,
    admissionFilter,
    departmentFilter,
    ageFilter,
    searchQuery,
    sortColumn,
    sortAsc,
  ]);

  const summary = useMemo(() => {
    if (filteredRecords.length === 0) {
      return {
        count: 0,
        avgBill: 0,
        avgInsurance: 0,
        avgOope: 0,
        oopeSharePct: 0,
        uninsuredCount: 0,
      };
    }
    const totalBill = filteredRecords.reduce((s, r) => s + r.totalHospitalBillInr, 0);
    const totalIns = filteredRecords.reduce((s, r) => s + r.insuranceCoveredInr, 0);
    const totalOope = filteredRecords.reduce((s, r) => s + r.patientPaidOopeInr, 0);
    const uninsuredCount = filteredRecords.filter((r) => r.insuranceCoveredInr === 0).length;

    return {
      count: filteredRecords.length,
      avgBill: Math.round(totalBill / filteredRecords.length),
      avgInsurance: Math.round(totalIns / filteredRecords.length),
      avgOope: Math.round(totalOope / filteredRecords.length),
      oopeSharePct: totalBill > 0 ? (totalOope / totalBill) * 100 : 0,
      uninsuredCount,
    };
  }, [filteredRecords]);

  const departmentBreakdown = useMemo(() => {
    const map = new Map<
      string,
      { department: string; count: number; totalBill: number; totalOope: number }
    >();
    for (const r of filteredRecords) {
      const existing = map.get(r.department) ?? {
        department: r.department,
        count: 0,
        totalBill: 0,
        totalOope: 0,
      };
      existing.count += 1;
      existing.totalBill += r.totalHospitalBillInr;
      existing.totalOope += r.patientPaidOopeInr;
      map.set(r.department, existing);
    }
    return Array.from(map.values())
      .map((d) => ({
        ...d,
        avgBill: Math.round(d.totalBill / d.count),
        avgOope: Math.round(d.totalOope / d.count),
      }))
      .sort((a, b) => b.avgOope - a.avgOope);
  }, [filteredRecords]);

  const maxDeptBill = Math.max(
    1,
    ...departmentBreakdown.map((d) => d.avgBill)
  );

  const selectedRecord = useMemo(() => {
    return (
      filteredRecords.find((r) => r.patientId === selectedId) ??
      filteredRecords[0] ??
      records[0] ??
      null
    );
  }, [filteredRecords, records, selectedId]);

  const visibleRows = showAllRows ? filteredRecords : filteredRecords.slice(0, 25);

  const handleSort = (col: SortColumn) => {
    if (sortColumn === col) {
      setSortAsc((prev) => !prev);
    } else {
      setSortColumn(col);
      setSortAsc(false);
    }
  };

  const resetFilters = () => {
    setHospitalFilter("All");
    setAdmissionFilter("All");
    setDepartmentFilter("All");
    setAgeFilter("All");
    setSearchQuery("");
  };

  const handleDownloadFilteredCsv = () => {
    const header = [
      "Patient_ID",
      "Age_Group",
      "Department",
      "Hospital_Type",
      "Admission_Type",
      "Treatment_Category",
      "Medicine_Cost_INR",
      "Diagnostic_Cost_INR",
      "Room_Charges_INR",
      "Procedure_Charges_INR",
      "Total_Hospital_Bill_INR",
      "Insurance_Covered_INR",
      "Patient_Paid_OOPE_INR",
    ];
    const rows = filteredRecords.map((r) => [
      r.patientId,
      r.ageGroup,
      `"${r.department}"`,
      r.hospitalType,
      r.admissionType,
      `"${r.treatmentCategory}"`,
      r.medicineCostInr,
      r.diagnosticCostInr,
      r.roomChargesInr,
      r.procedureChargesInr,
      r.totalHospitalBillInr,
      r.insuranceCoveredInr,
      r.patientPaidOopeInr,
    ]);
    const csv = [header.join(","), ...rows.map((row) => row.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "arogyaarth-filtered-hospital-bills.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="mx-auto max-w-[1440px] px-6 py-10 lg:px-10 lg:py-12">
      <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-medium text-slate-500">
            Hospital Expenditure Dataset · 100 Patient Visits (Private &amp; Public, IPD &amp; OPD)
          </p>
          <h1 className="mt-2 font-display text-3xl font-semibold text-slate-900 sm:text-4xl text-balance">
            Explore real-world hospital bill patterns across 100 patient records
          </h1>
          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-slate-600">
            Filter by hospital type, clinic vs. overnight admission, medical department, or age group to see how medicine, test, room, and procedure charges add up—and how much patients paid out of pocket.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <a
            href={DATASET_CSV_PATH}
            download="ArogyaArth_Synthetic_Hospital_Expenditure_Dataset.csv"
            className="inline-flex h-10 items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3.5 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Original CSV</span>
          </a>
        </div>
      </div>

      {loading ? (
        <div className="mt-8 space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
            {[1, 2, 3, 4].map((n) => (
              <div
                key={n}
                className="h-28 animate-pulse rounded-lg border border-slate-200 bg-white"
              />
            ))}
          </div>
          <div className="h-64 animate-pulse rounded-lg border border-slate-200 bg-white" />
        </div>
      ) : loadError ? (
        <div className="mt-8 rounded-lg border border-red-200 bg-red-50 p-6 text-sm text-[#DC2626]">
          <p className="font-semibold">Unable to load dataset</p>
          <p className="mt-1 text-xs">{loadError}</p>
          <button
            type="button"
            onClick={loadDataset}
            className="mt-4 rounded-md bg-[#1E3A8A] px-4 py-2 text-xs font-medium text-white hover:bg-[#172E6E] cursor-pointer"
          >
            Try Again
          </button>
        </div>
      ) : (
        <>
          {/* Filter Toolbar */}
          <div className="mt-6 flex flex-col gap-4 rounded-lg border border-slate-200 bg-white p-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-1 rounded-md bg-slate-100 p-1">
                {(["All", "Private", "Public"] as const).map((type) => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setHospitalFilter(type)}
                    className={`rounded px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                      hospitalFilter === type
                        ? "bg-white text-[#1E3A8A] shadow-xs"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    {type === "All" ? "All Hospitals" : `${type} Hospital`}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-1 rounded-md bg-slate-100 p-1">
                {(["All", "IPD", "OPD"] as const).map((adm) => (
                  <button
                    key={adm}
                    type="button"
                    onClick={() => setAdmissionFilter(adm)}
                    className={`rounded px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                      admissionFilter === adm
                        ? "bg-white text-[#1E3A8A] shadow-xs"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    {adm === "All"
                      ? "All Visits"
                      : adm === "IPD"
                        ? "Admitted (IPD)"
                        : "Clinic Visit (OPD)"}
                  </button>
                ))}
              </div>

              <select
                aria-label="Filter by department"
                value={departmentFilter}
                onChange={(e) => setDepartmentFilter(e.target.value)}
                className="h-9 rounded-md border border-slate-300 bg-white px-2.5 text-xs text-slate-900"
              >
                {departments.map((d) => (
                  <option key={d} value={d}>
                    {d === "All" ? "All Departments" : d}
                  </option>
                ))}
              </select>

              <select
                aria-label="Filter by age group"
                value={ageFilter}
                onChange={(e) => setAgeFilter(e.target.value)}
                className="h-9 rounded-md border border-slate-300 bg-white px-2.5 text-xs text-slate-900"
              >
                {ageGroups.map((a) => (
                  <option key={a} value={a}>
                    {a === "All" ? "All Ages" : `Age ${a}`}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search ID or treatment..."
                  aria-label="Search patient ID or treatment"
                  className="h-9 w-48 rounded-md border border-slate-300 bg-white pl-9 pr-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-[#1E3A8A] focus:outline-none"
                />
              </div>

              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex h-9 items-center gap-1 rounded-md border border-slate-300 bg-white px-3 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reset</span>
              </button>

              <button
                type="button"
                onClick={handleDownloadFilteredCsv}
                className="inline-flex h-9 items-center gap-1 rounded-md border border-slate-300 bg-white px-3 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap cursor-pointer"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Export Filtered</span>
              </button>
            </div>
          </div>

          {/* 4-Column Dynamic KPI Strip */}
          <section
            aria-label="Filtered Dataset Metrics"
            className="mt-6 grid grid-cols-1 divide-y divide-slate-200 rounded-lg border border-slate-200 bg-white sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x"
          >
            <div className="p-5">
              <p className="text-xs font-medium text-slate-500">Patient Visits Shown</p>
              <p className="mt-1.5 font-mono text-3xl font-semibold text-slate-900 tabular-nums">
                {summary.count}
                <span className="ml-1 text-sm font-normal text-slate-500">
                  / {records.length}
                </span>
              </p>
              <p className="mt-1.5 text-xs text-slate-600">
                {summary.uninsuredCount} of these visits had zero insurance payout.
              </p>
            </div>

            <div className="p-5">
              <p className="text-xs font-medium text-slate-500">Average Hospital Bill</p>
              <p className="mt-1.5 font-mono text-3xl font-semibold text-slate-900 tabular-nums">
                {formatInr(summary.avgBill)}
              </p>
              <p className="mt-1.5 text-xs text-slate-600">
                Combined medicine, tests, room, and procedure charges.
              </p>
            </div>

            <div className="p-5">
              <p className="text-xs font-medium text-slate-500">Average Paid by Insurance</p>
              <p className="mt-1.5 font-mono text-3xl font-semibold text-[#059669] tabular-nums">
                {formatInr(summary.avgInsurance)}
              </p>
              <p className="mt-1.5 text-xs text-slate-600">
                Portion reimbursed or covered cashless by policy.
              </p>
            </div>

            <div className="p-5">
              <p className="text-xs font-medium text-slate-500">
                Average Paid from Pocket (OOPE)
              </p>
              <p className="mt-1.5 font-mono text-3xl font-semibold text-[#DC2626] tabular-nums">
                {formatInr(summary.avgOope)}
              </p>
              <p className="mt-1.5 text-xs text-slate-600">
                Equals <strong className="font-mono">{summary.oopeSharePct.toFixed(1)}%</strong> of total billed spend in this selection.
              </p>
            </div>
          </section>

          {/* Department Comparison Chart + Selected Patient Bill Receipt Inspector */}
          <section className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="rounded-lg border border-slate-200 bg-white p-6 lg:col-span-7">
              <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-slate-200 pb-4">
                <div>
                  <h2 className="font-display text-lg font-semibold text-slate-900">
                    Average bill vs. cash paid by department
                  </h2>
                  <p className="mt-0.5 text-xs text-slate-500">
                    Sorted from highest average out-of-pocket burden to lowest.
                  </p>
                </div>
                <div className="flex items-center gap-4 text-[11px] text-slate-600">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-xs bg-[#1E3A8A]" />
                    Avg Total Bill
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-xs bg-[#DC2626]" />
                    Avg Paid from Pocket
                  </span>
                </div>
              </div>

              {departmentBreakdown.length === 0 ? (
                <p className="py-10 text-center text-xs text-slate-500">
                  No records match the current filters.
                </p>
              ) : (
                <div className="mt-5 space-y-4">
                  {departmentBreakdown.map((dept) => (
                    <div key={dept.department}>
                      <div className="flex flex-wrap items-baseline justify-between gap-2 text-xs">
                        <span className="font-medium text-slate-800">
                          {dept.department}{" "}
                          <span className="text-slate-400 font-normal">
                            ({dept.count} {dept.count === 1 ? "visit" : "visits"})
                          </span>
                        </span>
                        <span className="font-mono text-slate-700 tabular-nums">
                          Bill {formatInr(dept.avgBill)} ·{" "}
                          <strong className="text-[#DC2626]">
                            OOPE {formatInr(dept.avgOope)}
                          </strong>
                        </span>
                      </div>
                      <div className="mt-1.5 space-y-1">
                        <div className="h-2 w-full rounded-sm bg-slate-100">
                          <div
                            className="h-full bg-[#1E3A8A] transition-all duration-200"
                            style={{
                              width: `${Math.max(3, (dept.avgBill / maxDeptBill) * 100)}%`,
                            }}
                          />
                        </div>
                        <div className="h-2 w-full rounded-sm bg-slate-100">
                          <div
                            className="h-full bg-[#DC2626] transition-all duration-200"
                            style={{
                              width: `${Math.max(2, (dept.avgOope / maxDeptBill) * 100)}%`,
                            }}
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Selected Patient Receipt Breakdown */}
            <div className="rounded-lg border border-slate-200 bg-white p-6 lg:col-span-5">
              {selectedRecord ? (
                <>
                  <div className="flex items-start justify-between gap-4 border-b border-slate-200 pb-4">
                    <div>
                      <p className="text-xs text-slate-500">
                        Bill Breakdown · {selectedRecord.hospitalType} Hospital ·{" "}
                        {selectedRecord.admissionType === "IPD"
                          ? "Overnight Stay (IPD)"
                          : "Clinic Visit (OPD)"}
                      </p>
                      <h2 className="mt-1 font-display text-xl font-semibold text-slate-900">
                        Patient {selectedRecord.patientId} · {selectedRecord.department}
                      </h2>
                      <p className="mt-0.5 text-xs text-slate-600">
                        {selectedRecord.treatmentCategory} · Age {selectedRecord.ageGroup}
                      </p>
                    </div>
                  </div>

                  <dl className="mt-4 space-y-3 text-xs">
                    <div className="flex justify-between">
                      <dt className="text-slate-600">Medicines &amp; Pharmacy</dt>
                      <dd className="font-mono font-medium text-slate-900 tabular-nums">
                        {formatInr(selectedRecord.medicineCostInr)}
                      </dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-slate-600">Lab Tests &amp; Scans</dt>
                      <dd className="font-mono font-medium text-slate-900 tabular-nums">
                        {formatInr(selectedRecord.diagnosticCostInr)}
                      </dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-slate-600">Room / Bed Charges</dt>
                      <dd className="font-mono font-medium text-slate-900 tabular-nums">
                        {formatInr(selectedRecord.roomChargesInr)}
                      </dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-slate-600">Doctor &amp; Procedure Charges</dt>
                      <dd className="font-mono font-medium text-slate-900 tabular-nums">
                        {formatInr(selectedRecord.procedureChargesInr)}
                      </dd>
                    </div>
                    <div className="flex justify-between border-t border-slate-200 pt-3 text-sm">
                      <dt className="font-semibold text-slate-900">Total Hospital Bill</dt>
                      <dd className="font-mono font-semibold text-slate-900 tabular-nums">
                        {formatInr(selectedRecord.totalHospitalBillInr)}
                      </dd>
                    </div>
                    <div className="flex justify-between text-sm">
                      <dt className="text-[#059669] font-medium">Covered by Insurance</dt>
                      <dd className="font-mono font-semibold text-[#059669] tabular-nums">
                        -{formatInr(selectedRecord.insuranceCoveredInr)}
                      </dd>
                    </div>
                    <div className="flex justify-between border-t border-slate-200 pt-3 text-base">
                      <dt className="font-semibold text-[#DC2626]">Paid from Pocket (OOPE)</dt>
                      <dd className="font-mono font-semibold text-[#DC2626] tabular-nums">
                        {formatInr(selectedRecord.patientPaidOopeInr)}
                      </dd>
                    </div>
                  </dl>

                  <p className="mt-5 rounded-md bg-slate-50 p-3.5 text-xs leading-relaxed text-slate-600">
                    Click any row in the table below to inspect that patient’s exact bill split here.
                  </p>
                </>
              ) : (
                <p className="text-xs text-slate-500">
                  Select a record below to inspect its itemized charges.
                </p>
              )}
            </div>
          </section>

          {/* High-Density Patient Records Table */}
          <section className="mt-8 rounded-lg border border-slate-200 bg-white p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
              <div>
                <h2 className="font-display text-xl font-semibold text-slate-900">
                  Patient Hospital Bills ({filteredRecords.length} matching records)
                </h2>
                <p className="text-xs text-slate-500">
                  Click column headings to sort or click a row to see the itemized receipt above.
                </p>
              </div>
              {filteredRecords.length > 25 && (
                <button
                  type="button"
                  onClick={() => setShowAllRows((prev) => !prev)}
                  className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  {showAllRows
                    ? "Show First 25 Rows"
                    : `Show All ${filteredRecords.length} Rows`}
                </button>
              )}
            </div>

            <div className="mt-3 overflow-x-auto">
              <table className="w-full min-w-[920px] border-collapse text-left text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-xs font-medium text-slate-500">
                    <th className="py-3 pr-3">
                      <button
                        type="button"
                        onClick={() => handleSort("patientId")}
                        className="inline-flex items-center gap-1 hover:text-slate-900 cursor-pointer"
                      >
                        <span>ID</span>
                        <ArrowUpDown className="h-3 w-3" />
                      </button>
                    </th>
                    <th className="px-3 py-3">Age</th>
                    <th className="px-3 py-3">
                      <button
                        type="button"
                        onClick={() => handleSort("department")}
                        className="inline-flex items-center gap-1 hover:text-slate-900 cursor-pointer"
                      >
                        <span>Department &amp; Care</span>
                        <ArrowUpDown className="h-3 w-3" />
                      </button>
                    </th>
                    <th className="px-3 py-3">Setting</th>
                    <th className="px-3 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => handleSort("medicineCostInr")}
                        className="inline-flex items-center justify-end gap-1 hover:text-slate-900 cursor-pointer"
                      >
                        <span>Medicines</span>
                        <ArrowUpDown className="h-3 w-3" />
                      </button>
                    </th>
                    <th className="px-3 py-3 text-right">Tests</th>
                    <th className="px-3 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => handleSort("totalHospitalBillInr")}
                        className="inline-flex items-center justify-end gap-1 hover:text-slate-900 cursor-pointer"
                      >
                        <span>Total Bill</span>
                        <ArrowUpDown className="h-3 w-3" />
                      </button>
                    </th>
                    <th className="px-3 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => handleSort("insuranceCoveredInr")}
                        className="inline-flex items-center justify-end gap-1 hover:text-slate-900 cursor-pointer"
                      >
                        <span>Insurance</span>
                        <ArrowUpDown className="h-3 w-3" />
                      </button>
                    </th>
                    <th className="pl-3 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => handleSort("patientPaidOopeInr")}
                        className="inline-flex items-center justify-end gap-1 hover:text-slate-900 cursor-pointer"
                      >
                        <span>Paid from Pocket</span>
                        <ArrowUpDown className="h-3 w-3" />
                      </button>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {visibleRows.length === 0 ? (
                    <tr>
                      <td colSpan={9} className="py-8 text-center text-xs text-slate-500">
                        No patient records match your filters. Click Reset to view all 100 rows.
                      </td>
                    </tr>
                  ) : (
                    visibleRows.map((row) => {
                      const active = selectedRecord?.patientId === row.patientId;
                      return (
                        <tr
                          key={row.patientId}
                          onClick={() => setSelectedId(row.patientId)}
                          className={`h-10 cursor-pointer transition-colors ${
                            active ? "bg-slate-100" : "hover:bg-slate-50"
                          }`}
                        >
                          <td className="py-2 pr-3 font-mono text-xs font-semibold text-slate-900">
                            {row.patientId}
                          </td>
                          <td className="px-3 py-2 font-mono text-xs text-slate-600">
                            {row.ageGroup}
                          </td>
                          <td className="px-3 py-2">
                            <span className="font-medium text-slate-900">
                              {row.department}
                            </span>
                            <span className="ml-2 text-xs text-slate-500">
                              {row.treatmentCategory}
                            </span>
                          </td>
                          <td className="px-3 py-2 text-xs text-slate-600 whitespace-nowrap">
                            {row.hospitalType} · {row.admissionType}
                          </td>
                          <td className="px-3 py-2 text-right font-mono text-xs text-slate-800 tabular-nums">
                            {formatInr(row.medicineCostInr)}
                          </td>
                          <td className="px-3 py-2 text-right font-mono text-xs text-slate-800 tabular-nums">
                            {formatInr(row.diagnosticCostInr)}
                          </td>
                          <td className="px-3 py-2 text-right font-mono text-xs font-medium text-slate-900 tabular-nums">
                            {formatInr(row.totalHospitalBillInr)}
                          </td>
                          <td className="px-3 py-2 text-right font-mono text-xs text-[#059669] tabular-nums">
                            {formatInr(row.insuranceCoveredInr)}
                          </td>
                          <td className="pl-3 py-2 text-right font-mono text-xs font-semibold text-[#DC2626] tabular-nums">
                            {formatInr(row.patientPaidOopeInr)}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}
    </div>
  );
};
