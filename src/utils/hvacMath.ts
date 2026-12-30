import type { ReadingStatus, RefrigerantType } from '../types/hvac';

export type NtcProfileId =
  | '5k'
  | '10k-type2'
  | '10k-type3'
  | '15k'
  | '20k'
  | '50k';

export interface NtcProfile {
  id: NtcProfileId;
  label: string;
  r25KOhm: number;
  beta: number;
  commonBrands: string;
}

export const NTC_PROFILES: Record<NtcProfileId, NtcProfile> = {
  '5k': {
    id: '5k',
    label: 'NTC 5 kΩ (25 °C)',
    r25KOhm: 5,
    beta: 3470,
    commonBrands: 'Midea, Springer, Carrier, Elgin, Consul (tubo)',
  },
  '10k-type2': {
    id: '10k-type2',
    label: 'NTC 10 kΩ Tipo II (B=3970)',
    r25KOhm: 10,
    beta: 3970,
    commonBrands: 'LG, Samsung, Fujitsu, Hitachi (padrão ambiente/serpentina)',
  },
  '10k-type3': {
    id: '10k-type3',
    label: 'NTC 10 kΩ Tipo III (B=3435)',
    r25KOhm: 10,
    beta: 3435,
    commonBrands: 'Midea Inverter, Elgin, TCL, Philco, Agratto (ambiente)',
  },
  '15k': {
    id: '15k',
    label: 'NTC 15 kΩ (25 °C)',
    r25KOhm: 15,
    beta: 3950,
    commonBrands: 'Gree (alguns modelos), York, Komeco',
  },
  '20k': {
    id: '20k',
    label: 'NTC 20 kΩ (25 °C)',
    r25KOhm: 20,
    beta: 3950,
    commonBrands: 'Daikin, Gree (tubo/condensadora), Electrolux',
  },
  '50k': {
    id: '50k',
    label: 'NTC 50 kΩ (Descarga Compressor)',
    r25KOhm: 50,
    beta: 3977,
    commonBrands: 'Sensor de descarga do compressor (LG, Midea, Gree, Daikin)',
  },
};

export function calcNtcResistance(profileId: NtcProfileId, tempC: number): number {
  const profile = NTC_PROFILES[profileId];
  const t25K = 298.15;
  const tK = tempC + 273.15;
  const r = profile.r25KOhm * Math.exp(profile.beta * (1 / tK - 1 / t25K));
  return Math.round(r * 100) / 100;
}

export interface NtcEvaluation {
  expectedKOhm: number;
  measuredKOhm: number;
  deviationPct: number;
  status: ReadingStatus;
  diagnosis: string;
}

export function evaluateNtcSensor(
  profileId: NtcProfileId,
  tempC: number,
  measuredKOhm: number
): NtcEvaluation {
  const expectedKOhm = calcNtcResistance(profileId, tempC);

  if (!Number.isFinite(measuredKOhm) || measuredKOhm <= 0.05) {
    return {
      expectedKOhm,
      measuredKOhm,
      deviationPct: -100,
      status: 'DEFEITO',
      diagnosis: 'Sensor em CURTO-CIRCUITO (< 0,05 kΩ). Substituir sensor.',
    };
  }

  if (measuredKOhm >= 500) {
    return {
      expectedKOhm,
      measuredKOhm,
      deviationPct: 999,
      status: 'DEFEITO',
      diagnosis: 'Sensor ABERTO (> 500 kΩ / OL). Cabo rompido ou termistor aberto.',
    };
  }

  const deviationPct = ((measuredKOhm - expectedKOhm) / expectedKOhm) * 100;
  const absDev = Math.abs(deviationPct);

  if (absDev <= 10) {
    return {
      expectedKOhm,
      measuredKOhm,
      deviationPct: Math.round(deviationPct * 10) / 10,
      status: 'NORMAL',
      diagnosis: 'SENSOR BOM — leitura dentro da tolerância de ± 10% da curva.',
    };
  }

  if (absDev <= 18) {
    return {
      expectedKOhm,
      measuredKOhm,
      deviationPct: Math.round(deviationPct * 10) / 10,
      status: 'ATENCAO',
      diagnosis: 'DESVIO MODERADO — conferir se o termômetro está no mesmo ponto do bulbo.',
    };
  }

  return {
    expectedKOhm,
    measuredKOhm,
    deviationPct: Math.round(deviationPct * 10) / 10,
    status: 'DEFEITO',
    diagnosis: 'FORA DA CURVA — sensor alterado causando erro de leitura ou desarme.',
  };
}

