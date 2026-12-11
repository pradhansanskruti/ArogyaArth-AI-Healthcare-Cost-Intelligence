import React, { useMemo, useState } from "react";
import { ArrowRight } from "lucide-react";
import { POLICY_INTERVENTIONS } from "../data/indiaHealthcareData";
import { AppView, PolicyCategory } from "../types/oope";

interface PolicySchemesViewProps {
  onNavigate: (view: AppView) => void;
}

const CATEGORIES: { id: PolicyCategory; label: string }[] = [
  { id: "All", label: "All Protections" },
  { id: "Public Insurance", label: "Govt Health Schemes" },
  { id: "Drug & Device Pricing", label: "Medicine & Stent Caps" },
  { id: "IRDAI Consumer Rules", label: "Insurance Patient Rights" },
];

const ACCESS_TIPS: Record<string, string> = {
  pmjay:
    "Check eligibility at beneficiary.nha.gov.in with Aadhaar/ration card; senior citizens aged 70+ can enroll regardless of income for the ₹5L Vaya Vandana card.",
  "pmbjp-janaushadhi":
    "Ask your doctor to write the generic salt name on prescriptions, then visit the nearest Jan Aushadhi Kendra (locate via Jan Aushadhi Sugam directory).",
  "nppa-price-caps":
    "Ask for an itemized hospital bill showing stent/implant MRP—hospitals cannot charge above NPPA statutory ceiling prices.",
  "esic-cghs":
    "Salaried employees earning ≤₹21,000/month in covered firms receive an ESIC Pehchan Card for free family OPD and hospital care.",
  "irdai-cashless-norms":
    "Under IRDAI rules, insist on cashless discharge processing within 3 hours and ask for the list of 68 non-payable consumables upfront.",
  "nhcx-abdm":
    "Create your 14-digit ABHA number to store lab reports digitally so doctors do not repeat expensive blood tests and scans.",
};

export const PolicySchemesView: React.FC<PolicySchemesViewProps> = ({
  onNavigate,
}) => {
  const [selectedCategory, setSelectedCategory] =
    useState<PolicyCategory>("All");

  const filtered = useMemo(() => {
    if (selectedCategory === "All") return POLICY_INTERVENTIONS;
    return POLICY_INTERVENTIONS.filter((p) => p.category === selectedCategory);
  }, [selectedCategory]);

  return (
    <div className="mx-auto max-w-[1440px] px-6 py-10 lg:px-10 lg:py-12">
      <div className="border-b border-slate-200 pb-6">
        <p className="text-xs font-medium text-slate-500">
          Practical Protection Guide · Govt Schemes, Medicine Discounts &amp; Patient Rights
        </p>
        <h1 className="mt-2 font-display text-3xl font-semibold text-slate-900 sm:text-4xl text-balance">
          Public schemes &amp; patient rights that lower medical bills
        </h1>
        <p className="mt-3 max-w-3xl text-sm leading-relaxed text-slate-600">
          See who qualifies for India’s major health schemes, what price caps exist on medicines and implants, where gaps still remain, and how families can actually use these benefits.
        </p>
      </div>

      {/* Category Filter */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-1.5 rounded-lg border border-slate-200 bg-white p-1.5 w-fit">
          {CATEGORIES.map((cat) => {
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

        <button
          type="button"
          onClick={() => onNavigate("calculator")}
          className="inline-flex items-center gap-2 text-xs font-semibold text-[#1E3A8A] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
        >
          <span>Test these protections in the Risk Check</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Interventions List */}
      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
        {filtered.map((item) => (
          <article
            key={item.id}
            className="flex flex-col justify-between rounded-lg border border-slate-200 bg-white p-6"
          >
            <div>
              <p className="text-xs text-slate-500">
                {item.category} · {item.agency}
              </p>
              <h2 className="mt-1.5 font-display text-xl font-semibold text-slate-900">
                {item.name}
              </h2>

              <dl className="mt-4 grid grid-cols-1 gap-3 border-y border-slate-200 py-4 text-xs sm:grid-cols-2">
                <div>
                  <dt className="text-slate-500">Limit / Benefit</dt>
                  <dd className="mt-0.5 font-medium text-slate-900">
                    {item.coverageLimit}
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-500">Real-World Savings</dt>
                  <dd className="mt-0.5 font-medium text-[#059669]">
                    {item.oopeImpact}
                  </dd>
                </div>
              </dl>

              <div className="mt-4 space-y-3 text-xs leading-relaxed">
                <div>
                  <p className="font-semibold text-slate-900">What It Pays For</p>
                  <p className="mt-0.5 text-slate-600">{item.whatItCovers}</p>
                </div>
                <div>
                  <p className="font-semibold text-[#DC2626]">What Still Comes Out of Pocket</p>
                  <p className="mt-0.5 text-slate-600">{item.whereOopePersists}</p>
                </div>
                <div className="rounded-md bg-slate-50 p-3">
                  <p className="font-semibold text-[#1E3A8A]">How to Access &amp; Use It</p>
                  <p className="mt-0.5 text-slate-700">{ACCESS_TIPS[item.id]}</p>
                </div>
              </div>
            </div>

            <div className="mt-4 border-t border-slate-100 pt-3 text-xs text-slate-500">
              Who can use it: <span className="text-slate-700">{item.targetBeneficiaries}</span>
            </div>
          </article>
        ))}
      </div>

      {/* Missing Middle Structural Summary */}
      <section className="mt-10 rounded-lg border border-slate-200 bg-white p-6 lg:p-8">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-8">
            <p className="text-xs font-medium text-slate-500">
              Who Gets Left Out · NITI Aayog "Missing Middle" Report
            </p>
            <h2 className="mt-1 font-display text-2xl font-semibold text-slate-900">
              Why 40 crore middle-income Indians still have zero cover
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              While the poorest ~50% qualify for free govt schemes like PM-JAY and ~20% get office/ESIC insurance, roughly 40 crore shopkeepers, gig workers, farmers, and self-employed families sit in the middle without any cover—meaning one major surgery hits their life savings directly.
            </p>
          </div>
          <div className="flex flex-col gap-3 lg:col-span-4 lg:items-end">
            <button
              type="button"
              onClick={() => onNavigate("states")}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-md border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-800 hover:bg-slate-50 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Check Your State’s Coverage</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate("calculator")}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-md bg-[#1E3A8A] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#172E6E] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Check Your Family Risk</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
