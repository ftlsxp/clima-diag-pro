import React, { useRef, useState } from 'react';
import {
  Download,
  FileText,
  History,
  Plus,
  RotateCcw,
  Settings,
  Smartphone,
  Trash2,
  Upload,
  Wrench,
} from 'lucide-react';
import { WARRANTY_OPTIONS } from '../../data/blocks';
import { DEFAULT_SERVICES } from '../../data/defaultServices';
import type { ServiceCatalogItem, ServiceReport, TechProfile } from '../../types/hvac';
import { exportAllBackupJson, importAllBackupJson } from '../../utils/storage';

interface SettingsHistoryViewProps {
  profile: TechProfile;
  services: ServiceCatalogItem[];
  reports: ServiceReport[];
  onSaveProfile: (next: TechProfile) => void;
  onSaveServices: (next: ServiceCatalogItem[]) => void;
  onLoadReport: (report: ServiceReport) => void;
  onDeleteReport: (id: string) => void;
  onRefreshAllFromBackup: () => void;
  canInstallPwa: boolean;
  onInstallPwa: () => void;
}

export const SettingsHistoryView: React.FC<SettingsHistoryViewProps> = ({
  profile,
  services,
  reports,
  onSaveProfile,
  onSaveServices,
  onLoadReport,
  onDeleteReport,
  onRefreshAllFromBackup,
  canInstallPwa,
  onInstallPwa,
}) => {
  const [subTab, setSubTab] = useState<'history' | 'profile' | 'services' | 'tools'>('history');
  const [search, setSearch] = useState('');
  const [backupMsg, setBackupMsg] = useState<string>('');
  const fileRef = useRef<HTMLInputElement>(null);

  const filteredReports = reports.filter((r) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      String(r.reportNumber).includes(q) ||
      r.clientName.toLowerCase().includes(q) ||
      r.units.some((u) => u.brand.toLowerCase().includes(q) || u.symptom.toLowerCase().includes(q))
    );
  });

  const handleExport = () => {
    const json = exportAllBackupJson();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `climadiag-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const res = importAllBackupJson(text);
    setBackupMsg(res.message);
    if (res.ok) onRefreshAllFromBackup();
    e.target.value = '';
  };

  const updateService = (id: string, patch: Partial<ServiceCatalogItem>) => {
    onSaveServices(services.map((s) => (s.id === id ? { ...s, ...patch } : s)));
  };

  const addService = () => {
    const next: ServiceCatalogItem = {
      id: `srv-custom-${Date.now()}`,
      name: 'Novo Serviço Técnico',
      clientLabel: 'Serviço técnico especializado em climatização',
      category: 'Personalizado',
      defaultPrice: 200,
      defaultPartCost: 0,
    };
    onSaveServices([next, ...services]);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-slate-200 bg-white p-2.5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap gap-1.5">
          {[
            { id: 'history', label: `Histórico (${reports.length})`, icon: <History className="h-4 w-4" /> },
            { id: 'profile', label: 'Perfil & Pix', icon: <Settings className="h-4 w-4" /> },
            { id: 'services', label: 'Tabela de Preços', icon: <FileText className="h-4 w-4" /> },
            { id: 'tools', label: 'Guia Ferramentas & Backup', icon: <Wrench className="h-4 w-4" /> },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setSubTab(t.id as typeof subTab)}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold transition ${
                subTab === t.id
                  ? 'bg-cyan-600 text-white'
                  : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
              }`}
            >
              {t.icon}
              {t.label}
            </button>
          ))}
        </div>

        {canInstallPwa && (
          <button
            type="button"
            onClick={onInstallPwa}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-2 text-xs font-bold text-white hover:bg-emerald-500"
          >
            <Smartphone className="h-4 w-4" />
            Instalar App Offline
          </button>
        )}
      </div>

      {subTab === 'history' && (
        <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por número do laudo, cliente ou marca..."
            className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950"
          />

          {filteredReports.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-300 p-8 text-center text-xs text-slate-500 dark:border-slate-700">
              Nenhum laudo salvo no dispositivo ainda. Monte um atendimento na aba Ganhos & Laudo e clique em Salvar Laudo.
            </div>
          ) : (
            <div className="space-y-2">
              {filteredReports.map((r) => {
                const total = r.items.reduce((acc, it) => acc + it.unitPrice * it.qty, 0);
                return (
                  <div
                    key={r.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950/60"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-extrabold text-cyan-600 dark:text-cyan-400">
                          Laudo Nº {r.reportNumber}
                        </span>
                        <span className="text-xs font-bold text-slate-900 dark:text-white">
                          {r.clientName || 'Sem nome'}
                        </span>
                        <span className="rounded bg-slate-200 px-1.5 py-0.5 text-[10px] font-bold uppercase dark:bg-slate-800">
                          {r.status}
                        </span>
                      </div>
                      <div className="mt-1 text-[11px] text-slate-500">
                        {new Date(r.createdAt).toLocaleDateString('pt-BR')} · {r.units.length} máquina(s) · Total R$ {total.toFixed(2)}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onLoadReport(r)}
                        className="rounded-lg bg-cyan-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-cyan-500"
                      >
                        Abrir
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteReport(r.id)}
                        className="rounded-lg p-1.5 text-rose-500 hover:bg-rose-500/10"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {subTab === 'profile' && (
        <div className="grid grid-cols-1 gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm md:grid-cols-2 dark:border-slate-800 dark:bg-slate-900">
          <div>
            <label className="text-xs font-bold text-slate-500">Nome da Empresa / Assistência</label>
            <input type="text" value={profile.companyName} onChange={(e) => onSaveProfile({ ...profile, companyName: e.target.value })} className="mt-1 w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950" />
          </div>
          <div>
            <label className="text-xs font-bold text-slate-500">Nome do Técnico</label>
            <input type="text" value={profile.technicianName} onChange={(e) => onSaveProfile({ ...profile, technicianName: e.target.value })} className="mt-1 w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950" />
          </div>
          <div>
            <label className="text-xs font-bold text-slate-500">Telefone / WhatsApp</label>
            <input type="text" value={profile.phone} onChange={(e) => onSaveProfile({ ...profile, phone: e.target.value })} className="mt-1 w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950" />
          </div>
          <div>
            <label className="text-xs font-bold text-slate-500">Cidade (usada no Pix)</label>
            <input type="text" value={profile.city} onChange={(e) => onSaveProfile({ ...profile, city: e.target.value })} className="mt-1 w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950" />
          </div>
          <div>
            <label className="text-xs font-bold text-slate-500">Chave Pix (CPF, CNPJ, Celular, E-mail ou Aleatória)</label>
            <input type="text" value={profile.pixKey} onChange={(e) => onSaveProfile({ ...profile, pixKey: e.target.value })} className="mt-1 w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 font-mono text-sm font-bold dark:border-slate-700 dark:bg-slate-950" />
          </div>
          <div>
            <label className="text-xs font-bold text-slate-500">Nome do Recebedor Pix</label>
            <input type="text" value={profile.pixRecipient} onChange={(e) => onSaveProfile({ ...profile, pixRecipient: e.target.value })} className="mt-1 w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950" />
          </div>
          <div>
            <label className="text-xs font-bold text-slate-500">Garantia Padrão</label>
            <select value={profile.defaultWarranty} onChange={(e) => onSaveProfile({ ...profile, defaultWarranty: e.target.value })} className="mt-1 w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950">
              {WARRANTY_OPTIONS.map((w) => (
                <option key={w} value={w}>{w}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-xs font-bold text-slate-500">Próximo Nº de Laudo</label>
            <input type="number" value={profile.nextReportNumber} onChange={(e) => onSaveProfile({ ...profile, nextReportNumber: Number(e.target.value) || 1050 })} className="mt-1 w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 font-mono text-sm dark:border-slate-700 dark:bg-slate-950" />
          </div>
        </div>
      )}

      {subTab === 'services' && (
        <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Tabela Oficial Editável ({services.length} serviços)
            </h3>
            <div className="flex gap-2">
              <button type="button" onClick={addService} className="inline-flex items-center gap-1 rounded-lg bg-cyan-600 px-3 py-1.5 text-xs font-bold text-white">
                <Plus className="h-3.5 w-3.5" /> Novo Serviço
              </button>
              <button type="button" onClick={() => onSaveServices(DEFAULT_SERVICES)} className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold dark:border-slate-700">
                <RotateCcw className="h-3.5 w-3.5" /> Restaurar Padrão
              </button>
            </div>
          </div>

          <div className="space-y-2">
            {services.map((s) => (
              <div key={s.id} className="grid grid-cols-1 gap-2 rounded-xl border border-slate-200 bg-slate-50 p-2.5 md:grid-cols-12 dark:border-slate-800 dark:bg-slate-950/60">
                <input type="text" value={s.name} onChange={(e) => updateService(s.id, { name: e.target.value })} className="md:col-span-4 rounded-lg border border-slate-300 bg-white px-2 py-1 text-xs font-bold dark:border-slate-700 dark:bg-slate-900" />
                <input type="text" value={s.clientLabel} onChange={(e) => updateService(s.id, { clientLabel: e.target.value })} className="md:col-span-5 rounded-lg border border-slate-300 bg-white px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-900" />
                <input type="number" value={s.defaultPrice} onChange={(e) => updateService(s.id, { defaultPrice: Number(e.target.value) })} className="md:col-span-1 rounded-lg border border-slate-300 bg-white px-2 py-1 font-mono text-xs font-bold dark:border-slate-700 dark:bg-slate-900" title="Preço Cliente" />
                <input type="number" value={s.defaultPartCost} onChange={(e) => updateService(s.id, { defaultPartCost: Number(e.target.value) })} className="md:col-span-1 rounded-lg border border-slate-300 bg-white px-2 py-1 font-mono text-xs dark:border-slate-700 dark:bg-slate-900" title="Custo Peça" />
                <button type="button" onClick={() => onSaveServices(services.filter((x) => x.id !== s.id))} className="md:col-span-1 flex items-center justify-center text-rose-500">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {subTab === 'tools' && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <h3 className="text-sm font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Backup Local (JSON)
            </h3>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
              Todos os seus laudos, perfil, chave Pix e tabela de preços ficam salvos localmente no dispositivo (sem nuvem). Exporte um backup periódico.
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <button type="button" onClick={handleExport} className="inline-flex items-center gap-1.5 rounded-xl bg-cyan-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-cyan-500">
                <Download className="h-4 w-4" /> Exportar Backup JSON
              </button>
              <button type="button" onClick={() => fileRef.current?.click()} className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 px-3.5 py-2 text-xs font-bold dark:border-slate-700">
                <Upload className="h-4 w-4" /> Importar Backup JSON
              </button>
              <input ref={fileRef} type="file" accept="application/json" onChange={handleImportFile} className="hidden" />
            </div>
            {backupMsg && <p className="mt-2 text-xs font-bold text-emerald-600 dark:text-emerald-400">{backupMsg}</p>}
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
              <h4 className="text-xs font-extrabold uppercase tracking-wider text-cyan-600 dark:text-cyan-400">
                Kit Essencial de Diagnóstico
              </h4>
              <ul className="mt-2 space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
                <li><strong>Multímetro True RMS + Capacímetro:</strong> mede tensão AC/DC, diodos IPM, sensores NTC e capacitores (± 5%).</li>
                <li><strong>Alicate Amperímetro:</strong> corrente RLA/LRA sem cortar fios.</li>
                <li><strong>Termômetro Digital (2 canais / contato):</strong> Delta T na evaporadora e SH/SC na tubulação.</li>
                <li><strong>Manifold compatível (R-32/R-410A e R-22):</strong> leitura de pressão de baixa e alta.</li>
              </ul>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
              <h4 className="text-xs font-extrabold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                Kit Avançado & Segurança
              </h4>
              <ul className="mt-2 space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
                <li><strong>Vacuômetro Digital:</strong> valida vácuo &lt;= 500 mícrons e teste de estanqueidade.</li>
                <li><strong>Cilindro de Nitrogênio + Regulador:</strong> teste de vazamento a 300–400 PSI e brasagem passante.</li>
                <li><strong>Balança Digital de Precisão:</strong> carga exata por massa em R-410A, R-32 e Multi/VRF.</li>
                <li><strong>Flangeador Excêntrico + Torquímetro:</strong> evita microvazamentos em alta pressão.</li>
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