export function buildNtcTable(profileId: NtcProfileId): Array<{ tempC: number; kOhm: number }> {
  const temps = [-20, -10, 0, 5, 10, 15, 20, 25, 30, 35, 40, 50, 60, 70, 80, 90, 100];
  return temps.map((tempC) => ({
    tempC,
    kOhm: calcNtcResistance(profileId, tempC),
  }));
}

interface PtPoint {
  tempC: number;
  dewPsi: number;
  bubblePsi: number;
}

const PT_TABLES: Record<RefrigerantType, PtPoint[]> = {
  'R-22': [
    { tempC: -20, dewPsi: 21.1, bubblePsi: 21.1 },
    { tempC: -15, dewPsi: 28.4, bubblePsi: 28.4 },
    { tempC: -10, dewPsi: 36.8, bubblePsi: 36.8 },
    { tempC: -5, dewPsi: 46.6, bubblePsi: 46.6 },
    { tempC: 0, dewPsi: 57.7, bubblePsi: 57.7 },
    { tempC: 4.4, dewPsi: 68.5, bubblePsi: 68.5 },
    { tempC: 10, dewPsi: 84.5, bubblePsi: 84.5 },
    { tempC: 15, dewPsi: 100.6, bubblePsi: 100.6 },
    { tempC: 20, dewPsi: 118.4, bubblePsi: 118.4 },
    { tempC: 25, dewPsi: 138.2, bubblePsi: 138.2 },
    { tempC: 30, dewPsi: 160.2, bubblePsi: 160.2 },
    { tempC: 35, dewPsi: 184.4, bubblePsi: 184.4 },
    { tempC: 40, dewPsi: 211.0, bubblePsi: 211.0 },
    { tempC: 45, dewPsi: 240.2, bubblePsi: 240.2 },
    { tempC: 50, dewPsi: 272.1, bubblePsi: 272.1 },
    { tempC: 55, dewPsi: 306.8, bubblePsi: 306.8 },
    { tempC: 60, dewPsi: 344.5, bubblePsi: 344.5 },
  ],
  'R-410A': [
    { tempC: -20, dewPsi: 43.2, bubblePsi: 43.4 },
    { tempC: -15, dewPsi: 55.1, bubblePsi: 55.4 },
    { tempC: -10, dewPsi: 68.8, bubblePsi: 69.1 },
    { tempC: -5, dewPsi: 84.6, bubblePsi: 85.0 },
    { tempC: 0, dewPsi: 102.3, bubblePsi: 102.8 },
    { tempC: 4.4, dewPsi: 118.0, bubblePsi: 118.6 },
    { tempC: 10, dewPsi: 143.8, bubblePsi: 144.4 },
    { tempC: 15, dewPsi: 168.5, bubblePsi: 169.2 },
    { tempC: 20, dewPsi: 196.1, bubblePsi: 196.9 },
    { tempC: 25, dewPsi: 226.7, bubblePsi: 227.6 },
    { tempC: 30, dewPsi: 260.4, bubblePsi: 261.4 },
    { tempC: 35, dewPsi: 297.6, bubblePsi: 298.7 },
    { tempC: 40, dewPsi: 338.5, bubblePsi: 339.7 },
    { tempC: 45, dewPsi: 383.3, bubblePsi: 384.7 },
    { tempC: 50, dewPsi: 432.2, bubblePsi: 433.8 },
    { tempC: 55, dewPsi: 485.6, bubblePsi: 487.3 },
    { tempC: 60, dewPsi: 543.7, bubblePsi: 545.6 },
  ],
  'R-32': [
    { tempC: -20, dewPsi: 44.3, bubblePsi: 44.3 },
    { tempC: -15, dewPsi: 56.4, bubblePsi: 56.4 },
    { tempC: -10, dewPsi: 70.5, bubblePsi: 70.5 },
    { tempC: -5, dewPsi: 86.7, bubblePsi: 86.7 },
    { tempC: 0, dewPsi: 104.8, bubblePsi: 104.8 },
    { tempC: 4.4, dewPsi: 121.0, bubblePsi: 121.0 },
    { tempC: 10, dewPsi: 147.3, bubblePsi: 147.3 },
    { tempC: 15, dewPsi: 172.6, bubblePsi: 172.6 },
    { tempC: 20, dewPsi: 200.8, bubblePsi: 200.8 },
    { tempC: 25, dewPsi: 232.1, bubblePsi: 232.1 },
    { tempC: 30, dewPsi: 266.7, bubblePsi: 266.7 },
    { tempC: 35, dewPsi: 304.8, bubblePsi: 304.8 },
    { tempC: 40, dewPsi: 346.6, bubblePsi: 346.6 },
    { tempC: 45, dewPsi: 392.4, bubblePsi: 392.4 },
    { tempC: 50, dewPsi: 442.4, bubblePsi: 442.4 },
    { tempC: 55, dewPsi: 496.9, bubblePsi: 496.9 },
    { tempC: 60, dewPsi: 556.2, bubblePsi: 556.2 },
  ],
  'R-407C': [
    { tempC: -20, dewPsi: 15.2, bubblePsi: 24.4 },
    { tempC: -15, dewPsi: 22.1, bubblePsi: 32.8 },
    { tempC: -10, dewPsi: 30.2, bubblePsi: 42.5 },
    { tempC: -5, dewPsi: 39.7, bubblePsi: 53.6 },
    { tempC: 0, dewPsi: 50.8, bubblePsi: 66.4 },
    { tempC: 4.4, dewPsi: 63.5, bubblePsi: 79.1 },
    { tempC: 10, dewPsi: 78.2, bubblePsi: 97.1 },
    { tempC: 15, dewPsi: 94.7, bubblePsi: 115.6 },
    { tempC: 20, dewPsi: 113.3, bubblePsi: 136.4 },
    { tempC: 25, dewPsi: 134.2, bubblePsi: 159.5 },
    { tempC: 30, dewPsi: 157.6, bubblePsi: 185.2 },
    { tempC: 35, dewPsi: 183.7, bubblePsi: 213.7 },
    { tempC: 40, dewPsi: 212.7, bubblePsi: 245.1 },
    { tempC: 45, dewPsi: 244.8, bubblePsi: 279.6 },
    { tempC: 50, dewPsi: 280.3, bubblePsi: 317.4 },
    { tempC: 55, dewPsi: 319.4, bubblePsi: 358.8 },
    { tempC: 60, dewPsi: 362.4, bubblePsi: 404.0 },
  ],
};

