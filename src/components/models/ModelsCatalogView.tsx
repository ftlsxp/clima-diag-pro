import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  ClipboardCopy,
  CloudDownload,
  Cpu,
  ExternalLink,
  FileSearch,
  GitBranch,
  PlusCircle,
  RefreshCw,
  Search,
  Sparkles,
  Trash2,
  Wand2,
} from 'lucide-react';
import {
  BRAND_OPTIONS,
  BTU_OPTIONS,
  EQUIPMENT_LABELS,
  REFRIGERANT_OPTIONS,
} from '../../data/blocks';
import { GITHUB_MODELS_RAW_URL, searchModels } from '../../data/models';
import type {
  EquipmentModelSpec,
  EquipmentType,
  RefrigerantType,
} from '../../types/hvac';
import {
  buildGitHubAutoResearchIssueUrl,
  buildGitHubPublishModelIssueUrl,
  buildManualSearchLinks,
  decodeModelCode,
  parseSpecText,
} from '../../utils/modelDecoder';

interface ModelsCatalogViewProps {
  models: EquipmentModelSpec[];
  activeModelCode?: string;
  initialQuery?: string;
  initialOpenCreator?: boolean;
  onApplyModel: (model: EquipmentModelSpec) => void;
  onSaveCustomModel: (model: EquipmentModelSpec) => void;
  onDeleteCustomModel: (id: string) => void;
  onSyncFromGitHub: (remoteModels: EquipmentModelSpec[]) => void;
}

const DEFAULT_DRAFT: EquipmentModelSpec = {
  id: '',
  brand: 'Midea / Springer / Carrier',
  series: 'Linha Split Inverter',
  modelCode: '',
  indoorCode: '',
  outdoorCode: '',
  equipmentType: 'split-inverter',
  cycle: 'Frio',
  btu: '12.000 BTU/h',
  voltage: '220V Monofásico (60 Hz)',
  powerFeed: 'Consultar etiqueta',
  refrigerant: 'R-32',
  factoryChargeGrams: undefined,
  factoryChargeRange: 'Conferir etiqueta da condensadora',
  prechargedLengthM: 5,
  extraChargeGPerM: 15,
  liquidPipe: '1/4"',
  suctionPipe: '3/8"',
  minPipeLengthM: 2,
  maxPipeLengthM: 15,
  maxElevationM: 10,
  recommendedBreakerA: '15 A',
  interconnectCable: '4 x 1,5 mm²',
  nominalCurrentA: '',
  indoorFanMotor: 'BLDC (5 fios DC)',
  ntcProfileHint: 'NTC 10 kΩ (conferir manual)',
  notes: '',
  manualUrl: '',
  sourceLabel: 'Cadastro em campo — ClimaDiag PRO',
  verified: false,
  isCustom: true,
};

