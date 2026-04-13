import React, { useState, useEffect, useMemo } from "react";
import type { CSSProperties, ReactNode, SVGProps } from "react";

// ─── Types ───
interface PrinterType {
  id: string; name: string; watt: number; maschinenkostensatz: number; notizen: string;
}
interface FilamentType {
  id: string; name: string; typ: string; hersteller: string; rollenpreis: number;
  rollengewicht: number; farbe: string; notizen: string;
}
interface SettingsType {
  strompreis: number; stundenlohn: number; verpackung: number; marge: number;
  mwst: number; risikozuschlag: number;
}
interface JobType {
  id: string; name: string; printerId: string; filamentId: string;
  filamentGramm: number; druckzeitStunden: number; druckzeitMinuten: number;
  arbeitszeitMinuten: number; verpackung: number | null; zusatzkosten: number;
  preisMethode: string; marge: number; faktor: number; zielgewinn: number;
  stueckzahl: number; ruestkosten: number;
  createdAt?: string; updatedAt?: string;
}
interface CalcResult {
  materialkosten: number; stromkosten: number; maschinenkosten: number;
  arbeitskosten: number; verpackungskosten: number; zusatzkosten: number;
  risiko: number; gesamtkosten: number; vpNetto: number; vpBrutto: number;
  mwstBetrag: number; gewinnEur: number; gewinnPct: number;
  roundSuggestions: number[]; druckzeitH: number; lohntSich: boolean;
}

