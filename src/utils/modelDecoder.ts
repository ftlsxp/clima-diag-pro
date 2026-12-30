import { GITHUB_REPO_URL, normalizeModelCode } from '../data/models';
import type {
  EquipmentModelSpec,
  EquipmentType,
  RefrigerantType,
} from '../types/hvac';

export const BRAND_SUPPORT_URLS: Record<string, string> = {
  'Midea / Springer / Carrier': 'https://www.midea.com/br/suporte/manuais',
  LG: 'https://www.lg.com/br/suporte/manuais',
  Samsung: 'https://www.samsung.com/br/support/',
  Gree: 'https://www.gree.com.br/suporte/',
  Daikin: 'https://www.daikin.com.br/downloads',
  Fujitsu: 'https://www.fujitsu-general.com/br/support/',
  Elgin: 'https://www.elgin.com.br/produtos/climatizacao',
  Consul: 'https://www.consul.com.br/atendimento/manuais',
  Electrolux: 'https://www.electrolux.com.br/suporte/manuais',
  TCL: 'https://www.tcl.com/br/pt/service',
  Agratto: 'https://agratto.com.br/manuais/',
  Philco: 'https://www.philco.com.br/suporte',
};

const BTU_BY_DIGITS: Array<{ code: string; btu: string; pipes: [string, string]; breaker: string; cable: string }> = [
  { code: '07', btu: '7.000 BTU/h', pipes: ['1/4"', '3/8"'], breaker: '10 A', cable: '4 x 1,5 mm²' },
  { code: '09', btu: '9.000 BTU/h', pipes: ['1/4"', '3/8"'], breaker: '10 A', cable: '4 x 1,5 mm²' },
  { code: '12', btu: '12.000 BTU/h', pipes: ['1/4"', '3/8"'], breaker: '15 A', cable: '4 x 1,5 mm²' },
  { code: '18', btu: '18.000 BTU/h', pipes: ['1/4"', '1/2"'], breaker: '16 A', cable: '4 x 2,5 mm²' },
  { code: '22', btu: '24.000 BTU/h', pipes: ['1/4"', '5/8"'], breaker: '20 A', cable: '4 x 2,5 mm²' },
  { code: '24', btu: '24.000 BTU/h', pipes: ['1/4"', '5/8"'], breaker: '20 A', cable: '4 x 2,5 mm²' },
  { code: '30', btu: '30.000 BTU/h', pipes: ['3/8"', '5/8"'], breaker: '25 A', cable: '4 x 4,0 mm²' },
  { code: '36', btu: '36.000 BTU/h', pipes: ['3/8"', '5/8"'], breaker: '25 A', cable: '4 x 4,0 mm²' },
  { code: '48', btu: '48.000 BTU/h', pipes: ['3/8"', '3/4"'], breaker: '32 A', cable: '4 x 6,0 mm²' },
  { code: '60', btu: '60.000 BTU/h', pipes: ['3/8"', '3/4"'], breaker: '40 A', cable: '4 x 6,0 mm²' },
];

function inferBtuAndPipes(upperCode: string): (typeof BTU_BY_DIGITS)[number] | null {
  if (/9000/.test(upperCode)) return BTU_BY_DIGITS[1];
  if (/12000/.test(upperCode)) return BTU_BY_DIGITS[2];
  if (/18000/.test(upperCode)) return BTU_BY_DIGITS[3];
  if (/24000/.test(upperCode)) return BTU_BY_DIGITS[5];
  if (/30000/.test(upperCode)) return BTU_BY_DIGITS[6];

  const m = upperCode.match(/(?:^|[^0-9])(07|09|12|18|22|24|30|36|48|60)(?=[^0-9]|$|[A-Z])/);
  if (m) {
    return BTU_BY_DIGITS.find((b) => b.code === m[1]) ?? null;
  }
  const m2 = upperCode.match(/(07|09|12|18|22|24|30|36|48|60)/);
  if (m2) {
    return BTU_BY_DIGITS.find((b) => b.code === m2[1]) ?? null;
  }
  return null;
}

