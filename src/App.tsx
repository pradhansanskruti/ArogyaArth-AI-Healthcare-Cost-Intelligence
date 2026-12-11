/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from "react";
import { MessageSquare } from "lucide-react";
import { TopBar } from "./components/TopBar";
import { OverviewView } from "./components/OverviewView";
import { CostDriversView } from "./components/CostDriversView";
import { StateAtlasView } from "./components/StateAtlasView";
import { RiskCalculatorView } from "./components/RiskCalculatorView";
import { PolicySchemesView } from "./components/PolicySchemesView";
import { PatientDatasetView } from "./components/PatientDatasetView";
import { AiChatDrawer } from "./components/AiChatDrawer";
import { AppView } from "./types/oope";

export default function App() {
  const [activeView, setActiveView] = useState<AppView>("overview");
  const [chatOpen, setChatOpen] = useState<boolean>(false);
  const [largeText, setLargeText] = useState<boolean>(() => {
    try {
      return localStorage.getItem("arogya_large_text") === "true";
    } catch {
      return false;
    }
  });

  useEffect(() => {
    const root = document.documentElement;
    if (largeText) {
      root.classList.add("reading-large");
    } else {
      root.classList.remove("reading-large");
    }
    try {
      localStorage.setItem("arogya_large_text", String(largeText));
    } catch {
      // Ignore storage errors in restricted iframes
    }
  }, [largeText]);

  const handleSelectView = (view: AppView) => {
    setActiveView(view);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#F8F9FB] text-[#0F172A]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-[#1E3A8A] focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-white"
      >
        Skip to main content
      </a>

      <TopBar activeView={activeView} onSelectView={handleSelectView} />

      <div className="border-b border-slate-200 bg-slate-50/90">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3 px-6 py-2 text-xs text-slate-600 lg:px-10">
          <p>
            <strong className="font-semibold text-slate-800">Quick Guide:</strong>{" "}
            "Out-of-pocket" (OOPE) means medical money a family pays directly in cash without insurance or government coverage.
          </p>
          <div className="flex items-center gap-4 shrink-0">
            <button
              type="button"
              onClick={() => setChatOpen(true)}
              className="inline-flex items-center gap-1.5 font-semibold text-[#1E3A8A] hover:underline whitespace-nowrap cursor-pointer"
            >
              <MessageSquare className="h-3.5 w-3.5" />
              <span>Ask AI Assistant</span>
            </button>

            <div className="flex items-center gap-1.5">
              <span className="text-slate-500">Text Size:</span>
              <button
                type="button"
                onClick={() => setLargeText(false)}
                aria-pressed={!largeText}
                className={`rounded px-2 py-1 text-xs font-medium transition-colors cursor-pointer ${
                  !largeText
                    ? "bg-white text-slate-900 shadow-xs border border-slate-300"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                Standard
              </button>
              <button
                type="button"
                onClick={() => setLargeText(true)}
                aria-pressed={largeText}
                className={`rounded px-2 py-1 text-xs font-medium transition-colors cursor-pointer ${
                  largeText
                    ? "bg-white text-slate-900 shadow-xs border border-slate-300"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                Larger
              </button>
            </div>
          </div>
        </div>
      </div>

      <main id="main-content" className="flex-1">
        {activeView === "overview" && (
          <OverviewView onNavigate={handleSelectView} />
        )}
        {activeView === "dataset" && <PatientDatasetView />}
        {activeView === "drivers" && <CostDriversView />}
        {activeView === "states" && <StateAtlasView />}
        {activeView === "calculator" && <RiskCalculatorView />}
        {activeView === "schemes" && (
          <PolicySchemesView onNavigate={handleSelectView} />
        )}
      </main>

      <footer className="border-t border-slate-200 bg-white py-6">
        <div className="mx-auto flex max-w-[1440px] flex-col items-start justify-between gap-3 px-6 text-xs text-slate-500 sm:flex-row sm:items-center lg:px-10">
          <p>
            ArogyaArth · Plain-language guide to Healthcare Costs &amp; Out-of-Pocket Expenditure in India
          </p>
          <div className="flex flex-wrap items-center gap-5">
            <button
              type="button"
              onClick={() => handleSelectView("overview")}
              className="hover:text-slate-900 transition-colors cursor-pointer"
            >
              Overview
            </button>
            <button
              type="button"
              onClick={() => handleSelectView("dataset")}
              className="hover:text-slate-900 transition-colors cursor-pointer"
            >
              Patient Dataset
            </button>
            <button
              type="button"
              onClick={() => handleSelectView("drivers")}
              className="hover:text-slate-900 transition-colors cursor-pointer"
            >
              Treatment Costs
            </button>
            <button
              type="button"
              onClick={() => handleSelectView("states")}
              className="hover:text-slate-900 transition-colors cursor-pointer"
            >
              State Compare
            </button>
            <button
              type="button"
              onClick={() => handleSelectView("calculator")}
              className="hover:text-slate-900 transition-colors cursor-pointer"
            >
              Risk Check
            </button>
            <button
              type="button"
              onClick={() => handleSelectView("schemes")}
              className="hover:text-slate-900 transition-colors cursor-pointer"
            >
              Govt Schemes
            </button>
          </div>
        </div>
      </footer>

      {/* Persistent Bottom-Right AI Assistant Launcher */}
      {!chatOpen && (
        <button
          type="button"
          onClick={() => setChatOpen(true)}
          aria-label="Open AI Healthcare Cost Assistant"
          className="fixed bottom-5 right-5 z-40 inline-flex h-11 items-center gap-2 rounded-lg bg-[#1E3A8A] px-4 text-sm font-medium text-white shadow-lg transition-colors hover:bg-[#172E6E] whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A8A]"
        >
          <MessageSquare className="h-4 w-4" />
          <span>Ask AI Assistant</span>
        </button>
      )}

      <AiChatDrawer
        isOpen={chatOpen}
        onClose={() => setChatOpen(false)}
        currentView={activeView}
      />
    </div>
  );
}
