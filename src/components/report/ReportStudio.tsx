import React, { useEffect, useMemo, useState } from 'react';
import {
  Check,
  Copy,
  Eye,
  Lock,
  Maximize2,
  Minimize2,
  Plus,
  Printer,
  Save,
  Send,
  Trash2,
} from 'lucide-react';
import {
  BRAND_OPTIONS,
  BTU_OPTIONS,
  EQUIPMENT_LABELS,
  REFRIGERANT_OPTIONS,
  WARRANTY_OPTIONS,
} from '../../data/blocks';
import type {
  EquipmentType,
  RefrigerantType,
  ReportLineItem,
  ReportUnit,
  ServiceCatalogItem,
  ServiceReport,
  TechProfile,
} from '../../types/hvac';
import { generatePixPayload, generatePixQrDataUrl } from '../../utils/pix';

interface ReportStudioProps {
  report: ServiceReport;
  profile: TechProfile;
  services: ServiceCatalogItem[];
  onUpdateReport: (next: ServiceReport) => void;
  onSaveReportToHistory: (report: ServiceReport) => void;
  onNewReport: () => void;
  clientFullscreen: boolean;
  onToggleClientFullscreen: (v: boolean) => void;
}

export const ReportStudio: React.FC<ReportStudioProps> = ({
  report,
  profile,
  services,
  onUpdateReport,
  onSaveReportToHistory,
  onNewReport,
  clientFullscreen,
  onToggleClientFullscreen,
}) => {
  const [viewMode, setViewMode] = useState<'tech' | 'client'>('tech');
  const [selectedServiceId, setSelectedServiceId] = useState<string>(services[0]?.id ?? '');
  const [pixPayload, setPixPayload] = useState('');
  const [pixQrUrl, setPixQrUrl] = useState('');
  const [copiedPix, setCopiedPix] = useState(false);
  const [copiedWa, setCopiedWa] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  const totals = useMemo(() => {
    const revenue = report.items.reduce((acc, it) => acc + it.unitPrice * it.qty, 0);
    const partCost = report.items.reduce(
      (acc, it) => acc + (it.partInBag ? 0 : it.partCost * it.qty),
      0
    );
    const profit = revenue - partCost;
    const marginPct = revenue > 0 ? Math.round((profit / revenue) * 100) : 0;
    return { revenue, partCost, profit, marginPct };
  }, [report.items]);

  useEffect(() => {
    let active = true;
    const payload = generatePixPayload({
      pixKey: profile.pixKey,
      merchantName: profile.pixRecipient || profile.companyName,
      merchantCity: profile.city,
      amount: totals.revenue,
      txid: `LAUDO${report.reportNumber}`,
    });
    setPixPayload(payload);
    if (payload) {
      generatePixQrDataUrl(payload).then((url) => {
        if (active) setPixQrUrl(url);
      });
    } else {
      setPixQrUrl('');
    }
    return () => {
      active = false;
    };
  }, [profile.pixKey, profile.pixRecipient, profile.companyName, profile.city, totals.revenue, report.reportNumber]);

  const addUnit = () => {
    const newUnit: ReportUnit = {
      id: `unit-${Date.now()}`,
      equipmentType: 'split-inverter',
      brand: BRAND_OPTIONS[0],
      btu: '12.000 BTU/h',
      refrigerant: 'R-32',
      location: `Ambiente ${report.units.length + 1}`,
      symptom: 'Avaliação técnica na bancada',
      confirmedCause: '',
      readings: [],
      preventionText: 'Prevenção contra queima de placa e compressor com aferição documentada.',
      avoidedCostText: 'R$ 850 a R$ 1.800',
    };
    onUpdateReport({ ...report, units: [...report.units, newUnit] });
  };

  const updateUnit = (unitId: string, patch: Partial<ReportUnit>) => {
    onUpdateReport({
      ...report,
      units: report.units.map((u) => (u.id === unitId ? { ...u, ...patch } : u)),
    });
  };

  const removeUnit = (unitId: string) => {
    if (report.units.length <= 1) return;
    onUpdateReport({
      ...report,
      units: report.units.filter((u) => u.id !== unitId),
    });
  };

  const removeReading = (unitId: string, readingId: string) => {
    onUpdateReport({
      ...report,
      units: report.units.map((u) =>
        u.id === unitId
          ? { ...u, readings: u.readings.filter((r) => r.id !== readingId) }
          : u
      ),
    });
  };

  const addServiceFromCatalog = () => {
    const srv = services.find((s) => s.id === selectedServiceId);
    if (!srv) return;
    const item: ReportLineItem = {
      id: `item-${Date.now()}`,
      serviceId: srv.id,
      clientLabel: srv.clientLabel,
      internalNote: srv.name,
      unitPrice: srv.defaultPrice,
      partCost: srv.defaultPartCost,
      partInBag: false,
      qty: 1,
    };
    onUpdateReport({ ...report, items: [...report.items, item] });
  };

  const addCustomService = () => {
    const item: ReportLineItem = {
      id: `item-${Date.now()}`,
      clientLabel: 'Serviço técnico especializado e comissionamento',
      internalNote: 'Serviço personalizado',
      unitPrice: 250,
      partCost: 0,
      partInBag: true,
      qty: 1,
    };
    onUpdateReport({ ...report, items: [...report.items, item] });
  };

  const updateItem = (itemId: string, patch: Partial<ReportLineItem>) => {
    onUpdateReport({
      ...report,
      items: report.items.map((it) => (it.id === itemId ? { ...it, ...patch } : it)),
    });
  };

  const removeItem = (itemId: string) => {
    onUpdateReport({
      ...report,
      items: report.items.filter((it) => it.id !== itemId),
    });
  };

  const buildWhatsappMessage = () => {
    const lines = [
      `*LAUDO DE APROVAÇÃO Nº ${report.reportNumber}*`,
      `Empresa: ${profile.companyName}`,
      report.clientName ? `Cliente: ${report.clientName}` : '',
      `Garantia: ${report.warrantyLabel}`,
      '',
      ...report.units.flatMap((u, idx) => [
        `*Equipamento ${idx + 1}:* ${EQUIPMENT_LABELS[u.equipmentType]} ${u.brand} ${u.btu} (${u.refrigerant})`,
        u.confirmedCause ? `Diagnóstico: ${u.confirmedCause}` : '',
        ...u.readings.map((r) => `- ${r.label}: ${r.value} [${r.status === 'NAO_E_DEFEITO' ? 'NÃO É DEFEITO' : r.status}]`),
        '',
      ]),
      '*Serviços Propostos:*',
      ...report.items.map(
        (it) => `- ${it.qty}x ${it.clientLabel}: R$ ${(it.unitPrice * it.qty).toFixed(2)}`
      ),
      '',
      `*VALOR TOTAL: R$ ${totals.revenue.toFixed(2)}*`,
      pixPayload ? `Pix Copia e Cola: ${pixPayload}` : `Chave Pix: ${profile.pixKey}`,
      'Responda APROVADO para autorizar o serviço.',
    ];
    return lines.filter(Boolean).join('\n');
  };

  const handleCopyPix = async () => {
    if (!pixPayload) return;
    await navigator.clipboard.writeText(pixPayload);
    setCopiedPix(true);
    setTimeout(() => setCopiedPix(false), 2500);
  };

  const handleCopyWa = async () => {
    await navigator.clipboard.writeText(buildWhatsappMessage());
    setCopiedWa(true);
    setTimeout(() => setCopiedWa(false), 2500);
  };

  const handleSave = () => {
    onSaveReportToHistory(report);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2500);
  };

  const effectiveView = clientFullscreen ? 'client' : viewMode;

  return (
    <div className="space-y-4">
      <div className="no-print flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center gap-1.5 rounded-xl bg-slate-100 p-1 dark:bg-slate-950">
          <button
            type="button"
            onClick={() => {
              onToggleClientFullscreen(false);
              setViewMode('tech');
            }}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
              effectiveView === 'tech'
                ? 'bg-[#0e2444] text-white'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            <Lock className="h-3.5 w-3.5" />
            Tela do Técnico (Privada)
          </button>
          <button
            type="button"
            onClick={() => setViewMode('client')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
              effectiveView === 'client'
                ? 'bg-emerald-600 text-white'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            <Eye className="h-3.5 w-3.5" />
            Laudo de Aprovação (Cliente)
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setViewMode('client');
              onToggleClientFullscreen(!clientFullscreen);
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            {clientFullscreen ? (
              <>
                <Minimize2 className="h-3.5 w-3.5" />
                Sair Tela Cheia
              </>
            ) : (
              <>
                <Maximize2 className="h-3.5 w-3.5" />
                Tela Cheia Cliente
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleSave}
            className="inline-flex items-center gap-1.5 rounded-xl bg-cyan-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-cyan-500"
          >
            <Save className="h-3.5 w-3.5" />
            {savedNotice ? 'Salvo!' : 'Salvar Laudo'}
          </button>

          <button
            type="button"
            onClick={onNewReport}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <Plus className="h-3.5 w-3.5" />
            Novo
          </button>
        </div>
      </div>

      {effectiveView === 'tech' && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Dados do Atendimento · Laudo Nº {report.reportNumber}
              </h3>
              <select
                value={report.status}
                onChange={(e) =>
                  onUpdateReport({
                    ...report,
                    status: e.target.value as ServiceReport['status'],
                  })
                }
                className="rounded-lg border border-slate-300 bg-slate-50 px-2.5 py-1 text-xs font-bold dark:border-slate-700 dark:bg-slate-950"
              >
                <option value="rascunho">Rascunho</option>
                <option value="enviado">Enviado ao Cliente</option>
                <option value="aprovado">Aprovado</option>
              </select>
            </div>

            <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-4">
              <input
                type="text"
                value={report.clientName}
                onChange={(e) => onUpdateReport({ ...report, clientName: e.target.value })}
                placeholder="Nome do cliente"
                className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-semibold dark:border-slate-700 dark:bg-slate-950"
              />
              <input
                type="text"
                value={report.clientPhone}
                onChange={(e) => onUpdateReport({ ...report, clientPhone: e.target.value })}
                placeholder="WhatsApp (ex: 11 99999-0000)"
                className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-semibold dark:border-slate-700 dark:bg-slate-950"
              />
              <input
                type="text"
                value={report.clientAddress}
                onChange={(e) => onUpdateReport({ ...report, clientAddress: e.target.value })}
                placeholder="Endereço / Apartamento"
                className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-semibold dark:border-slate-700 dark:bg-slate-950"
              />
              <select
                value={report.warrantyLabel}
                onChange={(e) => onUpdateReport({ ...report, warrantyLabel: e.target.value })}
                className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-semibold dark:border-slate-700 dark:bg-slate-950"
              >
                {WARRANTY_OPTIONS.map((w) => (
                  <option key={w} value={w}>
                    {w}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Cofre Multi-Unidades ({report.units.length} equipamento(s))
              </h3>
              <button
                type="button"
                onClick={addUnit}
                className="inline-flex items-center gap-1 rounded-lg bg-cyan-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-cyan-500"
              >
                <Plus className="h-3.5 w-3.5" />
                Adicionar Máquina
              </button>
            </div>

            {report.units.map((unit, uIdx) => (
              <div
                key={unit.id}
                className="space-y-2.5 rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950/60"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-extrabold text-cyan-600 dark:text-cyan-400">
                    Unidade #{uIdx + 1}
                  </span>
                  {report.units.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeUnit(unit.id)}
                      className="text-xs font-semibold text-rose-500 hover:underline"
                    >
                      Remover unidade
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-2 md:grid-cols-5">
                  <select
                    value={unit.equipmentType}
                    onChange={(e) =>
                      updateUnit(unit.id, { equipmentType: e.target.value as EquipmentType })
                    }
                    className="rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-xs font-semibold dark:border-slate-700 dark:bg-slate-900"
                  >
                    {Object.entries(EQUIPMENT_LABELS).map(([k, l]) => (
                      <option key={k} value={k}>
                        {l}
                      </option>
                    ))}
                  </select>
                  <select
                    value={unit.brand}
                    onChange={(e) => updateUnit(unit.id, { brand: e.target.value })}
                    className="rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-xs font-semibold dark:border-slate-700 dark:bg-slate-900"
                  >
                    {BRAND_OPTIONS.map((b) => (
                      <option key={b} value={b}>
                        {b}
                      </option>
                    ))}
                  </select>
                  <select
                    value={unit.btu}
                    onChange={(e) => updateUnit(unit.id, { btu: e.target.value })}
                    className="rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-xs font-semibold dark:border-slate-700 dark:bg-slate-900"
                  >
                    {BTU_OPTIONS.map((b) => (
                      <option key={b} value={b}>
                        {b}
                      </option>
                    ))}
                  </select>
                  <select
                    value={unit.refrigerant}
                    onChange={(e) =>
                      updateUnit(unit.id, { refrigerant: e.target.value as RefrigerantType })
                    }
                    className="rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-xs font-semibold dark:border-slate-700 dark:bg-slate-900"
                  >
                    {REFRIGERANT_OPTIONS.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    value={unit.location}
                    onChange={(e) => updateUnit(unit.id, { location: e.target.value })}
                    placeholder="Local (ex: Suíte)"
                    className="rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-xs font-semibold dark:border-slate-700 dark:bg-slate-900"
                  />
                  <input
                    type="text"
                    value={unit.modelCode ?? ''}
                    onChange={(e) => updateUnit(unit.id, { modelCode: e.target.value.toUpperCase() })}
                    placeholder="Modelo (código)"
                    className="rounded-lg border border-slate-300 bg-white px-2 py-1.5 font-mono text-xs font-semibold dark:border-slate-700 dark:bg-slate-900"
                  />
                </div>

                <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
                  <input
                    type="text"
                    value={unit.symptom}
                    onChange={(e) => updateUnit(unit.id, { symptom: e.target.value })}
                    placeholder="Sintoma relatado"
                    className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900"
                  />
                  <input
                    type="text"
                    value={unit.confirmedCause}
                    onChange={(e) => updateUnit(unit.id, { confirmedCause: e.target.value })}
                    placeholder="Causa raiz confirmada"
                    className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900"
                  />
                </div>

                {unit.readings.length > 0 && (
                  <div className="space-y-1.5 pt-1">
                    <div className="text-[11px] font-bold text-slate-500">
                      Leituras Aferidas ({unit.readings.length}):
                    </div>
                    {unit.readings.map((r) => (
                      <div
                        key={r.id}
                        className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs dark:border-slate-800 dark:bg-slate-900"
                      >
                        <div className="min-w-0">
                          <span className="font-bold">{r.label}: </span>
                          <span className="font-mono text-cyan-600 dark:text-cyan-400">
                            {r.value}
                          </span>
                          <span className="ml-2 rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold dark:bg-slate-800">
                            {r.status === 'NAO_E_DEFEITO' ? 'NÃO É DEFEITO' : r.status}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeReading(unit.id, r.id)}
                          className="text-slate-400 hover:text-rose-500"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Orçamento & Lucro Escondido (Privado — não aparece para o cliente)
              </h3>
              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={selectedServiceId}
                  onChange={(e) => setSelectedServiceId(e.target.value)}
                  className="max-w-xs rounded-lg border border-slate-300 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold dark:border-slate-700 dark:bg-slate-950"
                >
                  {services.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} (R$ {s.defaultPrice})
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={addServiceFromCatalog}
                  className="inline-flex items-center gap-1 rounded-lg bg-cyan-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-cyan-500"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Adicionar Tabela
                </button>
                <button
                  type="button"
                  onClick={addCustomService}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold dark:border-slate-700"
                >
                  + Personalizado
                </button>
              </div>
            </div>

            {report.items.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-300 p-4 text-center text-xs text-slate-500 dark:border-slate-700">
                Nenhum serviço adicionado ainda. Selecione um serviço acima para montar o orçamento.
              </div>
            ) : (
              <div className="space-y-2">
                {report.items.map((it) => (
                  <div
                    key={it.id}
                    className="grid grid-cols-1 gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3 md:grid-cols-12 md:items-center dark:border-slate-800 dark:bg-slate-950/60"
                  >
                    <div className="md:col-span-5">
                      <label className="text-[10px] font-bold text-slate-400">
                        TEXTO VISÍVEL AO CLIENTE (SEM NOME DE PEÇA AVULSA)
                      </label>
                      <input
                        type="text"
                        value={it.clientLabel}
                        onChange={(e) => updateItem(it.id, { clientLabel: e.target.value })}
                        className="mt-0.5 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold dark:border-slate-700 dark:bg-slate-900"
                      />
                    </div>
                    <div className="md:col-span-2">
                      <label className="text-[10px] font-bold text-slate-400">PREÇO CLIENTE (R$)</label>
                      <input
                        type="number"
                        value={it.unitPrice}
                        onChange={(e) => updateItem(it.id, { unitPrice: Number(e.target.value) })}
                        className="mt-0.5 w-full rounded-lg border border-slate-300 bg-white px-2 py-1 font-mono text-xs font-bold dark:border-slate-700 dark:bg-slate-900"
                      />
                    </div>
                    <div className="md:col-span-2">
                      <label className="text-[10px] font-bold text-amber-500">CUSTO PEÇA (PRIVADO)</label>
                      <input
                        type="number"
                        disabled={it.partInBag}
                        value={it.partInBag ? 0 : it.partCost}
                        onChange={(e) => updateItem(it.id, { partCost: Number(e.target.value) })}
                        className="mt-0.5 w-full rounded-lg border border-slate-300 bg-white px-2 py-1 font-mono text-xs font-bold disabled:opacity-40 dark:border-slate-700 dark:bg-slate-900"
                      />
                    </div>
                    <div className="md:col-span-2 flex items-center gap-1.5 pt-3">
                      <input
                        type="checkbox"
                        checked={it.partInBag}
                        onChange={(e) => updateItem(it.id, { partInBag: e.target.checked })}
                        className="accent-emerald-500"
                      />
                      <span className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
                        Peça na Mala = R$ 0
                      </span>
                    </div>
                    <div className="md:col-span-1 flex justify-end pt-3">
                      <button
                        type="button"
                        onClick={() => removeItem(it.id)}
                        className="rounded-lg p-1.5 text-rose-500 hover:bg-rose-500/10"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="grid grid-cols-2 gap-2.5 border-t border-slate-200 pt-3 md:grid-cols-4 dark:border-slate-800">
              <div className="rounded-xl bg-slate-100 p-3 dark:bg-slate-950">
                <div className="text-[10px] font-bold text-slate-400">TOTAL CLIENTE</div>
                <div className="font-mono text-lg font-extrabold text-slate-900 dark:text-white">
                  R$ {totals.revenue.toFixed(2)}
                </div>
              </div>
              <div className="rounded-xl bg-slate-100 p-3 dark:bg-slate-950">
                <div className="text-[10px] font-bold text-slate-400">CUSTO PEÇAS</div>
                <div className="font-mono text-lg font-extrabold text-amber-600 dark:text-amber-400">
                  R$ {totals.partCost.toFixed(2)}
                </div>
              </div>
              <div className="rounded-xl bg-emerald-500/10 p-3">
                <div className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400">LUCRO LÍQUIDO</div>
                <div className="font-mono text-lg font-extrabold text-emerald-600 dark:text-emerald-400">
                  R$ {totals.profit.toFixed(2)}
                </div>
              </div>
              <div className="rounded-xl bg-cyan-500/10 p-3">
                <div className="text-[10px] font-bold text-cyan-600 dark:text-cyan-400">MARGEM</div>
                <div className="font-mono text-lg font-extrabold text-cyan-600 dark:text-cyan-400">
                  {totals.marginPct}%
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {effectiveView === 'client' && (
        <div className="space-y-4">
          <div className="no-print flex flex-wrap items-center justify-end gap-2">
            <button
              type="button"
              onClick={handleCopyWa}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            >
              {copiedWa ? <Check className="h-4 w-4 text-emerald-500" /> : <Copy className="h-4 w-4" />}
              {copiedWa ? 'Texto Copiado!' : 'Copiar Resumo WhatsApp'}
            </button>
            {report.clientPhone && (
              <a
                href={`https://wa.me/55${report.clientPhone.replace(/\D/g, '')}?text=${encodeURIComponent(
                  buildWhatsappMessage()
                )}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-emerald-500"
              >
                <Send className="h-4 w-4" />
                Enviar WhatsApp
              </a>
            )}
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#0e2444] px-3.5 py-2 text-xs font-bold text-white hover:bg-slate-800"
            >
              <Printer className="h-4 w-4" />
              Imprimir / Salvar PDF A4
            </button>
          </div>

          <article className="print-sheet mx-auto max-w-3xl overflow-hidden rounded-2xl border border-slate-300 bg-white text-slate-900 shadow-lg">
            <header className="bg-[#0e2444] px-6 py-5 text-white">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-cyan-300">
                <span>CLIMADIAG PRO · LAUDO TÉCNICO DE APROVAÇÃO</span>
                <span className="font-mono">LAUDO Nº {report.reportNumber}</span>
              </div>
              <div className="mt-2 flex flex-wrap items-end justify-between gap-2">
                <div>
                  <h1 className="text-xl font-extrabold text-white">
                    {profile.companyName}
                  </h1>
                  <p className="text-xs text-slate-200">
                    Responsável: {profile.technicianName} · {profile.city} · {profile.phone}
                  </p>
                </div>
                <div className="rounded-lg bg-white/10 px-3 py-1.5 text-xs font-bold text-white">
                  Garantia: {report.warrantyLabel}
                </div>
              </div>
            </header>

            <div className="space-y-5 p-6">
              <div className="grid grid-cols-1 gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs sm:grid-cols-3">
                <div>
                  <span className="font-bold text-slate-400">CLIENTE: </span>
                  <span className="font-bold text-slate-900">
                    {report.clientName || 'Cliente não informado'}
                  </span>
                </div>
                <div>
                  <span className="font-bold text-slate-400">TELEFONE: </span>
                  <span className="font-bold text-slate-900">
                    {report.clientPhone || '—'}
                  </span>
                </div>
                <div>
                  <span className="font-bold text-slate-400">DATA: </span>
                  <span className="font-bold text-slate-900">
                    {new Date(report.createdAt).toLocaleDateString('pt-BR')}
                  </span>
                </div>
              </div>

              {report.units.map((unit, idx) => (
                <div
                  key={unit.id}
                  className="print-avoid-break space-y-3 rounded-xl border border-slate-200 p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2">
                    <div className="text-sm font-extrabold text-[#0e2444]">
                      Equipamento {idx + 1}: {EQUIPMENT_LABELS[unit.equipmentType]} · {unit.brand} · {unit.btu} ({unit.refrigerant})
                      {unit.modelCode ? ` · Modelo ${unit.modelCode}` : ''}
                    </div>
                    <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-slate-700">
                      {unit.location}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 gap-2 text-xs sm:grid-cols-2">
                    <div>
                      <span className="font-bold text-slate-500">Sintoma: </span>
                      <span>{unit.symptom || 'Avaliação técnica'}</span>
                    </div>
                    <div>
                      <span className="font-bold text-slate-500">Causa Confirmada: </span>
                      <span className="font-bold text-slate-900">
                        {unit.confirmedCause || 'Conforme leituras abaixo'}
                      </span>
                    </div>
                  </div>

                  {unit.readings.length > 0 && (
                    <div className="space-y-1.5">
                      <div className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                        Leituras Aferidas na Bancada
                      </div>
                      <div className="space-y-1.5">
                        {unit.readings.map((r) => {
                          const badge =
                            r.status === 'NORMAL' || r.status === 'NAO_E_DEFEITO'
                              ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                              : r.status === 'ATENCAO'
                              ? 'bg-amber-100 text-amber-800 border-amber-300'
                              : 'bg-rose-100 text-rose-800 border-rose-300';
                          return (
                            <div
                              key={r.id}
                              className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
                            >
                              <div>
                                <div className="font-bold text-slate-900">{r.label}</div>
                                <div className="font-mono text-slate-700">{r.value}</div>
                              </div>
                              <span className={`rounded-md border px-2 py-0.5 text-[10px] font-extrabold ${badge}`}>
                                {r.status === 'NAO_E_DEFEITO'
                                  ? 'NÃO É DEFEITO'
                                  : r.status === 'ATENCAO'
                                  ? 'ATENÇÃO'
                                  : r.status}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  <div className="rounded-xl border border-emerald-300 bg-emerald-50 p-3 text-xs text-emerald-950">
                    <span className="font-extrabold">Prevenção & Economia: </span>
                    <span>{unit.preventionText}</span>
                    {unit.avoidedCostText && (
                      <span className="ml-1 font-bold">
                        (Economia estimada evitando troca de conjunto: {unit.avoidedCostText})
                      </span>
                    )}
                  </div>
                </div>
              ))}

              <div className="print-avoid-break space-y-2">
                <div className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                  Serviços Executados & Proposta
                </div>
                {report.items.length === 0 ? (
                  <p className="text-xs text-slate-500">Nenhum item adicionado ao orçamento.</p>
                ) : (
                  <div className="divide-y divide-slate-200 rounded-xl border border-slate-200">
                    {report.items.map((it) => (
                      <div
                        key={it.id}
                        className="flex items-center justify-between gap-3 px-4 py-2.5 text-xs"
                      >
                        <span className="font-semibold text-slate-800">
                          {it.qty}x {it.clientLabel}
                        </span>
                        <span className="shrink-0 font-mono font-extrabold text-slate-900">
                          R$ {(it.unitPrice * it.qty).toFixed(2)}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="print-avoid-break flex flex-col items-center justify-between gap-4 rounded-2xl border-2 border-[#0e2444] bg-slate-50 p-4 sm:flex-row">
                <div className="space-y-1.5 text-center sm:text-left">
                  <div className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                    Valor Total do Serviço
                  </div>
                  <div className="font-mono text-3xl font-black text-[#0e2444]">
                    R$ {totals.revenue.toFixed(2)}
                  </div>
                  <div className="text-xs font-semibold text-slate-600">
                    Chave Pix: <span className="font-mono font-bold">{profile.pixKey || 'Não configurada'}</span>
                  </div>
                  {pixPayload && (
                    <button
                      type="button"
                      onClick={handleCopyPix}
                      className="no-print mt-1 inline-flex items-center gap-1 rounded-lg bg-[#0e2444] px-3 py-1.5 text-xs font-bold text-white hover:bg-slate-800"
                    >
                      {copiedPix ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                      {copiedPix ? 'Pix Copiado!' : 'Copiar Pix Copia e Cola'}
                    </button>
                  )}
                  <p className="pt-1 text-xs font-extrabold text-emerald-700">
                    Responda APROVADO para autorizar o serviço.
                  </p>
                </div>

                {pixQrUrl && (
                  <div className="flex flex-col items-center rounded-xl border border-slate-200 bg-white p-2.5">
                    <img
                      src={pixQrUrl}
                      alt="QR Code Pix para aprovação do laudo"
                      className="h-36 w-36"
                    />
                    <span className="mt-1 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                      PIX · VALOR EXATO
                    </span>
                  </div>
                )}
              </div>
            </div>
          </article>
        </div>
      )}
    </div>
  );
};
