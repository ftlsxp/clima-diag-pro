import fs from 'node:fs';
import path from 'node:path';

const MODELS_PATH = path.resolve(process.cwd(), 'src/data/models.json');

const VALID_BRANDS = [
  'Midea / Springer / Carrier',
  'LG',
  'Samsung',
  'Daikin',
  'Fujitsu',
  'Gree',
  'Elgin',
  'Consul',
  'Electrolux',
  'TCL',
  'Agratto',
  'Philco',
  'Hitachi',
  'York',
];

const VALID_BTUS = [
  '7.000 BTU/h',
  '9.000 BTU/h',
  '12.000 BTU/h',
  '18.000 BTU/h',
  '24.000 BTU/h',
  '30.000 BTU/h',
  '36.000 BTU/h',
  '48.000 BTU/h',
  '60.000 BTU/h',
  'VRF Modular',
];

const VALID_EQUIPMENT = new Set([
  'split-conv',
  'split-inverter',
  'multi-split',
  'cassete',
  'piso-teto',
  'janela',
  'vrf',
]);

const VALID_REFRIGERANTS = new Set(['R-32', 'R-410A', 'R-22', 'R-407C']);

function normalizeCode(val) {
  return String(val || '')
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '');
}

function normalizeBrand(raw) {
  const s = String(raw || '').trim();
  const exact = VALID_BRANDS.find((b) => b.toLowerCase() === s.toLowerCase());
  if (exact) return exact;
  const lower = s.toLowerCase();
  if (lower.includes('midea') || lower.includes('springer') || lower.includes('carrier')) {
    return 'Midea / Springer / Carrier';
  }
  const partial = VALID_BRANDS.find((b) => b.toLowerCase().includes(lower) || lower.includes(b.toLowerCase()));
  return partial || s;
}

function normalizeBtu(raw) {
  const s = String(raw || '').trim();
  const exact = VALID_BTUS.find((b) => b === s);
  if (exact) return exact;
  const digits = s.replace(/\D/g, '');
  const match = VALID_BTUS.find((b) => b.replace(/\D/g, '') === digits);
  return match || s;
}

function parseArgs(argv) {
  const opts = {
    dryRun: false,
    mode: process.env.UPDATE_MODE || '',
    issueBodyFile: '',
    summaryFile: '',
  };
  for (const arg of argv) {
    if (arg === '--dry-run') opts.dryRun = true;
    else if (arg.startsWith('--mode=')) opts.mode = arg.slice('--mode='.length);
    else if (arg.startsWith('--issue-body-file=')) opts.issueBodyFile = arg.slice('--issue-body-file='.length);
    else if (arg.startsWith('--summary-file=')) opts.summaryFile = arg.slice('--summary-file='.length);
  }
  return opts;
}

function writeSummary(summaryFile, markdown) {
  if (summaryFile) {
    fs.writeFileSync(summaryFile, markdown, 'utf8');
  }
}

function extractJsonBlock(text) {
  const fenced = text.match(/```json\s*([\s\S]*?)```/i) || text.match(/```\s*([\s\S]*?)```/i);
  const candidate = fenced ? fenced[1] : text;
  const start = candidate.indexOf('{');
  const end = candidate.lastIndexOf('}');
  if (start === -1 || end === -1 || end <= start) {
    throw new Error('Nenhum bloco JSON válido encontrado no texto.');
  }
  return JSON.parse(candidate.slice(start, end + 1));
}

function extractBrandAndModel(body) {
  const brandEnv = process.env.MODEL_BRAND || '';
  const codeEnv = process.env.MODEL_CODE || '';
  if (brandEnv && codeEnv) return { brand: brandEnv.trim(), modelCode: codeEnv.trim() };

  const brandMatch = body.match(/Marca:\s*(.+)/i);
  const codeMatch = body.match(/Modelo:\s*(.+)/i);
  return {
    brand: brandMatch ? brandMatch[1].trim() : '',
    modelCode: codeMatch ? codeMatch[1].trim() : '',
  };
}