export const ModelsCatalogView: React.FC<ModelsCatalogViewProps> = ({
  models,
  activeModelCode,
  initialQuery = '',
  initialOpenCreator = false,
  onApplyModel,
  onSaveCustomModel,
  onDeleteCustomModel,
  onSyncFromGitHub,
}) => {
  const [query, setQuery] = useState(initialQuery);
  const [brandFilter, setBrandFilter] = useState('Todas');
  const [refFilter, setRefFilter] = useState<'Todos' | RefrigerantType>('Todos');
  const [showCreator, setShowCreator] = useState(initialOpenCreator);
  const [syncStatus, setSyncStatus] = useState<string | null>(null);
  const [syncing, setSyncing] = useState(false);

  // Creator / Automation state
  const [draft, setDraft] = useState<EquipmentModelSpec>(() => ({
    ...DEFAULT_DRAFT,
    modelCode: initialQuery.trim().toUpperCase(),
  }));
  const [rawSpecText, setRawSpecText] = useState('');
  const [decodeFeedback, setDecodeFeedback] = useState<string[]>([]);
  const [creatorNotice, setCreatorNotice] = useState<string | null>(null);

  useEffect(() => {
    if (initialQuery) setQuery(initialQuery);
  }, [initialQuery]);

  useEffect(() => {
    if (initialOpenCreator) {
      setShowCreator(true);
      if (initialQuery.trim()) {
        setDraft((prev) => ({ ...prev, modelCode: initialQuery.trim().toUpperCase() }));
      }
    }
  }, [initialOpenCreator, initialQuery]);

  const brandsInCatalog = useMemo(() => {
    const set = new Set(models.map((m) => m.brand));
    return ['Todas', ...Array.from(set).sort((a, b) => a.localeCompare(b, 'pt-BR'))];
  }, [models]);

  const filteredModels = useMemo(
    () => searchModels(models, query, brandFilter, refFilter),
    [models, query, brandFilter, refFilter]
  );

  const handleSync = async () => {
    setSyncing(true);
    setSyncStatus(null);
    try {
      const resp = await fetch(GITHUB_MODELS_RAW_URL, { cache: 'no-store' });
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      const data = (await resp.json()) as EquipmentModelSpec[];
      if (!Array.isArray(data) || data.length === 0) {
        throw new Error('Lista vazia recebida do GitHub');
      }
      onSyncFromGitHub(data);
      setSyncStatus(`Sincronizado com sucesso: ${data.length} modelos atualizados do GitHub.`);
    } catch {
      setSyncStatus('Não foi possível sincronizar agora (sem internet ou repositório indisponível). O cache offline continua ativo.');
    } finally {
      setSyncing(false);
    }
  };

  const handleDecodeCode = () => {
    if (!draft.modelCode.trim()) {
      setCreatorNotice('Digite o código do modelo antes de decodificar.');
      return;
    }
    const { partial, inferredNotes } = decodeModelCode(draft.brand, draft.modelCode);
    setDraft((prev) => ({
      ...prev,
      ...partial,
      isCustom: true,
    }));
    setDecodeFeedback(
      inferredNotes.length > 0
        ? inferredNotes
        : ['Prefixo genérico: revise marca, gás e tubulação com base na etiqueta.']
    );
    setCreatorNotice('Campos preenchidos automaticamente pela nomenclatura do código.');
  };

  const handleExtractFromText = () => {
    if (!rawSpecText.trim()) {
      setCreatorNotice('Cole o trecho da ficha técnica ou manual antes de extrair.');
      return;
    }
    const { extracted, hits } = parseSpecText(rawSpecText);
    if (hits.length === 0) {
      setCreatorNotice('Nenhum parâmetro técnico reconhecido no texto colado.');
      return;
    }
    setDraft((prev) => ({
      ...prev,
      ...extracted,
      sourceLabel: 'Extraído de ficha/manual — ClimaDiag PRO',
    }));
    setDecodeFeedback(hits);
    setCreatorNotice(`Extraídos ${hits.length} dado(s) técnicos do texto colado.`);
  };

  const buildCleanDraft = (): EquipmentModelSpec | null => {
    const code = draft.modelCode.trim().toUpperCase();
    if (!code) {
      setCreatorNotice('Informe o código do modelo para salvar ou publicar.');
      return null;
    }
    return {
      ...draft,
      id: draft.id || `custom-${code.toLowerCase().replace(/[^a-z0-9]/g, '')}`,
      modelCode: code,
      isCustom: true,
    };
  };

  const handleSaveOffline = () => {
    const clean = buildCleanDraft();
    if (!clean) return;
    onSaveCustomModel(clean);
    onApplyModel(clean);
    setCreatorNotice(`Modelo ${clean.modelCode} salvo no aparelho (offline) e aplicado na bancada.`);
  };

  const handleCopyJson = async () => {
    const clean = buildCleanDraft();
    if (!clean) return;
    const exportObj = { ...clean, isCustom: false };
    try {
      await navigator.clipboard.writeText(JSON.stringify(exportObj, null, 2));
      setCreatorNotice('JSON do modelo copiado para a área de transferência.');
    } catch {
      setCreatorNotice('Não foi possível copiar automaticamente; use o botão de envio ao GitHub.');
    }
  };

  const searchLinks = useMemo(
    () => buildManualSearchLinks(draft.brand, draft.modelCode || query || 'ar condicionado'),
    [draft.brand, draft.modelCode, query]
  );

  const autoResearchUrl = useMemo(
    () =>
      buildGitHubAutoResearchIssueUrl(
        draft.brand,
        draft.modelCode || query.trim() || 'NOVO-MODELO',
        draft.notes
      ),
    [draft.brand, draft.modelCode, draft.notes, query]
  );

  const publishReadyUrl = useMemo(() => {
    const clean = {
      ...draft,
      id:
        draft.id ||
        `model-${(draft.modelCode || 'novo').toLowerCase().replace(/[^a-z0-9]/g, '')}`,
      modelCode: (draft.modelCode || 'NOVO-MODELO').trim().toUpperCase(),
      isCustom: false,
    };
    return buildGitHubPublishModelIssueUrl(clean);
  }, [draft]);

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#0d1f3a]">
        <div>
          <h1 className="flex items-center gap-2 text-lg font-black text-slate-900 dark:text-white">
            <Cpu className="h-5 w-5 text-cyan-500" />
            Catálogo Técnico de Modelos ({models.length})
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Consulte fluido refrigerante, carga de fábrica, bitolas, metragem mínima/máxima, disjuntor e motor. Funciona 100% offline.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleSync}
            disabled={syncing}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100 disabled:opacity-60 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${syncing ? 'animate-spin' : ''}`} />
            {syncing ? 'Sincronizando...' : 'Sincronizar do GitHub'}
          </button>

          <button
            type="button"
            onClick={() => setShowCreator((s) => !s)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-cyan-600 px-3 py-2 text-xs font-extrabold text-white hover:bg-cyan-500"
          >
            <PlusCircle className="h-3.5 w-3.5" />
            {showCreator ? 'Fechar Cadastro' : '+ Novo Modelo (Automático)'}
          </button>
        </div>
      </div>

      {syncStatus && (
        <div className="rounded-xl border border-cyan-500/30 bg-cyan-50 px-4 py-2.5 text-xs font-semibold text-cyan-900 dark:bg-cyan-950/40 dark:text-cyan-200">
          {syncStatus}
        </div>
      )}

      {/* Automated New Model Panel */}
      {showCreator && (
        <div className="space-y-4 rounded-2xl border border-cyan-500/40 bg-white p-4 shadow-sm dark:bg-[#0d1f3a]">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3 dark:border-slate-800">
            <div>
              <h2 className="flex items-center gap-2 text-sm font-black text-slate-900 dark:text-white">
                <Wand2 className="h-4 w-4 text-cyan-500" />
                Cadastro Assistido e Atualização Automática no GitHub
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Informe marca e modelo para decodificar na hora, extrair dados de um manual copiado ou pedir ao robô do GitHub para pesquisar e atualizar o banco.
              </p>
            </div>
          </div>

          {/* Step 1: Brand + Code + One-Click Actions */}
          <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
            <div className="md:col-span-4">
              <label className="mb-1 block text-[11px] font-bold uppercase text-slate-500 dark:text-slate-400">
                Marca
              </label>
              <select
                value={draft.brand}
                onChange={(e) => setDraft((d) => ({ ...d, brand: e.target.value }))}
                className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-bold dark:border-slate-700 dark:bg-slate-950"
              >
                {BRAND_OPTIONS.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-4">
              <label className="mb-1 block text-[11px] font-bold uppercase text-slate-500 dark:text-slate-400">
                Código do Modelo
              </label>
              <input
                type="text"
                value={draft.modelCode}
                onChange={(e) =>
                  setDraft((d) => ({ ...d, modelCode: e.target.value.toUpperCase() }))
                }
                placeholder="Ex: S4-Q18KL31C ou 42AFVCI12S5"
                className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 font-mono text-xs font-bold dark:border-slate-700 dark:bg-slate-950"
              />
            </div>

            <div className="flex flex-wrap items-end gap-2 md:col-span-4">
              <button
                type="button"
                onClick={handleDecodeCode}
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#0e2444] px-3 py-2 text-xs font-extrabold text-white hover:bg-[#153563] dark:bg-cyan-600 dark:hover:bg-cyan-500"
              >
                <Sparkles className="h-3.5 w-3.5" />
                Decodificar Código
              </button>
              <a
                href={autoResearchUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-xs font-extrabold text-amber-700 hover:bg-amber-500/20 dark:text-amber-300"
              >
                <GitBranch className="h-3.5 w-3.5" />
                Pesquisar via Robô GitHub
              </a>
            </div>
          </div>

          {/* Quick manual links */}
          <div className="flex flex-wrap items-center gap-2 text-[11px]">
            <span className="font-bold text-slate-500 dark:text-slate-400">
              Buscar material do fabricante:
            </span>
            <a
              href={searchLinks.googleManualPdf}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-2 py-1 font-bold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <FileSearch className="h-3 w-3 text-cyan-500" />
              Manual PDF (Google)
              <ExternalLink className="h-2.5 w-2.5" />
            </a>
            <a
              href={searchLinks.googleSpecs}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-2 py-1 font-bold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <Search className="h-3 w-3 text-cyan-500" />
              Ficha Técnica / Gás
              <ExternalLink className="h-2.5 w-2.5" />
            </a>
            <a
              href={searchLinks.brandPortal}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-2 py-1 font-bold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              Portal Oficial ({draft.brand})
              <ExternalLink className="h-2.5 w-2.5" />
            </a>
          </div>

          {/* Step 2: Paste spec text for automatic extraction */}
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950/60">
            <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
              <label className="text-[11px] font-bold uppercase text-slate-600 dark:text-slate-300">
                Colar texto do manual / ficha técnica (opcional — extração automática)
              </label>
              <button
                type="button"
                onClick={handleExtractFromText}
                className="inline-flex items-center gap-1 rounded-lg bg-slate-800 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-slate-700 dark:bg-slate-700 dark:hover:bg-slate-600"
              >
                <Wand2 className="h-3 w-3" />
                Extrair Dados do Texto
              </button>
            </div>
            <textarea
              rows={2}
              value={rawSpecText}
              onChange={(e) => setRawSpecText(e.target.value)}
              placeholder="Ex: Fluido R-32, carga 650 g, tubulação 1/4 e 1/2, mínimo 3 m, máximo 20 m, desnível 10 m, disjuntor 16 A..."
              className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900"
            />
          </div>

          {decodeFeedback.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {decodeFeedback.map((note, idx) => (
                <span
                  key={idx}
                  className="rounded-md bg-emerald-500/10 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300"
                >
                  {note}
                </span>
              ))}
            </div>
          )}

          {/* Step 3: Structured Editable Fields */}
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            <div>
              <label className="mb-1 block text-[10px] font-bold uppercase text-slate-500">
                Tipo
              </label>
              <select
                value={draft.equipmentType}
                onChange={(e) =>
                  setDraft((d) => ({ ...d, equipmentType: e.target.value as EquipmentType }))
                }
                className="w-full rounded-lg border border-slate-300 bg-slate-50 px-2 py-1.5 text-xs font-semibold dark:border-slate-700 dark:bg-slate-950"
              >
                {Object.entries(EQUIPMENT_LABELS).map(([k, l]) => (
                  <option key={k} value={k}>
                    {l}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-[10px] font-bold uppercase text-slate-500">
                Capacidade
              </label>
              <select
                value={draft.btu}
                onChange={(e) => setDraft((d) => ({ ...d, btu: e.target.value }))}
                className="w-full rounded-lg border border-slate-300 bg-slate-50 px-2 py-1.5 text-xs font-semibold dark:border-slate-700 dark:bg-slate-950"
              >
                {BTU_OPTIONS.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-[10px] font-bold uppercase text-slate-500">
                Fluido
              </label>
              <select
                value={draft.refrigerant}
                onChange={(e) =>
                  setDraft((d) => ({ ...d, refrigerant: e.target.value as RefrigerantType }))
                }
                className="w-full rounded-lg border border-slate-300 bg-slate-50 px-2 py-1.5 font-mono text-xs font-bold dark:border-slate-700 dark:bg-slate-950"
              >
                {REFRIGERANT_OPTIONS.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-[10px] font-bold uppercase text-slate-500">
                Ciclo
              </label>
              <select
                value={draft.cycle}
                onChange={(e) =>
                  setDraft((d) => ({ ...d, cycle: e.target.value as 'Frio' | 'Quente/Frio' }))
                }
                className="w-full rounded-lg border border-slate-300 bg-slate-50 px-2 py-1.5 text-xs font-semibold dark:border-slate-700 dark:bg-slate-950"
              >
                <option value="Frio">Frio</option>
                <option value="Quente/Frio">Quente/Frio</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-[10px] font-bold uppercase text-slate-500">
                Tubo Líquido (Fino)
              </label>
              <input
                type="text"
                value={draft.liquidPipe}
                onChange={(e) => setDraft((d) => ({ ...d, liquidPipe: e.target.value }))}
                className="w-full rounded-lg border border-slate-300 bg-slate-50 px-2 py-1.5 font-mono text-xs font-bold dark:border-slate-700 dark:bg-slate-950"
              />
            </div>

            <div>
              <label className="mb-1 block text-[10px] font-bold uppercase text-slate-500">
                Tubo Sucção (Grosso)
              </label>
              <input
                type="text"
                value={draft.suctionPipe}
                onChange={(e) => setDraft((d) => ({ ...d, suctionPipe: e.target.value }))}
                className="w-full rounded-lg border border-slate-300 bg-slate-50 px-2 py-1.5 font-mono text-xs font-bold dark:border-slate-700 dark:bg-slate-950"
              />
            </div>

            <div>
              <label className="mb-1 block text-[10px] font-bold uppercase text-slate-500">
                Mínimo (m)
              </label>
              <input
                type="number"
                step="0.5"
                value={draft.minPipeLengthM}
                onChange={(e) =>
                  setDraft((d) => ({ ...d, minPipeLengthM: Number(e.target.value) || 0 }))
                }
                className="w-full rounded-lg border border-slate-300 bg-slate-50 px-2 py-1.5 font-mono text-xs font-bold dark:border-slate-700 dark:bg-slate-950"
              />
            </div>

            <div>
              <label className="mb-1 block text-[10px] font-bold uppercase text-slate-500">
                Máximo / Desnível (m)
              </label>
              <div className="flex gap-1">
                <input
                  type="number"
                  value={draft.maxPipeLengthM}
                  onChange={(e) =>
                    setDraft((d) => ({ ...d, maxPipeLengthM: Number(e.target.value) || 0 }))
                  }
                  aria-label="Comprimento máximo em metros"
                  className="w-1/2 rounded-lg border border-slate-300 bg-slate-50 px-2 py-1.5 font-mono text-xs font-bold dark:border-slate-700 dark:bg-slate-950"
                />
                <input
                  type="number"
                  value={draft.maxElevationM}
                  onChange={(e) =>
                    setDraft((d) => ({ ...d, maxElevationM: Number(e.target.value) || 0 }))
                  }
                  aria-label="Desnível máximo em metros"
                  className="w-1/2 rounded-lg border border-slate-300 bg-slate-50 px-2 py-1.5 font-mono text-xs font-bold dark:border-slate-700 dark:bg-slate-950"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-[10px] font-bold uppercase text-slate-500">
                Carga Fábrica (g)
              </label>
              <input
                type="number"
                value={draft.factoryChargeGrams ?? ''}
                onChange={(e) =>
                  setDraft((d) => ({
                    ...d,
                    factoryChargeGrams: e.target.value ? Number(e.target.value) : undefined,
                  }))
                }
                placeholder="Ex: 533"
                className="w-full rounded-lg border border-slate-300 bg-slate-50 px-2 py-1.5 font-mono text-xs font-bold dark:border-slate-700 dark:bg-slate-950"
              />
            </div>

            <div>
              <label className="mb-1 block text-[10px] font-bold uppercase text-slate-500">
                Pré-carga / Extra (g/m)
              </label>
              <div className="flex gap-1">
                <input
                  type="number"
                  step="0.5"
                  value={draft.prechargedLengthM}
                  onChange={(e) =>
                    setDraft((d) => ({ ...d, prechargedLengthM: Number(e.target.value) || 0 }))
                  }
                  aria-label="Metragem pré-carregada"
                  className="w-1/2 rounded-lg border border-slate-300 bg-slate-50 px-2 py-1.5 font-mono text-xs font-bold dark:border-slate-700 dark:bg-slate-950"
                />
                <input
                  type="number"
                  value={draft.extraChargeGPerM}
                  onChange={(e) =>
                    setDraft((d) => ({ ...d, extraChargeGPerM: Number(e.target.value) || 0 }))
                  }
                  aria-label="Acréscimo de gás por metro"
                  className="w-1/2 rounded-lg border border-slate-300 bg-slate-50 px-2 py-1.5 font-mono text-xs font-bold dark:border-slate-700 dark:bg-slate-950"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-[10px] font-bold uppercase text-slate-500">
                Disjuntor
              </label>
              <input
                type="text"
                value={draft.recommendedBreakerA}
                onChange={(e) =>
                  setDraft((d) => ({ ...d, recommendedBreakerA: e.target.value }))
                }
                className="w-full rounded-lg border border-slate-300 bg-slate-50 px-2 py-1.5 text-xs font-bold dark:border-slate-700 dark:bg-slate-950"
              />
            </div>

            <div>
              <label className="mb-1 block text-[10px] font-bold uppercase text-slate-500">
                Motor Interno
              </label>
              <select
                value={draft.indoorFanMotor}
                onChange={(e) =>
                  setDraft((d) => ({
                    ...d,
                    indoorFanMotor: e.target.value as EquipmentModelSpec['indoorFanMotor'],
                  }))
                }
                className="w-full rounded-lg border border-slate-300 bg-slate-50 px-2 py-1.5 text-xs font-semibold dark:border-slate-700 dark:bg-slate-950"
              >
                <option value="BLDC (5 fios DC)">BLDC (5 fios DC)</option>
                <option value="AC / PG (3 fios + Hall)">AC / PG (3 fios + Hall)</option>
                <option value="AC (Capacitor)">AC (Capacitor)</option>
                <option value="Consultar placa">Consultar placa</option>
              </select>
            </div>
          </div>

          {creatorNotice && (
            <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
              {creatorNotice}
            </div>
          )}

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <button
              type="button"
              onClick={handleSaveOffline}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-extrabold text-white hover:bg-emerald-500"
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              Salvar no Celular (Offline)
            </button>

            <a
              href={publishReadyUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#0e2444] px-3.5 py-2 text-xs font-extrabold text-white hover:bg-[#173665] dark:bg-cyan-600 dark:hover:bg-cyan-500"
            >
              <CloudDownload className="h-3.5 w-3.5" />
              Enviar Ficha Pronta para o GitHub
              <ExternalLink className="h-3 w-3" />
            </a>

            <button
              type="button"
              onClick={handleCopyJson}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            >
              <ClipboardCopy className="h-3.5 w-3.5" />
              Copiar JSON
            </button>
          </div>
        </div>
      )}

      {/* Search & Filters */}
      <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-[#0d1f3a]">
        <div className="relative min-w-[220px] flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filtrar por código (evaporadora/condensadora), linha ou BTU..."
            className="w-full rounded-xl border border-slate-300 bg-slate-50 py-2 pl-9 pr-3 text-xs font-semibold dark:border-slate-700 dark:bg-slate-950"
          />
        </div>

        <select
          value={brandFilter}
          onChange={(e) => setBrandFilter(e.target.value)}
          aria-label="Filtrar por marca"
          className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-bold dark:border-slate-700 dark:bg-slate-950"
        >
          {brandsInCatalog.map((b) => (
            <option key={b} value={b}>
              {b === 'Todas' ? 'Todas as marcas' : b}
            </option>
          ))}
        </select>

        <div className="flex flex-wrap gap-1">
          {(['Todos', 'R-32', 'R-410A', 'R-22'] as const).map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setRefFilter(r)}
              className={`rounded-lg px-2.5 py-1.5 text-xs font-bold ${
                refFilter === r
                  ? 'bg-cyan-600 text-white'
                  : 'border border-slate-300 bg-slate-50 text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
              }`}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      {/* Results Grid */}
      {filteredModels.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center dark:border-slate-700 dark:bg-[#0d1f3a]">
          <p className="text-sm font-bold text-slate-700 dark:text-slate-200">
            Nenhum modelo encontrado no catálogo para &ldquo;{query}&rdquo;.
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Use o cadastro automático acima para decodificar o código ou acionar a pesquisa automática no GitHub.
          </p>
          <button
            type="button"
            onClick={() => {
              setDraft((d) => ({ ...d, modelCode: query.trim().toUpperCase() }));
              setShowCreator(true);
            }}
            className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-cyan-600 px-4 py-2 text-xs font-extrabold text-white hover:bg-cyan-500"
          >
            <PlusCircle className="h-4 w-4" />
            Cadastrar &ldquo;{query.trim().toUpperCase() || 'Novo Modelo'}&rdquo;
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
          {filteredModels.map((m) => {
            const isActive = activeModelCode === m.modelCode;
            return (
              <div
                key={m.id}
                className={`flex flex-col justify-between rounded-2xl border bg-white p-4 transition dark:bg-[#0d1f3a] ${
                  isActive
                    ? 'border-cyan-500 ring-2 ring-cyan-500/20'
                    : 'border-slate-200 dark:border-slate-800'
                }`}
              >
                <div className="space-y-2.5">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-mono text-sm font-black text-cyan-700 dark:text-cyan-300">
                          {m.modelCode}
                        </span>
                        <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-extrabold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                          {m.refrigerant}
                        </span>
                        <span className="rounded-md bg-cyan-500/10 px-2 py-0.5 text-[10px] font-extrabold text-cyan-700 dark:text-cyan-300">
                          {m.btu}
                        </span>
                        {m.isCustom && (
                          <span className="rounded-md bg-amber-500/15 px-2 py-0.5 text-[10px] font-extrabold text-amber-700 dark:text-amber-300">
                            LOCAL
                          </span>
                        )}
                      </div>
                      <div className="mt-0.5 text-xs font-bold text-slate-800 dark:text-slate-100">
                        {m.brand} · {m.series}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        {EQUIPMENT_LABELS[m.equipmentType]} · Ciclo {m.cycle} · {m.voltage}
                      </div>
                    </div>

                    {m.isCustom && (
                      <button
                        type="button"
                        onClick={() => onDeleteCustomModel(m.id)}
                        aria-label={`Remover modelo ${m.modelCode}`}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-500/10 hover:text-rose-500"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-2 rounded-xl bg-slate-50 p-2.5 text-[11px] dark:bg-slate-950/60">
                    <div>
                      <span className="font-bold text-slate-500">Tubulação: </span>
                      <span className="font-mono font-bold text-slate-800 dark:text-slate-100">
                        {m.liquidPipe} × {m.suctionPipe}
                      </span>
                    </div>
                    <div>
                      <span className="font-bold text-slate-500">Metragem Mín./Máx.: </span>
                      <span className="font-bold text-slate-800 dark:text-slate-100">
                        {m.minPipeLengthM} m / {m.maxPipeLengthM} m
                      </span>
                    </div>
                    <div>
                      <span className="font-bold text-slate-500">Desnível Máx.: </span>
                      <span className="font-bold text-slate-800 dark:text-slate-100">
                        {m.maxElevationM} m
                      </span>
                    </div>
                    <div>
                      <span className="font-bold text-slate-500">Carga Fábrica: </span>
                      <span className="font-bold text-slate-800 dark:text-slate-100">
                        {m.factoryChargeGrams
                          ? `${m.factoryChargeGrams} g`
                          : m.factoryChargeRange ?? 'Conferir etiqueta'}
                      </span>
                    </div>
                    <div>
                      <span className="font-bold text-slate-500">Pré-carga / Extra: </span>
                      <span className="font-bold text-slate-800 dark:text-slate-100">
                        até {m.prechargedLengthM} m (+{m.extraChargeGPerM} g/m)
                      </span>
                    </div>
                    <div>
                      <span className="font-bold text-slate-500">Disjuntor / Cabo: </span>
                      <span className="font-bold text-slate-800 dark:text-slate-100">
                        {m.recommendedBreakerA} · {m.interconnectCable}
                      </span>
                    </div>
                    <div className="col-span-2">
                      <span className="font-bold text-slate-500">Motor / NTC: </span>
                      <span className="text-slate-800 dark:text-slate-200">
                        {m.indoorFanMotor} · {m.ntcProfileHint}
                      </span>
                    </div>
                    {(m.indoorCode || m.outdoorCode) && (
                      <div className="col-span-2">
                        <span className="font-bold text-slate-500">Evap. / Cond.: </span>
                        <span className="font-mono text-slate-700 dark:text-slate-300">
                          {m.indoorCode || '—'} / {m.outdoorCode || '—'}
                        </span>
                      </div>
                    )}
                  </div>

                  {m.notes && (
                    <p className="text-[11px] text-slate-600 dark:text-slate-300">{m.notes}</p>
                  )}
                </div>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-2.5 dark:border-slate-800">
                  <div className="flex flex-wrap items-center gap-2 text-[10px] text-slate-500 dark:text-slate-400">
                    <span>{m.sourceLabel}</span>
                    {m.manualUrl && (
                      <a
                        href={m.manualUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-0.5 font-bold text-cyan-600 hover:underline dark:text-cyan-400"
                      >
                        Manual Oficial <ExternalLink className="h-2.5 w-2.5" />
                      </a>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => onApplyModel(m)}
                    className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-extrabold ${
                      isActive
                        ? 'bg-emerald-600 text-white'
                        : 'bg-[#0e2444] text-white hover:bg-[#173665] dark:bg-cyan-600 dark:hover:bg-cyan-500'
                    }`}
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    {isActive ? 'Aplicado na Bancada' : 'Aplicar na Bancada'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