export const REFRIGERANT_TARGETS: Record<
  RefrigerantType,
  { shMin: number; shMax: number; scMin: number; scMax: number; note: string }
> = {
  'R-32': {
    shMin: 3,
    shMax: 7,
    scMin: 4,
    scMax: 8,
    note: 'Fluido puro (A2L levemente inflamável). Pressão ~2% maior que R-410A. Usar bomba de vácuo e ferramentas compatíveis.',
  },
  'R-410A': {
    shMin: 4,
    shMax: 8,
    scMin: 5,
    scMax: 8,
    note: 'Blend quase-azeotrópico. Carga SEMPRE na fase líquida (cilindro invertido). Orvalho para SH e Bolha para SC.',
  },
  'R-22': {
    shMin: 5,
    shMax: 8,
    scMin: 3,
    scMax: 6,
    note: 'HCFC legado em sistemas convencionais. Pressão de baixa típica em conforto térmico: 60 a 72 PSI.',
  },
  'R-407C': {
    shMin: 5,
    shMax: 8,
    scMin: 4,
    scMax: 8,
    note: 'Blend zeotrópico com glide elevado (~5 a 7 °C). Usar ORVALHO (Dew) para Superaquecimento e BOLHA (Bubble) para Subresfriamento.',
  },
};

export function satTempToPressure(
  fluid: RefrigerantType,
  tempC: number,
  mode: 'dew' | 'bubble' = 'dew'
): number {
  const table = PT_TABLES[fluid];
  const getPsi = (p: PtPoint) => (mode === 'dew' ? p.dewPsi : p.bubblePsi);

  if (tempC <= table[0].tempC) return getPsi(table[0]);
  const last = table[table.length - 1];
  if (tempC >= last.tempC) return getPsi(last);

  for (let i = 0; i < table.length - 1; i++) {
    const a = table[i];
    const b = table[i + 1];
    if (tempC >= a.tempC && tempC <= b.tempC) {
      const ratio = (tempC - a.tempC) / (b.tempC - a.tempC);
      const val = getPsi(a) + ratio * (getPsi(b) - getPsi(a));
      return Math.round(val * 10) / 10;
    }
  }
  return getPsi(last);
}

