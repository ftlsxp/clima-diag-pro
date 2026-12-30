import React, { useMemo, useRef, useState } from 'react';
import { BookOpen, Cpu, PlusCircle, Search, X } from 'lucide-react';
import { searchModels } from '../../data/models';
import type { EquipmentModelSpec } from '../../types/hvac';

interface ModelQuickSearchProps {
  models: EquipmentModelSpec[];
  activeModel: EquipmentModelSpec | null;
  onSelectModel: (model: EquipmentModelSpec) => void;
  onClearModel: () => void;
  onOpenCatalog: (initialQuery?: string, openCreator?: boolean) => void;
}

export const ModelQuickSearch: React.FC<ModelQuickSearchProps> = ({
  models,
  activeModel,
  onSelectModel,
  onClearModel,
  onOpenCatalog,
}) => {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const blurTimer = useRef<number | null>(null);

  const matches = useMemo(() => {
    if (!query.trim()) return models.slice(0, 6);
    return searchModels(models, query).slice(0, 6);
  }, [models, query]);

  const handleFocus = () => {
    if (blurTimer.current) window.clearTimeout(blurTimer.current);
    setOpen(true);
  };

  const handleBlur = () => {
    blurTimer.current = window.setTimeout(() => setOpen(false), 180);
  };

  const handlePick = (spec: EquipmentModelSpec) => {
    onSelectModel(spec);
    setQuery('');
    setOpen(false);
  };

  return (
    <div className="space-y-1.5">
      <div className="flex flex-wrap items-center gap-1.5">
        <div className="relative min-w-[210px] flex-1 sm:max-w-xs">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={query}
            onFocus={handleFocus}
            onBlur={handleBlur}
            onChange={(e) => {
              setQuery(e.target.value);
              setOpen(true);
            }}
            placeholder="Buscar modelo (ex: 42AFVCI12S5, S4-Q12, AR12)..."
            aria-label="Buscar equipamento por código do modelo"
            className="w-full rounded-lg border border-slate-300 bg-slate-50 py-1 pl-8 pr-7 text-xs font-semibold text-slate-800 placeholder:text-slate-400 focus:border-cyan-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Limpar busca de modelo"
              className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}

          {open && (
            <div className="absolute left-0 right-0 top-full z-40 mt-1 max-h-80 overflow-y-auto rounded-xl border border-slate-200 bg-white shadow-xl dark:border-slate-700 dark:bg-[#0d1f3a]">
              {matches.length > 0 ? (
                <div className="divide-y divide-slate-100 dark:divide-slate-800">
                  {matches.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onMouseDown={(e) => {
                        e.preventDefault();
                        handlePick(m);
                      }}
                      className="flex w-full items-start justify-between gap-2 px-3 py-2 text-left hover:bg-slate-50 dark:hover:bg-slate-800/70"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="font-mono text-xs font-black text-cyan-700 dark:text-cyan-300">
                            {m.modelCode}
                          </span>
                          <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                            {m.refrigerant}
                          </span>
                        </div>
                        <div className="truncate text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                          {m.brand} · {m.btu}
                        </div>
                      </div>
                      <div className="shrink-0 text-right text-[10px] font-bold text-slate-500 dark:text-slate-400">
                        <div>
                          {m.liquidPipe} × {m.suctionPipe}
                        </div>
                        <div>Mín. {m.minPipeLengthM} m</div>
                      </div>
                    </button>
                  ))}
                </div>
              ) : (
                <div className="px-3 py-2.5 text-xs text-slate-500 dark:text-slate-400">
                  Nenhum modelo encontrado para &ldquo;{query}&rdquo;.
                </div>
              )}

              <button
                type="button"
                onMouseDown={(e) => {
                  e.preventDefault();
                  setOpen(false);
                  onOpenCatalog(query.trim(), true);
                }}
                className="flex w-full items-center gap-1.5 border-t border-slate-200 bg-cyan-50/70 px-3 py-2 text-left text-[11px] font-extrabold text-cyan-700 hover:bg-cyan-100/70 dark:border-slate-700 dark:bg-cyan-950/40 dark:text-cyan-300 dark:hover:bg-cyan-900/50"
              >
                <PlusCircle className="h-3.5 w-3.5 shrink-0" />
                Não achou? Cadastrar ou pesquisar no GitHub
              </button>
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={() => onOpenCatalog(query.trim(), false)}
          className="inline-flex items-center gap-1 rounded-lg border border-cyan-500/40 bg-cyan-500/10 px-2.5 py-1 text-xs font-bold text-cyan-700 hover:bg-cyan-500/20 dark:text-cyan-300"
        >
          <Cpu className="h-3.5 w-3.5" />
          Catálogo ({models.length})
        </button>
      </div>

      {activeModel && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-cyan-500/30 bg-cyan-50/70 px-2.5 py-1.5 text-[11px] dark:bg-cyan-950/30">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="font-mono font-black text-cyan-800 dark:text-cyan-300">
              {activeModel.modelCode}
            </span>
            <span className="font-semibold text-slate-700 dark:text-slate-200">
              {activeModel.brand} · {activeModel.btu} · {activeModel.refrigerant}
            </span>
            <span className="text-slate-600 dark:text-slate-300">
              <strong>Tubulação:</strong> {activeModel.liquidPipe} × {activeModel.suctionPipe}
            </span>
            <span className="text-slate-600 dark:text-slate-300">
              <strong>Mín./Máx./Desnível:</strong> {activeModel.minPipeLengthM} m /{' '}
              {activeModel.maxPipeLengthM} m / {activeModel.maxElevationM} m
            </span>
            <span className="text-slate-600 dark:text-slate-300">
              <strong>Carga:</strong>{' '}
              {activeModel.factoryChargeGrams
                ? `${activeModel.factoryChargeGrams} g`
                : activeModel.factoryChargeRange ?? 'Conferir etiqueta'}{' '}
              (até {activeModel.prechargedLengthM} m; +{activeModel.extraChargeGPerM} g/m)
            </span>
            <span className="text-slate-600 dark:text-slate-300">
              <strong>Disjuntor:</strong> {activeModel.recommendedBreakerA}
            </span>
            <span className="text-slate-600 dark:text-slate-300">
              <strong>Motor/NTC:</strong> {activeModel.indoorFanMotor} · {activeModel.ntcProfileHint}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => onOpenCatalog(activeModel.modelCode, false)}
              className="inline-flex items-center gap-1 rounded-md border border-slate-300 bg-white px-2 py-0.5 text-[10px] font-bold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            >
              <BookOpen className="h-3 w-3" />
              Ver Ficha
            </button>
            <button
              type="button"
              onClick={onClearModel}
              className="inline-flex items-center gap-1 rounded-md border border-slate-300 bg-white px-2 py-0.5 text-[10px] font-bold text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
            >
              Limpar
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
