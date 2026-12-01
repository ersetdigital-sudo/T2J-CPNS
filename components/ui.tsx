import type { ReactNode, ButtonHTMLAttributes, InputHTMLAttributes, TextareaHTMLAttributes, SelectHTMLAttributes } from "react";
import { cn } from "@/lib/format";

/* ---------- Card ---------- */
export function Card({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cn("bg-white rounded-2xl shadow-sm", className)}>{children}</div>;
}

export function CardHeader({ title, subtitle, action }: { title: ReactNode; subtitle?: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4 mb-4">
      <div>
        <h2 className="hd font-bold text-lg">{title}</h2>
        {subtitle ? <p className="text-sm text-slate-500">{subtitle}</p> : null}
      </div>
      {action}
    </div>
  );
}

/* ---------- Button ---------- */
type Variant = "primary" | "accent" | "outline" | "ghost" | "danger";

const VARIANTS: Record<Variant, string> = {
  primary: "bg-[#1E4FD8] text-white hover:brightness-110",
  accent: "bg-[#FFB020] text-[#0B1530] hover:brightness-105",
  outline: "border-2 border-[#0B1530] text-[#0B1530] hover:bg-[#0B1530] hover:text-white",
  ghost: "border border-slate-200 text-slate-700 hover:bg-slate-50",
  danger: "bg-[#E5484D] text-white hover:brightness-110",
};

export function Button({
  variant = "primary",
  className,
  children,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }) {
  return (
    <button
      {...props}
      className={cn(
        "hd inline-flex items-center justify-center gap-2 rounded-xl px-5 py-2.5 font-bold text-sm transition disabled:opacity-50 disabled:cursor-not-allowed",
        VARIANTS[variant],
        className,
      )}
    >
      {children}
    </button>
  );
}

/* ---------- Form ---------- */
export function Label({
  children,
  className,
  ...props
}: { children: ReactNode; className?: string } & React.LabelHTMLAttributes<HTMLLabelElement>) {
  return (
    <label {...props} className={cn("block text-xs font-semibold text-slate-500", className)}>
      {children}
    </label>
  );
}

export function Input({ className, ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={cn("inp mt-1", className)} />;
}

export function Textarea({ className, ...props }: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea {...props} className={cn("inp mt-1", className)} />;
}

export function Select({ className, children, ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select {...props} className={cn("inp mt-1", className)}>
      {children}
    </select>
  );
}

/* ---------- Badge ---------- */
type Tone = "blue" | "green" | "amber" | "red" | "slate";
const TONES: Record<Tone, string> = {
  blue: "bg-[#EEF3FF] text-[#1E4FD8]",
  green: "bg-emerald-50 text-emerald-600",
  amber: "bg-[#FFF7E6] text-[#B47800]",
  red: "bg-red-50 text-red-600",
  slate: "bg-slate-100 text-slate-600",
};

export function Badge({ tone = "slate", children }: { tone?: Tone; children: ReactNode }) {
  return (
    <span className={cn("text-xs font-semibold px-2.5 py-1 rounded-full", TONES[tone])}>
      {children}
    </span>
  );
}

/* ---------- States ---------- */
export function EmptyState({ title, hint }: { title: string; hint?: string }) {
  return (
    <div className="text-center py-14 px-4">
      <p className="hd font-bold text-slate-700">{title}</p>
      {hint ? <p className="text-sm text-slate-400 mt-1">{hint}</p> : null}
    </div>
  );
}

export function Spinner({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "inline-block h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent",
        className,
      )}
    />
  );
}

export function StatCard({ label, value, hint, tone = "blue" }: { label: string; value: ReactNode; hint?: string; tone?: Tone }) {
  return (
    <Card className="p-5">
      <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">{label}</p>
      <p className="hd font-extrabold text-3xl mt-1">{value}</p>
      {hint ? (
        <p className="text-xs mt-1">
          <span className={cn("px-2 py-0.5 rounded-full font-semibold", TONES[tone])}>{hint}</span>
        </p>
      ) : null}
    </Card>
  );
}

/* ---------- Progress ---------- */
export function ProgressBar({ value, total, tone = "blue" }: { value: number; total: number; tone?: Tone }) {
  const pct = total ? Math.min(100, Math.round((value / total) * 100)) : 0;
  const color = tone === "green" ? "#16A34A" : tone === "amber" ? "#FFB020" : "#1E4FD8";
  return (
    <div className="bar">
      <i style={{ width: `${pct}%`, background: color }} />
    </div>
  );
}