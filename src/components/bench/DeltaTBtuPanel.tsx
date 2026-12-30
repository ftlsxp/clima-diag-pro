import React, { useMemo, useState } from 'react';
import { ClipboardPlus, Wind } from 'lucide-react';
import type { MeasuredReading } from '../../types/hvac';
import { estimateBtuLoad, evaluateDeltaT } from '../../utils/hvacMath';

interface DeltaTBtuPanelProps {
  onAddReading: (reading: MeasuredReading) => void;
}

export const DeltaTBtuPanel: React.FC<DeltaTBtuPanelProps> = ({ onAddReading }) => {
  const [returnC, setReturnC] = useState('26.5');
  const [supplyC, setSupplyC] = useState('15.8');

  const [areaM2, setAreaM2] = useState('18');
  const [sunLevel, setSunLevel] = useState<'sombra' | 'meio' | 'intenso'>('meio');
  const [people, setPeople] = useState('2');
  const [electronics, setElectronics] = useState('2');
  const [sent, setSent] = useState(false);

  const deltaRes = useMemo(
    () => evaluateDeltaT(Number(returnC) || 0, Number(supplyC) || 0),
    [returnC, supplyC]
  );

  const btuRes = useMemo(
    () =>
      estimateBtuLoad(
        Math.max(4, Number(areaM2) || 12),
        sunLevel,
        Math.max(1, Number(people) || 1),
        Math.max(0, Number(electronics) || 0)
      ),
    [areaM2, sunLevel, people, electronics]
  );

  const handleSend = () => {
    const now = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    onAddReading({
      id: `dt-${Date.now()}`,
      source: 'deltat',
      label: 'Aferição Delta T e Carga Térmica',
      value: `Retorno ${returnC} °C / Insuflamento ${supplyC} °C -> Delta T ${deltaRes.deltaT} °C (Carga estimada: ${btuRes.recommendedCommercialBtu})`,
      status: deltaRes.status,
      detail: deltaRes.diagnosis,
      timestamp: now,
    });
    setSent(true);
    setTimeout(() => setSent(false), 2500);
  };

  return (
    <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div>
        <h3 className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white">
          <Wind className="h-5 w-5 text-cyan-500" />
          Aferidor Delta T (Evaporadora) & Carga Térmica (BTU/h)
        </h3>
        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
          Comprove rendimento da evaporadora e valide se o ambiente exige mais BTUs que a máquina instalada.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-slate-950/60">
          <div className="text-xs font-extrabold uppercase tracking-wider text-cyan-600 dark:text-cyan-400">
            Delta T (Retorno - Insuflamento)
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-[11px] font-semibold text-slate-500">Retorno Topo (°C)</label>
              <input type="number" step="0.5" value={returnC} onChange={(e) => setReturnC(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-mono text-sm font-bold dark:border-slate-700 dark:bg-slate-900" />
            </div>
            <div>
              <label className="text-[11px] font-semibold text-slate-500">Insuflamento Aletas (°C)</label>
              <input type="number" step="0.5" value={supplyC} onChange={(e) => setSupplyC(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-mono text-sm font-bold dark:border-slate-700 dark:bg-slate-900" />
            </div>
          </div>
          <div className="rounded-lg bg-white p-3 text-xs dark:bg-slate-900">
            <div className="font-mono text-base font-extrabold text-cyan-600 dark:text-cyan-400">
              Delta T = {deltaRes.deltaT} °C
            </div>
            <p className="mt-1 text-slate-600 dark:text-slate-300">{deltaRes.diagnosis}</p>
          </div>
        </div>

        <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-slate-950/60">
          <div className="text-xs font-extrabold uppercase tracking-wider text-amber-600 dark:text-amber-400">
            Calculadora Rápida de BTUs (D-001)
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-[11px] font-semibold text-slate-500">Área (m²)</label>
              <input type="number" value={areaM2} onChange={(e) => setAreaM2(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-mono text-sm font-bold dark:border-slate-700 dark:bg-slate-900" />
            </div>
            <div>
              <label className="text-[11px] font-semibold text-slate-500">Insolação</label>
              <select value={sunLevel} onChange={(e) => setSunLevel(e.target.value as 'sombra' | 'meio' | 'intenso')} className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-xs font-bold dark:border-slate-700 dark:bg-slate-900">
                <option value="sombra">Sombra (600/m²)</option>
                <option value="meio">Meio período (700/m²)</option>
                <option value="intenso">Sol forte (800/m²)</option>
              </select>
            </div>
            <div>
              <label className="text-[11px] font-semibold text-slate-500">Pessoas</label>
              <input type="number" value={people} onChange={(e) => setPeople(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-mono text-sm font-bold dark:border-slate-700 dark:bg-slate-900" />
            </div>
            <div>
              <label className="text-[11px] font-semibold text-slate-500">Eletrônicos/TV/PC</label>
              <input type="number" value={electronics} onChange={(e) => setElectronics(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-mono text-sm font-bold dark:border-slate-700 dark:bg-slate-900" />
            </div>
          </div>
          <div className="rounded-lg bg-white p-3 text-xs dark:bg-slate-900">
            <div className="text-slate-500">
              Demanda calculada: <strong className="font-mono">{btuRes.requiredBtu.toLocaleString('pt-BR')} BTU/h</strong>
            </div>
            <div className="mt-0.5 font-bold text-amber-600 dark:text-amber-400">
              Máquina recomendada: {btuRes.recommendedCommercialBtu}
            </div>
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={handleSend}
        className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2.5 text-xs font-bold text-white hover:bg-emerald-500"
      >
        <ClipboardPlus className="h-4 w-4" />
        {sent ? 'Delta T enviado ao Laudo!' : 'Mandar Delta T e BTUs para o Laudo'}
      </button>
    </div>
  );
};
