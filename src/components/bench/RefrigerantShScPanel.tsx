import React, { useMemo, useState } from 'react';
import { ClipboardPlus, Gauge, Minus, Plus } from 'lucide-react';
import { REFRIGERANT_OPTIONS } from '../../data/blocks';
import type { MeasuredReading, RefrigerantType } from '../../types/hvac';
import {
  analyzeCycle,
  REFRIGERANT_TARGETS,
  satTempToPressure,
} from '../../utils/hvacMath';

interface RefrigerantShScPanelProps {
  defaultFluid: RefrigerantType;
  onAddReading: (reading: MeasuredReading) => void;
}

export const RefrigerantShScPanel: React.FC<RefrigerantShScPanelProps> = ({
  defaultFluid,
  onAddReading,
}) => {
  const [fluid, setFluid] = useState<RefrigerantType>(defaultFluid);
  const [suctionPsi, setSuctionPsi] = useState<number>(122);
  const [suctionTempC, setSuctionTempC] = useState<number>(11.0);
  const [useHighSide, setUseHighSide] = useState<boolean>(false);
  const [headPsi, setHeadPsi] = useState<number>(345);
  const [liquidTempC, setLiquidTempC] = useState<number>(34.0);
  const [sent, setSent] = useState(false);

  const analysis = useMemo(
    () =>
      analyzeCycle(
        fluid,
        suctionPsi,
        suctionTempC,
        useHighSide ? headPsi : undefined,
        useHighSide ? liquidTempC : undefined
      ),
    [fluid, suctionPsi, suctionTempC, useHighSide, headPsi, liquidTempC]
  );

  const target = REFRIGERANT_TARGETS[fluid];

  const handleSelectFluid = (f: RefrigerantType) => {
    setFluid(f);
    if (f === 'R-22') setSuctionPsi(68);
    else if (f === 'R-407C') setSuctionPsi(64);
    else if (f === 'R-410A') setSuctionPsi(118);
    else setSuctionPsi(122);
  };

  const handleSend = () => {
    const now = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    const scPart =
      typeof analysis.subcoolingC === 'number'
        ? ` | Alta ${headPsi} PSI, SC ${analysis.subcoolingC} °C`
        : '';
    onAddReading({
      id: `gas-${Date.now()}`,
      source: 'gas',
      label: `Ciclo ${fluid} (SH/SC)`,
      value: `Baixa ${suctionPsi} PSI (Evap ${analysis.evapTempC} °C) | Tubo ${suctionTempC} °C | SH ${analysis.superheatC} °C${scPart}`,
      status: analysis.status,
      detail: `${analysis.headline} — ${analysis.action}`,
      timestamp: now,
    });
    setSent(true);
    setTimeout(() => setSent(false), 2500);
  };

  const badgeStyle =
    analysis.status === 'NORMAL'
      ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
      : analysis.status === 'ATENCAO'
      ? 'border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-300'
      : 'border-rose-500/40 bg-rose-500/10 text-rose-700 dark:text-rose-300';

  return (
    <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div>
        <h3 className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white">
          <Gauge className="h-5 w-5 text-cyan-500" />
          Calculadora de Fluido, Superaquecimento (SH) e Subresfriamento (SC)
        </h3>
        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
          {target.note}
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {REFRIGERANT_OPTIONS.map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => handleSelectFluid(f)}
            className={`rounded-xl px-3.5 py-2 text-xs font-extrabold transition ${
              fluid === f
                ? 'bg-cyan-600 text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-slate-950/60">
          <div className="text-xs font-extrabold uppercase tracking-wider text-cyan-600 dark:text-cyan-400">
            Lado de Baixa (Sucção — Tubo Grosso)
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
              Pressão de Baixa (PSIG)
            </label>
            <div className="mt-1 flex items-center gap-2">
              <button
                type="button"
                onClick={() => setSuctionPsi((v) => Math.max(0, v - 1))}
                className="rounded-lg border border-slate-300 bg-white p-2 dark:border-slate-700 dark:bg-slate-900"
              >
                <Minus className="h-4 w-4" />
              </button>
              <input
                type="number"
                value={suctionPsi}
                onChange={(e) => setSuctionPsi(Number(e.target.value))}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-center font-mono text-base font-bold dark:border-slate-700 dark:bg-slate-900"
              />
              <button
                type="button"
                onClick={() => setSuctionPsi((v) => v + 1)}
                className="rounded-lg border border-slate-300 bg-white p-2 dark:border-slate-700 dark:bg-slate-900"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
              Temperatura do Tubo de Sucção (°C)
            </label>
            <input
              type="number"
              step="0.5"
              value={suctionTempC}
              onChange={(e) => setSuctionTempC(Number(e.target.value))}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 font-mono text-base font-bold dark:border-slate-700 dark:bg-slate-900"
            />
          </div>

          <div className="flex items-center justify-between rounded-lg bg-white px-3 py-2 text-xs dark:bg-slate-900">
            <span className="text-slate-500">Evaporação (Orvalho):</span>
            <span className="font-mono font-bold text-slate-900 dark:text-white">
              {analysis.evapTempC} °C
            </span>
          </div>
          <div className="flex items-center justify-between rounded-lg bg-white px-3 py-2 text-xs dark:bg-slate-900">
            <span className="text-slate-500">
              Superaquecimento (Alvo {target.shMin}–{target.shMax} °C):
            </span>
            <span className="font-mono text-sm font-extrabold text-cyan-600 dark:text-cyan-400">
              {analysis.superheatC} °C ({analysis.shBand})
            </span>
          </div>
        </div>

        <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-slate-950/60">
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold uppercase tracking-wider text-amber-600 dark:text-amber-400">
              Lado de Alta (Líquido — Opcional)
            </span>
            <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold">
              <input
                type="checkbox"
                checked={useHighSide}
                onChange={(e) => setUseHighSide(e.target.checked)}
                className="accent-cyan-500"
              />
              Incluir SC
            </label>
          </div>

          {useHighSide ? (
            <>
              <div>
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                  Pressão de Alta (PSIG)
                </label>
                <input
                  type="number"
                  value={headPsi}
                  onChange={(e) => setHeadPsi(Number(e.target.value))}
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 font-mono text-base font-bold dark:border-slate-700 dark:bg-slate-900"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                  Temperatura da Linha de Líquido (°C)
                </label>
                <input
                  type="number"
                  step="0.5"
                  value={liquidTempC}
                  onChange={(e) => setLiquidTempC(Number(e.target.value))}
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 font-mono text-base font-bold dark:border-slate-700 dark:bg-slate-900"
                />
              </div>
              <div className="flex items-center justify-between rounded-lg bg-white px-3 py-2 text-xs dark:bg-slate-900">
                <span className="text-slate-500">Condensação (Bolha):</span>
                <span className="font-mono font-bold">{analysis.condTempC} °C</span>
              </div>
              <div className="flex items-center justify-between rounded-lg bg-white px-3 py-2 text-xs dark:bg-slate-900">
                <span className="text-slate-500">
                  Subresfriamento (Alvo {target.scMin}–{target.scMax} °C):
                </span>
                <span className="font-mono text-sm font-extrabold text-amber-600 dark:text-amber-400">
                  {analysis.subcoolingC} °C ({analysis.scBand})
                </span>
              </div>
            </>
          ) : (
            <div className="rounded-lg border border-dashed border-slate-300 p-4 text-xs text-slate-500 dark:border-slate-700 dark:text-slate-400">
              <p className="font-semibold text-slate-700 dark:text-slate-300">
                Referência rápida de baixa a 4,4 °C (Evaporação padrão):
              </p>
              <ul className="mt-2 space-y-1 font-mono">
                <li>R-32: {satTempToPressure('R-32', 4.4)} PSI</li>
                <li>R-410A: {satTempToPressure('R-410A', 4.4)} PSI</li>
                <li>R-22: {satTempToPressure('R-22', 4.4)} PSI</li>
                <li>R-407C (Dew): {satTempToPressure('R-407C', 4.4, 'dew')} PSI</li>
              </ul>
            </div>
          )}
        </div>
      </div>

      <div className={`rounded-xl border p-3.5 ${badgeStyle}`}>
        <div className="text-xs font-extrabold uppercase tracking-wider">
          {analysis.headline}
        </div>
        <p className="mt-1 text-xs">{analysis.action}</p>
      </div>

      <button
        type="button"
        onClick={handleSend}
        className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2.5 text-xs font-bold text-white hover:bg-emerald-500"
      >
        <ClipboardPlus className="h-4 w-4" />
        {sent ? 'Análise SH/SC no Laudo!' : 'Mandar Medição de Fluido para o Laudo'}
      </button>
    </div>
  );
};
