import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Calculator,
  CheckCircle2,
  ClipboardPlus,
  GitBranch,
  Printer,
  ShieldAlert,
  Wrench,
  XCircle,
} from 'lucide-react';
import { DIAGNOSTIC_BLOCKS, EQUIPMENT_LABELS } from '../../data/blocks';
import type {
  CalculatorKind,
  DiagnosticCard,
  DiagnosticStep,
  MeasuredReading,
} from '../../types/hvac';
import {
  TechnicalDiagram,
  type DiagramStepPin,
} from '../diagrams/TechnicalDiagram';

interface CardDetailViewProps {
  card: DiagnosticCard;
  onBack: () => void;
  onNavigateCard: (cardId: string) => void;
  onOpenCalculator: (calc: CalculatorKind) => void;
  onSendToReport: (payload: {
    card: DiagnosticCard;
    confirmedCause: string;
    readings: MeasuredReading[];
  }) => void;
}

export const CardDetailView: React.FC<CardDetailViewProps> = ({
  card,
  onBack,
  onNavigateCard,
  onOpenCalculator,
  onSendToReport,
}) => {
  const [selectedBranchId, setSelectedBranchId] = useState<string | null>(null);
  const [activeStep, setActiveStep] = useState(0);
  const [stepStatuses, setStepStatuses] = useState<Record<string, 'pending' | 'normal' | 'defect'>>({});
  const [stepValues, setStepValues] = useState<Record<string, string>>({});
  const [selectedCause, setSelectedCause] = useState<string>(
    card.causes[0]?.title ?? card.title
  );
  const [sentNotice, setSentNotice] = useState(false);

  useEffect(() => {
    setSelectedBranchId(null);
    setActiveStep(0);
    setStepStatuses({});
    setStepValues({});
    setSelectedCause(card.causes[0]?.title ?? card.title);
    setSentNotice(false);
  }, [card.id, card.causes, card.title]);

  const blockMeta = DIAGNOSTIC_BLOCKS.find((b) => b.id === card.blockId);
  const activeBranch = useMemo(
    () => card.branchPoint?.options.find((o) => o.id === selectedBranchId) ?? null,
    [card.branchPoint, selectedBranchId]
  );

  // Build synchronized pins list for the diagram
  const diagramPins: DiagramStepPin[] = useMemo(() => {
    const pins: DiagramStepPin[] = card.steps.map((s) => ({
      num: s.num,
      title: s.title,
      pinTarget: s.pinTarget,
      status: stepStatuses[s.num] ?? 'pending',
    }));

    if (card.branchPoint) {
      pins.push({
        num: card.branchPoint.stepNum,
        title: activeBranch ? `${card.branchPoint.title}: ${activeBranch.label}` : card.branchPoint.title,
        pinTarget: card.branchPoint.pinTarget,
        status: 'decision',
      });
      if (activeBranch) {
        for (const ns of activeBranch.nextSteps) {
          pins.push({
            num: ns.num,
            title: ns.title,
            pinTarget: ns.pinTarget,
            status: stepStatuses[ns.num] ?? 'pending',
          });
        }
      }
    }
    return pins;
  }, [card.steps, card.branchPoint, activeBranch, stepStatuses]);

  const activeCalculator = activeBranch?.recommendedCalculator ?? card.relatedCalculator;
  const activeDecisionRules = useMemo(() => {
    if (activeBranch?.decisionOverride && activeBranch.decisionOverride.length > 0) {
      return activeBranch.decisionOverride;
    }
    return card.decisionTree;
  }, [activeBranch, card.decisionTree]);

  const updateStatus = (stepNum: string, next: 'pending' | 'normal' | 'defect', pinIdx: number) => {
    setStepStatuses((prev) => ({ ...prev, [stepNum]: next }));
    setActiveStep(pinIdx);
  };

  const updateValue = (stepNum: string, val: string) => {
    setStepValues((prev) => ({ ...prev, [stepNum]: val }));
  };

  const handleSelectBranch = (optId: string) => {
    setSelectedBranchId(optId);
    const chosen = card.branchPoint?.options.find((o) => o.id === optId);
    if (chosen?.highlightedCauseRanks && chosen.highlightedCauseRanks.length > 0) {
      const firstMatch = card.causes.find((c) => chosen.highlightedCauseRanks!.includes(c.rank));
      if (firstMatch) setSelectedCause(firstMatch.title);
    }
    const branchIdx = card.steps.length;
    setActiveStep(branchIdx);
  };

  const handleSendToReport = () => {
    const now = new Date().toLocaleTimeString('pt-BR', {
      hour: '2-digit',
      minute: '2-digit',
    });

    const readings: MeasuredReading[] = [];

    if (card.branchPoint && activeBranch) {
      readings.push({
        id: `${card.id}-branch-${Date.now()}`,
        source: 'ficha',
        label: `${card.id} (${card.branchPoint.stepNum}) Tipo identificado`,
        value: activeBranch.label,
        status: 'NORMAL',
        detail: activeBranch.description,
        timestamp: now,
      });
    }

    const allCheckedSteps: DiagnosticStep[] = [
      ...card.steps,
      ...(activeBranch ? activeBranch.nextSteps : []),
    ];

    for (const step of allCheckedSteps) {
      const st = stepStatuses[step.num] ?? 'pending';
      const val = stepValues[step.num]?.trim();
      if (st === 'pending' && !val) continue;
      readings.push({
        id: `${card.id}-s${step.num}-${Date.now()}`,
        source: 'ficha',
        label: `${card.id} (${step.num}) ${step.title}`,
        value: val || (st === 'normal' ? 'Conforme' : 'Anomalia detectada'),
        status: st === 'defect' ? 'DEFEITO' : 'NORMAL',
        detail: step.expectedRange ? `Referência: ${step.expectedRange}` : undefined,
        timestamp: now,
      });
    }

    if (readings.length === 0) {
      readings.push({
        id: `${card.id}-diag-${Date.now()}`,
        source: 'ficha',
        label: `Diagnóstico ${card.id}`,
        value: selectedCause,
        status: 'ATENCAO',
        timestamp: now,
      });
    }

    onSendToReport({
      card,
      confirmedCause: selectedCause,
      readings,
    });
    setSentNotice(true);
    setTimeout(() => setSentNotice(false), 3000);
  };

  const calcLabelMap: Record<CalculatorKind, string> = {
    ntc: 'Abrir Testador NTC',
    refrigerant: 'Abrir Gás e SH/SC',
    inverter: 'Abrir Sequenciador Inverter',
    deltat: 'Abrir Delta-T e BTUs',
    capacitor: 'Abrir Testador Capacitor',
    trava30s: 'Abrir Trava 30s',
  };

  const renderStepCard = (step: DiagnosticStep, pinIdx: number) => {
    const st = stepStatuses[step.num] ?? 'pending';
    const isActive = activeStep === pinIdx;
    return (
      <div
        key={step.num}
        onClick={() => setActiveStep(pinIdx)}
        className={`print-avoid-break rounded-xl border p-3.5 transition ${
          isActive
            ? 'border-cyan-500 bg-cyan-500/5'
            : 'border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950/50'
        }`}
      >
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[#0e2444] text-[11px] font-bold text-white">
              {step.num}
            </span>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              {step.title}
            </h3>
          </div>
          {step.expectedRange && (
            <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-[11px] font-semibold text-slate-700 dark:bg-slate-800 dark:text-cyan-300">
              Alvo: {step.expectedRange}
            </span>
          )}
        </div>

        <p className="mt-2 text-xs text-slate-700 dark:text-slate-300">
          {step.action}
        </p>
        <p className="mt-1.5 flex items-start gap-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-400">
          <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          <span>{step.confirmation}</span>
        </p>

        <div className="no-print mt-3 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-2.5 dark:border-slate-800">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              updateStatus(step.num, st === 'normal' ? 'pending' : 'normal', pinIdx);
            }}
            className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-bold transition ${
              st === 'normal'
                ? 'bg-emerald-600 text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-emerald-50 dark:bg-slate-800 dark:text-slate-300'
            }`}
          >
            <CheckCircle2 className="h-3.5 w-3.5" />
            NORMAL
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              updateStatus(step.num, st === 'defect' ? 'pending' : 'defect', pinIdx);
            }}
            className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-bold transition ${
              st === 'defect'
                ? 'bg-rose-600 text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-rose-50 dark:bg-slate-800 dark:text-slate-300'
            }`}
          >
            <XCircle className="h-3.5 w-3.5" />
            DEFEITO
          </button>
          <input
            type="text"
            value={stepValues[step.num] ?? ''}
            onClick={(e) => e.stopPropagation()}
            onChange={(e) => updateValue(step.num, e.target.value)}
            placeholder="Anotar leitura (ex: 220V, 35 µF, 120 PSI)"
            className="min-w-[180px] flex-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs text-slate-800 outline-none focus:border-cyan-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
          />
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-4">
      <div className="no-print flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          <ArrowLeft className="h-4 w-4" />
          Voltar às Fichas
        </button>

        <div className="flex flex-wrap items-center gap-2">
          {activeCalculator && (
            <button
              type="button"
              onClick={() => onOpenCalculator(activeCalculator)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-cyan-500/40 bg-cyan-500/10 px-3 py-2 text-xs font-semibold text-cyan-700 hover:bg-cyan-500/20 dark:text-cyan-300"
            >
              <Calculator className="h-4 w-4" />
              {calcLabelMap[activeCalculator]}
            </button>
          )}
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <Printer className="h-4 w-4" />
            Imprimir Ficha A4
          </button>
          <button
            type="button"
            onClick={handleSendToReport}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white shadow-sm hover:bg-emerald-500"
          >
            <ClipboardPlus className="h-4 w-4" />
            {sentNotice ? 'Enviado para o Laudo!' : 'Mandar para o Laudo'}
          </button>
        </div>
      </div>

      {/* Printable Datasheet Container */}
      <article className="print-sheet overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <header className="bg-[#0e2444] px-5 py-4 text-white">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/15 pb-2 text-[11px] font-bold tracking-wider text-cyan-300 uppercase">
            <span>CLIMADIAG PRO · FICHA DE DIAGNÓSTICO HVAC</span>
            <span>
              {card.id} · {blockMeta?.title ?? card.blockId}
            </span>
          </div>
          <h1 className="mt-2.5 text-xl font-extrabold tracking-tight text-white">
            {card.title}
          </h1>
          <p className="mt-1 text-sm text-slate-200">{card.subtitle}</p>
        </header>

        <div className="space-y-5 p-4 md:p-6">
          {/* 3 Metadata Pills */}
          <div className="grid grid-cols-1 gap-2.5 md:grid-cols-3">
            <div className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 dark:border-slate-800 dark:bg-slate-950/60">
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                SISTEMA
              </div>
              <div className="mt-0.5 text-xs font-bold text-slate-800 dark:text-slate-100">
                {card.system}
              </div>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 dark:border-slate-800 dark:bg-slate-950/60">
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                APLICAÇÃO
              </div>
              <div className="mt-0.5 text-xs font-bold text-slate-800 dark:text-slate-100">
                {card.equipmentTypes.map((e) => EQUIPMENT_LABELS[e]).join(', ')}
              </div>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 dark:border-slate-800 dark:bg-slate-950/60">
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                FERRAMENTAS
              </div>
              <div className="mt-0.5 flex items-center gap-1.5 text-xs font-bold text-slate-800 dark:text-slate-100">
                <Wrench className="h-3.5 w-3.5 shrink-0 text-cyan-500" />
                <span>{card.tools.join(', ')}</span>
              </div>
            </div>
          </div>

          {/* Synchronized Technical Diagram */}
          <div className="print-avoid-break">
            <TechnicalDiagram
              type={card.diagramType}
              steps={diagramPins}
              activeStep={activeStep}
              onSelectStep={setActiveStep}
            />
          </div>

          {/* Two Columns: Ranked Causes + Ordered Checks */}
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            {/* Left Column: Causes */}
            <div className="space-y-2.5 lg:col-span-5">
              <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Causas Mais Prováveis (selecione a confirmada)
              </h2>
              <div className="space-y-2">
                {card.causes.map((cause) => {
                  const isChosen = selectedCause === cause.title;
                  const isHighlighted = activeBranch?.highlightedCauseRanks?.includes(cause.rank);
                  const levelClass =
                    cause.level === 'MUITO COMUM'
                      ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30'
                      : cause.level === 'COMUM'
                      ? 'bg-sky-500/15 text-sky-700 dark:text-sky-300 border-sky-500/30'
                      : 'bg-slate-200/70 text-slate-700 dark:bg-slate-800 dark:text-slate-300 border-slate-300 dark:border-slate-700';

                  return (
                    <button
                      key={cause.rank}
                      type="button"
                      onClick={() => setSelectedCause(cause.title)}
                      className={`w-full rounded-xl border p-3 text-left transition ${
                        isChosen
                          ? 'border-cyan-500 bg-cyan-500/5 ring-1 ring-cyan-500/40'
                          : isHighlighted
                          ? 'border-amber-500/50 bg-amber-500/5'
                          : 'border-slate-200 bg-slate-50/70 hover:border-slate-300 dark:border-slate-800 dark:bg-slate-950/50'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-1.5">
                        <span className="text-xs font-bold text-slate-900 dark:text-white">
                          {cause.rank}ª · {cause.probabilityPct}%
                        </span>
                        <div className="flex items-center gap-1">
                          {isHighlighted && (
                            <span className="rounded-md bg-emerald-500/15 px-1.5 py-0.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
                              Compatível
                            </span>
                          )}
                          <span className={`rounded-md border px-2 py-0.5 text-[10px] font-bold ${levelClass}`}>
                            {cause.level}
                          </span>
                        </div>
                      </div>
                      <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                        <div
                          className="h-full rounded-full bg-cyan-500"
                          style={{ width: `${cause.probabilityPct}%` }}
                        />
                      </div>
                      <p className="mt-2 text-xs font-bold text-slate-800 dark:text-slate-100">
                        {cause.title}
                      </p>
                      <p className="mt-1 text-[11px] leading-relaxed text-slate-600 dark:text-slate-400">
                        {cause.detail}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Right Column: Ordered Checks + Interactive Branch Point */}
            <div className="space-y-2.5 lg:col-span-7">
              <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Verificações na Ordem
              </h2>
              <div className="space-y-2.5">
                {card.steps.map((step, idx) => renderStepCard(step, idx))}

                {/* Interactive Branch Decision Card */}
                {card.branchPoint && (
                  <div
                    onClick={() => setActiveStep(card.steps.length)}
                    className="print-avoid-break rounded-xl border-2 border-amber-500/50 bg-amber-500/5 p-4 dark:bg-amber-950/20"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-amber-600 text-[11px] font-bold text-white">
                          {card.branchPoint.stepNum}
                        </span>
                        <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                          {card.branchPoint.title}
                        </h3>
                      </div>
                      <span className="inline-flex items-center gap-1 rounded-md bg-amber-500/20 px-2 py-0.5 text-[10px] font-extrabold uppercase text-amber-800 dark:text-amber-300">
                        <GitBranch className="h-3 w-3" />
                        Seleção Obrigatória
                      </span>
                    </div>

                    <p className="mt-1.5 text-xs text-slate-700 dark:text-slate-300">
                      {card.branchPoint.prompt}
                    </p>

                    <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                      {card.branchPoint.options.map((opt) => {
                        const selected = selectedBranchId === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleSelectBranch(opt.id);
                            }}
                            className={`flex flex-col justify-between rounded-xl border p-3 text-left transition ${
                              selected
                                ? 'border-cyan-500 bg-cyan-600 text-white shadow-sm'
                                : 'border-slate-300 bg-white text-slate-800 hover:border-cyan-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100'
                            }`}
                          >
                            <div>
                              <div className="flex items-center justify-between gap-1.5">
                                <span className="text-xs font-extrabold">{opt.label}</span>
                              </div>
                              {opt.badge && (
                                <span
                                  className={`mt-1 inline-block rounded px-1.5 py-0.5 text-[10px] font-bold ${
                                    selected
                                      ? 'bg-white/20 text-white'
                                      : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-cyan-300'
                                  }`}
                                >
                                  {opt.badge}
                                </span>
                              )}
                              <p
                                className={`mt-1.5 text-[11px] leading-snug ${
                                  selected ? 'text-cyan-50' : 'text-slate-500 dark:text-slate-400'
                                }`}
                              >
                                {opt.description}
                              </p>
                            </div>
                          </button>
                        );
                      })}
                    </div>

                    {!activeBranch && (
                      <p className="mt-2.5 text-[11px] font-semibold text-amber-700 dark:text-amber-300">
                        Escolha uma das opções acima para liberar os passos específicos e as medições corretas.
                      </p>
                    )}
                  </div>
                )}

                {/* Dynamic Branch Steps */}
                {activeBranch &&
                  activeBranch.nextSteps.map((step, bIdx) =>
                    renderStepCard(step, card.steps.length + 1 + bIdx)
                  )}
              </div>
            </div>
          </div>

          {/* Decision Tree Table */}
          <div className="print-avoid-break rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950/60">
            <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Próximo Passo (Árvore de Decisão)
            </h2>
            <div className="mt-2.5 space-y-2">
              {activeDecisionRules.map((rule, idx) => (
                <div
                  key={idx}
                  className="flex flex-col justify-between gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs md:flex-row md:items-center dark:border-slate-800 dark:bg-slate-900"
                >
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="font-bold text-cyan-700 dark:text-cyan-400">
                      {rule.condition}
                    </span>
                    <ArrowRight className="h-3.5 w-3.5 text-slate-400" />
                    <span className="text-slate-800 dark:text-slate-200">
                      {rule.action}
                    </span>
                  </div>
                  {rule.linkedCardId && (
                    <button
                      type="button"
                      onClick={() => onNavigateCard(rule.linkedCardId!)}
                      className="no-print shrink-0 self-start rounded-md bg-slate-900 px-2.5 py-1 font-mono text-[11px] font-bold text-cyan-300 hover:bg-slate-800 md:self-auto"
                    >
                      Abrir {rule.linkedCardId}
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Orange Warning Bar */}
          <div className="print-avoid-break rounded-xl border border-amber-500/40 bg-amber-500/10 p-3.5 text-amber-950 dark:text-amber-100">
            <div className="flex items-start gap-2.5">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600 dark:text-amber-400" />
              <div>
                <div className="text-xs font-extrabold uppercase tracking-wider text-amber-700 dark:text-amber-300">
                  Antes de Trocar a Peça
                </div>
                <p className="mt-1 text-xs leading-relaxed">
                  {card.beforeReplacingWarning}
                </p>
              </div>
            </div>
          </div>

          {/* Footer Safety Bar */}
          <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-3 text-[11px] text-slate-500 dark:border-slate-800 dark:text-slate-400">
            <span className="flex items-center gap-1.5 font-medium">
              <ShieldAlert className="h-3.5 w-3.5 text-rose-500" />
              Segurança: {card.safetyNote}
            </span>
            <span className="font-mono font-bold">
              {card.id} · Economia estimada ao cliente: {card.estimatedAvoidedCost}
            </span>
          </footer>
        </div>
      </article>
    </div>
  );
};
