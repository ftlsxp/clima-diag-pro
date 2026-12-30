import type { BlockId, DiagnosticCard, EquipmentType } from '../../types/hvac';
import { BLOCK_01_CARDS } from './block01NaoGela';
import { BLOCK_02_CARDS } from './block02NaoLiga';
import { BLOCK_03_CARDS } from './block03Eletrica';
import { BLOCK_04_CARDS } from './block04AguaGelo';
import { BLOCK_05_CARDS } from './block05Ruidos';
import { BLOCK_06_CARDS } from './block06Comando';
import { BLOCK_07_CARDS } from './block07Codigos';
import { BLOCK_08_CARDS } from './block08Inverter';
import { BLOCK_09_CARDS } from './block09Instalacao';
import { BLOCK_10_CARDS } from './block10ComercialVrf';

export const ALL_CARDS: DiagnosticCard[] = [
  ...BLOCK_01_CARDS,
  ...BLOCK_02_CARDS,
  ...BLOCK_03_CARDS,
  ...BLOCK_04_CARDS,
  ...BLOCK_05_CARDS,
  ...BLOCK_06_CARDS,
  ...BLOCK_07_CARDS,
  ...BLOCK_08_CARDS,
  ...BLOCK_09_CARDS,
  ...BLOCK_10_CARDS,
];

export const CARDS_BY_ID: Record<string, DiagnosticCard> = Object.fromEntries(
  ALL_CARDS.map((card) => [card.id, card])
);

export function filterCards(
  cards: DiagnosticCard[],
  options: {
    query?: string;
    blockId?: BlockId | 'all';
    equipmentType?: EquipmentType | 'all';
  }
): DiagnosticCard[] {
  const q = (options.query ?? '').trim().toLowerCase();

  return cards.filter((card) => {
    if (options.blockId && options.blockId !== 'all' && card.blockId !== options.blockId) {
      return false;
    }
    if (
      options.equipmentType &&
      options.equipmentType !== 'all' &&
      !card.equipmentTypes.includes(options.equipmentType)
    ) {
      return false;
    }
    if (!q) return true;

    const haystack = [
      card.id,
      card.title,
      card.subtitle,
      card.system,
      ...card.tools,
      ...card.causes.map((c) => c.title),
      ...card.steps.map((s) => s.title),
    ]
      .join(' ')
      .toLowerCase();

    return haystack.includes(q);
  });
}
