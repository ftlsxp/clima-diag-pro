import React, { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  ClipboardList,
  Compass,
  Cpu,
  Gauge,
  Moon,
  Radio,
  Settings,
  Sun,
  Wifi,
  WifiOff,
} from 'lucide-react';
import {
  BRAND_OPTIONS,
  BTU_OPTIONS,
  EQUIPMENT_LABELS,
  REFRIGERANT_OPTIONS,
} from './data/blocks';
import { CARDS_BY_ID } from './data/cards';
import { BUNDLED_MODELS } from './data/models';
import { CardDetailView } from './components/cards/CardDetailView';
import { CardsLibrary } from './components/cards/CardsLibrary';
import { BenchSuite } from './components/bench/BenchSuite';
import { ErrorCodesView } from './components/codes/ErrorCodesView';
import { ModelQuickSearch } from './components/models/ModelQuickSearch';
import { ModelsCatalogView } from './components/models/ModelsCatalogView';
import { ReportStudio } from './components/report/ReportStudio';
import { SettingsHistoryView } from './components/settings/SettingsHistoryView';
import { TriageWizard } from './components/triage/TriageWizard';
import type {
  AppTab,
  BenchContext,
  CalculatorKind,
  DiagnosticCard,
  EquipmentModelSpec,
  EquipmentType,
  MeasuredReading,
  RefrigerantType,
  ServiceCatalogItem,
  ServiceReport,
  TechProfile,
  TriageResult,
} from './types/hvac';
import {
  loadCustomModels,
  loadProfile,
  loadReports,
  loadServices,
  loadSyncedModels,
  loadTheme,
  mergeModelCatalog,
  saveCustomModels,
  saveSyncedModels,
  saveProfile,
  saveReports,
  saveServices,
  saveTheme,
} from './utils/storage';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

function createBlankReport(profile: TechProfile, ctx: BenchContext): ServiceReport {
  return {
    id: `rep-${Date.now()}`,
    reportNumber: profile.nextReportNumber,
    createdAt: new Date().toISOString(),
    clientName: '',
    clientPhone: '',
    clientAddress: '',
    warrantyLabel: profile.defaultWarranty,
    units: [
      {
        id: `unit-${Date.now()}`,
        equipmentType: ctx.equipmentType,
        brand: ctx.brand,
        btu: ctx.btu,
        refrigerant: ctx.refrigerant,
        location: 'Ambiente Principal',
        symptom: '',
        confirmedCause: '',
        readings: [],
        preventionText:
          'Diagnóstico instrumentado garantindo reparo assertivo e preservação dos componentes originais.',
        avoidedCostText: 'R$ 850 a R$ 1.600',
      },
    ],
    items: [],
    notes: '',
    status: 'rascunho',
  };
}