function validateAndNormalizeSpec(raw) {
  const spec = { ...raw };
  spec.brand = normalizeBrand(spec.brand);
  spec.btu = normalizeBtu(spec.btu);
  spec.modelCode = String(spec.modelCode || '').trim().toUpperCase();
  if (!spec.id) {
    spec.id = `model-${normalizeCode(spec.modelCode).toLowerCase()}`;
  }
  spec.verified = spec.verified !== false;
  delete spec.isCustom;

  const requiredStrings = [
    'id',
    'brand',
    'modelCode',
    'equipmentType',
    'refrigerant',
    'btu',
    'liquidPipe',
    'suctionPipe',
    'recommendedBreakerA',
  ];
  for (const key of requiredStrings) {
    if (!spec[key] || typeof spec[key] !== 'string') {
      throw new Error(`Campo obrigatório ausente ou inválido: ${key}`);
    }
  }

  if (!VALID_BRANDS.includes(spec.brand)) {
    throw new Error(`Marca inválida (${spec.brand}). Permitidas: ${VALID_BRANDS.join(', ')}`);
  }
  if (!VALID_BTUS.includes(spec.btu)) {
    throw new Error(`Capacidade BTU inválida (${spec.btu}). Permitidas: ${VALID_BTUS.join(', ')}`);
  }
  if (!VALID_EQUIPMENT.has(spec.equipmentType)) {
    throw new Error(`equipmentType inválido: ${spec.equipmentType}`);
  }
  if (!VALID_REFRIGERANTS.has(spec.refrigerant)) {
    throw new Error(`refrigerant inválido: ${spec.refrigerant}`);
  }

  const numericFields = [
    'minPipeLengthM',
    'maxPipeLengthM',
    'maxElevationM',
    'prechargedLengthM',
    'extraChargeGPerM',
  ];
  for (const nf of numericFields) {
    const val = Number(spec[nf]);
    if (!Number.isFinite(val) || val < 0) {
      throw new Error(`Campo numérico inválido: ${nf}=${spec[nf]}`);
    }
    spec[nf] = val;
  }
  if (spec.minPipeLengthM > spec.maxPipeLengthM) {
    throw new Error('minPipeLengthM não pode ser maior que maxPipeLengthM');
  }
  if (spec.factoryChargeGrams !== undefined && spec.factoryChargeGrams !== null) {
    const g = Number(spec.factoryChargeGrams);
    if (!Number.isFinite(g) || g <= 0) {
      delete spec.factoryChargeGrams;
    } else {
      spec.factoryChargeGrams = g;
    }
  }

  spec.series = spec.series || 'Linha Split';
  spec.cycle = spec.cycle === 'Quente/Frio' ? 'Quente/Frio' : 'Frio';
  spec.voltage = spec.voltage || '220V Monofásico (60 Hz)';
  spec.powerFeed = spec.powerFeed || 'Consultar etiqueta';
  spec.interconnectCable = spec.interconnectCable || '4 x 1,5 mm²';
  spec.indoorFanMotor = spec.indoorFanMotor || 'BLDC (5 fios DC)';
  spec.ntcProfileHint = spec.ntcProfileHint || 'NTC 10 kΩ (conferir manual)';
  spec.sourceLabel = spec.sourceLabel || 'Atualização automática GitHub — ClimaDiag PRO';

  return spec;
}

