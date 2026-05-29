/**
 * components/MetricCard.tsx
 *
 * GA4-style metric card showing a big number, label, and optional change indicator.
 * Supports segment comparison mode: pass compareValue to show A vs B with % diff badge.
 */

import React from "react";
import { GA4_COLORS, GA4_STYLES } from "../styles/ga4Theme";

export const COLOR_A = "#1a73e8";   // segment A — blue
export const COLOR_B = "#e03e2d";   // segment B — coral/red

interface MetricCardProps {
  label:         string;
  value:         string | number;
  change?:       number | null;   // percentage change (positive = good)
  suffix?:       string;          // e.g. "%", "ms", "s"
  loading?:      boolean;
  invertChange?: boolean;         // true = lower is better (e.g. bounce rate)
  subtitle?:     string;          // small text below the value
  // ── Comparison mode ──────────────────────────────────────────────────────────
  compareValue?:    string | number | null;  // value for segment B
  compareLabel?:    string;                  // label for segment A (e.g. "Mobile")
  compareLabelB?:   string;                  // label for segment B (e.g. "Desktop")
}

export function MetricCard({
  label, value, change, suffix, loading, invertChange, subtitle,
  compareValue, compareLabel, compareLabelB,
}: MetricCardProps) {
  const isPositive = invertChange ? (change ?? 0) < 0 : (change ?? 0) >= 0;
  const isCompare = compareValue !== undefined && compareValue !== null;

  // Compute % diff between B and A when in comparison mode
  const pctDiff = isCompare ? (() => {
    const a = typeof value === "string" ? parseFloat(value) : value;
    const b = typeof compareValue === "string" ? parseFloat(compareValue as string) : (compareValue as number);
    if (!a || isNaN(a) || isNaN(b)) return null;
    return ((b - a) / Math.abs(a)) * 100;
  })() : null;

  return (
    <div style={GA4_STYLES.metricCard}>
      <div style={GA4_STYLES.metricLabel}>{label}</div>

      {isCompare ? (
        /* ── Comparison layout ──────────────────────────────────────────── */
        <div>
          {/* A / B values side by side */}
          <div style={{ display: "flex", alignItems: "baseline", gap: 6, flexWrap: "wrap", opacity: loading ? 0.4 : 1, transition: "opacity 0.2s" }}>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start" }}>
              {compareLabel && (
                <span style={{ fontSize: 10, color: COLOR_A, fontWeight: 600, letterSpacing: "0.4px", marginBottom: 1 }}>
                  {compareLabel}
                </span>
              )}
              <span style={{ fontSize: 22, fontWeight: 500, color: COLOR_A, lineHeight: 1 }}>
                {loading ? "—" : formatVal(value, suffix)}
              </span>
            </div>
            <span style={{ fontSize: 16, color: GA4_COLORS.textTertiary, alignSelf: "center" }}>/</span>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start" }}>
              {compareLabelB && (
                <span style={{ fontSize: 10, color: COLOR_B, fontWeight: 600, letterSpacing: "0.4px", marginBottom: 1 }}>
                  {compareLabelB}
                </span>
              )}
              <span style={{ fontSize: 22, fontWeight: 500, color: COLOR_B, lineHeight: 1 }}>
                {loading ? "—" : formatVal(compareValue!, suffix)}
              </span>
            </div>
            {/* % diff badge */}
            {pctDiff !== null && !loading && (
              <span style={{
                fontSize: 11, fontWeight: 600, padding: "2px 7px",
                borderRadius: 10, alignSelf: "center",
                background: pctDiff >= 0 ? (invertChange ? "#fce8e6" : "#e6f4ea") : (invertChange ? "#e6f4ea" : "#fce8e6"),
                color:      pctDiff >= 0 ? (invertChange ? "#c0392b" : "#2d7a3a") : (invertChange ? "#2d7a3a" : "#c0392b"),
              }}>
                {pctDiff >= 0 ? "+" : ""}{pctDiff.toFixed(1)}%
              </span>
            )}
          </div>
        </div>
      ) : (
        /* ── Standard layout ────────────────────────────────────────────── */
        <>
          <div style={{ ...GA4_STYLES.metricValue, opacity: loading ? 0.4 : 1, transition: "opacity 0.2s" }}>
            {loading ? "—" : (
              <>
                {typeof value === "number" ? formatNumber(value) : value}
                {suffix && <span style={{ fontSize: 16, color: GA4_COLORS.textSecondary, marginLeft: 2 }}>{suffix}</span>}
              </>
            )}
          </div>
          {change !== undefined && change !== null && !loading && (
            <div style={isPositive ? GA4_STYLES.changePositive : GA4_STYLES.changeNegative}>
              {change >= 0 ? "▲" : "▼"} {Math.abs(change).toFixed(1)}%
            </div>
          )}
          {subtitle && !loading && (
            <div style={{ fontSize: 10, color: GA4_COLORS.textTertiary, marginTop: 2 }}>{subtitle}</div>
          )}
        </>
      )}
    </div>
  );
}

// ── Helpers ───────────────────────────────────────────────────────────────────

function formatVal(v: string | number, suffix?: string): string {
  const formatted = typeof v === "number" ? formatNumber(v) : v;
  return suffix ? `${formatted}${suffix}` : formatted;
}

function formatNumber(n: number): string {
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(1) + "M";
  if (n >= 1_000)     return (n / 1_000).toFixed(1) + "K";
  if (Number.isInteger(n)) return n.toLocaleString();
  return n.toFixed(1);
}
