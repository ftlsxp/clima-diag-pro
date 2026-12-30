import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Calculator,
  CheckCircle2,
  ClipboardPlus,
  Compass,
  FileText,
  RotateCcw,
} from 'lucide-react';
import { CARDS_BY_ID } from '../../data/cards';
import { TRIAGE_NODES } from '../../data/triageTree';
import type { CalculatorKind, DiagnosticCard, TriageResult } from '../../types/hvac';

interface TriageWizardProps {
  onOpenCard: (card: DiagnosticCard) => void;
  onOpenCalculator: (calc: CalculatorKind) => void;
  onSendTriageToReport: (result: TriageResult) => void;
}

interface HistoryStep {
  nodeId: string;
  chosenLabel: string;
}

export const TriageWizard: React.FC<TriageWizardProps> = ({
  onOpenCard,
  onOpenCalculator,
  onSendTriageToReport,
}) => {
  const [currentNodeId, setCurrentNodeId] = useState<string>('root');
  const [history, setHistory] = useState<HistoryStep[]>([]);
  const [result, setResult] = useState<TriageResult | null>(null);
  const [sent, setSent] = useState(false);

  const currentNode = TRIAGE_NODES[currentNodeId];

  const handleChoose = (label: string, nextNodeId?: string, finalResult?: TriageResult) => {
    setHistory((prev) => [...prev, { nodeId: currentNodeId, chosenLabel: label }]);
    if (finalResult) {
      setResult(finalResult);
      return;
    }
    if (nextNodeId && TRIAGE_NODES[nextNodeId]) {
      setCurrentNodeId(nextNodeId);
    }
  };

  const handleBack = () => {
    if (result) {
      setResult(null);
      const last = history[history.length - 1];
      if (last) setCurrentNodeId(last.nodeId);
      setHistory((prev) => prev.slice(0, -1));
      return;
    }
    if (history.length === 0) return;
    const last = history[history.length - 1];
    setCurrentNodeId(last.nodeId);
    setHistory((prev) => prev.slice(0, -1));
  };

  const handleReset = () => {
    setCurrentNodeId('root');
    setHistory([]);
    setResult(null);
    setSent(false);
  };

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900/80">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900 dark:text-white">
              <Compass className="h-5 w-5 text-cyan-500" />
              Triagem Guiada de Campo
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Responda objetivamente para isolar a causa raiz e abrir as fichas e calculadoras exatas.
            </p>
          </div>
          <div className="flex items-center gap-2">
            {history.length > 0 && (
              <button
                type="button"
                onClick={handleBack}
                className="inline-flex items-center gap-1 rounded-xl border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Voltar
              </button>
            )}
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1 rounded-xl border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reiniciar
            </button>
          </div>
        </div>

        {history.length > 0 && (
          <div className="mt-3 flex flex-wrap items-center gap-1.5 border-t border-slate-100 pt-3 text-[11px] dark:border-slate-800">
            <span className="font-semibold text-slate-400">Trilha:</span>
            {history.map((h, i) => (
              <span
                key={`${h.nodeId}-${i}`}
                className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-0.5 font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-300"
              >
                {h.chosenLabel}
              </span>
            ))}
          </div>
        )}
      </div>

      {!result && currentNode && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900/90">
          <div className="text-[11px] font-bold uppercase tracking-wider text-cyan-600 dark:text-cyan-400">
            {currentNode.category} · Passo {history.length + 1}
          </div>
          <h3 className="mt-1.5 text-lg font-extrabold text-slate-900 dark:text-white">
            {currentNode.question}
          </h3>
          {currentNode.tip && (
            <p className="mt-2 rounded-xl bg-slate-50 px-3 py-2 text-xs text-slate-600 dark:bg-slate-950 dark:text-slate-400">
              Dica de bancada: {currentNode.tip}
            </p>
          )}

          <div className="mt-4 space-y-2.5">
            {currentNode.options.map((opt, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => handleChoose(opt.label, opt.nextNodeId, opt.result)}
                className="flex w-full items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3 text-left text-sm font-semibold text-slate-800 transition hover:border-cyan-500 hover:bg-cyan-500/5 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-100 dark:hover:border-cyan-500"
              >
                <span>{opt.label}</span>
                <ArrowRight className="h-4 w-4 shrink-0 text-cyan-500" />
              </button>
            ))}
          </div>
        </div>
      )}

      {result && (
        <div className="space-y-4 rounded-2xl border border-emerald-500/40 bg-white p-5 shadow-sm dark:bg-slate-900">
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className="inline-flex items-center gap-1 rounded-md bg-emerald-500/15 px-2.5 py-1 text-xs font-bold text-emerald-700 dark:text-emerald-300">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Conclusão da Triagem
              </span>
              <h3 className="mt-2 text-xl font-extrabold text-slate-900 dark:text-white">
                {result.title}
              </h3>
              <p className="mt-1 text-sm font-semibold text-amber-600 dark:text-amber-400">
                Causa provável: {result.probableCause}
              </p>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                {result.summary}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
            {result.recommendedCalculator && (
              <button
                type="button"
                onClick={() => onOpenCalculator(result.recommendedCalculator!)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-cyan-500/40 bg-cyan-500/10 px-3.5 py-2 text-xs font-bold text-cyan-700 hover:bg-cyan-500/20 dark:text-cyan-300"
              >
                <Calculator className="h-4 w-4" />
                Abrir Calculadora Recomendada
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                onSendTriageToReport(result);
                setSent(true);
                setTimeout(() => setSent(false), 3000);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-emerald-500"
            >
              <ClipboardPlus className="h-4 w-4" />
              {sent ? 'Registrado no Laudo!' : 'Registrar Triagem no Laudo'}
            </button>
          </div>

          <div className="space-y-2">
            <div className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Fichas Técnicas Recomendadas
            </div>
            <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
              {result.cardIds.map((id) => {
                const card = CARDS_BY_ID[id];
                if (!card) return null;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => onOpenCard(card)}
                    className="flex items-start gap-2.5 rounded-xl border border-slate-200 bg-slate-50 p-3 text-left hover:border-cyan-500 dark:border-slate-800 dark:bg-slate-950/60"
                  >
                    <FileText className="mt-0.5 h-4 w-4 shrink-0 text-cyan-500" />
                    <div>
                      <div className="font-mono text-xs font-bold text-cyan-600 dark:text-cyan-400">
                        {card.id}
                      </div>
                      <div className="text-xs font-bold text-slate-900 dark:text-white">
                        {card.title}
                      </div>
                      <div className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                        {card.system}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
