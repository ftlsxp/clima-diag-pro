import React, { useMemo, useState } from 'react';
import { CheckCircle2, ClipboardPlus, Cpu, XCircle } from 'lucide-react';
import type { MeasuredReading } from '../../types/hvac';
import { evaluateInverterBench } from '../../utils/hvacMath';

interface InverterSequencerPanelProps {
  onAddReading: (reading: MeasuredReading) => void;
}

export const InverterSequencerPanel: React.FC<InverterSequencerPanelProps> = ({
  onAddReading,
}) => {
  const [ipmUv, setIpmUv] = useState('0.54');
  const [ipmVw, setIpmVw] = useState('0.54');
  const [ipmWu, setIpmWu] = useState('0.55');
  const [ipmReverseOk, setIpmReverseOk] = useState(true);

  const [compUv, setCompUv] = useState('1.8');
  const [compVw, setCompVw] = useState('1.8');
  const [compWu, setCompWu] = useState('1.8');
  const [compGroundOk, setCompGroundOk] = useState(true);

  const [acInputV, setAcInputV] = useState('220');
  const [dcBusV, setDcBusV] = useState('310');
  const [commPulsing, setCommPulsing] = useState(true);
  const [sent, setSent] = useState(false);

  const result = useMemo(
    () =>
      evaluateInverterBench({
        ipmUv: Number(ipmUv) || 0,
        ipmVw: Number(ipmVw) || 0,
        ipmWu: Number(ipmWu) || 0,
        ipmReverseOk,
        compUv: Number(compUv) || 0,
        compVw: Number(compVw) || 0,
        compWu: Number(compWu) || 0,
        compGroundOk,
        acInputV: Number(acInputV) || 0,
        dcBusV: Number(dcBusV) || 0,
        commPulsing,
      }),
    [ipmUv, ipmVw, ipmWu, ipmReverseOk, compUv, compVw, compWu, compGroundOk, acInputV, dcBusV, commPulsing]
  );

  const handleSend = () => {
    const now = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    onAddReading({
      id: `inv-${Date.now()}`,
      source: 'inverter',
      label: 'Sequência Anti-Queima Inverter',
      value: `IPM ${ipmUv}/${ipmVw}/${ipmWu}V | Comp ${compUv} Ω | DC ${dcBusV}V | S/N ${commPulsing ? 'Pulsando' : 'Mudo'}`,
      status: result.status,
      detail: result.summary,
      timestamp: now,
    });
    setSent(true);
    setTimeout(() => setSent(false), 2500);
  };

  return (
    <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div>
        <h3 className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white">
          <Cpu className="h-5 w-5 text-cyan-500" />
          Sequenciador Anti-Queima Inverter (4 Passos)
        </h3>
        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
          Ordem obrigatória de testes a frio antes de energizar placas ou substituir compressores Inverter.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-slate-950/60">
          <div className="text-xs font-extrabold text-cyan-600 dark:text-cyan-400">
            01 · Diodos IPM a Frio (Descarregado, Escala Diodo)
          </div>
          <p className="mt-1 text-[11px] text-slate-500">
            Vermelha em N -&gt; Preta em U, V, W (esperado 0,35 a 0,65 V).
          </p>
          <div className="mt-2 grid grid-cols-3 gap-2">
            <input type="text" value={ipmUv} onChange={(e) => setIpmUv(e.target.value)} aria-label="IPM U" className="rounded-lg border border-slate-300 bg-white px-2 py-1 text-center font-mono text-xs font-bold dark:border-slate-700 dark:bg-slate-900" />
            <input type="text" value={ipmVw} onChange={(e) => setIpmVw(e.target.value)} aria-label="IPM V" className="rounded-lg border border-slate-300 bg-white px-2 py-1 text-center font-mono text-xs font-bold dark:border-slate-700 dark:bg-slate-900" />
            <input type="text" value={ipmWu} onChange={(e) => setIpmWu(e.target.value)} aria-label="IPM W" className="rounded-lg border border-slate-300 bg-white px-2 py-1 text-center font-mono text-xs font-bold dark:border-slate-700 dark:bg-slate-900" />
          </div>
          <label className="mt-2 flex items-center gap-2 text-xs font-semibold">
            <input type="checkbox" checked={ipmReverseOk} onChange={(e) => setIpmReverseOk(e.target.checked)} className="accent-cyan-500" />
            Polaridade reversa deu OL (sem fuga)
          </label>
        </div>

        <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-slate-950/60">
          <div className="text-xs font-extrabold text-cyan-600 dark:text-cyan-400">
            02 · Bobinas Compressor U-V-W + Massa (Ohms)
          </div>
          <p className="mt-1 text-[11px] text-slate-500">
            Chicote solto; as 3 fases devem ser iguais (típico 0,8 a 3,5 Ω).
          </p>
          <div className="mt-2 grid grid-cols-3 gap-2">
            <input type="text" value={compUv} onChange={(e) => setCompUv(e.target.value)} aria-label="Comp UV" className="rounded-lg border border-slate-300 bg-white px-2 py-1 text-center font-mono text-xs font-bold dark:border-slate-700 dark:bg-slate-900" />
            <input type="text" value={compVw} onChange={(e) => setCompVw(e.target.value)} aria-label="Comp VW" className="rounded-lg border border-slate-300 bg-white px-2 py-1 text-center font-mono text-xs font-bold dark:border-slate-700 dark:bg-slate-900" />
            <input type="text" value={compWu} onChange={(e) => setCompWu(e.target.value)} aria-label="Comp WU" className="rounded-lg border border-slate-300 bg-white px-2 py-1 text-center font-mono text-xs font-bold dark:border-slate-700 dark:bg-slate-900" />
          </div>
          <label className="mt-2 flex items-center gap-2 text-xs font-semibold">
            <input type="checkbox" checked={compGroundOk} onChange={(e) => setCompGroundOk(e.target.checked)} className="accent-cyan-500" />
            Isolado da carcaça (OL / &gt; 2 MΩ)
          </label>
        </div>

        <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-slate-950/60">
          <div className="text-xs font-extrabold text-cyan-600 dark:text-cyan-400">
            03 · Rede AC & Barramento DC (P-N)
          </div>
          <div className="mt-2 grid grid-cols-2 gap-2">
            <div>
              <span className="text-[10px] font-bold text-slate-400">ENTRADA AC (V~)</span>
              <input type="text" value={acInputV} onChange={(e) => setAcInputV(e.target.value)} className="mt-0.5 w-full rounded-lg border border-slate-300 bg-white px-2 py-1 font-mono text-xs font-bold dark:border-slate-700 dark:bg-slate-900" />
            </div>
            <div>
              <span className="text-[10px] font-bold text-slate-400">BARRAMENTO DC (V CC)</span>
              <input type="text" value={dcBusV} onChange={(e) => setDcBusV(e.target.value)} className="mt-0.5 w-full rounded-lg border border-slate-300 bg-white px-2 py-1 font-mono text-xs font-bold dark:border-slate-700 dark:bg-slate-900" />
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-slate-950/60">
          <div className="text-xs font-extrabold text-cyan-600 dark:text-cyan-400">
            04 · Pulso Serial S/N + Referência BLDC/EEV
          </div>
          <label className="mt-2 flex items-center gap-2 text-xs font-semibold">
            <input type="checkbox" checked={commPulsing} onChange={(e) => setCommPulsing(e.target.checked)} className="accent-cyan-500" />
            Tensão DC entre S e N oscilando normalmente
          </label>
          <p className="mt-2 text-[11px] text-slate-500">
            BLDC 5 fios: HV (~310V) / GND / VCC (15V) / VSP (0-5V) / FG. EEV: 4 bobinas ~40-50 Ω.
          </p>
        </div>
      </div>

      <div className="space-y-1.5 rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950">
        <div className="text-xs font-extrabold text-slate-800 dark:text-white">
          Resultado: {result.summary}
        </div>
        {result.findings.map((f) => (
          <div key={f.step} className="flex items-start gap-2 text-xs">
            {f.ok ? (
              <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-500" />
            ) : (
              <XCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-500" />
            )}
            <span className="text-slate-700 dark:text-slate-300">
              <strong>{f.step}:</strong> {f.detail}
            </span>
          </div>
        ))}
      </div>

      <button
        type="button"
        onClick={handleSend}
        className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2.5 text-xs font-bold text-white hover:bg-emerald-500"
      >
        <ClipboardPlus className="h-4 w-4" />
        {sent ? 'Teste Inverter no Laudo!' : 'Mandar Teste Inverter para o Laudo'}
      </button>
    </div>
  );
};