async function researchModelWithGemini(brand, modelCode) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return { missingKey: true };
  }

  const prompt = `Pesquise em manuais oficiais e fichas técnicas do fabricante no Brasil as especificações reais do ar-condicionado:
Marca: ${brand}
Modelo: ${modelCode}

Retorne APENAS um objeto JSON válido (sem texto extra) seguindo exatamente esta estrutura TypeScript:
{
  "id": "slug-unico-em-minusculas",
  "brand": "uma de: ${VALID_BRANDS.join(' | ')}",
  "series": "Nome da linha/série",
  "modelCode": "${modelCode.toUpperCase()}",
  "indoorCode": "código da evaporadora se houver",
  "outdoorCode": "código da condensadora se houver",
  "aliases": ["códigos alternativos"],
  "equipmentType": "split-inverter ou split-conv ou cassete ou piso-teto ou janela ou multi-split ou vrf",
  "cycle": "Frio ou Quente/Frio",
  "btu": "uma de: ${VALID_BTUS.join(' | ')}",
  "voltage": "220V Monofásico (60 Hz)",
  "powerFeed": "Evaporadora ou Condensadora ou Consultar etiqueta",
  "refrigerant": "R-32 ou R-410A ou R-22 ou R-407C",
  "factoryChargeGrams": null,
  "factoryChargeRange": "faixa aproximada se peso exato variar por lote",
  "prechargedLengthM": 5,
  "extraChargeGPerM": 15,
  "liquidPipe": "1/4\\"",
  "suctionPipe": "3/8\\"",
  "minPipeLengthM": 2,
  "maxPipeLengthM": 15,
  "maxElevationM": 10,
  "recommendedBreakerA": "15 A",
  "interconnectCable": "4 x 1,5 mm²",
  "indoorFanMotor": "BLDC (5 fios DC) ou AC / PG (3 fios + Hall) ou AC (Capacitor) ou Consultar placa",
  "ntcProfileHint": "perfil NTC em kΩ",
  "notes": "observações técnicas importantes em português com acentuação correta",
  "manualUrl": "URL oficial do manual ou suporte",
  "sourceLabel": "Manual / Ficha técnica consultada",
  "verified": true
}

Regra de precisão: só preencha factoryChargeGrams com número inteiro se o peso exato em gramas estiver confirmado em ficha/manual oficial; caso contrário deixe null e use factoryChargeRange.`;

  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(
    apiKey
  )}`;

  const res = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      tools: [{ google_search: {} }],
      generationConfig: { temperature: 0.1 },
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Gemini API HTTP ${res.status}: ${errText.slice(0, 300)}`);
  }

  const data = await res.json();
  const text = data?.candidates?.[0]?.content?.parts?.map((p) => p.text || '').join('\n') || '';
  const parsed = extractJsonBlock(text);
  return { missingKey: false, spec: validateAndNormalizeSpec(parsed) };
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  const body =
    opts.issueBodyFile && fs.existsSync(opts.issueBodyFile)
      ? fs.readFileSync(opts.issueBodyFile, 'utf8')
      : process.env.MODEL_JSON || '';

  const mode =
    opts.mode ||
    (body.includes('```json') || process.env.MODEL_JSON ? 'publish_json' : 'ai_research');

  let spec;
  if (mode === 'publish_json') {
    const raw = extractJsonBlock(body);
    spec = validateAndNormalizeSpec(raw);
  } else {
    const { brand, modelCode } = extractBrandAndModel(body);
    if (!modelCode) {
      throw new Error('Código do modelo não encontrado na solicitação.');
    }
    const result = await researchModelWithGemini(brand || 'Midea / Springer / Carrier', modelCode);
    if (result.missingKey) {
      const msg = [
        '### Pesquisa automática com IA ainda não configurada',
        '',
        `Recebemos sua solicitação para **${brand || 'Marca não informada'} ${modelCode}**, mas o segredo \`GEMINI_API_KEY\` não está configurado neste repositório.`,
        '',
        'Você tem duas opções:',
        '1. **Ativar a pesquisa automática 100% autônoma (grátis):** gere uma chave no [Google AI Studio](https://aistudio.google.com/apikey) e adicione em **Settings > Secrets and variables > Actions > New repository secret** com o nome `GEMINI_API_KEY`. Depois reabra ou crie a Issue novamente.',
        '2. **Sem chave de API:** no próprio app ClimaDiag PRO, use **Decodificar Código** + **Extrair Dados do Texto** e clique em **Enviar Ficha Pronta para o GitHub** (este modo publica direto sem precisar de API).',
      ].join('\n');
      writeSummary(opts.summaryFile, msg);
      console.log('GEMINI_API_KEY not configured.');
      process.exit(2);
    }
    spec = result.spec;
  }

  const current = JSON.parse(fs.readFileSync(MODELS_PATH, 'utf8'));
  const normTarget = normalizeCode(spec.modelCode);
  const idx = current.findIndex((m) => normalizeCode(m.modelCode) === normTarget);
  const actionLabel = idx >= 0 ? 'atualizado' : 'adicionado';

  if (idx >= 0) {
    current[idx] = spec;
  } else {
    current.push(spec);
  }

  current.sort((a, b) => {
    const byBrand = a.brand.localeCompare(b.brand, 'pt-BR');
    return byBrand !== 0 ? byBrand : a.modelCode.localeCompare(b.modelCode, 'pt-BR');
  });

  if (!opts.dryRun) {
    fs.writeFileSync(MODELS_PATH, JSON.stringify(current, null, 2) + '\n', 'utf8');
  }

  const summary = [
    `### Modelo ${actionLabel} no banco do ClimaDiag PRO`,
    '',
    `- **Modelo:** \`${spec.modelCode}\` (${spec.brand} · ${spec.series})`,
    `- **Tipo / Ciclo:** ${spec.equipmentType} · ${spec.cycle} · ${spec.btu}`,
    `- **Fluido / Carga:** ${spec.refrigerant} · ${
      spec.factoryChargeGrams ? `${spec.factoryChargeGrams} g` : spec.factoryChargeRange || 'Conferir etiqueta'
    } (até ${spec.prechargedLengthM} m, +${spec.extraChargeGPerM} g/m)`,
    `- **Tubulação:** ${spec.liquidPipe} × ${spec.suctionPipe} (Mín. ${spec.minPipeLengthM} m / Máx. ${spec.maxPipeLengthM} m / Desnível ${spec.maxElevationM} m)`,
    `- **Disjuntor:** ${spec.recommendedBreakerA}`,
    '',
    opts.dryRun
      ? '_Modo dry-run: nenhum arquivo alterado._'
      : 'O catálogo (`src/data/models.json`) foi atualizado e o GitHub Pages será republicado automaticamente.',
  ].join('\n');

  writeSummary(opts.summaryFile, summary);
  console.log(`OK (${mode}): ${spec.modelCode} ${actionLabel} (dryRun=${opts.dryRun}).`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