export function pressureToSatTemp(
  fluid: RefrigerantType,
  psig: number,
  mode: 'dew' | 'bubble' = 'dew'
): number {
  const table = PT_TABLES[fluid];
  const getPsi = (p: PtPoint) => (mode === 'dew' ? p.dewPsi : p.bubblePsi);

  if (psig <= getPsi(table[0])) return table[0].tempC;
  const last = table[table.length - 1];
  if (psig >= getPsi(last)) return last.tempC;

  for (let i = 0; i < table.length - 1; i++) {
    const a = table[i];
    const b = table[i + 1];
    const pA = getPsi(a);
    const pB = getPsi(b);
    if (psig >= pA && psig <= pB) {
      const ratio = (psig - pA) / (pB - pA);
      const temp = a.tempC + ratio * (b.tempC - a.tempC);
      return Math.round(temp * 10) / 10;
    }
  }
  return last.tempC;
}

export interface CycleAnalysis {
  evapTempC: number;
  superheatC: number;
  condTempC?: number;
  subcoolingC?: number;
  status: ReadingStatus;
  headline: string;
  action: string;
  shBand: 'BAIXO' | 'IDEAL' | 'ALTO';
  scBand?: 'BAIXO' | 'IDEAL' | 'ALTO';
}

export function analyzeCycle(
  fluid: RefrigerantType,
  suctionPsi: number,
  suctionTempC: number,
  headPsi?: number,
  liquidTempC?: number
): CycleAnalysis {
  const target = REFRIGERANT_TARGETS[fluid];
  const evapTempC = pressureToSatTemp(fluid, suctionPsi, 'dew');
  const superheatC = Math.round((suctionTempC - evapTempC) * 10) / 10;

  const shBand: 'BAIXO' | 'IDEAL' | 'ALTO' =
    superheatC < target.shMin ? 'BAIXO' : superheatC > target.shMax ? 'ALTO' : 'IDEAL';

  const hasHighSide =
    typeof headPsi === 'number' &&
    Number.isFinite(headPsi) &&
    headPsi > 0 &&
    typeof liquidTempC === 'number' &&
    Number.isFinite(liquidTempC);

  if (!hasHighSide) {
    if (shBand === 'IDEAL') {
      return {
        evapTempC,
        superheatC,
        shBand,
        status: 'NORMAL',
        headline: 'CARGA IDEAL (SUPERAQUECIMENTO NA FAIXA)',
        action: `SH em ${superheatC} °C dentro do alvo (${target.shMin} a ${target.shMax} °C). Não adicionar gás.`,
      };
    }
    if (shBand === 'ALTO') {
      return {
        evapTempC,
        superheatC,
        shBand,
        status: 'ATENCAO',
        headline: 'SUPERAQUECIMENTO ALTO — SUBCARGA OU RESTRIÇÃO',
        action:
          'SH elevado indica evaporador recebendo pouco líquido. Checar vazamento, capilar/EEV obstruído ou filtro secador.',
      };
    }
    return {
      evapTempC,
      superheatC,
      shBand,
      status: 'DEFEITO',
      headline: 'SUPERAQUECIMENTO BAIXO — RISCO DE GOLPE DE LÍQUIDO',
      action:
        'SH baixo indica retorno de líquido ao compressor. Verificar excesso de fluido ou fluxo de ar interno bloqueado (sujeira/turbina).',
    };
  }

  const condTempC = pressureToSatTemp(fluid, headPsi!, 'bubble');
  const subcoolingC = Math.round((condTempC - liquidTempC!) * 10) / 10;
  const scBand: 'BAIXO' | 'IDEAL' | 'ALTO' =
    subcoolingC < target.scMin ? 'BAIXO' : subcoolingC > target.scMax ? 'ALTO' : 'IDEAL';

  if (shBand === 'IDEAL' && scBand === 'IDEAL') {
    return {
      evapTempC,
      superheatC,
      condTempC,
      subcoolingC,
      shBand,
      scBand,
      status: 'NORMAL',
      headline: 'CICLO FRIGORÍFICO EQUILIBRADO',
      action: `SH (${superheatC} °C) e SC (${subcoolingC} °C) dentro dos alvos para ${fluid}.`,
    };
  }

  if (shBand === 'ALTO' && scBand === 'BAIXO') {
    return {
      evapTempC,
      superheatC,
      condTempC,
      subcoolingC,
      shBand,
      scBand,
      status: 'DEFEITO',
      headline: 'FALTA DE FLUIDO REFRIGERANTE (SUBCARGA / VAZAMENTO)',
      action:
        'SH alto + SC baixo confirma falta de refrigerante. Pressurizar com nitrogênio, corrigir vazamento, fazer vácuo < 500 mícrons e carregar por balança.',
    };
  }

  if (shBand === 'BAIXO' && scBand === 'ALTO') {
    return {
      evapTempC,
      superheatC,
      condTempC,
      subcoolingC,
      shBand,
      scBand,
      status: 'DEFEITO',
      headline: 'EXCESSO DE FLUIDO OU CONDENSADOR SUJO / NÃO CONDENSÁVEIS',
      action:
        'SH baixo + SC alto indica sobrecarga ou condensação deficiente. Lavar condensadora e recolher excesso de fluido aos poucos.',
    };
  }

  if (shBand === 'ALTO' && scBand === 'ALTO') {
    return {
      evapTempC,
      superheatC,
      condTempC,
      subcoolingC,
      shBand,
      scBand,
      status: 'DEFEITO',
      headline: 'RESTRIÇÃO NA LINHA DE LÍQUIDO OU CAPILAR / EEV',
      action:
        'SH alto + SC alto: líquido represado no condensador sem passar pela expansão. Checar tubo amassado, filtro secador ou bobina/mecanismo da EEV.',
    };
  }

  if (shBand === 'BAIXO' && scBand === 'BAIXO') {
    return {
      evapTempC,
      superheatC,
      condTempC,
      subcoolingC,
      shBand,
      scBand,
      status: 'ATENCAO',
      headline: 'EXCESSO DE ALIMENTAÇÃO OU BAIXO FLUXO DE AR INTERNO',
      action:
        'SH baixo + SC baixo: checar limpeza de filtros/turbina, rotação do ventilador interno ou válvula de expansão travada aberta.',
    };
  }

  return {
    evapTempC,
    superheatC,
    condTempC,
    subcoolingC,
    shBand,
    scBand,
    status: 'ATENCAO',
    headline: `DESVIO PARCIAL (${shBand} SH / ${scBand} SC)`,
    action:
      'Verificar limpeza das serpentinas, velocidade dos ventiladores e estabilidade do compressor Inverter antes de alterar a carga.',
  };
}

