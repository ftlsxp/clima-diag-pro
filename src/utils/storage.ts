import { DEFAULT_SERVICES } from '../data/defaultServices';
import { normalizeModelCode } from '../data/models';
import type {
  EquipmentModelSpec,
  ServiceCatalogItem,
  ServiceReport,
  TechProfile,
} from '../types/hvac';

const KEYS = {
  profile: 'climadiag_profile_v1',
  services: 'climadiag_services_v1',
  reports: 'climadiag_reports_v1',
  theme: 'climadiag_theme_v1',
  customModels: 'climadiag_custom_models_v1',
  syncedModels: 'climadiag_synced_models_v1',
} as const;

export const DEFAULT_PROFILE: TechProfile = {
  companyName: 'ClimaDiag Assistência Técnica',
  technicianName: 'Técnico Responsável',
  phone: '(11) 99999-0000',
  city: 'SÃO PAULO',
  pixKey: '11999990000',
  pixRecipient: 'ClimaDiag Assistência',
  defaultWarranty: '90 dias na mão de obra',
  nextReportNumber: 1050,
};

function safeParse<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function loadProfile(): TechProfile {
  if (typeof localStorage === 'undefined') return DEFAULT_PROFILE;
  return { ...DEFAULT_PROFILE, ...safeParse<Partial<TechProfile>>(localStorage.getItem(KEYS.profile), {}) };
}

export function saveProfile(profile: TechProfile): void {
  if (typeof localStorage === 'undefined') return;
  localStorage.setItem(KEYS.profile, JSON.stringify(profile));
}

export function loadServices(): ServiceCatalogItem[] {
  if (typeof localStorage === 'undefined') return DEFAULT_SERVICES;
  const parsed = safeParse<ServiceCatalogItem[]>(localStorage.getItem(KEYS.services), []);
  return parsed.length > 0 ? parsed : DEFAULT_SERVICES;
}

export function saveServices(services: ServiceCatalogItem[]): void {
  if (typeof localStorage === 'undefined') return;
  localStorage.setItem(KEYS.services, JSON.stringify(services));
}

export function loadReports(): ServiceReport[] {
  if (typeof localStorage === 'undefined') return [];
  return safeParse<ServiceReport[]>(localStorage.getItem(KEYS.reports), []);
}

export function saveReports(reports: ServiceReport[]): void {
  if (typeof localStorage === 'undefined') return;
  localStorage.setItem(KEYS.reports, JSON.stringify(reports));
}

export function loadTheme(): 'dark' | 'light' {
  if (typeof localStorage === 'undefined') return 'dark';
  const raw = localStorage.getItem(KEYS.theme);
  return raw === 'light' ? 'light' : 'dark';
}

export function saveTheme(theme: 'dark' | 'light'): void {
  if (typeof localStorage === 'undefined') return;
  localStorage.setItem(KEYS.theme, theme);
}

export function loadCustomModels(): EquipmentModelSpec[] {
  if (typeof localStorage === 'undefined') return [];
  return safeParse<EquipmentModelSpec[]>(localStorage.getItem(KEYS.customModels), []);
}

export function saveCustomModels(models: EquipmentModelSpec[]): void {
  if (typeof localStorage === 'undefined') return;
  localStorage.setItem(KEYS.customModels, JSON.stringify(models));
}

export function loadSyncedModels(): EquipmentModelSpec[] {
  if (typeof localStorage === 'undefined') return [];
  return safeParse<EquipmentModelSpec[]>(localStorage.getItem(KEYS.syncedModels), []);
}

export function saveSyncedModels(models: EquipmentModelSpec[]): void {
  if (typeof localStorage === 'undefined') return;
  localStorage.setItem(KEYS.syncedModels, JSON.stringify(models));
}

export function mergeModelCatalog(
  bundled: EquipmentModelSpec[],
  synced: EquipmentModelSpec[],
  custom: EquipmentModelSpec[]
): EquipmentModelSpec[] {
  const byCode = new Map<string, EquipmentModelSpec>();
  for (const m of bundled) {
    byCode.set(normalizeModelCode(m.modelCode), m);
  }
  for (const m of synced) {
    byCode.set(normalizeModelCode(m.modelCode), m);
  }
  for (const m of custom) {
    byCode.set(normalizeModelCode(m.modelCode), { ...m, isCustom: true });
  }
  return Array.from(byCode.values());
}

export interface BackupBundle {
  version: number;
  exportedAt: string;
  profile: TechProfile;
  services: ServiceCatalogItem[];
  reports: ServiceReport[];
  customModels?: EquipmentModelSpec[];
}

export function exportAllBackupJson(): string {
  const bundle: BackupBundle = {
    version: 1,
    exportedAt: new Date().toISOString(),
    profile: loadProfile(),
    services: loadServices(),
    reports: loadReports(),
    customModels: loadCustomModels(),
  };
  return JSON.stringify(bundle, null, 2);
}

export function importAllBackupJson(jsonText: string): { ok: boolean; message: string } {
  try {
    const parsed = JSON.parse(jsonText) as Partial<BackupBundle>;
    if (!parsed || typeof parsed !== 'object' || !parsed.profile || !Array.isArray(parsed.reports)) {
      return { ok: false, message: 'Arquivo JSON inválido para restauração do ClimaDiag PRO.' };
    }
    saveProfile({ ...DEFAULT_PROFILE, ...parsed.profile });
    if (Array.isArray(parsed.services) && parsed.services.length > 0) {
      saveServices(parsed.services);
    }
    if (Array.isArray(parsed.customModels)) {
      saveCustomModels(parsed.customModels);
    }
    saveReports(parsed.reports);
    return {
      ok: true,
      message: `Backup restaurado: ${parsed.reports.length} laudo(s) importado(s).`,
    };
  } catch {
    return { ok: false, message: 'Falha ao ler JSON. Verifique o arquivo selecionado.' };
  }
}
