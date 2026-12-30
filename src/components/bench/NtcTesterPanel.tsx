import React, { useMemo, useState } from 'react';
import { ClipboardPlus, Thermometer } from 'lucide-react';
import type { MeasuredReading } from '../../types/hvac';
import {
  buildNtcTable,
  calcNtcResistance,
  evaluateNtcSensor,
  NTC_PROFILES,
  type NtcProfileId,
} from '../../utils/hvacMath';

interface NtcTesterPanelProps {
  onAddReading: (reading: MeasuredReading) => void;
}

export const NtcTesterPanel: React.FC<NtcTesterPanelProps> = ({ onAddReading }) => {
  const [profileId, setProfileId] = useState<NtcProfileId>('10k-type2');
  const [tempC, setTempC] = useState<number>(25);
  const [measuredKOhm, setMeasuredKOhm] = useState<string>('10.0');
  const [showTable, setShowTable] = useState(false);
  const [sent, setSent] = useState(false);

  const measuredNum = Number(measuredKOhm.replace(',', '.'));
  const evaluation = useMemo(
    () => evaluateNtcSensor(profileId, tempC, Number.isFinite(measuredNum) ? measuredNum : 0),
    [profileId, tempC, measuredNum]
  );

  const tableRows = useMemo(() => buildNtcTable(profileId), [profileId]);
  const profile = NTC_PROFILES[profileId];

  const curveTemps = [-10, 0, 10, 20, 25, 30, 40, 50, 60, 70, 80];
  const maxR = calcNtcResistance(profileId, -10);
  const toX = (t: number) => 28 + ((t + 10) / 90) * 280;
  const toY = (r: number) => 125 - Math.min(1, r / maxR) * 105;
  const pathD = curveTemps
    .map((t, i) => `${i === 0 ? 'M' : 'L'} ${toX(t).toFixed(1)} ${toY(calcNtcResistance(profileId, t)).toFixed(1)}`)
    .join(' ');

  const statusColors = {
    NORMAL: 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300',
    ATENCAO: 'border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-300',
    DEFEITO: 'border-rose-500/40 bg-rose-500/10 text-rose-700 dark:text-rose-300',
    NAO_E_DEFEITO: 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300',
  };

  const handleSend = () => {
    const now = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    onAddReading({
      id: `ntc-${Date.now()}`,
      source: 'ntc',
      label: `Sensor ${profile.label}`,
      value: `${measuredNum.toFixed(2)} kΩ a ${tempC.toFixed(1)} °C (Esperado ${evaluation.expectedKOhm} kΩ)`,
      status: evaluation.status,
      detail: `Desvio: ${evaluation.deviationPct > 0 ? '+' : ''}${evaluation.deviationPct}% — ${evaluation.diagnosis}`,
      timestamp: now,
    });
    setSent(true);
    setTimeout(() => setSent(false), 2500);
  };

  return (
    <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div>
        <h3 className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white">
          <Thermometer className="h-5 w-5 text-cyan-500" />
          Aferidor de Sensor NTC (5k, 10k, 15k, 20k, 50k)
        </h3>
        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
          Desconecte o sensor da placa, meça a temperatura no mesmo ponto do bulbo e compare o valor em kΩ.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="space-y-3 lg:col-span-7">
          <div>
            <label className="block text-xs font-bold text-slate-600 dark:text-slate-300">
              Tipo de Sensor (Nominal a 25 °C)
            </label>
            <select
              value={profileId}
              onChange={(e) => setProfileId(e.target.value as NtcProfileId)}
              className="mt-1 w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-sm font-semibold text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            >
              {Object.values(NTC_PROFILES).map((p) => (
                <option key={p.id} value={p.id}>
                  {p.label}
                </option>
              ))}
            </select>
            <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
              Aplicação típica: {profile.commonBrands}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950/60">
            <div className="flex items-center justify-between text-xs font-bold">
              <span className="text-slate-600 dark:text-slate-300">Temperatura do Bulbo</span>
              <span className="font-mono text-sm text-cyan-600 dark:text-cyan-400">
                {tempC.toFixed(1)} °C
              </span>
            </div>
            <input
              type="range"
              min={-10}
              max={80}
              step={0.5}
              value={tempC}
              onChange={(e) => setTempC(Number(e.target.value))}
              className="mt-2 w-full accent-cyan-500"
            />
            <div className="mt-2 flex flex-wrap gap-1.5">
              {[
                { label: '0 °C (Copo Gelo)', val: 0 },
                { label: '25 °C (Padrão)', val: 25 },
                { label: '35 °C (Verão)', val: 35 },
                { label: '60 °C (Descarga)', val: 60 },
              ].map((preset) => (
                <button
                  key={preset.val}
                  type="button"
                  onClick={() => setTempC(preset.val)}
                  className="rounded-md bg-slate-200 px-2 py-1 text-[11px] font-semibold text-slate-700 hover:bg-cyan-500/20 dark:bg-slate-800 dark:text-slate-300"
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-600 dark:text-slate-300">
              Resistência Medida no Multímetro (kΩ)
            </label>
            <input
              type="text"
              inputMode="decimal"
              value={measuredKOhm}
              onChange={(e) => setMeasuredKOhm(e.target.value)}
              placeholder="Ex: 6.49"
              className="mt-1 w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 font-mono text-base font-bold text-slate-900 outline-none focus:border-cyan-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
          </div>
        </div>

        <div className="space-y-3 lg:col-span-5">
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950/60">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Curva NTC vs Ponto Medido
            </div>
            <svg viewBox="0 0 330 145" className="mt-1 w-full h-auto">
              <line x1="28" y1="125" x2="310" y2="125" className="stroke-slate-300 dark:stroke-slate-700" />
              <line x1="28" y1="20" x2="28" y2="125" className="stroke-slate-300 dark:stroke-slate-700" />
              <path d={pathD} fill="none" stroke="#0ea5e9" strokeWidth="2.5" />
              <circle
                cx={toX(Math.min(80, Math.max(-10, tempC)))}
                cy={toY(evaluation.expectedKOhm)}
                r="4.5"
                fill="#10b981"
              />
              {Number.isFinite(measuredNum) && measuredNum > 0 && (
                <circle
                  cx={toX(Math.min(80, Math.max(-10, tempC)))}
                  cy={toY(measuredNum)}
                  r="5"
                  fill={evaluation.status === 'NORMAL' ? '#10b981' : '#ef4444'}
                  stroke="#ffffff"
                  strokeWidth="1.5"
                />
              )}
              <text x="28" y="139" fontSize="9" className="fill-slate-400">-10 °C</text>
              <text x="155" y="139" fontSize="9" className="fill-slate-400">35 °C</text>
              <text x="290" y="139" fontSize="9" className="fill-slate-400">80 °C</text>
            </svg>
          </div>

          <div className={`rounded-xl border p-3.5 ${statusColors[evaluation.status]}`}>
            <div className="flex items-center justify-between text-xs font-bold">
              <span>Esperado: {evaluation.expectedKOhm} kΩ</span>
              <span>
                Desvio: {evaluation.deviationPct > 0 ? '+' : ''}
                {evaluation.deviationPct}%
              </span>
            </div>
            <p className="mt-1.5 text-xs font-extrabold">{evaluation.diagnosis}</p>
          </div>

          <button
            type="button"
            onClick={handleSend}
            className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2.5 text-xs font-bold text-white hover:bg-emerald-500"
          >
            <ClipboardPlus className="h-4 w-4" />
            {sent ? 'Leitura NTC no Laudo!' : 'Mandar Leitura NTC para o Laudo'}
          </button>
        </div>
      </div>

      <div>
        <button
          type="button"
          onClick={() => setShowTable((v) => !v)}
          className="text-xs font-bold text-cyan-600 hover:underline dark:text-cyan-400"
        >
          {showTable ? 'Ocultar tabela completa (-20 °C a 100 °C)' : 'Ver tabela completa (-20 °C a 100 °C)'}
        </button>

        {showTable && (
          <div className="mt-2 grid grid-cols-3 gap-1.5 sm:grid-cols-6">
            {tableRows.map((row) => (
              <div
                key={row.tempC}
                className="rounded-lg border border-slate-200 bg-slate-50 px-2 py-1.5 text-center text-[11px] dark:border-slate-800 dark:bg-slate-950"
              >
                <div className="font-bold text-slate-500">{row.tempC} °C</div>
                <div className="font-mono font-bold text-slate-900 dark:text-cyan-300">
                  {row.kOhm} kΩ
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