export interface DeltaTResult {
  deltaT: number;
  status: ReadingStatus;
  diagnosis: string;
}

export function evaluateDeltaT(returnC: number, supplyC: number): DeltaTResult {
  const deltaT = Math.round((returnC - supplyC) * 10) / 10;
  if (deltaT < 6) {
    return {
      deltaT,
      status: 'DEFEITO',
      diagnosis:
        'Delta T muito baixo (< 6 °C). Indica falta de gás, compressor sem compressão ou condensadora bloqueada.',
    };
  }
  if (deltaT < 8) {
    return {
      deltaT,
      status: 'ATENCAO',
      diagnosis:
        'Delta T limiar (6 a 7,9 °C). Verificar carga térmica excessiva, limpeza ou carga parcial de fluido.',
    };
  }
  if (deltaT <= 13.5) {
    return {
      deltaT,
      status: 'NORMAL',
      diagnosis: 'Delta T IDEAL (8 a 13,5 °C). Troca térmica da evaporadora eficiente.',
    };
  }
  return {
    deltaT,
    status: 'ATENCAO',
    diagnosis:
      'Delta T muito alto (> 13,5 °C). Vazão de ar baixa (filtro/turbina suja ou ventilador lento) com risco de congelamento.',
  };
}

export interface CapacitorResult {
  deviationPct: number;
  status: ReadingStatus;
  diagnosis: string;
}