export function decodeModelCode(
  brandHint: string,
  rawCode: string
): { partial: Partial<EquipmentModelSpec>; inferredNotes: string[] } {
  const code = rawCode.trim().toUpperCase();
  const notes: string[] = [];
  const partial: Partial<EquipmentModelSpec> = {
    modelCode: code,
  };

  let detectedBrand = brandHint && brandHint !== 'Todas' ? brandHint : '';
  let equipmentType: EquipmentType = 'split-inverter';
  let cycle: 'Frio' | 'Quente/Frio' = 'Frio';
  let refrigerant: RefrigerantType = 'R-32';
  let minPipe = 2;
  let maxPipe = 15;
  let maxElev = 10;
  let precharged = 5;
  let extraG = 15;
  let ntcHint = 'NTC 10 kΩ (conferir manual)';
  let powerFeed: EquipmentModelSpec['powerFeed'] = 'Consultar etiqueta';
  let fanMotor: EquipmentModelSpec['indoorFanMotor'] = 'BLDC (5 fios DC)';
  let series = 'Linha Residencial Split';

  if (/^(42|38)(AFV|AGV|AFF|KCX)/.test(code)) {
    detectedBrand = 'Midea / Springer / Carrier';
    if (/^(42|38)AFF|KCX/.test(code)) {
      equipmentType = 'split-conv';
      refrigerant = 'R-410A';
      fanMotor = 'AC / PG (3 fios + Hall)';
      series = 'AirVolution Convencional';
    } else if (/AFV/.test(code)) {
      refrigerant = 'R-32';
      series = 'AirVolution / Xtreme Save R-32';
    } else {
      refrigerant = code.includes('G5') ? 'R-410A' : 'R-32';
      series = 'Xtreme Save Connect';
    }
    if (/Q[I|A]/.test(code)) cycle = 'Quente/Frio';
    if (code.startsWith('42')) {
      partial.indoorCode = code;
      partial.outdoorCode = code.replace(/^42/, '38');
    } else if (code.startsWith('38')) {
      partial.outdoorCode = code;
      partial.indoorCode = code.replace(/^38/, '42');
    }
    ntcHint = 'NTC 10 kΩ padrão Midea';
    notes.push('Prefixo Midea/Springer reconhecido (evap. 42* / cond. 38*).');
  } else if (/^(S3|S4)-?[QW]/i.test(code) || /^S[34][NU]W/.test(code)) {
    detectedBrand = 'LG';
    const isS3 = code.startsWith('S3');
    refrigerant = isS3 ? 'R-32' : 'R-410A';
    series = isS3 ? 'Dual Inverter Voice (R-32)' : 'Dual Inverter Voice (R-410A)';
    if (/W[0-9]|-W/.test(code)) cycle = 'Quente/Frio';
    minPipe = 3;
    precharged = 7.5;
    extraG = 20;
    powerFeed = 'Condensadora';
    ntcHint = 'NTC 10 kΩ Tipo II (LG padrão)';
    notes.push(`Série LG ${isS3 ? 'S3 (R-32)' : 'S4 (R-410A)'} reconhecida; mínimo 3 m.`);
  } else if (/^AR\d{2}/.test(code)) {
    detectedBrand = 'Samsung';
    refrigerant = /DY|DX|CY/.test(code) ? 'R-32' : 'R-410A';
    series = refrigerant === 'R-32' ? 'WindFree AI / Connect R-32' : 'WindFree Connect R-410A';
    if (/AR\d{2}[A-Z]{2}H/.test(code)) cycle = 'Quente/Frio';
    minPipe = 3;
    precharged = 7.5;
    maxElev = 8;
    powerFeed = 'Condensadora';
    ntcHint = 'NTC 10 kΩ Tipo II (Samsung)';
    notes.push('Nomenclatura Samsung AR* reconhecida; mínimo 3 m.');
  } else if (/^GW[CH]/.test(code)) {
    detectedBrand = 'Gree';
    cycle = code.startsWith('GWH') ? 'Quente/Frio' : 'Frio';
    const isConv = /D1NN|M[AB]-/.test(code);
    equipmentType = isConv ? 'split-conv' : 'split-inverter';
    refrigerant = isConv ? 'R-410A' : 'R-32';
    fanMotor = isConv ? 'AC / PG (3 fios + Hall)' : 'BLDC (5 fios DC)';
    minPipe = isConv ? 2 : 3;
    extraG = 16;
    series = isConv ? 'Eco Garden' : 'G-Top Inverter';
    ntcHint = 'NTC 15 kΩ / 20 kΩ padrão Gree';
    notes.push('Código Gree GWC (Frio) / GWH (Quente/Frio) reconhecido.');
  } else if (/^(FTK|FTH|FTX|RK|RH)/.test(code)) {
    detectedBrand = 'Daikin';
    cycle = /^FT[H]|^RH/.test(code) ? 'Quente/Frio' : 'Frio';
    refrigerant = 'R-32';
    minPipe = 3;
    precharged = 7.5;
    maxElev = 12;
    powerFeed = 'Condensadora';
    series = 'EcoSwing R-32';
    ntcHint = 'NTC 20 kΩ padrão Daikin';
    notes.push('Código Daikin EcoSwing reconhecido.');
  } else if (/^(ASB|AOB)/.test(code)) {
    detectedBrand = 'Fujitsu';
    refrigerant = 'R-32';
    minPipe = 3;
    precharged = 7.5;
    powerFeed = 'Condensadora';
    series = 'Airstage Inverter';
    ntcHint = 'NTC 10 kΩ Tipo II padrão Fujitsu';
    notes.push('Código Fujitsu Airstage reconhecido.');
  } else if (/^(HJF|HLF|HVF|HEF)/.test(code)) {
    detectedBrand = 'Elgin';
    refrigerant = code.startsWith('HJF') ? 'R-32' : 'R-410A';
    series = 'Eco Inverter';
    ntcHint = 'NTC 5 kΩ / 10 kΩ padrão Elgin';
    notes.push('Código Elgin Eco Inverter reconhecido.');
  } else if (/^CB[NKJ]/.test(code)) {
    detectedBrand = 'Consul';
    equipmentType = code.startsWith('CBN') ? 'split-inverter' : 'split-conv';
    refrigerant = 'R-410A';
    minPipe = 1;
    maxElev = 5;
    extraG = 20;
    powerFeed = 'Evaporadora';
    fanMotor = equipmentType === 'split-conv' ? 'AC / PG (3 fios + Hall)' : 'BLDC (5 fios DC)';
    series = equipmentType === 'split-inverter' ? 'Consul Inverter' : 'Consul Convencional';
    ntcHint = 'NTC 5 kΩ / 10 kΩ padrão Consul';
    notes.push('Código Consul reconhecido.');
  } else if (/^(QI|QE|YI|UI|WI)\d{2}/.test(code)) {
    detectedBrand = 'Electrolux';
    cycle = /R$/.test(code) ? 'Quente/Frio' : 'Frio';
    refrigerant = 'R-32';
    precharged = 8;
    extraG = 12;
    maxElev = 4;
    series = 'Color Adapt Inverter';
    ntcHint = 'NTC 10 kΩ padrão Electrolux';
    notes.push('Código Electrolux reconhecido.');
  } else if (/^TAC-?\d{2}/.test(code)) {
    detectedBrand = 'TCL';
    refrigerant = 'R-32';
    precharged = 3;
    series = 'T-Pro 2.0 Inverter';
    ntcHint = 'NTC 10 kΩ padrão TCL';
    notes.push('Código TCL reconhecido.');
  } else if (/^(ACS|ICS)\d{2}/.test(code)) {
    detectedBrand = 'Agratto';
    refrigerant = 'R-32';
    precharged = 3;
    extraG = 20;
    maxElev = 5;
    series = 'Neo Fit Inverter';
    ntcHint = 'NTC 10 kΩ padrão Agratto';
    notes.push('Código Agratto reconhecido.');
  } else if (/^PAC\d{4,5}/.test(code)) {
    detectedBrand = 'Philco';
    refrigerant = 'R-410A';
    precharged = 3;
    extraG = 20;
    maxElev = 5;
    series = 'Eco Inverter Philco';
    ntcHint = 'NTC 10 kΩ padrão Philco';
    notes.push('Código Philco reconhecido.');
  }

  const cap = inferBtuAndPipes(code);
  if (cap) {
    partial.btu = cap.btu;
    partial.liquidPipe = cap.pipes[0];
    partial.suctionPipe = cap.pipes[1];
    partial.recommendedBreakerA = cap.breaker;
    partial.interconnectCable = cap.cable;
    if (cap.code === '18' || cap.code === '24' || cap.code === '30') {
      maxPipe = 25;
      if (cap.code === '24' || cap.code === '30') maxElev = Math.max(maxElev, 15);
    }
    notes.push(`Capacidade ${cap.btu} e tubulação padrão ${cap.pipes[0]} × ${cap.pipes[1]} inferidas.`);
  }

  if (detectedBrand) {
    partial.brand = detectedBrand;
    partial.manualUrl = BRAND_SUPPORT_URLS[detectedBrand];
  }
  partial.series = series;
  partial.equipmentType = equipmentType;
  partial.cycle = cycle;
  partial.refrigerant = refrigerant;
  partial.minPipeLengthM = minPipe;
  partial.maxPipeLengthM = maxPipe;
  partial.maxElevationM = maxElev;
  partial.prechargedLengthM = precharged;
  partial.extraChargeGPerM = extraG;
  partial.powerFeed = powerFeed;
  partial.indoorFanMotor = fanMotor;
  partial.ntcProfileHint = ntcHint;
  partial.voltage = '220V Monofásico (60 Hz)';
  partial.sourceLabel = 'Decodificação automática — confirmar na etiqueta da condensadora';
  partial.verified = false;
  partial.id = `custom-${normalizeModelCode(code).toLowerCase() || Date.now()}`;

  return { partial, inferredNotes: notes };
}

