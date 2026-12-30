import type { BlockId, EquipmentType, RefrigerantType } from '../types/hvac';

export interface BlockMeta {
  id: BlockId;
  code: string;
  title: string;
  shortTitle: string;
  description: string;
  accentColor: string;
}

export const DIAGNOSTIC_BLOCKS: BlockMeta[] = [
  {
    id: 'nao-gela',
    code: 'B01',
    title: 'Não Gela ou Gela Pouco',
    shortTitle: 'Não Gela',
    description: 'Baixo rendimento térmico, falta/excesso de fluido, restrição, sujeira e falha de compressão.',
    accentColor: '#0ea5e9',
  },
  {
    id: 'nao-liga',
    code: 'B02',
    title: 'Não Liga ou Desliga Sozinho',
    shortTitle: 'Não Liga',
    description: 'Unidade inerte, display apagado, desarme por proteção térmica e desligamento intermitente.',
    accentColor: '#ef4444',
  },
  {
    id: 'eletrica',
    code: 'B03',
    title: 'Parte Elétrica e Motores',
    shortTitle: 'Elétrica',
    description: 'Disjuntor desarmando, capacitores, contatoras, cabos de interligação e motores ventiladores.',
    accentColor: '#f59e0b',
  },
  {
    id: 'agua-gelo',
    code: 'B04',
    title: 'Água, Dreno e Congelamento',
    shortTitle: 'Água e Gelo',
    description: 'Vazamento na parede, gotejamento, sudação de tubulação e bloqueio de gelo na serpentina.',
    accentColor: '#06b6d4',
  },
  {
    id: 'ruidos',
    code: 'B05',
    title: 'Ruídos e Vibrações',
    shortTitle: 'Ruídos',
    description: 'Turbina desbalanceada, mancal, hélice, carcaça vibrando, calço hidráulico e compressor.',
    accentColor: '#8b5cf6',
  },
  {
    id: 'comando',
    code: 'B06',
    title: 'Comando, Sensores e Controle',
    shortTitle: 'Comando',
    description: 'Controle remoto, placa receptora, sensores NTC fora da curva, aletas swing e Wi-Fi.',
    accentColor: '#10b981',
  },
  {
    id: 'codigos',
    code: 'B07',
    title: 'Códigos de Erro e Proteções',
    shortTitle: 'Códigos',
    description: 'Interpretação de falhas de comunicação, sensores, sobrecorrente, zero-cross e falsos alarmes.',
    accentColor: '#ec4899',
  },
  {
    id: 'inverter',
    code: 'B08',
    title: 'Sistema e Placa Inverter',
    shortTitle: 'Inverter',
    description: 'Módulo IPM, ponte retificadora, barramento DC, PTC, reator PFC, BLDC 5 fios e válvula EEV.',
    accentColor: '#3b82f6',
  },
  {
    id: 'instalacao',
    code: 'B09',
    title: 'Erros de Instalação',
    shortTitle: 'Instalação',
    description: 'Tubulação curta, estrangulamento, vácuo deficiente, microvazamento em flange e recirculação.',
    accentColor: '#f97316',
  },
  {
    id: 'comercial-vrf',
    code: 'B10',
    title: 'Cassete, Piso-Teto, Multi, ACJ e VRF',
    shortTitle: 'Comercial/VRF',
    description: 'Bomba de dreno, trifásico com inversão de fase, conflito de modo Multi Split, ACJ e fundamentos VRF.',
    accentColor: '#14b8a6',
  },
];

export const EQUIPMENT_LABELS: Record<EquipmentType, string> = {
  'split-conv': 'Split Convencional',
  'split-inverter': 'Split Inverter',
  'multi-split': 'Multi Split',
  cassete: 'Cassete',
  'piso-teto': 'Piso-Teto',
  janela: 'Janela (ACJ)',
  vrf: 'VRF / VRV',
};

export const BRAND_OPTIONS = [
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
] as const;

export const BTU_OPTIONS = [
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
] as const;

export const REFRIGERANT_OPTIONS: RefrigerantType[] = [
  'R-32',
  'R-410A',
  'R-22',
  'R-407C',
];

export const WARRANTY_OPTIONS = [
  'Sem garantia (orçamento)',
  '30 dias na mão de obra',
  '90 dias na mão de obra',
  '180 dias serviço + peça',
  '1 ano instalação completa',
] as const;