export function evaluateCapacitor(nominalUf: number, measuredUf: number): CapacitorResult {
  if (!Number.isFinite(nominalUf) || nominalUf <= 0) {
    return {
      deviationPct: 0,
      status: 'ATENCAO',
      diagnosis: 'Informe a capacitância nominal da etiqueta (µF).',
    };
  }
  const deviationPct = Math.round((((measuredUf - nominalUf) / nominalUf) * 100) * 10) / 10;
  const absDev = Math.abs(deviationPct);

  if (absDev <= 5) {
    return {
      deviationPct,
      status: 'NORMAL',
      diagnosis: 'CAPACITOR BOM — dentro da tolerância de ± 5%.',
    };
  }
  if (absDev <= 10) {
    return {
      deviationPct,
      status: 'ATENCAO',
      diagnosis: 'CAPACITOR CANSADO (desvio entre 5% e 10%) — programar substituição preventiva.',
    };
  }
  return {
    deviationPct,
    status: 'DEFEITO',
    diagnosis: 'CAPACITOR FORA DA TOLERÂNCIA (> 10%) — substituir antes de condenar o compressor.',
  };
}

export function estimateBtuLoad(
  areaM2: number,
  sunLevel: 'sombra' | 'meio' | 'intenso',
  people: number,
  electronics: number
): { requiredBtu: number; recommendedCommercialBtu: string } {
  const basePerM2 = sunLevel === 'intenso' ? 800 : sunLevel === 'meio' ? 700 : 600;
  const extraPeople = Math.max(0, people - 1) * 600;
  const extraElectronics = Math.max(0, electronics) * 600;
  const requiredBtu = Math.round(areaM2 * basePerM2 + extraPeople + extraElectronics);

  const tiers = [7000, 9000, 12000, 18000, 24000, 30000, 36000, 48000, 60000];
  const match = tiers.find((t) => t >= requiredBtu) ?? 60000;
  return {
    requiredBtu,
    recommendedCommercialBtu: `${match.toLocaleString('pt-BR')} BTU/h`,
  };
}