// ─── Icons ───
type IconProps = SVGProps<SVGSVGElement>;
const Icons = {
  Home: (p: IconProps) => <svg {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>,
  Printer: (p: IconProps) => <svg {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 9V2h12v7"/><path d="M6 18H4a2 2 0 01-2-2v-5a2 2 0 012-2h16a2 2 0 012 2v5a2 2 0 01-2 2h-2"/><rect x="6" y="14" width="12" height="8"/></svg>,
  Spool: (p: IconProps) => <svg {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="3"/><line x1="12" y1="2" x2="12" y2="9"/><line x1="12" y1="15" x2="12" y2="22"/></svg>,
  Calc: (p: IconProps) => <svg {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="4" y="2" width="16" height="20" rx="2"/><line x1="8" y1="6" x2="16" y2="6"/><line x1="8" y1="10" x2="8" y2="10"/><line x1="12" y1="10" x2="12" y2="10"/><line x1="16" y1="10" x2="16" y2="10"/><line x1="8" y1="14" x2="8" y2="14"/><line x1="12" y1="14" x2="12" y2="14"/><line x1="16" y1="14" x2="16" y2="14"/><line x1="8" y1="18" x2="8" y2="18"/><line x1="12" y1="18" x2="12" y2="18"/><line x1="16" y1="18" x2="16" y2="18"/></svg>,
  Settings: (p: IconProps) => <svg {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z"/></svg>,
  History: (p: IconProps) => <svg {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>,
  Plus: (p: IconProps) => <svg {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>,
  Edit: (p: IconProps) => <svg {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>,
  Trash: (p: IconProps) => <svg {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2"/></svg>,
  Copy: (p: IconProps) => <svg {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1"/></svg>,
  Check: (p: IconProps) => <svg {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>,
  Menu: (p: IconProps) => <svg {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="18" x2="21" y2="18"/></svg>,
  X: (p: IconProps) => <svg {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>,
  Dup: (p: IconProps) => <svg {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 00-2-2H6a2 2 0 00-2 2v8a2 2 0 002 2h2"/></svg>,
  Search: (p: IconProps) => <svg {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>,
  Arrow: (p: IconProps) => <svg {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>,
};

// ─── Utilities ───
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const fmtEur = (v: number) => (v == null || isNaN(v)) ? "0,00 €" : v.toLocaleString("de-DE", { style: "currency", currency: "EUR" });
const fmtPct = (v: number) => (v == null || isNaN(v)) ? "0 %" : `${v.toFixed(1)} %`;

// ─── Storage ───
const KEYS = { printers: "3dp_printers", filaments: "3dp_filaments", settings: "3dp_settings", jobs: "3dp_jobs" };
function load<T>(key: string, fallback: T): T {
  try { const d = localStorage.getItem(key); return d ? JSON.parse(d) : fallback; } catch { return fallback; }
}
function save(key: string, data: unknown) {
  try { localStorage.setItem(key, JSON.stringify(data)); } catch (e) { console.error("Save error", e); }
}

// ─── Defaults ───
const DEFAULT_SETTINGS: SettingsType = {
  strompreis: 0.35, stundenlohn: 25, verpackung: 1.5, marge: 50, mwst: 19, risikozuschlag: 5,
};

// ─── Calculation Engine ───
function calculate(job: Partial<JobType>, printer: PrinterType | undefined, filament: FilamentType | undefined, settings: SettingsType): CalcResult | null {
  if (!printer || !filament || !settings) return null;
  const rollengewicht = filament.rollengewicht || 1000;
  if (rollengewicht <= 0) return null;

  const druckzeitH = (Number(job.druckzeitStunden) || 0) + (Number(job.druckzeitMinuten) || 0) / 60;
  const arbeitszeitH = (Number(job.arbeitszeitMinuten) || 0) / 60;
  const filamentGramm = Number(job.filamentGramm) || 0;

  const materialkosten = (filamentGramm / rollengewicht) * filament.rollenpreis;
  const stromkosten = druckzeitH * ((printer.watt || 0) / 1000) * settings.strompreis;
  const maschinenkosten = druckzeitH * (printer.maschinenkostensatz || 0);
  const arbeitskosten = arbeitszeitH * settings.stundenlohn;
  const verpackungskosten = job.verpackung != null ? job.verpackung : settings.verpackung;
  const zusatzkosten = Number(job.zusatzkosten) || 0;

  const zwischensumme = materialkosten + stromkosten + maschinenkosten + arbeitskosten + verpackungskosten + zusatzkosten;
  const risiko = zwischensumme * ((settings.risikozuschlag || 0) / 100);
  const gesamtkosten = zwischensumme + risiko;

  const marge = job.marge != null ? job.marge : settings.marge;
  let vpNetto: number, gewinnEur: number;

  if (job.preisMethode === "faktor") {
    vpNetto = gesamtkosten * (Number(job.faktor) || 2);
    gewinnEur = vpNetto - gesamtkosten;
  } else if (job.preisMethode === "zielgewinn") {
    gewinnEur = Number(job.zielgewinn) || 0;
    vpNetto = gesamtkosten + gewinnEur;
  } else {
    vpNetto = gesamtkosten * (1 + marge / 100);
    gewinnEur = vpNetto - gesamtkosten;
  }

  const mwstBetrag = vpNetto * ((settings.mwst || 0) / 100);
  const vpBrutto = vpNetto + mwstBetrag;
  const gewinnPct = gesamtkosten > 0 ? (gewinnEur / gesamtkosten) * 100 : 0;

  const roundSuggestions: number[] = [];
  const targets = [Math.ceil(vpBrutto) - 0.01, Math.ceil(vpBrutto / 5) * 5 - 0.01, Math.round(vpBrutto / 10) * 10 - 0.01];
  targets.forEach(t => { if (t > vpBrutto * 0.85 && t > 0 && !roundSuggestions.includes(t)) roundSuggestions.push(t); });
  roundSuggestions.sort((a, b) => a - b);

  return {
    materialkosten, stromkosten, maschinenkosten, arbeitskosten,
    verpackungskosten, zusatzkosten, risiko, gesamtkosten,
    vpNetto, vpBrutto, mwstBetrag, gewinnEur, gewinnPct,
    roundSuggestions, druckzeitH, lohntSich: gewinnPct >= 20,
  };
}

function calculateBatch(job: Partial<JobType>, printer: PrinterType | undefined, filament: FilamentType | undefined, settings: SettingsType) {
  const single = calculate(job, printer, filament, settings);
  if (!single || !job.stueckzahl || job.stueckzahl <= 1) return null;
  const ruestkosten = Number(job.ruestkosten) || 0;
  const gesamt = single.gesamtkosten * job.stueckzahl + ruestkosten;
  const stueckkosten = gesamt / job.stueckzahl;
  const vpNettoGesamt = single.vpNetto * job.stueckzahl;
  const gewinnGesamt = vpNettoGesamt - gesamt;
  return { ...single, gesamt, stueckkosten, vpNettoGesamt, gewinnGesamt, stueckzahl: job.stueckzahl, ruestkosten };
}

const PRESET_MARGINS = [10, 25, 50, 100, 150, 200, 250, 300];

// ─── Theme ───
const S = {
  bg: "#0B0F14", bgCard: "#131920", bgInput: "#1A2230", border: "#1E2A3A",
  borderFocus: "#3B82F6", text: "#E8ECF1", textMuted: "#7A8BA3", textDim: "#4A5B70",
  accent: "#3B82F6", green: "#10B981", greenDim: "#065F46",
  red: "#EF4444", redDim: "#7F1D1D", amber: "#F59E0B",
};

// ─── Shared Components ───
function Card({ children, style, onClick }: { children: ReactNode; style?: CSSProperties; onClick?: () => void }) {
  return <div onClick={onClick} style={{ background: S.bgCard, borderRadius: 12, border: `1px solid ${S.border}`, padding: 20, transition: "border-color 0.2s", cursor: onClick ? "pointer" : undefined, ...style }}>{children}</div>;
}

function Input({ label, value, onChange, type = "text", suffix, min, max, step, placeholder, required, style: st }: {
  label?: string; value: string | number | null | undefined; onChange: (v: any) => void; type?: string; suffix?: string;
  min?: number; max?: number; step?: number; placeholder?: string; required?: boolean; style?: CSSProperties;
}) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 5, ...st }}>
      {label && <label style={{ fontSize: 12, fontWeight: 500, color: S.textMuted, textTransform: "uppercase", letterSpacing: "0.05em" }}>{label}{required && <span style={{ color: S.red }}> *</span>}</label>}
      <div style={{ position: "relative" }}>
        <input
          type={type} value={value ?? ""} onChange={e => onChange(type === "number" ? (e.target.value === "" ? "" : Number(e.target.value)) : e.target.value)}
          min={min} max={max} step={step} placeholder={placeholder}
          style={{
            width: "100%", padding: "10px 12px", paddingRight: suffix ? 42 : 12,
            background: S.bgInput, border: `1px solid ${S.border}`, borderRadius: 8,
            color: S.text, fontSize: 14, fontFamily: "inherit", outline: "none", transition: "border-color 0.15s",
          }}
          onFocus={e => e.currentTarget.style.borderColor = S.borderFocus}
          onBlur={e => e.currentTarget.style.borderColor = S.border}
        />
        {suffix && <span style={{ position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)", color: S.textDim, fontSize: 13, fontFamily: "'JetBrains Mono', monospace" }}>{suffix}</span>}
      </div>
    </div>
  );
}

function Select({ label, value, onChange, children, required }: {
  label?: string; value: string | number | null | undefined; onChange: (v: string) => void; children: ReactNode; required?: boolean;
}) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
      {label && <label style={{ fontSize: 12, fontWeight: 500, color: S.textMuted, textTransform: "uppercase", letterSpacing: "0.05em" }}>{label}{required && <span style={{ color: S.red }}> *</span>}</label>}
      <select value={String(value ?? "")} onChange={e => onChange(e.target.value)}
        style={{ width: "100%", padding: "10px 12px", background: S.bgInput, border: `1px solid ${S.border}`, borderRadius: 8, color: S.text, fontSize: 14, fontFamily: "inherit", outline: "none", cursor: "pointer" }}>
        {children}
      </select>
    </div>
  );
}

function Btn({ children, onClick, variant = "primary", style: st, disabled }: {
  children: ReactNode; onClick?: () => void; variant?: string; style?: CSSProperties; disabled?: boolean;
}) {
  const styles: Record<string, CSSProperties> = {
    primary: { background: S.accent, color: "#fff", border: "none" },
    secondary: { background: S.bgInput, color: S.text, border: `1px solid ${S.border}` },
    danger: { background: S.redDim, color: S.red, border: `1px solid ${S.red}30` },
    ghost: { background: "transparent", color: S.textMuted, border: "none" },
    success: { background: S.greenDim, color: S.green, border: `1px solid ${S.green}30` },
  };
  return (
    <button onClick={onClick} disabled={disabled}
      style={{ padding: "10px 18px", borderRadius: 8, fontSize: 14, fontWeight: 500, cursor: disabled ? "not-allowed" : "pointer", fontFamily: "inherit", display: "inline-flex", alignItems: "center", gap: 6, transition: "all 0.15s", opacity: disabled ? 0.5 : 1, ...styles[variant], ...st }}>
      {children}
    </button>
  );
}

function SectionTitle({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
      <h2 style={{ fontSize: 22, fontWeight: 700, letterSpacing: "-0.02em" }}>{children}</h2>
      {action}
    </div>
  );
}

function EmptyState({ icon: Ic, title, desc, action }: { icon: (p: IconProps) => React.JSX.Element; title: string; desc: string; action?: ReactNode }) {
  return (
    <div style={{ textAlign: "center", padding: "48px 20px" }}>
      <div style={{ width: 56, height: 56, borderRadius: 16, background: `${S.accent}15`, display: "inline-flex", alignItems: "center", justifyContent: "center", marginBottom: 16 }}>
        <Ic style={{ width: 28, height: 28, color: S.accent }} />
      </div>
      <h3 style={{ fontSize: 18, fontWeight: 600, marginBottom: 6 }}>{title}</h3>
      <p style={{ color: S.textMuted, fontSize: 14, marginBottom: 20, maxWidth: 360, margin: "0 auto 20px" }}>{desc}</p>
      {action}
    </div>
  );
}

function StatCard({ label, value, color }: { label: string; value: string | number; color?: string }) {
  return (
    <Card style={{ flex: "1 1 140px", minWidth: 140 }}>
      <div style={{ fontSize: 11, fontWeight: 500, color: S.textMuted, textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 6 }}>{label}</div>
      <div style={{ fontSize: 22, fontWeight: 700, color: color || S.text, fontFamily: "'JetBrains Mono', monospace", letterSpacing: "-0.02em" }}>{value}</div>
    </Card>
  );
}

// ─── HOME PAGE ───
function HomePage({ jobs, printers, filaments, settings, navigate }: {
  jobs: JobType[]; printers: PrinterType[]; filaments: FilamentType[]; settings: SettingsType; navigate: (p: string, d?: any) => void;
}) {
  const recentJobs = jobs.slice(0, 5);
  const totalRevenue = jobs.reduce((s, j) => {
    const r = calculate(j, printers.find(x => x.id === j.printerId), filaments.find(x => x.id === j.filamentId), settings);
    return s + (r ? r.vpNetto : 0);
  }, 0);
  const totalProfit = jobs.reduce((s, j) => {
    const r = calculate(j, printers.find(x => x.id === j.printerId), filaments.find(x => x.id === j.filamentId), settings);
    return s + (r ? r.gewinnEur : 0);
  }, 0);

  return (
    <div>
      <SectionTitle>Dashboard</SectionTitle>
      {(printers.length === 0 || filaments.length === 0) && (
        <Card style={{ marginBottom: 24 }}>
          <div style={{ display: "flex", alignItems: "flex-start", gap: 12 }}>
            <div style={{ width: 36, height: 36, borderRadius: 10, background: `${S.amber}20`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
              <span style={{ fontSize: 18 }}>⚡</span>
            </div>
            <div>
              <h3 style={{ fontSize: 15, fontWeight: 600, marginBottom: 4 }}>Erste Schritte</h3>
              <p style={{ color: S.textMuted, fontSize: 13, lineHeight: 1.5 }}>
                Um Kalkulationen zu erstellen, lege zuerst{" "}
                {printers.length === 0 && <Btn variant="ghost" onClick={() => navigate("printers")} style={{ padding: "2px 6px", fontSize: 13, color: S.accent }}>einen Drucker</Btn>}
                {printers.length === 0 && filaments.length === 0 && " und "}
                {filaments.length === 0 && <Btn variant="ghost" onClick={() => navigate("filaments")} style={{ padding: "2px 6px", fontSize: 13, color: S.accent }}>ein Filament</Btn>}
                {" "}an.
              </p>
            </div>
          </div>
        </Card>
      )}
      <div style={{ display: "flex", flexWrap: "wrap", gap: 12, marginBottom: 24 }}>
        <StatCard label="Aufträge" value={jobs.length} />
        <StatCard label="Umsatz (netto)" value={fmtEur(totalRevenue)} color={S.accent} />
        <StatCard label="Gewinn" value={fmtEur(totalProfit)} color={totalProfit >= 0 ? S.green : S.red} />
        <StatCard label="Drucker" value={printers.length} />
      </div>
      <div style={{ marginBottom: 24 }}>
        <Btn onClick={() => navigate("calc")} style={{ padding: "14px 28px", fontSize: 15, fontWeight: 600 }}>
          <Icons.Plus style={{ width: 18, height: 18 }} /> Neue Kalkulation
        </Btn>
      </div>
      {recentJobs.length > 0 && (
        <>
          <h3 style={{ fontSize: 15, fontWeight: 600, marginBottom: 12, color: S.textMuted }}>Letzte Kalkulationen</h3>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {recentJobs.map(j => {
              const p = printers.find(x => x.id === j.printerId);
              const f = filaments.find(x => x.id === j.filamentId);
              const r = calculate(j, p, f, settings);
              return (
                <Card key={j.id} style={{ padding: "14px 16px" }} onClick={() => navigate("calc", j)}>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: 14 }}>{j.name || "Ohne Name"}</div>
                      <div style={{ fontSize: 12, color: S.textMuted, marginTop: 2 }}>{p?.name || "?"} · {f?.name || "?"} · {j.filamentGramm}g</div>
                    </div>
                    <div style={{ textAlign: "right" }}>
                      <div style={{ fontWeight: 700, fontSize: 15, fontFamily: "'JetBrains Mono', monospace", color: S.green }}>{r ? fmtEur(r.vpNetto) : "–"}</div>
                      <div style={{ fontSize: 11, color: S.textMuted }}>{r ? fmtPct(r.gewinnPct) + " Gewinn" : ""}</div>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}

// ─── CALC PAGE ───
function CalcPage({ printers, filaments, settings, saveJob, editJob, navigate }: {
  printers: PrinterType[]; filaments: FilamentType[]; settings: SettingsType;
  saveJob: (j: any) => void; editJob: JobType | null; navigate: (p: string, d?: any) => void;
}) {
  const defaultJob = {
    name: "", printerId: printers[0]?.id || "", filamentId: filaments[0]?.id || "",
    filamentGramm: "", druckzeitStunden: "", druckzeitMinuten: "",
    arbeitszeitMinuten: 15, verpackung: null as number | null, zusatzkosten: 0,
    preisMethode: "marge", marge: settings.marge, faktor: 2, zielgewinn: 10,
    stueckzahl: 1, ruestkosten: 0,
  };

  const [job, setJob] = useState<any>(editJob ? { ...defaultJob, ...editJob } : defaultJob);
  const [copied, setCopied] = useState(false);
  const [saved, setSaved] = useState(false);

  const printer = printers.find(p => p.id === job.printerId);
  const filament = filaments.find(f => f.id === job.filamentId);
  const result = useMemo(() => calculate(job, printer, filament, settings), [job, printer, filament, settings]);
  const batch = useMemo(() => (job.stueckzahl > 1 ? calculateBatch(job, printer, filament, settings) : null), [job, printer, filament, settings]);

  const upd = (k: string, v: any) => setJob((prev: any) => ({ ...prev, [k]: v }));
  const canCalc = job.printerId && job.filamentId && Number(job.filamentGramm) > 0 && (Number(job.druckzeitStunden) > 0 || Number(job.druckzeitMinuten) > 0);

  const handleSave = () => { saveJob(job); setSaved(true); setTimeout(() => setSaved(false), 2000); };
  const handleCopy = (text: string) => { navigator.clipboard?.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 1500); };

  if (printers.length === 0 || filaments.length === 0) {
    return (
      <div>
        <SectionTitle>Neue Kalkulation</SectionTitle>
        <EmptyState icon={Icons.Calc} title="Stammdaten fehlen" desc="Bitte lege zuerst mindestens einen Drucker und ein Filament an."
          action={<div style={{ display: "flex", gap: 8, justifyContent: "center", flexWrap: "wrap" }}>
            {printers.length === 0 && <Btn onClick={() => navigate("printers")}><Icons.Plus style={{ width: 16, height: 16 }} /> Drucker anlegen</Btn>}
            {filaments.length === 0 && <Btn onClick={() => navigate("filaments")}><Icons.Plus style={{ width: 16, height: 16 }} /> Filament anlegen</Btn>}
          </div>} />
      </div>
    );
  }

  return (
    <div>
      <SectionTitle>{editJob ? "Kalkulation bearbeiten" : "Neue Kalkulation"}</SectionTitle>
      <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: 20 }}>
        <Card>
          <h3 style={{ fontSize: 14, fontWeight: 600, marginBottom: 16, color: S.textMuted, textTransform: "uppercase", letterSpacing: "0.05em" }}>Auftragsdaten</h3>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 14 }}>
            <Input label="Auftragsname" value={job.name} onChange={(v: string) => upd("name", v)} placeholder="z.B. Handyhülle" style={{ gridColumn: "1 / -1" }} />
            <Select label="Drucker" value={job.printerId} onChange={(v: string) => upd("printerId", v)} required>
              <option value="">Bitte wählen...</option>
              {printers.map(p => <option key={p.id} value={p.id}>{p.name} ({p.watt}W)</option>)}
            </Select>
            <Select label="Filament" value={job.filamentId} onChange={(v: string) => upd("filamentId", v)} required>
              <option value="">Bitte wählen...</option>
              {filaments.map(f => <option key={f.id} value={f.id}>{f.name} – {f.typ} {f.farbe ? `(${f.farbe})` : ""}</option>)}
            </Select>
            <Input label="Filamentverbrauch" value={job.filamentGramm} onChange={(v: number) => upd("filamentGramm", Math.max(0, v))} type="number" suffix="g" min={0} step={1} required />
            <Input label="Druckzeit (Stunden)" value={job.druckzeitStunden} onChange={(v: number) => upd("druckzeitStunden", Math.max(0, v))} type="number" suffix="h" min={0} step={1} required />
            <Input label="Druckzeit (Minuten)" value={job.druckzeitMinuten} onChange={(v: number) => upd("druckzeitMinuten", Math.max(0, Math.min(59, v)))} type="number" suffix="min" min={0} max={59} step={1} />
            <Input label="Arbeitszeit" value={job.arbeitszeitMinuten} onChange={(v: number) => upd("arbeitszeitMinuten", Math.max(0, v))} type="number" suffix="min" min={0} step={1} />
            <Input label="Verpackung" value={job.verpackung ?? ""} onChange={(v: any) => upd("verpackung", v === "" ? null : Math.max(0, Number(v)))} type="number" suffix="€" min={0} step={0.1} placeholder={`Standard: ${settings.verpackung} €`} />
            <Input label="Zusatzkosten" value={job.zusatzkosten} onChange={(v: number) => upd("zusatzkosten", Math.max(0, v))} type="number" suffix="€" min={0} step={0.1} />
          </div>

          <div style={{ marginTop: 20, paddingTop: 16, borderTop: `1px solid ${S.border}` }}>
            <h3 style={{ fontSize: 14, fontWeight: 600, marginBottom: 14, color: S.textMuted, textTransform: "uppercase", letterSpacing: "0.05em" }}>Preisberechnung</h3>
            <div style={{ display: "flex", gap: 6, marginBottom: 14, flexWrap: "wrap" }}>
              {[{ k: "marge", l: "Marge %" }, { k: "faktor", l: "Faktor" }, { k: "zielgewinn", l: "Zielgewinn €" }].map(m => (
                <button key={m.k} onClick={() => upd("preisMethode", m.k)}
                  style={{ padding: "7px 14px", borderRadius: 6, fontSize: 13, fontWeight: 500, cursor: "pointer", border: "none", fontFamily: "inherit",
                    background: job.preisMethode === m.k ? S.accent : S.bgInput, color: job.preisMethode === m.k ? "#fff" : S.textMuted }}>{m.l}</button>
              ))}
            </div>
            {job.preisMethode === "marge" && (
              <div>
                <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 10 }}>
                  {PRESET_MARGINS.map(m => (
                    <button key={m} onClick={() => upd("marge", m)}
                      style={{ padding: "5px 10px", borderRadius: 6, fontSize: 12, cursor: "pointer", border: "none", fontFamily: "'JetBrains Mono', monospace",
                        background: job.marge === m ? S.accent : S.bgInput, color: job.marge === m ? "#fff" : S.textMuted }}>{m}%</button>
                  ))}
                </div>
                <Input label="Marge" value={job.marge} onChange={(v: number) => upd("marge", Math.max(0, Math.min(300, v)))} type="number" suffix="%" min={0} max={300} step={1} />
              </div>
            )}
            {job.preisMethode === "faktor" && <Input label="Faktor" value={job.faktor} onChange={(v: number) => upd("faktor", Math.max(1, v))} type="number" suffix="×" min={1} step={0.1} />}
            {job.preisMethode === "zielgewinn" && <Input label="Zielgewinn" value={job.zielgewinn} onChange={(v: number) => upd("zielgewinn", Math.max(0, v))} type="number" suffix="€" min={0} step={1} />}
          </div>

          <div style={{ marginTop: 16, paddingTop: 16, borderTop: `1px solid ${S.border}` }}>
            <h3 style={{ fontSize: 14, fontWeight: 600, marginBottom: 14, color: S.textMuted, textTransform: "uppercase", letterSpacing: "0.05em" }}>Serie (optional)</h3>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
              <Input label="Stückzahl" value={job.stueckzahl} onChange={(v: number) => upd("stueckzahl", Math.max(1, Math.round(v)))} type="number" min={1} step={1} suffix="Stk." />
              <Input label="Rüstkosten (einmalig)" value={job.ruestkosten} onChange={(v: number) => upd("ruestkosten", Math.max(0, v))} type="number" suffix="€" min={0} step={1} />
            </div>
          </div>
        </Card>

        {canCalc && result ? (
          <Card style={{ background: `linear-gradient(135deg, ${S.bgCard}, #0E1822)` }}>
            <h3 style={{ fontSize: 14, fontWeight: 600, marginBottom: 16, color: S.textMuted, textTransform: "uppercase", letterSpacing: "0.05em" }}>Ergebnis</h3>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {[
                { label: "Materialkosten", val: result.materialkosten },
                { label: "Stromkosten", val: result.stromkosten },
                { label: "Maschinenkosten", val: result.maschinenkosten },
                { label: "Arbeitskosten", val: result.arbeitskosten },
                { label: "Verpackung", val: result.verpackungskosten },
                { label: "Zusatzkosten", val: result.zusatzkosten },
                { label: `Risikozuschlag (${settings.risikozuschlag || 0}%)`, val: result.risiko },
              ].map(r => (
                <div key={r.label} style={{ display: "flex", justifyContent: "space-between", padding: "6px 0", fontSize: 14 }}>
                  <span style={{ color: S.textMuted }}>{r.label}</span>
                  <span style={{ fontFamily: "'JetBrains Mono', monospace", fontWeight: 500 }}>{fmtEur(r.val)}</span>
                </div>
              ))}
              <div style={{ borderTop: `2px solid ${S.border}`, marginTop: 4, paddingTop: 10, display: "flex", justifyContent: "space-between", fontSize: 15, fontWeight: 700 }}>
                <span>Gesamtkosten</span>
                <span style={{ fontFamily: "'JetBrains Mono', monospace" }}>{fmtEur(result.gesamtkosten)}</span>
              </div>

              <div style={{ marginTop: 12, padding: 16, borderRadius: 10, background: `${S.green}10`, border: `1px solid ${S.green}25` }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                  <span style={{ fontSize: 12, fontWeight: 500, color: S.green, textTransform: "uppercase", letterSpacing: "0.06em" }}>Verkaufspreis (netto)</span>
                  <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                    <span style={{ fontSize: 24, fontWeight: 800, fontFamily: "'JetBrains Mono', monospace", color: S.green }}>{fmtEur(result.vpNetto)}</span>
                    <button onClick={() => handleCopy(result.vpNetto.toFixed(2))} title="Kopieren"
                      style={{ background: "none", border: "none", cursor: "pointer", color: S.green, padding: 4 }}>
                      {copied ? <Icons.Check style={{ width: 16, height: 16 }} /> : <Icons.Copy style={{ width: 16, height: 16 }} />}
                    </button>
                  </div>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, color: S.textMuted }}>
                  <span>Brutto (inkl. {settings.mwst}% MwSt)</span>
                  <span style={{ fontFamily: "'JetBrains Mono', monospace", fontWeight: 600 }}>{fmtEur(result.vpBrutto)}</span>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, color: S.textMuted, marginTop: 4 }}>
                  <span>Gewinn</span>
                  <span style={{ fontFamily: "'JetBrains Mono', monospace", fontWeight: 600, color: result.gewinnEur >= 0 ? S.green : S.red }}>
                    {fmtEur(result.gewinnEur)} ({fmtPct(result.gewinnPct)})
                  </span>
                </div>
              </div>

              <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 8, padding: "8px 12px", borderRadius: 8, background: result.lohntSich ? `${S.green}10` : `${S.amber}10`, border: `1px solid ${result.lohntSich ? S.green : S.amber}20` }}>
                <span style={{ fontSize: 16 }}>{result.lohntSich ? "✅" : "⚠️"}</span>
                <span style={{ fontSize: 13, color: result.lohntSich ? S.green : S.amber, fontWeight: 500 }}>
                  {result.lohntSich ? "Lohnt sich" : "Geringe Marge – prüfe Kosten"}
                </span>
              </div>

              {result.roundSuggestions.length > 0 && (
                <div style={{ marginTop: 8 }}>
                  <span style={{ fontSize: 11, color: S.textDim, textTransform: "uppercase", letterSpacing: "0.06em" }}>Preisvorschläge (brutto)</span>
                  <div style={{ display: "flex", gap: 6, marginTop: 6, flexWrap: "wrap" }}>
                    {result.roundSuggestions.map(s => (
                      <button key={s} onClick={() => handleCopy(s.toFixed(2))}
                        style={{ padding: "5px 12px", borderRadius: 6, fontSize: 13, cursor: "pointer", border: `1px solid ${S.border}`, background: S.bgInput, color: S.text, fontFamily: "'JetBrains Mono', monospace" }}>
                        {fmtEur(s)}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {batch && (
                <div style={{ marginTop: 12, padding: 14, borderRadius: 10, background: `${S.accent}08`, border: `1px solid ${S.accent}20` }}>
                  <span style={{ fontSize: 12, fontWeight: 600, color: S.accent, textTransform: "uppercase", letterSpacing: "0.06em" }}>Serie: {batch.stueckzahl} Stück</span>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginTop: 10 }}>
                    {[
                      { l: "Gesamtkosten", v: fmtEur(batch.gesamt) },
                      { l: "Stückkosten", v: fmtEur(batch.stueckkosten) },
                      { l: "Umsatz (netto)", v: fmtEur(batch.vpNettoGesamt) },
                      { l: "Gewinn gesamt", v: fmtEur(batch.gewinnGesamt) },
                    ].map(x => (
                      <div key={x.l}>
                        <div style={{ fontSize: 11, color: S.textMuted }}>{x.l}</div>
                        <div style={{ fontSize: 14, fontWeight: 600, fontFamily: "'JetBrains Mono', monospace" }}>{x.v}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div style={{ display: "flex", gap: 8, marginTop: 16, flexWrap: "wrap" }}>
                <Btn onClick={handleSave} variant="success">
                  {saved ? <><Icons.Check style={{ width: 16, height: 16 }} /> Gespeichert!</> : <><Icons.Check style={{ width: 16, height: 16 }} /> Speichern</>}
                </Btn>
                <Btn onClick={() => handleCopy(`${job.name || "Auftrag"}: VK netto ${result.vpNetto.toFixed(2)} €, brutto ${result.vpBrutto.toFixed(2)} €, Gewinn ${result.gewinnEur.toFixed(2)} €`)} variant="secondary">
                  <Icons.Copy style={{ width: 16, height: 16 }} /> Zusammenfassung
                </Btn>
              </div>
            </div>
          </Card>
        ) : (
          <Card style={{ opacity: 0.6 }}>
            <div style={{ textAlign: "center", padding: "32px 16px", color: S.textMuted }}>
              <Icons.Arrow style={{ width: 32, height: 32, margin: "0 auto 12px", opacity: 0.3, display: "block" }} />
              <p style={{ fontSize: 14 }}>Wähle Drucker, Filament und gib Verbrauch + Zeit ein</p>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}

// ─── PRINTERS PAGE ───
function PrintersPage({ printers, setPrinters }: { printers: PrinterType[]; setPrinters: React.Dispatch<React.SetStateAction<PrinterType[]>> }) {
  const [editing, setEditing] = useState<Partial<PrinterType> | null>(null);
  const empty: Partial<PrinterType> = { name: "", watt: 150, maschinenkostensatz: 0.80, notizen: "" };

  const handleSave = (p: Partial<PrinterType>) => {
    if (!p.name?.trim()) return;
    if (p.id) {
      setPrinters(prev => prev.map(x => x.id === p.id ? p as PrinterType : x));
    } else {
      setPrinters(prev => [...prev, { ...p, id: uid() } as PrinterType]);
    }
    setEditing(null);
  };

  const handleDelete = (id: string) => { setPrinters(prev => prev.filter(x => x.id !== id)); setEditing(null); };

  return (
    <div>
      <SectionTitle action={<Btn onClick={() => setEditing({ ...empty })}><Icons.Plus style={{ width: 16, height: 16 }} /> Neuer Drucker</Btn>}>Drucker</SectionTitle>
      {editing && (
        <Card style={{ marginBottom: 20, borderColor: S.borderFocus }}>
          <h3 style={{ fontSize: 15, fontWeight: 600, marginBottom: 14 }}>{editing.id ? "Drucker bearbeiten" : "Neuer Drucker"}</h3>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 14 }}>
            <Input label="Name" value={editing.name} onChange={(v: string) => setEditing({ ...editing, name: v })} placeholder="z.B. Bambu Lab P1S" required />
            <Input label="Stromverbrauch" value={editing.watt} onChange={(v: number) => setEditing({ ...editing, watt: Math.max(0, v) })} type="number" suffix="W" min={0} />
            <Input label="Maschinenkostensatz" value={editing.maschinenkostensatz} onChange={(v: number) => setEditing({ ...editing, maschinenkostensatz: Math.max(0, v) })} type="number" suffix="€/h" min={0} step={0.1} />
            <Input label="Notizen" value={editing.notizen} onChange={(v: string) => setEditing({ ...editing, notizen: v })} placeholder="optional" />
          </div>
          <div style={{ display: "flex", gap: 8, marginTop: 16 }}>
            <Btn onClick={() => handleSave(editing)} disabled={!editing.name?.trim()}>Speichern</Btn>
            <Btn variant="secondary" onClick={() => setEditing(null)}>Abbrechen</Btn>
            {editing.id && <Btn variant="danger" onClick={() => handleDelete(editing.id!)}><Icons.Trash style={{ width: 14, height: 14 }} /> Löschen</Btn>}
          </div>
        </Card>
      )}
      {printers.length === 0 && !editing ? (
        <EmptyState icon={Icons.Printer} title="Noch keine Drucker" desc="Lege deinen ersten 3D-Drucker an, um Kalkulationen erstellen zu können."
          action={<Btn onClick={() => setEditing({ ...empty })}><Icons.Plus style={{ width: 16, height: 16 }} /> Drucker anlegen</Btn>} />
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 12 }}>
          {printers.map(p => (
            <Card key={p.id} onClick={() => setEditing({ ...p })}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                <div>
                  <div style={{ fontWeight: 600, fontSize: 15 }}>{p.name}</div>
                  <div style={{ fontSize: 13, color: S.textMuted, marginTop: 4 }}>{p.watt}W · {fmtEur(p.maschinenkostensatz)}/h</div>
                  {p.notizen && <div style={{ fontSize: 12, color: S.textDim, marginTop: 4 }}>{p.notizen}</div>}
                </div>
                <Icons.Edit style={{ width: 16, height: 16, color: S.textDim, flexShrink: 0 }} />
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── FILAMENTS PAGE ───
function FilamentsPage({ filaments, setFilaments }: { filaments: FilamentType[]; setFilaments: React.Dispatch<React.SetStateAction<FilamentType[]>> }) {
  const [editing, setEditing] = useState<Partial<FilamentType> | null>(null);
  const empty: Partial<FilamentType> = { name: "", typ: "PLA", hersteller: "", rollenpreis: 24.99, rollengewicht: 1000, farbe: "", notizen: "" };

  const handleSave = (f: Partial<FilamentType>) => {
    if (!f.name?.trim()) return;
    if ((f.rollengewicht || 0) <= 0) { alert("Rollengewicht muss größer als 0 sein!"); return; }
    if (f.id) {
      setFilaments(prev => prev.map(x => x.id === f.id ? f as FilamentType : x));
    } else {
      setFilaments(prev => [...prev, { ...f, id: uid() } as FilamentType]);
    }
    setEditing(null);
  };

  const handleDelete = (id: string) => { setFilaments(prev => prev.filter(x => x.id !== id)); setEditing(null); };

  return (
    <div>
      <SectionTitle action={<Btn onClick={() => setEditing({ ...empty })}><Icons.Plus style={{ width: 16, height: 16 }} /> Neues Filament</Btn>}>Filamente</SectionTitle>
      {editing && (
        <Card style={{ marginBottom: 20, borderColor: S.borderFocus }}>
          <h3 style={{ fontSize: 15, fontWeight: 600, marginBottom: 14 }}>{editing.id ? "Filament bearbeiten" : "Neues Filament"}</h3>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 14 }}>
            <Input label="Name" value={editing.name} onChange={(v: string) => setEditing({ ...editing, name: v })} placeholder="z.B. Bambu PLA Basic" required />
            <Select label="Materialtyp" value={editing.typ} onChange={(v: string) => setEditing({ ...editing, typ: v })}>
              {["PLA", "PETG", "ABS", "ASA", "TPU", "Nylon", "PC", "PVA", "HIPS", "Sonstiges"].map(t => <option key={t} value={t}>{t}</option>)}
            </Select>
            <Input label="Hersteller" value={editing.hersteller} onChange={(v: string) => setEditing({ ...editing, hersteller: v })} placeholder="optional" />
            <Input label="Rollenpreis" value={editing.rollenpreis} onChange={(v: number) => setEditing({ ...editing, rollenpreis: Math.max(0, v) })} type="number" suffix="€" min={0} step={0.01} required />
            <Input label="Rollengewicht" value={editing.rollengewicht} onChange={(v: number) => setEditing({ ...editing, rollengewicht: Math.max(1, v) })} type="number" suffix="g" min={1} required />
            <Input label="Farbe" value={editing.farbe} onChange={(v: string) => setEditing({ ...editing, farbe: v })} placeholder="optional" />
            <Input label="Notizen" value={editing.notizen} onChange={(v: string) => setEditing({ ...editing, notizen: v })} placeholder="optional" />
          </div>
          <div style={{ display: "flex", gap: 8, marginTop: 16 }}>
            <Btn onClick={() => handleSave(editing)} disabled={!editing.name?.trim()}>Speichern</Btn>
            <Btn variant="secondary" onClick={() => setEditing(null)}>Abbrechen</Btn>
            {editing.id && <Btn variant="danger" onClick={() => handleDelete(editing.id!)}><Icons.Trash style={{ width: 14, height: 14 }} /> Löschen</Btn>}
          </div>
        </Card>
      )}
      {filaments.length === 0 && !editing ? (
        <EmptyState icon={Icons.Spool} title="Noch keine Filamente" desc="Lege dein erstes Filament an, um mit der Kalkulation zu beginnen."
          action={<Btn onClick={() => setEditing({ ...empty })}><Icons.Plus style={{ width: 16, height: 16 }} /> Filament anlegen</Btn>} />
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 12 }}>
          {filaments.map(f => (
            <Card key={f.id} onClick={() => setEditing({ ...f })}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                <div>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <span style={{ fontWeight: 600, fontSize: 15 }}>{f.name}</span>
                    <span style={{ padding: "2px 8px", borderRadius: 4, fontSize: 11, fontWeight: 600, background: `${S.accent}20`, color: S.accent }}>{f.typ}</span>
                  </div>
                  <div style={{ fontSize: 13, color: S.textMuted, marginTop: 4 }}>
                    {fmtEur(f.rollenpreis)} / {f.rollengewicht}g{f.hersteller ? ` · ${f.hersteller}` : ""}{f.farbe ? ` · ${f.farbe}` : ""}
                  </div>
                </div>
                <Icons.Edit style={{ width: 16, height: 16, color: S.textDim, flexShrink: 0 }} />
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── SETTINGS PAGE ───
function SettingsPage({ settings, setSettings }: { settings: SettingsType; setSettings: React.Dispatch<React.SetStateAction<SettingsType>> }) {
  const upd = (k: keyof SettingsType, v: number) => setSettings(prev => ({ ...prev, [k]: v }));
  const [saved, setSaved] = useState(false);

  return (
    <div>
      <SectionTitle>Einstellungen</SectionTitle>
      <Card>
        <h3 style={{ fontSize: 14, fontWeight: 600, marginBottom: 16, color: S.textMuted, textTransform: "uppercase", letterSpacing: "0.05em" }}>Allgemeine Kostenparameter</h3>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 14 }}>
          <Input label="Strompreis" value={settings.strompreis} onChange={(v: number) => upd("strompreis", Math.max(0, v))} type="number" suffix="€/kWh" min={0} step={0.01} />
          <Input label="Stundenlohn" value={settings.stundenlohn} onChange={(v: number) => upd("stundenlohn", Math.max(0, v))} type="number" suffix="€/h" min={0} step={0.5} />
          <Input label="Standard-Verpackungskosten" value={settings.verpackung} onChange={(v: number) => upd("verpackung", Math.max(0, v))} type="number" suffix="€" min={0} step={0.1} />
          <Input label="Standard-Marge" value={settings.marge} onChange={(v: number) => upd("marge", Math.max(0, Math.min(300, v)))} type="number" suffix="%" min={0} max={300} step={1} />
          <Input label="Mehrwertsteuer" value={settings.mwst} onChange={(v: number) => upd("mwst", Math.max(0, Math.min(100, v)))} type="number" suffix="%" min={0} max={100} step={1} />
          <Input label="Risikozuschlag" value={settings.risikozuschlag} onChange={(v: number) => upd("risikozuschlag", Math.max(0, Math.min(50, v)))} type="number" suffix="%" min={0} max={50} step={1} />
        </div>
        <div style={{ marginTop: 16 }}>
          <Btn variant="success" onClick={() => { save(KEYS.settings, settings); setSaved(true); setTimeout(() => setSaved(false), 2000); }}>
            {saved ? <><Icons.Check style={{ width: 16, height: 16 }} /> Gespeichert!</> : "Einstellungen speichern"}
          </Btn>
        </div>
      </Card>

      <Card style={{ marginTop: 16 }}>
        <h3 style={{ fontSize: 14, fontWeight: 600, marginBottom: 12, color: S.textMuted, textTransform: "uppercase", letterSpacing: "0.05em" }}>Daten verwalten</h3>
        <p style={{ fontSize: 13, color: S.textMuted, marginBottom: 14 }}>Alle Daten werden im Browser (LocalStorage) gespeichert.</p>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <Btn variant="secondary" onClick={() => {
            const data = { printers: load(KEYS.printers, []), filaments: load(KEYS.filaments, []), settings: load(KEYS.settings, DEFAULT_SETTINGS), jobs: load(KEYS.jobs, []) };
            const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
            const url = URL.createObjectURL(blob);
            const a = document.createElement("a"); a.href = url; a.download = `3d-kalkulator-backup-${new Date().toISOString().slice(0, 10)}.json`; a.click();
            URL.revokeObjectURL(url);
          }}>Backup exportieren</Btn>
          <Btn variant="secondary" onClick={() => {
            const input = document.createElement("input"); input.type = "file"; input.accept = ".json";
            input.onchange = (e: any) => {
              const file = e.target.files[0]; if (!file) return;
              const reader = new FileReader();
              reader.onload = (ev: any) => {
                try {
                  const data = JSON.parse(ev.target.result);
                  if (data.printers) save(KEYS.printers, data.printers);
                  if (data.filaments) save(KEYS.filaments, data.filaments);
                  if (data.settings) save(KEYS.settings, data.settings);
                  if (data.jobs) save(KEYS.jobs, data.jobs);
                  window.location.reload();
                } catch { alert("Ungültige Backup-Datei"); }
              };
              reader.readAsText(file);
            };
            input.click();
          }}>Backup importieren</Btn>
          <Btn variant="danger" onClick={() => {
            if (confirm("Alle Daten löschen? Dieser Vorgang kann nicht rückgängig gemacht werden.")) {
              Object.values(KEYS).forEach(k => localStorage.removeItem(k));
              window.location.reload();
            }
          }}><Icons.Trash style={{ width: 14, height: 14 }} /> Alle Daten löschen</Btn>
        </div>
      </Card>
    </div>
  );
}

// ─── HISTORY PAGE ───
function HistoryPage({ jobs, setJobs, printers, filaments, settings, navigate }: {
  jobs: JobType[]; setJobs: React.Dispatch<React.SetStateAction<JobType[]>>; printers: PrinterType[];
  filaments: FilamentType[]; settings: SettingsType; navigate: (p: string, d?: any) => void;
}) {
  const [search, setSearch] = useState("");
  const filtered = jobs.filter(j => (j.name || "").toLowerCase().includes(search.toLowerCase()));

  const handleDelete = (id: string) => { if (confirm("Kalkulation löschen?")) setJobs(prev => prev.filter(x => x.id !== id)); };
  const handleDuplicate = (job: JobType) => {
    const dup = { ...job, id: uid(), name: `${job.name || "Auftrag"} (Kopie)`, createdAt: new Date().toISOString() };
    setJobs(prev => [dup, ...prev]);
  };

  return (
    <div>
      <SectionTitle>Historie</SectionTitle>
      {jobs.length > 0 && (
        <div style={{ position: "relative", marginBottom: 16 }}>
          <Icons.Search style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", width: 16, height: 16, color: S.textDim }} />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Aufträge suchen..."
            style={{ width: "100%", padding: "10px 12px 10px 36px", background: S.bgInput, border: `1px solid ${S.border}`, borderRadius: 8, color: S.text, fontSize: 14, fontFamily: "inherit", outline: "none" }}
            onFocus={e => e.currentTarget.style.borderColor = S.borderFocus}
            onBlur={e => e.currentTarget.style.borderColor = S.border} />
        </div>
      )}
      {jobs.length === 0 ? (
        <EmptyState icon={Icons.History} title="Noch keine Kalkulationen" desc="Erstelle deine erste Kalkulation und sie erscheint hier."
          action={<Btn onClick={() => navigate("calc")}><Icons.Plus style={{ width: 16, height: 16 }} /> Neue Kalkulation</Btn>} />
      ) : filtered.length === 0 ? (
        <Card><p style={{ textAlign: "center", color: S.textMuted, padding: 20 }}>Keine Ergebnisse für „{search}"</p></Card>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {filtered.map(j => {
            const p = printers.find(x => x.id === j.printerId);
            const f = filaments.find(x => x.id === j.filamentId);
            const r = calculate(j, p, f, settings);
            return (
              <Card key={j.id} style={{ padding: "14px 16px" }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 8 }}>
                  <div style={{ flex: "1 1 200px" }}>
                    <div style={{ fontWeight: 600, fontSize: 14 }}>{j.name || "Ohne Name"}</div>
                    <div style={{ fontSize: 12, color: S.textMuted, marginTop: 2 }}>
                      {p?.name || "?"} · {f?.name || "?"} · {j.filamentGramm}g · {new Date(j.createdAt || "").toLocaleDateString("de-DE")}
                    </div>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                    <div style={{ textAlign: "right" }}>
                      <div style={{ fontWeight: 700, fontSize: 15, fontFamily: "'JetBrains Mono', monospace", color: S.green }}>{r ? fmtEur(r.vpNetto) : "–"}</div>
                      <div style={{ fontSize: 11, color: S.textMuted }}>{r ? `${fmtPct(r.gewinnPct)} Gewinn` : ""}</div>
                    </div>
                    <div style={{ display: "flex", gap: 4 }}>
                      <button onClick={() => navigate("calc", j)} title="Bearbeiten" style={{ background: "none", border: "none", cursor: "pointer", color: S.textMuted, padding: 4 }}><Icons.Edit style={{ width: 16, height: 16 }} /></button>
                      <button onClick={() => handleDuplicate(j)} title="Duplizieren" style={{ background: "none", border: "none", cursor: "pointer", color: S.textMuted, padding: 4 }}><Icons.Dup style={{ width: 16, height: 16 }} /></button>
                      <button onClick={() => handleDelete(j.id)} title="Löschen" style={{ background: "none", border: "none", cursor: "pointer", color: S.red, padding: 4 }}><Icons.Trash style={{ width: 16, height: 16 }} /></button>
                    </div>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ─── MAIN APP ───
export default function App() {
  const [page, setPage] = useState("home");
  const [printers, setPrinters] = useState<PrinterType[]>(() => load(KEYS.printers, []));
  const [filaments, setFilaments] = useState<FilamentType[]>(() => load(KEYS.filaments, []));
  const [settings, setSettings] = useState<SettingsType>(() => load(KEYS.settings, DEFAULT_SETTINGS));
  const [jobs, setJobs] = useState<JobType[]>(() => load(KEYS.jobs, []));
  const [editJob, setEditJob] = useState<JobType | null>(null);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [isDesktop, setIsDesktop] = useState(typeof window !== "undefined" && window.innerWidth >= 768);

  useEffect(() => { save(KEYS.printers, printers); }, [printers]);
  useEffect(() => { save(KEYS.filaments, filaments); }, [filaments]);
  useEffect(() => { save(KEYS.settings, settings); }, [settings]);
  useEffect(() => { save(KEYS.jobs, jobs); }, [jobs]);
  useEffect(() => {
    const handler = () => setIsDesktop(window.innerWidth >= 768);
    window.addEventListener("resize", handler);
    return () => window.removeEventListener("resize", handler);
  }, []);

  const navigate = (p: string, data?: any) => { setPage(p); setEditJob(data || null); setMobileMenu(false); };

  const saveJob = (job: any) => {
    const existing = jobs.findIndex(j => j.id === job.id);
    if (existing >= 0) {
      const updated = [...jobs];
      updated[existing] = { ...job, updatedAt: new Date().toISOString() };
      setJobs(updated);
    } else {
      setJobs([{ ...job, id: uid(), createdAt: new Date().toISOString() }, ...jobs]);
    }
  };

  const navItems = [
    { id: "home", label: "Dashboard", icon: Icons.Home },
    { id: "calc", label: "Kalkulation", icon: Icons.Calc },
    { id: "printers", label: "Drucker", icon: Icons.Printer },
    { id: "filaments", label: "Filamente", icon: Icons.Spool },
    { id: "history", label: "Historie", icon: Icons.History },
    { id: "settings", label: "Einstellungen", icon: Icons.Settings },
  ];

  return (
    <div style={{ background: S.bg, color: S.text, minHeight: "100vh", fontFamily: "'DM Sans', 'Segoe UI', system-ui, sans-serif", display: "flex", flexDirection: "column" }}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;0,9..40,600;0,9..40,700;1,9..40,400&family=JetBrains+Mono:wght@400;500&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        input[type=number]::-webkit-inner-spin-button, input[type=number]::-webkit-outer-spin-button { -webkit-appearance: none; }
        input[type=number] { -moz-appearance: textfield; }
        ::-webkit-scrollbar { width: 6px; } ::-webkit-scrollbar-track { background: ${S.bg}; } ::-webkit-scrollbar-thumb { background: ${S.border}; border-radius: 3px; }
        @keyframes fadeIn { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }
        .fade-in { animation: fadeIn 0.3s ease-out; }
      `}</style>

      {/* Top Bar */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "12px 16px", borderBottom: `1px solid ${S.border}`, background: S.bgCard, position: "sticky", top: 0, zIndex: 100 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ width: 32, height: 32, borderRadius: 8, background: `linear-gradient(135deg, ${S.accent}, #8B5CF6)`, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Icons.Printer style={{ width: 18, height: 18, color: "#fff" }} />
          </div>
          <span style={{ fontWeight: 700, fontSize: 16, letterSpacing: "-0.02em" }}>3D Kalkulator</span>
        </div>
        {!isDesktop && (
          <button onClick={() => setMobileMenu(!mobileMenu)} style={{ background: "none", border: "none", color: S.text, cursor: "pointer", padding: 4 }}>
            {mobileMenu ? <Icons.X style={{ width: 24, height: 24 }} /> : <Icons.Menu style={{ width: 24, height: 24 }} />}
          </button>
        )}
      </div>

      <div style={{ display: "flex", flex: 1, position: "relative" }}>
        {/* Sidebar */}
        {(isDesktop || mobileMenu) && (
          <nav style={{
            width: isDesktop ? 220 : "100%",
            position: isDesktop ? "relative" : "fixed",
            top: isDesktop ? 0 : 57, left: 0, bottom: 0,
            background: S.bgCard, borderRight: `1px solid ${S.border}`, zIndex: 90,
            overflowY: "auto",
          }}>
            <div style={{ padding: "16px 12px", display: "flex", flexDirection: "column", gap: 4 }}>
              {navItems.map(n => {
                const active = page === n.id;
                return (
                  <button key={n.id} onClick={() => navigate(n.id)}
                    style={{
                      display: "flex", alignItems: "center", gap: 10, padding: "10px 12px", borderRadius: 8,
                      border: "none", cursor: "pointer", width: "100%", textAlign: "left",
                      background: active ? `${S.accent}18` : "transparent",
                      color: active ? S.accent : S.textMuted,
                      fontWeight: active ? 600 : 400, fontSize: 14, fontFamily: "inherit",
                      transition: "all 0.15s",
                    }}>
                    <n.icon style={{ width: 18, height: 18, flexShrink: 0 }} />
                    {n.label}
                  </button>
                );
              })}
            </div>
          </nav>
        )}

        {/* Main Content */}
        <main style={{ flex: 1, padding: "24px 16px", maxWidth: 1100, margin: "0 auto", width: "100%" }} className="fade-in">
          {page === "home" && <HomePage jobs={jobs} printers={printers} filaments={filaments} settings={settings} navigate={navigate} />}
          {page === "calc" && <CalcPage printers={printers} filaments={filaments} settings={settings} saveJob={saveJob} editJob={editJob} navigate={navigate} />}
          {page === "printers" && <PrintersPage printers={printers} setPrinters={setPrinters} />}
          {page === "filaments" && <FilamentsPage filaments={filaments} setFilaments={setFilaments} />}
          {page === "history" && <HistoryPage jobs={jobs} setJobs={setJobs} printers={printers} filaments={filaments} settings={settings} navigate={navigate} />}
          {page === "settings" && <SettingsPage settings={settings} setSettings={setSettings} />}
        </main>
      </div>
    </div>
  );
}
