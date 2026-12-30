import React, { useMemo, useState } from 'react';
import { ClipboardPlus, Zap } from 'lucide-react';
import type { MeasuredReading } from '../../types/hvac';
import { evaluateCapacitor } from '../../utils/hvacMath';

interface CapacitorAmpPanelProps {
  onAddReading: (reading: MeasuredReading) => void;
}

export const CapacitorAmpPanel: React.FC<CapacitorAmpPanelProps> = ({ onAddReading }) => {
  const [nominalUf, setNominalUf] = useState('35');
  const [measuredUf, setMeasuredUf] = useState('28.4');

  const [btuTier, setBtuTier] = useState('12000');
  const [voltage, setVoltage] = useState('220');
  const [measuredAmps, setMeasuredAmps] = useState('4.8');
  const [sent, setSent] = useState(false);

  const capEval = useMemo(
    () => evaluateCapacitor(Number(nominalUf) || 0, Number(measuredUf) || 0),
    [nominalUf, measuredUf]
  );

  const btuNum = Number(btuTier) || 12000;
  const voltNum = Number(voltage) || 220;
  const expectedWatts = (btuNum / 3.412) / 3.1;
  const nominalAmps = Math.round((expectedWatts / voltNum) * 10) / 10;

  const handleSend = () => {
    const now = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    onAddReading({
      id: `cap-${Date.now()}`,
      source: 'capacitor',
      label: `Capacitor ${nominalUf} µF + Corrente`,
      value: `Medido ${measuredUf} µF (${capEval.deviationPct > 0 ? '+' : ''}${capEval.deviationPct}%) | Corrente ${measuredAmps} A (Ref ~${nominalAmps} A)`,
      status: capEval.status,
      detail: capEval.diagnosis,
      timestamp: now,
    });
    setSent(true);
    setTimeout(() => setSent(false), 2500);
  };

  return (
    <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div>
        <h3 className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white">
          <Zap className="h-5 w-5 text-amber-500" />
          Testador de Capacitor (± 5%) & Corrente Nominal
        </h3>
        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
          Sempre descarregue o capacitor com resistor e solte os fios antes de medir em µF.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-slate-950/60">
          <div className="text-xs font-extrabold uppercase tracking-wider text-amber-600 dark:text-amber-400">
            Capacitor Permanente / Duplo / Motor
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-[11px] font-semibold text-slate-500">Etiqueta (µF)</label>
              <input type="number" step="0.5" value={nominalUf} onChange={(e) => setNominalUf(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-mono text-sm font-bold dark:border-slate-700 dark:bg-slate-900" />
            </div>
            <div>
              <label className="text-[11px] font-semibold text-slate-500">Medido (µF)</label>
              <input type="number" step="0.1" value={measuredUf} onChange={(e) => setMeasuredUf(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-mono text-sm font-bold dark:border-slate-700 dark:bg-slate-900" />
            </div>
          </div>
          <div className="rounded-lg bg-white p-3 text-xs dark:bg-slate-900">
            <div className="font-mono font-extrabold text-slate-900 dark:text-white">
              Desvio: {capEval.deviationPct > 0 ? '+' : ''}
              {capEval.deviationPct}% ({capEval.status})
            </div>
            <p className="mt-1 text-slate-600 dark:text-slate-300">{capEval.diagnosis}</p>
          </div>
        </div>

        <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-slate-950/60">
          <div className="text-xs font-extrabold uppercase tracking-wider text-cyan-600 dark:text-cyan-400">
            Referência de Corrente de Trabalho
          </div>
          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="text-[11px] font-semibold text-slate-500">Capacidade</label>
              <select value={btuTier} onChange={(e) => setBtuTier(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-xs font-bold dark:border-slate-700 dark:bg-slate-900">
                <option value="9000">9.000</option>
                <option value="12000">12.000</option>
                <option value="18000">18.000</option>
                <option value="24000">24.000</option>
                <option value="30000">30.000</option>
                <option value="36000">36.000</option>
                <option value="48000">48.000</option>
                <option value="60000">60.000</option>
              </select>
            </div>
            <div>
              <label className="text-[11px] font-semibold text-slate-500">Tensão (V)</label>
              <select value={voltage} onChange={(e) => setVoltage(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-xs font-bold dark:border-slate-700 dark:bg-slate-900">
                <option value="127">127 V</option>
                <option value="220">220 V</option>
                <option value="380">380 V (3F)</option>
              </select>
            </div>
            <div>
              <label className="text-[11px] font-semibold text-slate-500">Medido (A)</label>
              <input type="number" step="0.1" value={measuredAmps} onChange={(e) => setMeasuredAmps(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2 py-1.5 font-mono text-xs font-bold dark:border-slate-700 dark:bg-slate-900" />
            </div>
          </div>
          <div className="rounded-lg bg-white p-3 text-xs dark:bg-slate-900">
            <div>
              Corrente nominal típica: <strong className="font-mono text-cyan-600 dark:text-cyan-400">~{nominalAmps} A</strong>
            </div>
            <p className="mt-1 text-[11px] text-slate-500">
              Inverters modulam de 30% até 125% da nominal no turbo; consulte sempre a etiqueta da condensadora.
            </p>
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={handleSend}
        className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2.5 text-xs font-bold text-white hover:bg-emerald-500"
      >
        <ClipboardPlus className="h-4 w-4" />
        {sent ? 'Capacitor e Corrente no Laudo!' : 'Mandar Capacitor e Corrente para o Laudo'}
      </button>
    </div>
  );
};