export interface InverterBenchInput {
  ipmUv: number;
  ipmVw: number;
  ipmWu: number;
  ipmReverseOk: boolean;
  compUv: number;
  compVw: number;
  compWu: number;
  compGroundOk: boolean;
  acInputV: number;
  dcBusV: number;
  commPulsing: boolean;
}

export interface InverterBenchResult {
  status: ReadingStatus;
  summary: string;
  findings: Array<{ step: string; ok: boolean; detail: string }>;
}

export function evaluateInverterBench(input: InverterBenchInput): InverterBenchResult {
  const findings: Array<{ step: string; ok: boolean; detail: string }> = [];

  const ipmValues = [input.ipmUv, input.ipmVw, input.ipmWu];
  const ipmInRange = ipmValues.every((v) => v >= 0.3 && v <= 0.75);
  const ipmBalanced =
    Math.max(...ipmValues) - Math.min(...ipmValues) <= 0.08;
  const step1Ok = ipmInRange && ipmBalanced && input.ipmReverseOk;
  findings.push({
    step: '01 · Diodos IPM a frio',
    ok: step1Ok,
    detail: step1Ok
      ? `Fases equilibradas (${ipmValues.map((v) => v.toFixed(2)).join(' / ')} V) e reverso OL.`
      : 'Desequilíbrio, curto (< 0,3 V) ou fuga reversa no módulo IPM.',
  });

  const compValues = [input.compUv, input.compVw, input.compWu];
  const compMean = (compValues[0] + compValues[1] + compValues[2]) / 3;
  const compMaxDiff = Math.max(...compValues) - Math.min(...compValues);
  const step2Ok =
    compMean > 0.2 &&
    compMean < 15 &&
    compMaxDiff <= Math.max(0.25, compMean * 0.1) &&
    input.compGroundOk;
  findings.push({
    step: '02 · Bobinas Compressor UVW + Massa',
    ok: step2Ok,
    detail: step2Ok
      ? `Enrolamentos equilibrados (${compValues.map((v) => v.toFixed(2)).join(' / ')} Ω) e isolados da carcaça.`
      : 'Enrolamento desbalanceado, aberto ou fuga para carcaça do compressor.',
  });

  const acOk = input.acInputV >= 198 && input.acInputV <= 242;
  const dcMin = input.acInputV * 1.25;
  const dcMax = input.acInputV * 1.52;
  const dcOk = acOk && input.dcBusV >= dcMin && input.dcBusV <= dcMax;
  findings.push({
    step: '03 · Rede AC & Barramento DC (P-N)',
    ok: dcOk,
    detail: !acOk
      ? `Rede AC fora da faixa (${input.acInputV} V). Corrigir alimentação antes de condenar placa.`
      : dcOk
      ? `Barramento DC saudável (${input.dcBusV} V CC para ${input.acInputV} V CA).`
      : `Barramento DC anormal (${input.dcBusV} V CC). Checar fusível, PTC de pré-carga, reator PFC e ponte retificadora.`,
  });

  findings.push({
    step: '04 · Comunicação Serial S/N',
    ok: input.commPulsing,
    detail: input.commPulsing
      ? 'Sinal S/N oscilando normalmente entre evaporadora e condensadora.'
      : 'Sem pulso S/N. Verificar cabo de interligação, borneira oxidada, optoacopladores ou fonte da placa.',
  });

  const allOk = findings.every((f) => f.ok);
  const failed = findings.filter((f) => !f.ok);

  if (allOk) {
    return {
      status: 'NORMAL',
      summary: 'Conjunto elétrico Inverter aprovado nos 4 passos anti-queima.',
      findings,
    };
  }

  return {
    status: !acOk && failed.length === 1 ? 'NAO_E_DEFEITO' : 'DEFEITO',
    summary: `Falha isolada em: ${failed.map((f) => f.step).join(' | ')}`,
    findings,
  };
}
