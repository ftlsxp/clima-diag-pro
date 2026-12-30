import * as fs from 'node:fs';
import * as path from 'node:path';
import {
  BRAND_OPTIONS,
  BTU_OPTIONS,
  DIAGNOSTIC_BLOCKS,
  EQUIPMENT_LABELS,
  REFRIGERANT_OPTIONS,
} from '../src/data/blocks';
import { ALL_CARDS } from '../src/data/cards';
import { ERROR_CODES } from '../src/data/errorCodes';
import { DEFAULT_SERVICES } from '../src/data/defaultServices';
import { BUNDLED_MODELS } from '../src/data/models';
import { TRIAGE_NODES } from '../src/data/triageTree';
import { DIAGRAM_ANCHORS } from '../src/components/diagrams/TechnicalDiagram';
import {
  analyzeCycle,
  calcNtcResistance,
  estimateBtuLoad,
  evaluateCapacitor,
  evaluateDeltaT,
} from '../src/utils/hvacMath';
import { generatePixPayload, generatePixQrDataUrl } from '../src/utils/pix';

function assert(cond: unknown, msg: string): void {
  if (!cond) {
    throw new Error(`ASSERTION FAILED: ${msg}`);
  }
}

async function main() {
  // 1. Blocks & Cards
  assert(DIAGNOSTIC_BLOCKS.length === 10, `Expected 10 blocks, got ${DIAGNOSTIC_BLOCKS.length}`);
  assert(ALL_CARDS.length === 102, `Expected 102 cards, got ${ALL_CARDS.length}`);

  const cardIds = new Set<string>();
  let branchCardCount = 0;

  for (const card of ALL_CARDS) {
    assert(!cardIds.has(card.id), `Duplicate card ID: ${card.id}`);
    cardIds.add(card.id);

    const anchors = DIAGRAM_ANCHORS[card.diagramType];
    assert(Boolean(anchors), `Missing DIAGRAM_ANCHORS for diagramType ${card.diagramType} on ${card.id}`);

    assert(card.steps.length >= 1, `Card ${card.id} must have at least 1 base step`);
    card.steps.forEach((step, idx) => {
      assert(Number(step.num) === idx + 1, `Card ${card.id} step ${idx} has num=${step.num}, expected ${idx + 1}`);
      if (step.pinTarget) {
        assert(
          Boolean(anchors[step.pinTarget]),
          `Card ${card.id} step ${step.num} pinTarget "${step.pinTarget}" not found in DIAGRAM_ANCHORS[${card.diagramType}]`
        );
      }
    });

    if (card.branchPoint) {
      branchCardCount++;
      const bpNum = Number(card.branchPoint.stepNum);
      assert(
        bpNum === card.steps.length + 1,
        `Card ${card.id} branchPoint.stepNum=${card.branchPoint.stepNum} must equal steps.length + 1 (${card.steps.length + 1})`
      );
      if (card.branchPoint.pinTarget) {
        assert(
          Boolean(anchors[card.branchPoint.pinTarget]),
          `Card ${card.id} branchPoint.pinTarget "${card.branchPoint.pinTarget}" not found in DIAGRAM_ANCHORS[${card.diagramType}]`
        );
      }
      assert(
        card.branchPoint.options.length >= 2,
        `Card ${card.id} branchPoint must have at least 2 options`
      );

      const causeRanks = new Set(card.causes.map((c) => c.rank));
      const optIds = new Set<string>();
      for (const opt of card.branchPoint.options) {
        assert(!optIds.has(opt.id), `Duplicate branch option ${opt.id} in ${card.id}`);
        optIds.add(opt.id);
        if (opt.highlightedCauseRanks) {
          for (const r of opt.highlightedCauseRanks) {
            assert(
              causeRanks.has(r),
              `Card ${card.id} branch "${opt.id}" highlightedCauseRanks references missing rank ${r}`
            );
          }
        }
        if (opt.decisionOverride) {
          for (const rule of opt.decisionOverride) {
            if (rule.linkedCardId) {
              assert(
                cardIds.has(rule.linkedCardId) || ALL_CARDS.some((c) => c.id === rule.linkedCardId),
                `Card ${card.id} branch "${opt.id}" decisionOverride references missing linkedCardId ${rule.linkedCardId}`
              );
            }
          }
        }
        assert(
          opt.nextSteps.length >= 1,
          `Card ${card.id} branch "${opt.id}" must have at least 1 nextStep`
        );
        opt.nextSteps.forEach((ns, idx) => {
          const expectedNum = bpNum + idx + 1;
          assert(
            Number(ns.num) === expectedNum,
            `Card ${card.id} branch "${opt.id}" step has num=${ns.num}, expected ${expectedNum}`
          );
          if (ns.pinTarget) {
            assert(
              Boolean(anchors[ns.pinTarget]),
              `Card ${card.id} branch "${opt.id}" step ${ns.num} pinTarget "${ns.pinTarget}" not in DIAGRAM_ANCHORS[${card.diagramType}]`
            );
          }
        });
      }
    }

    for (const rule of card.decisionTree) {
      if (rule.linkedCardId) {
        assert(
          ALL_CARDS.some((c) => c.id === rule.linkedCardId),
          `Card ${card.id} decisionTree references missing linkedCardId ${rule.linkedCardId}`
        );
      }
    }
  }

  assert(branchCardCount >= 20, `Expected at least 20 branchPoint cards, got ${branchCardCount}`);

  // 2. Error codes, default services & triage tree
  assert(ERROR_CODES.length >= 160, `Expected >=160 error codes, got ${ERROR_CODES.length}`);
  const notDefectCount = ERROR_CODES.filter((e) => e.isNotADefect).length;
  assert(notDefectCount >= 20, `Expected >=20 isNotADefect entries, got ${notDefectCount}`);
  assert(DEFAULT_SERVICES.length >= 20, `Expected >=20 default services, got ${DEFAULT_SERVICES.length}`);

  assert(Boolean(TRIAGE_NODES.root), 'TRIAGE_NODES missing root');
  for (const node of Object.values(TRIAGE_NODES)) {
    for (const opt of node.options) {
      if (opt.nextNodeId) {
        assert(Boolean(TRIAGE_NODES[opt.nextNodeId]), `Triage ${node.id} references missing nextNodeId ${opt.nextNodeId}`);
      }
      if (opt.resultCardIds) {
        for (const cid of opt.resultCardIds) {
          assert(cardIds.has(cid), `Triage ${node.id} references missing cardId ${cid}`);
        }
      }
    }
  }

  // 2b. Equipment models database
  assert(BUNDLED_MODELS.length >= 60, `Expected >=60 bundled models, got ${BUNDLED_MODELS.length}`);
  const modelIds = new Set<string>();
  const modelCodes = new Set<string>();
  const validBrands = new Set<string>(BRAND_OPTIONS);
  const validBtus = new Set<string>(BTU_OPTIONS);
  const validEq = new Set<string>(Object.keys(EQUIPMENT_LABELS));
  const validRefs = new Set<string>(REFRIGERANT_OPTIONS);

  for (const m of BUNDLED_MODELS) {
    assert(!modelIds.has(m.id), `Duplicate model id: ${m.id}`);
    modelIds.add(m.id);
    assert(!modelCodes.has(m.modelCode), `Duplicate modelCode: ${m.modelCode}`);
    modelCodes.add(m.modelCode);
    assert(validBrands.has(m.brand), `Model ${m.modelCode} has unknown brand: ${m.brand}`);
    assert(validBtus.has(m.btu), `Model ${m.modelCode} has unknown btu: ${m.btu}`);
    assert(validEq.has(m.equipmentType), `Model ${m.modelCode} has unknown equipmentType: ${m.equipmentType}`);
    assert(validRefs.has(m.refrigerant), `Model ${m.modelCode} has unknown refrigerant: ${m.refrigerant}`);
    assert(
      m.minPipeLengthM <= m.maxPipeLengthM,
      `Model ${m.modelCode} has minPipeLengthM (${m.minPipeLengthM}) > maxPipeLengthM (${m.maxPipeLengthM})`
    );
  }

  // 3. HVAC math & Pix
  const ntc25 = calcNtcResistance('10k-type2', 25);
  assert(Math.abs(ntc25 - 10) < 0.05, `Expected NTC 10k@25C ~10k, got ${ntc25}`);
  const cycle = analyzeCycle('R-410A', 120, 14, 350, 32);
  assert(Number.isFinite(cycle.superheatC), 'Superheat should be finite');
  const dt = evaluateDeltaT(25, 13);
  assert(Math.abs(dt.deltaT - 12) < 0.01, `Expected DeltaT 12, got ${dt.deltaT}`);
  const cap = evaluateCapacitor(35, 22);
  assert(cap.status === 'DEFEITO', `Expected capacitor DEFEITO, got ${cap.status}`);
  const btu = estimateBtuLoad(16, 'meio', 2, 1);
  assert(btu.requiredBtu >= 9000, `Expected >=9000 BTU, got ${btu.requiredBtu}`);

  const payload = generatePixPayload({
    pixKey: '11999999999',
    merchantName: 'Técnico João Silva',
    merchantCity: 'São Paulo',
    amount: 350.5,
    txid: 'LAUDO101',
  });
  assert(payload.toUpperCase().includes('BR.GOV.BCB.PIX'), 'Pix payload missing BR.GOV.BCB.PIX');
  const qr = await generatePixQrDataUrl(payload);
  assert(qr.startsWith('data:image/png;base64,'), 'Pix QR code must be PNG data URL');

  // 4. Automated PT-BR accentuation scanner
  const unaccentedWords = [
    'nao', 'eletrica', 'eletrico', 'tensao', 'pressao', 'valvula', 'tubulacao',
    'comunicacao', 'diagnostico', 'verificacoes', 'aplicacao', 'manutencao',
    'protecao', 'solucao', 'atencao', 'historico', 'codigos', 'peca', 'pecas',
    'vacuo', 'saida', 'prevencao', 'orcamento', 'aprovacao', 'servicos',
    'conclusao', 'instalacao', 'ventilacao', 'refrigeracao', 'condensacao',
    'vibracao', 'operacao', 'configuracao', 'selecao', 'identificacao',
    'observacao', 'isolacao', 'obstrucao', 'restricao', 'rotacao',
    'eletronica', 'eletronico', 'mecanica', 'mecanico', 'hidraulica',
    'tecnico', 'tecnica', 'tecnicos', 'tecnicas', 'rapida', 'rapido',
    'grafico', 'calculo', 'numero', 'maquina', 'relogio', 'agua',
    'ruido', 'ruidos', 'helice', 'oleo', 'gas', 'esta', 'sao', 'liquido',
    'modulo', 'padrao', 'reversao', 'expansao', 'succao', 'alimentacao',
    'interligacao', 'higienizacao', 'vazao', 'termico', 'termica',
    'automatico', 'automatica', 'codigo', 'rele', 'reles', 'fusivel',
    'fusiveis', 'possivel', 'compativel', 'disponivel', 'nivel', 'tambem',
    'entao', 'voce', 'apos', 'atraves', 'alem', 'porem', 'necessario',
    'obrigatorio', 'proximo', 'ultimo', 'unico', 'valido', 'invalido',
    'varios', 'varias', 'botao', 'botoes', 'funcao', 'funcoes', 'opcao',
    'opcoes', 'medicao', 'medicoes', 'decisao', 'verificacao', 'substituicao',
    'posicao', 'acao', 'acoes', 'informacao', 'informacoes', 'recomendacao',
    'mao', 'maos', 'estao', 'minimo', 'minima', 'maximo', 'maxima',
    'basico', 'basica', 'estagio', 'tubulacoes', 'saidas', 'valvulas',
    'tensoes', 'pressoes', 'solucoes', 'condicoes', 'servico', 'diagnosticos',
  ];
  const wordRegex = new RegExp(`\\b(${unaccentedWords.join('|')})\\b`, 'gi');

  const rootDir = path.resolve(process.cwd(), 'src');
  const scanTargets: string[] = [];
  const collectFiles = (dir: string) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        collectFiles(full);
      } else if (entry.name.endsWith('.ts') || entry.name.endsWith('.tsx') || entry.name.endsWith('.json')) {
        scanTargets.push(full);
      }
    }
  };
  collectFiles(path.join(rootDir, 'data'));
  collectFiles(path.join(rootDir, 'components'));
  scanTargets.push(
    path.join(rootDir, 'App.tsx'),
    path.join(rootDir, 'utils', 'hvacMath.ts'),
    path.join(rootDir, 'utils', 'modelDecoder.ts'),
    path.join(rootDir, 'utils', 'storage.ts')
  );

  // Check only human-readable string literals and JSX text (skipping imports, classNames, keys, URLs)
  const violations: string[] = [];
  const stringLiteralRe = /(['"`])((?:\\.|(?!\1).)*)\1/g;

  for (const file of scanTargets) {
    const rel = path.relative(rootDir, file);
    const lines = fs.readFileSync(file, 'utf8').split(/\r?\n/);

    lines.forEach((line, idx) => {
      const trimmed = line.trim();
      if (
        trimmed.startsWith('import ') ||
        trimmed.startsWith('export type ') ||
        trimmed.startsWith('//')
      ) {
        return;
      }

      // Check string literals on the line
      let m: RegExpExecArray | null;
      stringLiteralRe.lastIndex = 0;
      while ((m = stringLiteralRe.exec(line)) !== null) {
        const text = m[2];
        // Skip CSS classes, URLs, lowercase IDs/tokens, or internal enum literals
        if (
          text.includes('http://') ||
          text.includes('https://') ||
          text.includes('className') ||
          /^[a-z0-9_-]+$/.test(text) ||
          /^(ATENCAO|NORMAL|DEFEITO)$/.test(text)
        ) {
          continue;
        }
        // Ignore template expressions like ${...}
        const cleaned = text.replace(/\$\{[^}]+\}/g, ' ');
        if (text.startsWith('gas-')) continue;
        const matches = cleaned.replace(/flash-gas/gi, '').match(wordRegex);
        if (matches) {
          for (const w of matches) {
            if (w.toLowerCase() === 'esta') continue; // "esta" ("this") is valid in PT-BR
            violations.push(`${rel}:${idx + 1} -> "${w}" in ${JSON.stringify(text.slice(0, 80))}`);
          }
        }
      }

      // Check plain JSX text between > and <
      const jsxTextMatches = line.match(/>([^<>{}]+)</g);
      if (jsxTextMatches) {
        for (const chunk of jsxTextMatches) {
          const inner = chunk.slice(1, -1).trim();
          if (!inner) continue;
          const matches = inner.match(wordRegex);
          if (matches) {
            for (const w of matches) {
              if (w.toLowerCase() === 'esta') continue;
              violations.push(`${rel}:${idx + 1} (JSX) -> "${w}" in ${JSON.stringify(inner.slice(0, 80))}`);
            }
          }
        }
      }
    });
  }

  if (violations.length > 0) {
    console.error(`Found ${violations.length} PT-BR accentuation violations:\n` + violations.slice(0, 40).join('\n'));
    process.exit(1);
  }

  console.log(
    `VERIFIED OK: ${DIAGNOSTIC_BLOCKS.length} blocks, ${ALL_CARDS.length} cards (${branchCardCount} with branchPoint), ${ERROR_CODES.length} error codes (${notDefectCount} isNotADefect), ${DEFAULT_SERVICES.length} services, ${BUNDLED_MODELS.length} models, 0 PT-BR accent violations.`
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
