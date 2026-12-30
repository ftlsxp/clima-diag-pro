import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ClipboardPlus,
  FileText,
  Radio,
  Search,
  Sparkles,
} from 'lucide-react';
import { BRAND_OPTIONS } from '../../data/blocks';
import { CARDS_BY_ID } from '../../data/cards';
import { ERROR_CODES } from '../../data/errorCodes';
import type { DiagnosticCard, ErrorCodeEntry, MeasuredReading } from '../../types/hvac';

interface ErrorCodesViewProps {
  defaultBrand: string;
  onOpenCard: (card: DiagnosticCard) => void;
  onAddReading: (reading: MeasuredReading) => void;
}

export const ErrorCodesView: React.FC<ErrorCodesViewProps> = ({
  defaultBrand,
  onOpenCard,
  onAddReading,
}) => {
  const [brand, setBrand] = useState<string>(defaultBrand || 'Todas');
  const [query, setQuery] = useState('');
  const [onlyNotDefect, setOnlyNotDefect] = useState(false);

  const [simBlinks, setSimBlinks] = useState<number>(0);
  const [simColor, setSimColor] = useState<'green' | 'amber' | 'red'>('green');
  const [ledLit, setLedLit] = useState(false);
  const [tapCount, setTapCount] = useState(0);
  const [sentId, setSentId] = useState<string | null>(null);

  useEffect(() => {
    if (simBlinks <= 0) {
      setLedLit(false);
      return;
    }
    let cancelled = false;
    let timer: number | undefined;

    const runCycle = async () => {
      while (!cancelled) {
        for (let i = 0; i < simBlinks; i++) {
          if (cancelled) return;
          setLedLit(true);
          await new Promise((r) => {
            timer = window.setTimeout(r, 250);
          });
          if (cancelled) return;
          setLedLit(false);
          await new Promise((r) => {
            timer = window.setTimeout(r, 250);
          });
        }
        await new Promise((r) => {
          timer = window.setTimeout(r, 1800);
        });
      }
    };

    runCycle();
    return () => {
      cancelled = true;
      if (timer) window.clearTimeout(timer);
    };
  }, [simBlinks]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ERROR_CODES.filter((item) => {
      if (brand !== 'Todas' && item.brand !== brand) return false;
      if (onlyNotDefect && !item.isNotADefect) return false;
      if (simBlinks > 0 && item.ledPattern?.blinks !== simBlinks) return false;
      if (!q) return true;
      const hay = [
        item.code,
        ...(item.altCodes ?? []),
        item.brand,
        item.title,
        item.description,
        ...item.causes,
      ]
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });
  }, [brand, query, onlyNotDefect, simBlinks]);

  const handleTap = () => {
    const next = tapCount + 1;
    setTapCount(next);
    setSimBlinks(next);
  };

  const handleSend = (entry: ErrorCodeEntry) => {
    const now = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    onAddReading({
      id: `code-${entry.id}-${Date.now()}`,
      source: 'codigo',
      label: `Código ${entry.brand} ${entry.code}`,
      value: entry.isNotADefect ? 'NÃO É DEFEITO — ' + entry.title : entry.title,
      status: entry.isNotADefect ? 'NAO_E_DEFEITO' : 'ATENCAO',
      detail: entry.benchAction,
      timestamp: now,
    });
    setSentId(entry.id);
    setTimeout(() => setSentId(null), 2500);
  };

  const ledGlow =
    simColor === 'green'
      ? 'bg-emerald-400 shadow-[0_0_18px_rgba(52,211,153,0.9)]'
      : simColor === 'amber'
      ? 'bg-amber-400 shadow-[0_0_18px_rgba(251,191,36,0.9)]'
      : 'bg-rose-500 shadow-[0_0_18px_rgba(244,63,94,0.9)]';

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900/80">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900 dark:text-white">
              <Radio className="h-5 w-5 text-cyan-500" />
              Tradutor de Códigos de Erro & Piscadas de LED ({ERROR_CODES.length} códigos)
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              14 marcas brasileiras com alerta verde "NÃO É DEFEITO" para proteções de rede, degelo e conflitos.
            </p>
          </div>
          <span className="text-xs font-bold text-cyan-600 dark:text-cyan-400">
            {filtered.length} encontrados
          </span>
        </div>

        <div className="mt-3 grid grid-cols-1 gap-2.5 md:grid-cols-12">
          <div className="relative md:col-span-5">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                if (e.target.value.trim() && simBlinks > 0) {
                  setSimBlinks(0);
                  setTapCount(0);
                }
              }}
              placeholder="Buscar código (CH05, E1, P0, U4, EC, dF...)"
              className="w-full rounded-xl border border-slate-300 bg-slate-50 py-2.5 pl-9 pr-3 text-sm text-slate-900 outline-none focus:border-cyan-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
          </div>

          <div className="md:col-span-4">
            <select
              value={brand}
              onChange={(e) => setBrand(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2.5 text-sm font-semibold text-slate-900 outline-none focus:border-cyan-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            >
              <option value="Todas">Todas as 14 marcas</option>
              {BRAND_OPTIONS.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3 flex items-center">
            <button
              type="button"
              onClick={() => setOnlyNotDefect((v) => !v)}
              className={`flex w-full items-center justify-center gap-1.5 rounded-xl border px-3 py-2.5 text-xs font-bold transition ${
                onlyNotDefect
                  ? 'border-emerald-500 bg-emerald-600 text-white'
                  : 'border-slate-300 bg-slate-50 text-slate-700 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200'
              }`}
            >
              <Sparkles className="h-4 w-4" />
              Só "Não é Defeito"
            </button>
          </div>
        </div>

        <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950/70">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div
                className={`h-6 w-6 rounded-full border-2 border-slate-400 transition-all duration-75 ${
                  ledLit ? ledGlow : 'bg-slate-300 dark:bg-slate-800'
                }`}
              />
              <div>
                <div className="text-xs font-bold text-slate-800 dark:text-slate-100">
                  Simulador & Contador de Piscadas de LED (250ms / 2000ms pausa)
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  {simBlinks > 0
                    ? `Filtrando códigos com ${simBlinks} piscada(s) em sequência`
                    : 'Selecione 1–7 piscadas ou toque no botão ao ritmo do LED da placa'}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {(['green', 'amber', 'red'] as const).map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setSimColor(c)}
                  className={`rounded-md px-2 py-1 text-[10px] font-bold uppercase ${
                    simColor === c
                      ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                      : 'bg-slate-200 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                  }`}
                >
                  {c === 'green' ? 'Verde' : c === 'amber' ? 'Âmbar' : 'Verm.'}
                </button>
              ))}
              {[1, 2, 3, 4, 5, 6, 7].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => {
                    setTapCount(n);
                    setSimBlinks(simBlinks === n ? 0 : n);
                  }}
                  className={`h-7 w-7 rounded-lg font-mono text-xs font-bold ${
                    simBlinks === n
                      ? 'bg-cyan-600 text-white'
                      : 'bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                  }`}
                >
                  {n}x
                </button>
              ))}
              <button
                type="button"
                onClick={handleTap}
                className="rounded-lg bg-amber-500 px-2.5 py-1.5 text-xs font-bold text-slate-950 hover:bg-amber-400"
              >
                Toque no Ritmo ({tapCount})
              </button>
              {simBlinks > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setSimBlinks(0);
                    setTapCount(0);
                  }}
                  className="rounded-lg border border-slate-300 px-2 py-1 text-xs font-semibold text-slate-600 dark:border-slate-700 dark:text-slate-300"
                >
                  Limpar
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
        {filtered.map((entry) => {
          const linkedCard = CARDS_BY_ID[entry.linkedCardId];
          return (
            <div
              key={entry.id}
              className={`flex flex-col justify-between rounded-2xl border p-4 shadow-sm ${
                entry.isNotADefect
                  ? 'border-emerald-500/50 bg-emerald-500/5 dark:bg-emerald-950/20'
                  : 'border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900/80'
              }`}
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="rounded-lg bg-[#0e2444] px-2.5 py-1 font-mono text-sm font-extrabold text-cyan-300">
                      {entry.code}
                    </span>
                    <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
                      {entry.brand}
                    </span>
                  </div>
                  {entry.isNotADefect ? (
                    <span className="inline-flex items-center gap-1 rounded-md bg-emerald-600 px-2 py-0.5 text-[11px] font-extrabold text-white">
                      <CheckCircle2 className="h-3 w-3" />
                      NÃO É DEFEITO
                    </span>
                  ) : (
                    entry.ledPattern && (
                      <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                        {entry.ledPattern.ledName}: {entry.ledPattern.blinks}x
                      </span>
                    )
                  )}
                </div>

                <h3 className="mt-2.5 text-sm font-extrabold text-slate-900 dark:text-white">
                  {entry.title}
                </h3>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                  {entry.description}
                </p>

                <div className="mt-2.5 rounded-xl border border-slate-200/80 bg-slate-50 p-2.5 text-xs dark:border-slate-800 dark:bg-slate-950/70">
                  <span className="font-extrabold uppercase tracking-wider text-cyan-600 dark:text-cyan-400">
                    Faça na Bancada:{' '}
                  </span>
                  <span className="text-slate-700 dark:text-slate-200">
                    {entry.benchAction}
                  </span>
                </div>

                <div className="mt-2 flex flex-wrap gap-1.5">
                  {entry.causes.map((c) => (
                    <span
                      key={c}
                      className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-0.5 text-[11px] text-slate-700 dark:bg-slate-800 dark:text-slate-300"
                    >
                      <AlertCircle className="h-3 w-3 text-amber-500" />
                      {c}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200/70 pt-2.5 dark:border-slate-800">
                {linkedCard && (
                  <button
                    type="button"
                    onClick={() => onOpenCard(linkedCard)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-bold text-cyan-300 hover:bg-slate-800"
                  >
                    <FileText className="h-3.5 w-3.5" />
                    Abrir Ficha {linkedCard.id}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => handleSend(entry)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-500"
                >
                  <ClipboardPlus className="h-3.5 w-3.5" />
                  {sentId === entry.id ? 'No Laudo!' : 'Mandar para o Laudo'}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
