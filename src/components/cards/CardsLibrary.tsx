import React, { useMemo, useState } from 'react';
import { BookOpen, Filter, GitBranch, Search, Wrench } from 'lucide-react';
import { DIAGNOSTIC_BLOCKS, EQUIPMENT_LABELS } from '../../data/blocks';
import { ALL_CARDS, filterCards } from '../../data/cards';
import type { BlockId, DiagnosticCard, EquipmentType } from '../../types/hvac';

interface CardsLibraryProps {
  selectedEquipment: EquipmentType | 'all';
  onSelectCard: (card: DiagnosticCard) => void;
}

export const CardsLibrary: React.FC<CardsLibraryProps> = ({
  selectedEquipment,
  onSelectCard,
}) => {
  const [query, setQuery] = useState('');
  const [blockId, setBlockId] = useState<BlockId | 'all'>('all');
  const [equipFilter, setEquipFilter] = useState<EquipmentType | 'all'>(selectedEquipment);

  const filtered = useMemo(
    () =>
      filterCards(ALL_CARDS, {
        query,
        blockId,
        equipmentType: equipFilter,
      }),
    [query, blockId, equipFilter]
  );

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900/80">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900 dark:text-white">
              <BookOpen className="h-5 w-5 text-cyan-500" />
              Biblioteca de Fichas Técnicas ({ALL_CARDS.length} fichas)
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Busque por código (ex: D-001), sintoma, componente ou ferramenta. Clique para abrir a ficha interativa e imprimir em A4.
            </p>
          </div>
          <div className="flex items-center gap-2 text-xs font-semibold text-cyan-600 dark:text-cyan-400">
            <span>{filtered.length} exibidas</span>
          </div>
        </div>

        <div className="mt-3 grid grid-cols-1 gap-2.5 md:grid-cols-12">
          <div className="relative md:col-span-7">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar sintoma, D-031, IPM, capacitor, dreno, VRF, R-32..."
              className="w-full rounded-xl border border-slate-300 bg-slate-50 py-2.5 pl-9 pr-3 text-sm text-slate-900 outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
          </div>

          <div className="relative md:col-span-5 flex items-center gap-2">
            <Filter className="h-4 w-4 shrink-0 text-slate-400" />
            <select
              value={equipFilter}
              onChange={(e) => setEquipFilter(e.target.value as EquipmentType | 'all')}
              className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-cyan-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            >
              <option value="all">Todos os equipamentos</option>
              {Object.entries(EQUIPMENT_LABELS).map(([k, label]) => (
                <option key={k} value={k}>
                  {label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setBlockId('all')}
            className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold transition ${
              blockId === 'all'
                ? 'bg-cyan-600 text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
            }`}
          >
            Todos ({ALL_CARDS.length})
          </button>
          {DIAGNOSTIC_BLOCKS.map((blk) => {
            const count = ALL_CARDS.filter((c) => c.blockId === blk.id).length;
            const active = blockId === blk.id;
            return (
              <button
                key={blk.id}
                type="button"
                onClick={() => setBlockId(blk.id)}
                className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold transition ${
                  active
                    ? 'bg-cyan-600 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                }`}
              >
                {blk.code} · {blk.shortTitle} ({count})
              </button>
            );
          })}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500 dark:border-slate-700 dark:text-slate-400">
          Nenhuma ficha encontrada para os filtros atuais. Limpe a busca ou selecione "Todos os equipamentos".
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((card) => {
            const blk = DIAGNOSTIC_BLOCKS.find((b) => b.id === card.blockId);
            const topCause = card.causes[0];
            return (
              <button
                key={card.id}
                type="button"
                onClick={() => onSelectCard(card)}
                className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 text-left shadow-sm transition hover:border-cyan-500 hover:shadow-md dark:border-slate-800 dark:bg-slate-900/80 dark:hover:border-cyan-500/70"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <span className="inline-flex items-center rounded-md bg-slate-900 px-2 py-0.5 font-mono text-xs font-bold text-cyan-300 dark:bg-slate-950">
                        {card.id}
                      </span>
                      {card.branchPoint && (
                        <span className="inline-flex items-center gap-1 rounded-md bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-bold text-amber-700 dark:text-amber-300">
                          <GitBranch className="h-3 w-3" />
                          Interativa
                        </span>
                      )}
                    </div>
                    <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                      {blk?.shortTitle}
                    </span>
                  </div>

                  <h3 className="mt-2.5 text-sm font-bold text-slate-900 group-hover:text-cyan-600 dark:text-white dark:group-hover:text-cyan-400">
                    {card.title}
                  </h3>
                  <p className="mt-1 line-clamp-2 text-xs text-slate-500 dark:text-slate-400">
                    {card.subtitle}
                  </p>
                </div>

                <div className="mt-3 border-t border-slate-100 pt-2.5 dark:border-slate-800">
                  {topCause && (
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="truncate font-medium text-amber-600 dark:text-amber-400">
                        1ª causa ({topCause.probabilityPct}%): {topCause.title}
                      </span>
                    </div>
                  )}
                  <div className="mt-1.5 flex items-center gap-1.5 text-[11px] text-slate-400">
                    <Wrench className="h-3 w-3 shrink-0" />
                    <span className="truncate">{card.tools.slice(0, 2).join(' · ')}</span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
