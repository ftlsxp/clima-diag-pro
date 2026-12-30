import React, { useState } from 'react';
import { CheckCircle2, ClipboardPlus, ShieldCheck, XCircle } from 'lucide-react';
import { WARRANTY_OPTIONS } from '../../data/blocks';
import type { MeasuredReading } from '../../types/hvac';

interface Trava30sPanelProps {
  onAddReading: (reading: MeasuredReading, warrantyLabel?: string) => void;
}

interface CheckItem {
  id: string;
  title: string;
  rule: string;
  defaultReading: string;
}

const CHECK_ITEMS: CheckItem[] = [
  {
    id: 'rede',
    title: '01 · Rede Elétrica e Aterramento (L-N / Terra)',
    rule: 'Confirmar tensão nominal entre 198 e 242 V~ (ou 110–130V) e aperto dos bornes sem tomada derretida.',
    defaultReading: '221 V CA estável',
  },
  {
    id: 'cap',
    title: '02 · Capacitor Permanente / Fonte (Tolerância ± 5%)',
    rule: 'Medir fora do circuito após descarregar. Desvio > 5% compromete partida e eleva corrente.',
    defaultReading: 'Dentro de ± 5%',
  },
  {
    id: 'ntc',
    title: '03 · Sensores NTC na Temperatura Local',
    rule: 'Medir desconectados da placa com termômetro no mesmo ponto do bulbo.',
    defaultReading: 'Curva NTC normal (± 10%)',
  },
  {
    id: 'infra',
    title: '04 · Histórico de Máquina Mexida / Erros de Instalação',
    rule: 'Checar flanges sem óleo, registros 100% abertos, bitola de cabo e filtros/turbina antes de abrir o gás.',
    defaultReading: 'Inspeção visual aprovada',
  },
];

export const Trava30sPanel: React.FC<Trava30sPanelProps> = ({ onAddReading }) => {
  const [states, setStates] = useState<Record<string, 'pending' | 'ok' | 'fail'>>({
    rede: 'pending',
    cap: 'pending',
    ntc: 'pending',
    infra: 'pending',
  });
  const [notes, setNotes] = useState<Record<string, string>>({
    rede: '',
    cap: '',
    ntc: '',
    infra: '',
  });
  const [warranty, setWarranty] = useState<string>(WARRANTY_OPTIONS[2]);
  const [sent, setSent] = useState(false);

  const handleSend = () => {
    const now = new Date().toLocaleTimeString('pt-BR', {
      hour: '2-digit',
      minute: '2-digit',
    });
    const hasFail = Object.values(states).some((s) => s === 'fail');
    const summaryParts = CHECK_ITEMS.map((item) => {
      const st = states[item.id];
      const val = notes[item.id].trim() || item.defaultReading;
      const tag = st === 'fail' ? 'DEFEITO' : st === 'ok' ? 'OK' : 'N/A';
      return `${item.id.toUpperCase()}: ${tag} (${val})`;
    });

    onAddReading(
      {
        id: `trava30s-${Date.now()}`,
        source: 'trava30s',
        label: 'Trava de 30 Segundos (Pré-Diagnóstico)',
        value: hasFail ? 'Anomalia detectada na triagem inicial' : 'Pré-checagem elétrica aprovada',
        status: hasFail ? 'DEFEITO' : 'NORMAL',
        detail: summaryParts.join(' | '),
        timestamp: now,
      },
      warranty
    );
    setSent(true);
    setTimeout(() => setSent(false), 2500);
  };

  return (
    <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div>
        <h3 className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white">
          <ShieldCheck className="h-5 w-5 text-emerald-500" />
          Trava de 30 Segundos (Antes de Mexer em Máquina Aberta)
        </h3>
        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
          Blinda o técnico contra armadilhas de máquinas já mexidas por terceiros e define a garantia do laudo.
        </p>
      </div>

      <div className="space-y-2.5">
        {CHECK_ITEMS.map((item) => {
          const st = states[item.id];
          return (
            <div
              key={item.id}
              className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-950/60"
            >
              <div className="text-xs font-bold text-slate-900 dark:text-white">
                {item.title}
              </div>
              <p className="mt-0.5 text-[11px] text-slate-600 dark:text-slate-400">
                {item.rule}
              </p>
              <div className="mt-2.5 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setStates((p) => ({ ...p, [item.id]: st === 'ok' ? 'pending' : 'ok' }))
                  }
                  className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-bold ${
                    st === 'ok'
                      ? 'bg-emerald-600 text-white'
                      : 'bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                  }`}
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  OK
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setStates((p) => ({ ...p, [item.id]: st === 'fail' ? 'pending' : 'fail' }))
                  }
                  className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-bold ${
                    st === 'fail'
                      ? 'bg-rose-600 text-white'
                      : 'bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                  }`}
                >
                  <XCircle className="h-3.5 w-3.5" />
                  DEFEITO
                </button>
                <input
                  type="text"
                  value={notes[item.id]}
                  onChange={(e) => setNotes((p) => ({ ...p, [item.id]: e.target.value }))}
                  placeholder={`Leitura (ex: ${item.defaultReading})`}
                  className="min-w-[180px] flex-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs text-slate-900 outline-none focus:border-cyan-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                />
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-3 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-slate-600 dark:text-slate-300">
            Regra de Garantia:
          </span>
          <select
            value={warranty}
            onChange={(e) => setWarranty(e.target.value)}
            className="rounded-lg border border-slate-300 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-800 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          >
            {WARRANTY_OPTIONS.map((w) => (
              <option key={w} value={w}>
                {w}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          onClick={handleSend}
          className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-emerald-500"
        >
          <ClipboardPlus className="h-4 w-4" />
          {sent ? 'Enviado ao Laudo!' : 'Mandar Trava 30s para o Laudo'}
        </button>
      </div>
    </div>
  );
};