export function parseSpecText(rawText: string): {
  extracted: Partial<EquipmentModelSpec>;
  hits: string[];
} {
  const text = rawText.trim();
  const extracted: Partial<EquipmentModelSpec> = {};
  const hits: string[] = [];

  if (!text) return { extracted, hits };

  // Refrigerante
  if (/R-?32\b/i.test(text)) {
    extracted.refrigerant = 'R-32';
    hits.push('Fluido: R-32');
  } else if (/R-?410A\b/i.test(text)) {
    extracted.refrigerant = 'R-410A';
    hits.push('Fluido: R-410A');
  } else if (/R-?407C\b/i.test(text)) {
    extracted.refrigerant = 'R-407C';
    hits.push('Fluido: R-407C');
  } else if (/R-?22\b/i.test(text)) {
    extracted.refrigerant = 'R-22';
    hits.push('Fluido: R-22');
  }

  // Carga em gramas ou kg
  const gramsMatch = text.match(/(\d{3,4})\s*(?:g|gramas)\b(?!\s*\/)/i);
  const kgMatch = text.match(/(\d[.,]\d{2,3})\s*kg\b/i);
  if (gramsMatch) {
    extracted.factoryChargeGrams = Number(gramsMatch[1]);
    hits.push(`Carga: ${extracted.factoryChargeGrams} g`);
  } else if (kgMatch) {
    extracted.factoryChargeGrams = Math.round(Number(kgMatch[1].replace(',', '.')) * 1000);
    hits.push(`Carga: ${extracted.factoryChargeGrams} g`);
  }

  // Adicional g/m
  const extraMatch = text.match(/(\d{1,2})\s*g\s*\/\s*m/i);
  if (extraMatch) {
    extracted.extraChargeGPerM = Number(extraMatch[1]);
    hits.push(`Adicional: ${extracted.extraChargeGPerM} g/m`);
  }

  // Metragem mínima / máxima / desnível
  const minMatch = text.match(/m[ií]nim[ao][^0-9]{0,18}(\d+(?:[.,]\d+)?)\s*m/i);
  if (minMatch) {
    extracted.minPipeLengthM = Number(minMatch[1].replace(',', '.'));
    hits.push(`Mínimo: ${extracted.minPipeLengthM} m`);
  }

  const maxMatch = text.match(/m[aá]xim[ao][^0-9]{0,18}(\d+(?:[.,]\d+)?)\s*m/i);
  if (maxMatch) {
    extracted.maxPipeLengthM = Number(maxMatch[1].replace(',', '.'));
    hits.push(`Máximo: ${extracted.maxPipeLengthM} m`);
  }

  const elevMatch = text.match(/desn[ií]vel[^0-9]{0,18}(\d+(?:[.,]\d+)?)\s*m/i);
  if (elevMatch) {
    extracted.maxElevationM = Number(elevMatch[1].replace(',', '.'));
    hits.push(`Desnível: ${extracted.maxElevationM} m`);
  }

  // Tubulação (duas frações em polegadas)
  const pipeMatches = [...text.matchAll(/\b(1\/4|3\/8|1\/2|5\/8|3\/4)\s*(?:"|pol)?/gi)].map(
    (m) => `${m[1]}"`
  );
  const uniquePipes = [...new Set(pipeMatches)];
  if (uniquePipes.length >= 2) {
    extracted.liquidPipe = uniquePipes[0];
    extracted.suctionPipe = uniquePipes[1];
    hits.push(`Tubulação: ${uniquePipes[0]} × ${uniquePipes[1]}`);
  }

  // Disjuntor / Corrente
  const breakerMatch = text.match(/disjuntor[^0-9]{0,15}(\d{1,2})\s*A/i);
  if (breakerMatch) {
    extracted.recommendedBreakerA = `${breakerMatch[1]} A`;
    hits.push(`Disjuntor: ${extracted.recommendedBreakerA}`);
  }

  const currentMatch = text.match(/corrente[^0-9]{0,15}(\d+(?:[.,]\d+)?)\s*A/i);
  if (currentMatch) {
    extracted.nominalCurrentA = `${currentMatch[1].replace('.', ',')} A`;
    hits.push(`Corrente: ${extracted.nominalCurrentA}`);
  }

  // BTUs
  const btuMatch = text.match(/\b(7\.?000|9\.?000|12\.?000|18\.?000|24\.?000|30\.?000|36\.?000|48\.?000|60\.?000)\s*BTU/i);
  if (btuMatch) {
    const num = Number(btuMatch[1].replace('.', ''));
    extracted.btu = `${num.toLocaleString('pt-BR')} BTU/h`;
    hits.push(`Capacidade: ${extracted.btu}`);
  }

  // Ciclo
  if (/quente\s*[/e-]\s*frio|ciclo\s+reverso/i.test(text)) {
    extracted.cycle = 'Quente/Frio';
    hits.push('Ciclo: Quente/Frio');
  } else if (/s[oó]\s*frio/i.test(text)) {
    extracted.cycle = 'Frio';
    hits.push('Ciclo: Frio');
  }

  return { extracted, hits };
}

export function buildManualSearchLinks(brand: string, modelCode: string) {
  const q1 = encodeURIComponent(`${brand} ${modelCode} manual instalação PDF`);
  const q2 = encodeURIComponent(`${brand} ${modelCode} ficha técnica carga gás tubulação`);
  return {
    googleManualPdf: `https://www.google.com/search?q=${q1}`,
    googleSpecs: `https://www.google.com/search?q=${q2}`,
    brandPortal: BRAND_SUPPORT_URLS[brand] ?? 'https://www.google.com/search?q=' + q1,
  };
}

export function buildGitHubAutoResearchIssueUrl(
  brand: string,
  modelCode: string,
  notes?: string
): string {
  const cleanBrand = brand.trim() || 'Não informada';
  const cleanCode = modelCode.trim().toUpperCase();
  const title = encodeURIComponent(`[MODELO] ${cleanBrand} ${cleanCode}`);
  const body = encodeURIComponent(
    [
      'Solicitação automática enviada pelo ClimaDiag PRO.',
      '',
      `Marca: ${cleanBrand}`,
      `Modelo: ${cleanCode}`,
      notes ? `Observações: ${notes}` : '',
      '',
      'O workflow do GitHub Actions irá pesquisar os dados técnicos, atualizar `src/data/models.json` e republicar o app automaticamente.',
    ]
      .filter(Boolean)
      .join('\n')
  );
  return `${GITHUB_REPO_URL}/issues/new?title=${title}&labels=buscar-modelo&body=${body}`;
}

export function buildGitHubPublishModelIssueUrl(spec: EquipmentModelSpec): string {
  const title = encodeURIComponent(`[MODELO] ${spec.brand} ${spec.modelCode}`);
  const cleanSpec: EquipmentModelSpec = { ...spec, isCustom: false };
  const body = encodeURIComponent(
    [
      'Ficha estruturada pronta para publicação automática no banco do GitHub:',
      '',
      '```json',
      JSON.stringify(cleanSpec, null, 2),
      '```',
    ].join('\n')
  );
  return `${GITHUB_REPO_URL}/issues/new?title=${title}&labels=publicar-modelo&body=${body}`;
}
