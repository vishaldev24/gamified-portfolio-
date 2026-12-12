import React from 'react';
import { X, ExternalLink, Copy } from 'lucide-react';
import {
  DecisionRow,
  EdgeCaseItem,
  MetroStationData,
  PORTFOLIO_DATA,
  ProjectData,
} from '../data/portfolioData';
import { InteractableItem } from '../three/models';

interface PortfolioModalProps {
  item: InteractableItem | null;
  onClose: () => void;
  onToast: (msg: string) => void;
}

export const PortfolioModal: React.FC<PortfolioModalProps> = ({
  item,
  onClose,
  onToast,
}) => {
  if (!item) return null;

  const owner = PORTFOLIO_DATA.owner;

  const copyEmail = () => {
    navigator.clipboard?.writeText(owner.email);
    onToast(`Email copied: ${owner.email}`);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#06080d]/85 p-4 md:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="inspector-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-3xl max-h-[88vh] overflow-y-auto rounded-2xl border border-amber-500/30 bg-[#121620] p-6 md:p-7 text-slate-100 shadow-2xl">
        <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-4">
          <div className="space-y-1.5">
            <p className="font-mono-tabular text-xs font-semibold tracking-wider text-amber-400">
              {item.kicker}
            </p>
            <h2
              id="inspector-title"
              className="font-display text-2xl font-bold tracking-tight text-white"
            >
              {item.title}
            </h2>
            {item.subtitle && (
              <p className="text-sm text-slate-300">{item.subtitle}</p>
            )}
            {item.conceptLabel && (
              <p className="font-mono-tabular text-xs text-sky-300 pt-1">
                {item.conceptLabel}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close details"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-slate-200 hover:bg-red-500/20 hover:border-red-400/50 transition-colors cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-5 space-y-5 text-sm leading-relaxed text-slate-200">
          {item.type === 'decisions' && (
            <>
              <p className="text-slate-300">
                Documented design decisions across Repairo, Aurakshan, and Tarang—capturing options weighed, final selection, rationale, and residual risk.
              </p>
              <div className="overflow-x-auto rounded-xl border border-white/10">
                <table className="w-full border-collapse text-left text-xs md:text-sm">
                  <thead>
                    <tr className="bg-amber-500/15 text-amber-200 font-mono-tabular">
                      <th className="p-3 border-b border-white/10">Decision</th>
                      <th className="p-3 border-b border-white/10">Options</th>
                      <th className="p-3 border-b border-white/10">Chosen</th>
                      <th className="p-3 border-b border-white/10">Why</th>
                      <th className="p-3 border-b border-white/10">Risk</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(item.data as DecisionRow[]).map((d, idx) => (
                      <tr key={idx} className="border-b border-white/5 align-top">
                        <td className="p-3 font-semibold text-white min-w-[140px]">
                          {d.project}
                          <div className="mt-0.5 font-normal text-slate-400">
                            {d.decision}
                          </div>
                        </td>
                        <td className="p-3 text-slate-300">{d.options}</td>
                        <td className="p-3 font-medium text-emerald-300">
                          {d.chosen}
                        </td>
                        <td className="p-3 text-slate-300">{d.why}</td>
                        <td className="p-3 text-slate-400">{d.risk}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}

          {item.type === 'edgecases' && (
            <>
              <p className="text-slate-300">
                Quality-first engineering discipline applied to product design: every user flow, edge case, and error state is checked and documented prior to handoff.
              </p>
              <div className="divide-y divide-white/10 rounded-xl border border-white/10 bg-white/[0.02]">
                {(item.data as EdgeCaseItem[]).map((ec, i) => (
                  <div key={i} className="p-4 space-y-1">
                    <div className="font-semibold text-white">{ec.area}</div>
                    <div className="font-mono-tabular text-xs text-amber-300">
                      {ec.screens}
                    </div>
                    <p className="text-slate-300">{ec.detail}</p>
                  </div>
                ))}
              </div>
            </>
          )}

          {item.type === 'skills' && (
            <>
              <p className="text-slate-300">
                {PORTFOLIO_DATA.harborObservatory.description}
              </p>
              <div className="divide-y divide-white/10 rounded-xl border border-white/10 bg-white/[0.02]">
                {PORTFOLIO_DATA.harborObservatory.groups.map((g, i) => (
                  <div key={i} className="p-3.5">
                    <div className="font-semibold text-amber-300">{g.title}</div>
                    <div className="text-slate-200 mt-0.5">{g.detail}</div>
                  </div>
                ))}
              </div>
              <div className="pt-2">
                <h3 className="font-mono-tabular text-xs font-bold tracking-wider text-amber-400 mb-2">
                  Certifications & Quality Recognition
                </h3>
                <div className="divide-y divide-white/10 rounded-xl border border-white/10 bg-white/[0.02]">
                  {PORTFOLIO_DATA.harborObservatory.certifications.map((c, i) => (
                    <div
                      key={i}
                      className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 p-3.5"
                    >
                      <span className="font-medium text-white">{c.title}</span>
                      <span className="font-mono-tabular text-xs text-slate-400">
                        {c.detail}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}

          {item.type === 'project' && (
            <>
              {(() => {
                const proj = item.data as ProjectData;
                return (
                  <>
                    <p className="text-slate-200">{proj.description}</p>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      {proj.stats.map((s, i) => (
                        <div
                          key={i}
                          className="rounded-xl border border-white/10 bg-white/[0.03] p-3"
                        >
                          <div className="font-display font-mono-tabular text-lg font-bold text-amber-300">
                            {s.value}
                          </div>
                          <div className="text-xs text-slate-400 mt-0.5">
                            {s.label}
                          </div>
                        </div>
                      ))}
                    </div>
                    <p className="text-xs text-slate-300">
                      <span className="font-semibold text-white">Tools & Craft: </span>
                      {proj.tools.join(' · ')}
                    </p>
                    <div className="flex flex-wrap gap-3 pt-1">
                      {proj.links.map((lk, i) => (
                        <a
                          key={i}
                          href={lk.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors whitespace-nowrap ${
                            i === 0
                              ? 'bg-amber-500 text-slate-950 hover:bg-amber-400'
                              : 'border border-white/20 bg-white/5 text-white hover:bg-white/10'
                          }`}
                        >
                          {lk.label}
                          <ExternalLink className="h-4 w-4" />
                        </a>
                      ))}
                    </div>
                  </>
                );
              })()}
            </>
          )}

          {item.type === 'metro' && (
            <>
              {(() => {
                const st = item.data as MetroStationData;
                return (
                  <>
                    <p className="text-slate-200">{st.description}</p>
                    <div className="divide-y divide-white/10 rounded-xl border border-white/10 bg-white/[0.02]">
                      {st.highlights.map((h, i) => (
                        <div key={i} className="p-4 space-y-1">
                          <div className="font-semibold text-white">{h.title}</div>
                          <p className="text-slate-300">{h.detail}</p>
                        </div>
                      ))}
                    </div>
                    <p className="font-mono-tabular text-xs text-amber-300">
                      {st.tags.join(' · ')}
                    </p>
                  </>
                );
              })()}
            </>
          )}

          {(item.type === 'about' || item.type === 'contact') && (
            <>
              <p className="text-slate-200">{owner.bio}</p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {owner.metrics.map((m, i) => (
                  <div
                    key={i}
                    className="rounded-xl border border-white/10 bg-white/[0.03] p-3"
                  >
                    <div className="font-display font-mono-tabular text-lg font-bold text-amber-300">
                      {m.value}
                    </div>
                    <div className="text-xs text-slate-400 mt-0.5">{m.label}</div>
                  </div>
                ))}
              </div>
              <p className="text-xs text-slate-300">
                <span className="font-semibold text-white">Location: </span>
                {owner.location}
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <a
                  href={`mailto:${owner.email}`}
                  className="inline-flex items-center gap-2 rounded-xl bg-amber-500 px-4 py-2.5 text-sm font-semibold text-slate-950 hover:bg-amber-400 transition-colors whitespace-nowrap"
                >
                  Email {owner.email}
                  <ExternalLink className="h-4 w-4" />
                </a>
                <button
                  type="button"
                  onClick={copyEmail}
                  className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/5 px-4 py-2.5 text-sm font-semibold text-white hover:bg-white/10 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Copy className="h-4 w-4" />
                  Copy Email
                </button>
                <a
                  href={owner.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/5 px-4 py-2.5 text-sm font-semibold text-white hover:bg-white/10 transition-colors whitespace-nowrap"
                >
                  LinkedIn
                  <ExternalLink className="h-4 w-4" />
                </a>
                {owner.resumeUrl ? (
                  <a
                    href={owner.resumeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/5 px-4 py-2.5 text-sm font-semibold text-white hover:bg-white/10 transition-colors whitespace-nowrap"
                  >
                    Resume PDF
                    <ExternalLink className="h-4 w-4" />
                  </a>
                ) : (
                  <span className="text-xs text-slate-400">
                    Resume PDF: add link in portfolioData.ts
                  </span>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
