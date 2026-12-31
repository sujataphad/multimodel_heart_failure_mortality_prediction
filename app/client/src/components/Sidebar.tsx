"use client";

import React from "react";
import { Activity, ChevronRight, ShieldAlert } from "lucide-react";
import type { TabKey } from "@/lib/types";

export interface NavItem {
  key: TabKey;
  label: string;
  desc: string;
  icon: React.ReactNode;
}

interface SidebarProps {
  navItems: NavItem[];
  activeTab: TabKey;
  onSelect: (key: TabKey) => void;
}

export function Sidebar({ navItems, activeTab, onSelect }: SidebarProps) {
  return (
    <aside className="hidden w-64 shrink-0 flex-col border-r border-slate-200 bg-white lg:flex print:hidden">
      <div className="flex items-center gap-3 border-b border-slate-100 px-5 py-5">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 text-white shadow-sm">
          <Activity className="h-5 w-5" />
        </div>
        <div>
          <h1 className="text-sm font-bold leading-tight text-slate-900">
            CardioFuse AI
          </h1>
          <p className="text-[11px] text-slate-400">HF Mortality Predictor</p>
        </div>
      </div>

      <nav className="flex-1 space-y-1 px-3 py-4">
        {navItems.map((item) => {
          const active = activeTab === item.key;
          return (
            <button
              key={item.key}
              onClick={() => onSelect(item.key)}
              className={`group flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left transition ${
                active
                  ? "bg-blue-50 text-blue-700"
                  : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
              }`}
            >
              <div className="flex items-center gap-3">
                <span
                  className={
                    active
                      ? "text-blue-600"
                      : "text-slate-400 group-hover:text-slate-600"
                  }
                >
                  {item.icon}
                </span>
                <div>
                  <p className="text-xs font-semibold leading-tight">
                    {item.label}
                  </p>
                  <p className="text-[10px] text-slate-400">{item.desc}</p>
                </div>
              </div>
              {active && <ChevronRight className="h-3.5 w-3.5 text-blue-500" />}
            </button>
          );
        })}
      </nav>

      <div className="m-3 rounded-xl border border-amber-200 bg-amber-50/70 p-3 text-[11px] leading-snug text-amber-900">
        <div className="mb-1 flex items-center gap-1.5 font-semibold">
          <ShieldAlert className="h-3.5 w-3.5 shrink-0" />
          Research Prototype
        </div>
        Synthetic EHR/notes + unlinked NIH CXR proxy images. Not for clinical
        decisions.
      </div>
    </aside>
  );
}