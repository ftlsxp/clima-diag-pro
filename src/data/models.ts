import modelsData from './models.json';
import type { EquipmentModelSpec, RefrigerantType } from '../types/hvac';

export const BUNDLED_MODELS: EquipmentModelSpec[] = modelsData as EquipmentModelSpec[];

export const GITHUB_REPO_URL = 'https://github.com/ftlsxp/clima-diag-pro';
export const GITHUB_MODELS_RAW_URL =
  'https://raw.githubusercontent.com/ftlsxp/clima-diag-pro/main/src/data/models.json';

export function normalizeModelCode(value: string): string {
  return value.toUpperCase().replace(/[^A-Z0-9]/g, '');
}

export function searchModels(
  models: EquipmentModelSpec[],
  query: string,
  brandFilter = 'Todas',
  refrigerantFilter: 'Todos' | RefrigerantType = 'Todos'
): EquipmentModelSpec[] {
  const qRaw = query.trim().toLowerCase();
  const qNorm = normalizeModelCode(query);

  const filtered = models.filter((m) => {
    if (brandFilter !== 'Todas' && m.brand !== brandFilter) return false;
    if (refrigerantFilter !== 'Todos' && m.refrigerant !== refrigerantFilter) return false;
    if (!qRaw) return true;

    const codeNorm = normalizeModelCode(m.modelCode);
    const inNorm = m.indoorCode ? normalizeModelCode(m.indoorCode) : '';
    const outNorm = m.outdoorCode ? normalizeModelCode(m.outdoorCode) : '';
    const aliasMatch = (m.aliases ?? []).some(
      (a) => a.toLowerCase().includes(qRaw) || (qNorm && normalizeModelCode(a).includes(qNorm))
    );

    return (
      (qNorm.length > 0 &&
        (codeNorm.includes(qNorm) || inNorm.includes(qNorm) || outNorm.includes(qNorm))) ||
      aliasMatch ||
      m.modelCode.toLowerCase().includes(qRaw) ||
      m.brand.toLowerCase().includes(qRaw) ||
      m.series.toLowerCase().includes(qRaw) ||
      m.btu.toLowerCase().includes(qRaw)
    );
  });

  if (!qNorm) return filtered;

  const score = (m: EquipmentModelSpec): number => {
    const codeNorm = normalizeModelCode(m.modelCode);
    if (codeNorm === qNorm) return 100;
    if (codeNorm.startsWith(qNorm)) return 80;
    if (m.indoorCode && normalizeModelCode(m.indoorCode).startsWith(qNorm)) return 70;
    if (m.outdoorCode && normalizeModelCode(m.outdoorCode).startsWith(qNorm)) return 70;
    if ((m.aliases ?? []).some((a) => normalizeModelCode(a).startsWith(qNorm))) return 60;
    if (codeNorm.includes(qNorm)) return 40;
    return 10;
  };

  return [...filtered].sort((a, b) => score(b) - score(a));
}
