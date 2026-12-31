import { Link } from 'react-router-dom';
import {
  Camera,
  FileSearch,
  Scale,
  FileText,
  ShieldCheck,
  ShoppingBag,
  ArrowRight,
  CheckCircle2,
} from 'lucide-react';

const CAPABILITIES = [
  {
    icon: Camera,
    title: 'Multi-Angle Label Capture',
    desc: 'Upload front, back, side, and supplementary packaging images with rotation, size/type validation, and unique Inspection IDs.',
  },
  {
    icon: FileSearch,
    title: 'OpenCV + Tesseract OCR',
    desc: 'Preprocesses skewed or low-contrast packaging labels and extracts MRP, net quantity, manufacturer, origin, dates, and consumer care with per-field confidence.',
  },
  {
    icon: Scale,
    title: 'Configurable Legal Metrology Engine',
    desc: 'Deterministic validation against database-managed Legal Metrology (Packaged Commodities) Rules, 2011—with human verification before finalization.',
  },
  {
    icon: FileText,
    title: 'Digital PDF Inspection Reports',
    desc: 'Generates signed-ready Apache PDFBox reports containing declarations, rule-wise pass/fail findings, evidence images, and inspector remarks.',
  },
];

const STEPS = [
  { step: '01', title: 'Scan & Upload', desc: 'Capture front, back, and side packaging panels under a tracked Inspection ID.' },
  { step: '02', title: 'OCR Extraction', desc: 'Extract structured declarations with confidence scores and flag uncertain text.' },
  { step: '03', title: 'Human Verification', desc: 'Inspectors review and correct OCR fields before legal rule evaluation.' },
  { step: '04', title: 'Rule Validation & PDF', desc: 'Evaluate configurable Rules 2011 checks and export an evidence-backed PDF report.' },
];

export default function LandingPage() {
  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden bg-navy-900 py-16 text-white sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full border border-teal-500/30 bg-teal-500/10 px-3.5 py-1 text-xs font-semibold text-teal-300">
                <ShieldCheck className="h-3.5 w-3.5" />
                Smart India Hackathon 2026 • Problem Statement SIH26034
              </div>
              <h1 className="mt-5 text-3xl font-bold tracking-tight text-white sm:text-5xl">
                AI-Assisted Legal Metrology Compliance &amp; Inspection Platform
              </h1>
              <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
                METRALENS empowers Legal Metrology inspectors to scan packaged commodities, verify OCR-extracted mandatory declarations, evaluate configurable Rules 2011 checks, and generate digital inspection reports—while giving consumers transparent packaging &amp; ingredient clarity.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <Link to="/login" className="gov-btn-teal px-6 py-3 text-base">
                  Inspector &amp; Admin Portal
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/register"
                  className="inline-flex items-center gap-2 rounded-lg border border-slate-600 bg-navy-800 px-6 py-3 text-base font-semibold text-white transition hover:bg-slate-700"
                >
                  <ShoppingBag className="h-4 w-4 text-teal-300" />
                  Consumer Scanner Access
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-slate-700 bg-navy-800/90 p-6 shadow-xl">
                <div className="flex items-center justify-between border-b border-slate-700 pb-4">
                  <span className="font-mono text-xs text-slate-400">REGULATORY ENGINE</span>
                  <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-xs font-semibold text-emerald-300">
                    Human-Verified Workflow
                  </span>
                </div>
                <ul className="mt-5 space-y-3.5 text-sm text-slate-200">
                  {[
                    'Mandatory Declarations: MRP, Net Quantity, Manufacturer/Packer/Importer',
                    'Low-Confidence OCR Flagged Automatically as NEEDS_REVIEW',
                    'Dynamic Admin-Managed Rule Catalog (No Hardcoded Legal Verdicts)',
                    'Apache PDFBox Reports with Image Evidence & Inspector Remarks',
                    'Dedicated Consumer View Separating Compliance vs Ingredient Info',
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand-teal" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Capabilities */}
      <section id="capabilities" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-wider text-brand-teal">Platform Modules</p>
          <h2 className="mt-2 text-2xl font-bold text-slate-900 sm:text-3xl">
            Built for Regulatory Precision and Field Usability
          </h2>
        </div>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {CAPABILITIES.map((cap) => {
            const Icon = cap.icon;
            return (
              <div key={cap.title} className="gov-card p-6">
                <div className="inline-flex rounded-xl bg-sky-50 p-3 text-brand-blue">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-base font-semibold text-slate-900">{cap.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{cap.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Workflow */}
      <section id="workflow" className="border-t border-slate-200 bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-brand-blue">Inspection Lifecycle</p>
            <h2 className="mt-2 text-2xl font-bold text-slate-900 sm:text-3xl">
              From Label Image to Verified Compliance Report
            </h2>
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((s) => (
              <div key={s.step} className="rounded-xl border border-slate-200 bg-slate-50 p-5">
                <span className="font-mono text-sm font-bold text-brand-teal">STEP {s.step}</span>
                <h3 className="mt-2 text-base font-semibold text-slate-900">{s.title}</h3>
                <p className="mt-1.5 text-sm text-slate-600">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-slate-50 py-8">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 text-xs text-slate-500 sm:px-6 lg:px-8">
          <span>METRALENS • Smart India Hackathon 2026 (SIH26034)</span>
          <span>Legal Metrology (Packaged Commodities) Rules, 2011 Compliance System</span>
        </div>
      </footer>
    </div>
  );
}