export function App() {
  const [theme, setTheme] = useState<'dark' | 'light'>(() => loadTheme());
  const [isOnline, setIsOnline] = useState<boolean>(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [installEvent, setInstallEvent] = useState<BeforeInstallPromptEvent | null>(null);

  const [activeTab, setActiveTab] = useState<AppTab>('fichas');
  const [benchSubTab, setBenchSubTab] = useState<CalculatorKind>('trava30s');
  const [selectedCard, setSelectedCard] = useState<DiagnosticCard | null>(null);
  const [clientFullscreen, setClientFullscreen] = useState(false);

  const [syncedModels, setSyncedModels] = useState<EquipmentModelSpec[]>(() => loadSyncedModels());
  const [customModels, setCustomModels] = useState<EquipmentModelSpec[]>(() => loadCustomModels());
  const catalogModels = useMemo(
    () => mergeModelCatalog(BUNDLED_MODELS, syncedModels, customModels),
    [syncedModels, customModels]
  );
  const [selectedModel, setSelectedModel] = useState<EquipmentModelSpec | null>(null);
  const [catalogInitialQuery, setCatalogInitialQuery] = useState('');
  const [catalogOpenCreator, setCatalogOpenCreator] = useState(false);

  const [context, setContext] = useState<BenchContext>({
    equipmentType: 'split-inverter',
    brand: BRAND_OPTIONS[0],
    btu: '12.000 BTU/h',
    refrigerant: 'R-32',
  });

  const [profile, setProfile] = useState<TechProfile>(() => loadProfile());
  const [services, setServices] = useState<ServiceCatalogItem[]>(() => loadServices());
  const [reports, setReports] = useState<ServiceReport[]>(() => loadReports());
  const [activeReport, setActiveReport] = useState<ServiceReport>(() =>
    createBlankReport(loadProfile(), {
      equipmentType: 'split-inverter',
      brand: BRAND_OPTIONS[0],
      btu: '12.000 BTU/h',
      refrigerant: 'R-32',
    })
  );

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    saveTheme(theme);
  }, [theme]);

  useEffect(() => {
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setInstallEvent(e as BeforeInstallPromptEvent);
    };
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
    };
  }, []);

  const totalReadingsCount = activeReport.units.reduce(
    (acc, u) => acc + u.readings.length,
    0
  );
  const badgeCount = totalReadingsCount + activeReport.items.length;

  const appendReadingToActiveUnit = (
    reading: MeasuredReading,
    warrantyLabel?: string
  ) => {
    setActiveReport((prev) => {
      const units = prev.units.map((u, idx) =>
        idx === 0 ? { ...u, readings: [...u.readings, reading] } : u
      );
      return {
        ...prev,
        warrantyLabel: warrantyLabel ?? prev.warrantyLabel,
        units,
      };
    });
  };

  const handleSendCardToReport = (payload: {
    card: DiagnosticCard;
    confirmedCause: string;
    readings: MeasuredReading[];
  }) => {
    setActiveReport((prev) => {
      const first = prev.units[0];
      const updatedFirst = {
        ...first,
        equipmentType: context.equipmentType,
        brand: context.brand,
        btu: context.btu,
        refrigerant: context.refrigerant,
        symptom: payload.card.title,
        confirmedCause: payload.confirmedCause,
        cardId: payload.card.id,
        readings: [...first.readings, ...payload.readings],
        preventionText: payload.card.preventionSummary,
        avoidedCostText: payload.card.estimatedAvoidedCost,
      };

      const existingIds = new Set(prev.items.map((i) => i.serviceId));
      const extraItems = payload.card.suggestedServices
        .filter((sid) => !existingIds.has(sid))
        .map((sid) => services.find((s) => s.id === sid))
        .filter((s): s is ServiceCatalogItem => Boolean(s))
        .map((srv) => ({
          id: `item-${srv.id}-${Date.now()}`,
          serviceId: srv.id,
          clientLabel: srv.clientLabel,
          internalNote: srv.name,
          unitPrice: srv.defaultPrice,
          partCost: srv.defaultPartCost,
          partInBag: false,
          qty: 1,
        }));

      return {
        ...prev,
        units: [updatedFirst, ...prev.units.slice(1)],
        items: [...prev.items, ...extraItems],
      };
    });
  };

  const handleSendTriageToReport = (triage: TriageResult) => {
    const now = new Date().toLocaleTimeString('pt-BR', {
      hour: '2-digit',
      minute: '2-digit',
    });
    appendReadingToActiveUnit({
      id: `tri-${Date.now()}`,
      source: 'manual',
      label: `Triagem: ${triage.title}`,
      value: triage.probableCause,
      status: 'ATENCAO',
      detail: triage.summary,
      timestamp: now,
    });
  };

  const handleSaveReport = (rep: ServiceReport) => {
    const exists = reports.some((r) => r.id === rep.id);
    const nextList = exists
      ? reports.map((r) => (r.id === rep.id ? rep : r))
      : [rep, ...reports];
    setReports(nextList);
    saveReports(nextList);

    if (!exists && rep.reportNumber >= profile.nextReportNumber) {
      const nextProf = { ...profile, nextReportNumber: rep.reportNumber + 1 };
      setProfile(nextProf);
      saveProfile(nextProf);
    }
  };

  const handleDeleteReport = (id: string) => {
    const next = reports.filter((r) => r.id !== id);
    setReports(next);
    saveReports(next);
  };

  const handleNewReport = () => {
    setActiveReport(createBlankReport(profile, context));
  };

  const handleOpenCalculator = (calc: CalculatorKind) => {
    setBenchSubTab(calc);
    setActiveTab('aferir');
  };

  const handleOpenCardById = (cardId: string) => {
    const found = CARDS_BY_ID[cardId];
    if (found) {
      setSelectedCard(found);
      setActiveTab('fichas');
    }
  };

  const handleApplyModel = (spec: EquipmentModelSpec) => {
    setSelectedModel(spec);
    setContext({
      equipmentType: spec.equipmentType,
      brand: spec.brand,
      btu: spec.btu,
      refrigerant: spec.refrigerant,
      modelCode: spec.modelCode,
    });
    setActiveReport((prev) => {
      const first = prev.units[0];
      if (!first) return prev;
      const updatedFirst = {
        ...first,
        equipmentType: spec.equipmentType,
        brand: spec.brand,
        btu: spec.btu,
        refrigerant: spec.refrigerant,
        modelCode: spec.modelCode,
      };
      return {
        ...prev,
        units: [updatedFirst, ...prev.units.slice(1)],
      };
    });
  };

  const handleSaveCustomModel = (spec: EquipmentModelSpec) => {
    setCustomModels((prev) => {
      const filtered = prev.filter((m) => m.id !== spec.id && m.modelCode !== spec.modelCode);
      const next = [spec, ...filtered];
      saveCustomModels(next);
      return next;
    });
  };

  const handleDeleteCustomModel = (id: string) => {
    setCustomModels((prev) => {
      const next = prev.filter((m) => m.id !== id);
      saveCustomModels(next);
      return next;
    });
    if (selectedModel?.id === id) setSelectedModel(null);
  };

  const handleSyncFromGitHub = (remoteModels: EquipmentModelSpec[]) => {
    setSyncedModels(remoteModels);
    saveSyncedModels(remoteModels);
  };

  const navItems: Array<{ id: AppTab; label: string; icon: React.ReactNode }> = [
    { id: 'fichas', label: 'Fichas', icon: <BookOpen className="h-4 w-4" /> },
    { id: 'triagem', label: 'Triagem', icon: <Compass className="h-4 w-4" /> },
    { id: 'aferir', label: 'Aferir Vivo', icon: <Gauge className="h-4 w-4" /> },
    { id: 'codigos', label: 'Códigos & LED', icon: <Radio className="h-4 w-4" /> },
    { id: 'modelos', label: 'Modelos', icon: <Cpu className="h-4 w-4" /> },
    { id: 'laudo', label: 'Ganhos & Laudo', icon: <ClipboardList className="h-4 w-4" /> },
    { id: 'ajustes', label: 'Histórico & Ajustes', icon: <Settings className="h-4 w-4" /> },
  ];

  return (
    <div className="min-h-screen bg-[#f6f4ef] text-slate-900 dark:bg-[#091426] dark:text-slate-100 print:block print:min-h-0 print:bg-white">
      <div className="flex min-h-screen flex-col lg:flex-row print:block print:min-h-0">
        {/* Desktop Sidebar */}
        {!clientFullscreen && (
          <aside className="no-print hidden w-64 shrink-0 flex-col justify-between border-r border-slate-200 bg-white p-4 lg:flex dark:border-slate-800 dark:bg-[#0b1930]">
            <div>
              <div className="flex items-center gap-2.5 border-b border-slate-200 pb-4 dark:border-slate-800">
                <img
                  src={`${import.meta.env.BASE_URL}icon-192.svg`}
                  alt="ClimaDiag PRO"
                  className="h-9 w-9 rounded-xl"
                />
                <div>
                  <div className="text-sm font-black tracking-tight text-slate-900 dark:text-white">
                    ClimaDiag PRO
                  </div>
                  <div className="text-[11px] font-semibold text-cyan-600 dark:text-cyan-400">
                    Bancada & Fichas HVAC
                  </div>
                </div>
              </div>

              <nav className="mt-4 space-y-1">
                {navItems.map((item) => {
                  const active = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setActiveTab(item.id);
                        if (item.id !== 'fichas') setSelectedCard(null);
                      }}
                      className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-xs font-bold transition ${
                        active
                          ? 'bg-[#0e2444] text-white dark:bg-cyan-600'
                          : 'text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800/70'
                      }`}
                    >
                      <span className="flex items-center gap-2.5">
                        {item.icon}
                        {item.label}
                      </span>
                      {item.id === 'laudo' && badgeCount > 0 && (
                        <span className="rounded-full bg-emerald-500 px-2 py-0.5 text-[10px] font-extrabold text-white">
                          {badgeCount}
                        </span>
                      )}
                    </button>
                  );
                })}
              </nav>
            </div>

            <div className="space-y-2 border-t border-slate-200 pt-3 text-xs dark:border-slate-800">
              <div className="flex items-center justify-between text-[11px]">
                <span className="flex items-center gap-1.5 font-semibold text-slate-500 dark:text-slate-400">
                  {isOnline ? (
                    <>
                      <Wifi className="h-3.5 w-3.5 text-emerald-500" /> Online (Cache pronto)
                    </>
                  ) : (
                    <>
                      <WifiOff className="h-3.5 w-3.5 text-amber-500" /> Modo Offline Ativo
                    </>
                  )}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-300 bg-slate-50 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-cyan-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                {theme === 'dark' ? (
                  <>
                    <Sun className="h-4 w-4 text-amber-400" /> Modo Claro (Sol Forte)
                  </>
                ) : (
                  <>
                    <Moon className="h-4 w-4 text-cyan-600" /> Modo Escuro (Bancada)
                  </>
                )}
              </button>
            </div>
          </aside>
        )}

        {/* Main Content */}
        <div className="flex-1 pb-20 lg:pb-6 print:pb-0">
          {/* Top Context Bar */}
          {!clientFullscreen && (
            <header className="no-print sticky top-0 z-20 border-b border-slate-200 bg-white/90 px-4 py-2.5 backdrop-blur dark:border-slate-800 dark:bg-[#0b1930]/90">
              <div className="mx-auto max-w-6xl space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 lg:hidden">
                    <img
                      src={`${import.meta.env.BASE_URL}icon-192.svg`}
                      alt="ClimaDiag PRO"
                      className="h-7 w-7 rounded-lg"
                    />
                    <span className="text-sm font-black">ClimaDiag PRO</span>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    <select
                      value={context.equipmentType}
                      onChange={(e) =>
                        setContext((c) => ({ ...c, equipmentType: e.target.value as EquipmentType }))
                      }
                      aria-label="Tipo de equipamento"
                      className="rounded-lg border border-slate-300 bg-slate-50 px-2 py-1 text-xs font-bold dark:border-slate-700 dark:bg-slate-950"
                    >
                      {Object.entries(EQUIPMENT_LABELS).map(([k, l]) => (
                        <option key={k} value={k}>
                          {l}
                        </option>
                      ))}
                    </select>

                    <select
                      value={context.brand}
                      onChange={(e) => setContext((c) => ({ ...c, brand: e.target.value }))}
                      aria-label="Marca"
                      className="rounded-lg border border-slate-300 bg-slate-50 px-2 py-1 text-xs font-bold dark:border-slate-700 dark:bg-slate-950"
                    >
                      {BRAND_OPTIONS.map((b) => (
                        <option key={b} value={b}>
                          {b}
                        </option>
                      ))}
                    </select>

                    <select
                      value={context.btu}
                      onChange={(e) => setContext((c) => ({ ...c, btu: e.target.value }))}
                      aria-label="Capacidade BTU"
                      className="rounded-lg border border-slate-300 bg-slate-50 px-2 py-1 text-xs font-bold dark:border-slate-700 dark:bg-slate-950"
                    >
                      {BTU_OPTIONS.map((b) => (
                        <option key={b} value={b}>
                          {b}
                        </option>
                      ))}
                    </select>

                    <select
                      value={context.refrigerant}
                      onChange={(e) =>
                        setContext((c) => ({ ...c, refrigerant: e.target.value as RefrigerantType }))
                      }
                      aria-label="Fluido refrigerante"
                      className="rounded-lg border border-slate-300 bg-slate-50 px-2 py-1 font-mono text-xs font-bold dark:border-slate-700 dark:bg-slate-950"
                    >
                      {REFRIGERANT_OPTIONS.map((r) => (
                        <option key={r} value={r}>
                          {r}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="flex items-center gap-2 lg:hidden">
                    <button
                      type="button"
                      onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
                      className="rounded-lg border border-slate-300 p-1.5 dark:border-slate-700"
                      aria-label="Alternar tema"
                    >
                      {theme === 'dark' ? (
                        <Sun className="h-4 w-4 text-amber-400" />
                      ) : (
                        <Moon className="h-4 w-4 text-cyan-600" />
                      )}
                    </button>
                  </div>
                </div>

                <ModelQuickSearch
                  models={catalogModels}
                  activeModel={selectedModel}
                  onSelectModel={handleApplyModel}
                  onClearModel={() => {
                    setSelectedModel(null);
                    setContext((c) => ({ ...c, modelCode: undefined }));
                  }}
                  onOpenCatalog={(initialQuery = '', openCreator = false) => {
                    setCatalogInitialQuery(initialQuery);
                    setCatalogOpenCreator(openCreator);
                    setActiveTab('modelos');
                  }}
                />
              </div>
            </header>
          )}

          <main className="mx-auto max-w-6xl p-4 print:max-w-none print:p-0">
            {activeTab === 'fichas' &&
              (selectedCard ? (
                <CardDetailView
                  key={selectedCard.id}
                  card={selectedCard}
                  onBack={() => setSelectedCard(null)}
                  onNavigateCard={handleOpenCardById}
                  onOpenCalculator={handleOpenCalculator}
                  onSendToReport={handleSendCardToReport}
                />
              ) : (
                <CardsLibrary
                  selectedEquipment="all"
                  onSelectCard={(card) => setSelectedCard(card)}
                />
              ))}

            {activeTab === 'triagem' && (
              <TriageWizard
                onOpenCard={(card) => {
                  setSelectedCard(card);
                  setActiveTab('fichas');
                }}
                onOpenCalculator={handleOpenCalculator}
                onSendTriageToReport={handleSendTriageToReport}
              />
            )}

            {activeTab === 'aferir' && (
              <BenchSuite
                activeSubTab={benchSubTab}
                onChangeSubTab={setBenchSubTab}
                defaultFluid={context.refrigerant}
                onAddReading={appendReadingToActiveUnit}
              />
            )}

            {activeTab === 'codigos' && (
              <ErrorCodesView
                defaultBrand="Todas"
                onOpenCard={(card) => {
                  setSelectedCard(card);
                  setActiveTab('fichas');
                }}
                onAddReading={appendReadingToActiveUnit}
              />
            )}

            {activeTab === 'modelos' && (
              <ModelsCatalogView
                models={catalogModels}
                activeModelCode={selectedModel?.modelCode}
                initialQuery={catalogInitialQuery}
                initialOpenCreator={catalogOpenCreator}
                onApplyModel={handleApplyModel}
                onSaveCustomModel={handleSaveCustomModel}
                onDeleteCustomModel={handleDeleteCustomModel}
                onSyncFromGitHub={handleSyncFromGitHub}
              />
            )}

            {activeTab === 'laudo' && (
              <ReportStudio
                report={activeReport}
                profile={profile}
                services={services}
                onUpdateReport={setActiveReport}
                onSaveReportToHistory={handleSaveReport}
                onNewReport={handleNewReport}
                clientFullscreen={clientFullscreen}
                onToggleClientFullscreen={setClientFullscreen}
              />
            )}

            {activeTab === 'ajustes' && (
              <SettingsHistoryView
                profile={profile}
                services={services}
                reports={reports}
                onSaveProfile={(p) => {
                  setProfile(p);
                  saveProfile(p);
                }}
                onSaveServices={(s) => {
                  setServices(s);
                  saveServices(s);
                }}
                onLoadReport={(rep) => {
                  setActiveReport(rep);
                  setActiveTab('laudo');
                }}
                onDeleteReport={handleDeleteReport}
                onRefreshAllFromBackup={() => {
                  setProfile(loadProfile());
                  setServices(loadServices());
                  setReports(loadReports());
                }}
                canInstallPwa={Boolean(installEvent)}
                onInstallPwa={async () => {
                  if (!installEvent) return;
                  await installEvent.prompt();
                  setInstallEvent(null);
                }}
              />
            )}
          </main>
        </div>
      </div>

      {/* Mobile Bottom Tab Bar */}
      {!clientFullscreen && (
        <nav className="no-print fixed bottom-0 left-0 right-0 z-30 grid grid-cols-6 border-t border-slate-200 bg-white/95 backdrop-blur lg:hidden dark:border-slate-800 dark:bg-[#0b1930]/95">
          {navItems
            .filter((item) => item.id !== 'modelos')
            .map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveTab(item.id);
                  if (item.id !== 'fichas') setSelectedCard(null);
                }}
                className={`relative flex flex-col items-center justify-center gap-0.5 py-2 text-[10px] font-bold ${
                  active
                    ? 'text-cyan-600 dark:text-cyan-400'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                {item.icon}
                <span className="truncate max-w-full px-1">{item.label.split(' ')[0]}</span>
                {item.id === 'laudo' && badgeCount > 0 && (
                  <span className="absolute right-2 top-1 rounded-full bg-emerald-500 px-1.5 text-[9px] font-extrabold text-white">
                    {badgeCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      )}
    </div>
  );
}

export default App;
