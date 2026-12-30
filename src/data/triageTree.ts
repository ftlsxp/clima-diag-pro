import type { TriageNode } from '../types/hvac';

export const TRIAGE_NODES: Record<string, TriageNode> = {
  root: {
    id: 'root',
    category: 'Início da Triagem',
    question: 'Qual é o sintoma principal relatado ou observado no equipamento?',
    tip: 'Comece sempre pelo comportamento visível antes de abrir a placa ou conectar o manifold.',
    options: [
      { label: 'Não gela ou gela muito pouco', nextNodeId: 'nao-gela-1' },
      { label: 'Não liga nada ou desliga sozinho', nextNodeId: 'nao-liga-1' },
      { label: 'Vazamento de água ou gelo na máquina', nextNodeId: 'agua-gelo-1' },
      { label: 'Barulho anormal ou vibração forte', nextNodeId: 'ruido-1' },
      { label: 'Código de erro, LED piscando ou controle não responde', nextNodeId: 'codigo-1' },
      { label: 'Cassete, Piso-Teto, Multi Split, Janela ou VRF', nextNodeId: 'comercial-1' },
    ],
  },

  'nao-gela-1': {
    id: 'nao-gela-1',
    category: 'Não Gela',
    question: 'A unidade externa (condensadora) está ligando o compressor e o ventilador?',
    tip: 'Aguarde de 3 a 5 minutos no modo COOL a 17 °C para passar o delay de proteção.',
    options: [
      { label: 'Sim, compressor e ventilador externo rodam', nextNodeId: 'nao-gela-2' },
      { label: 'Ventilador externo roda, mas compressor não parte (ou desarma em segundos)', nextNodeId: 'nao-gela-comp-off' },
      { label: 'Condensadora totalmente parada (morta)', nextNodeId: 'nao-liga-cond-morta' },
    ],
  },
  'nao-gela-2': {
    id: 'nao-gela-2',
    category: 'Não Gela — Condensadora Ligada',
    question: 'Qual é a temperatura do ar na saída da evaporadora (Delta T = Retorno - Insuflamento)?',
    options: [
      { label: 'Ar sai bem gelado (Delta T >= 8 °C), mas o cômodo não esfria', nextNodeId: 'nao-gela-fluxo' },
      { label: 'Ar sai natural ou pouco frio (Delta T < 6 °C)', nextNodeId: 'nao-gela-ciclo' },
      { label: 'Gela bem à noite, mas para de gelar no calor forte do dia', nextNodeId: 'nao-gela-calor' },
    ],
  },
  'nao-gela-fluxo': {
    id: 'nao-gela-fluxo',
    category: 'Não Gela — Delta T Bom',
    question: 'A vazão de vento da turbina está forte ou fraca?',
    options: [
      {
        label: 'Vento fraco e turbina/filtros visivelmente sujos',
        result: {
          title: 'Restrição de Fluxo de Ar na Evaporadora',
          probableCause: 'Filtros, serpentina ou turbina obstruídos por poeira/biofilme.',
          summary: 'O ar sai frio porque passa devagar, mas não há volume (CFM) para climatizar o ambiente.',
          cardIds: ['D-009', 'D-001'],
          recommendedCalculator: 'deltat',
        },
      },
      {
        label: 'Vento forte, máquina limpa e área grande / sol forte',
        result: {
          title: 'Subdimensionamento ou Perda Térmica do Ambiente',
          probableCause: 'Capacidade (BTU/h) inferior à carga térmica real do cômodo.',
          summary: 'Use a calculadora de BTUs para comprovar no laudo e evitar condenar a máquina.',
          cardIds: ['D-001', 'D-087'],
          recommendedCalculator: 'deltat',
        },
      },
    ],
  },
  'nao-gela-ciclo': {
    id: 'nao-gela-ciclo',
    category: 'Não Gela — Ciclo Frigorífico',
    question: 'Como estão os dois tubos de cobre externos (fino e grosso) e a pressão de sucção?',
    options: [
      {
        label: 'Tubo fino congelando / branco e pressão baixa (SH alto)',
        result: {
          title: 'Falta de Fluido Refrigerante ou Restrição na Linha',
          probableCause: 'Vazamento em flange/válvula ou tubo amassado/capilar obstruído.',
          summary: 'Pressurize com nitrogênio, valide superaquecimento e refaça vácuo <= 500 mícrons.',
          cardIds: ['D-004', 'D-006', 'D-082'],
          recommendedCalculator: 'refrigerant',
        },
      },
      {
        label: 'Tubo grosso muito gelado / congelado até o compressor e corrente alta',
        result: {
          title: 'Excesso de Fluido ou Fluxo de Ar Interno Bloqueado',
          probableCause: 'Sobrecarga de gás ou evaporadora entupida causando retorno de líquido.',
          summary: 'Limpe a evaporadora primeiro; se limpa com SH < 2 °C, recolha o excesso.',
          cardIds: ['D-005', 'D-009'],
          recommendedCalculator: 'refrigerant',
        },
      },
      {
        label: 'Tubos mornos/iguais, pressão estática normal e compressor rodando leve (corrente baixa)',
        result: {
          title: 'Bypass na Válvula 4 Vias ou Perda de Compressão',
          probableCause: 'Válvula reversora vazando internamente ou desgaste mecânico do compressor.',
          summary: 'Descarte a bobina/válvula de 4 vias antes de condenar o compressor.',
          cardIds: ['D-007', 'D-010'],
          recommendedCalculator: 'refrigerant',
        },
      },
      {
        label: 'Inverter fica em rotação mínima e não acelera',
        result: {
          title: 'Limitação de Frequência (Derating Inverter)',
          probableCause: 'Sensor NTC de descarga/tubo alterado, modo ECO ou queda de tensão.',
          summary: 'Conferir sensores na Calculadora NTC e tensão AC sob carga.',
          cardIds: ['D-014', 'D-079'],
          recommendedCalculator: 'ntc',
        },
      },
    ],
  },
  'nao-gela-calor': {
    id: 'nao-gela-calor',
    category: 'Não Gela — Calor do Dia',
    question: 'A condensadora está limpa e em local ventilado sem parede bloqueando a frente?',
    options: [
      {
        label: 'Não, está suja ou em sacada fechada / local abafado',
        result: {
          title: 'Condensação Deficiente / Recirculação de Ar Quente',
          probableCause: 'Serpentina externa obstruída ou ar quente retornando para a admissão.',
          summary: 'Lavar condensadora ou corrigir descarga de ar antes de mexer no gás.',
          cardIds: ['D-002', 'D-089'],
          recommendedCalculator: 'refrigerant',
        },
      },
      {
        label: 'Está limpa, mas o ventilador externo gira devagar ou para',
        result: {
          title: 'Falha no Ventilador da Condensadora',
          probableCause: 'Capacitor fraco (AC), rolamento travado ou motor BLDC danificado.',
          summary: 'Testar capacitor ou curto no motor BLDC antes de trocar placa.',
          cardIds: ['D-008', 'D-029', 'D-076'],
          recommendedCalculator: 'capacitor',
        },
      },
    ],
  },
  'nao-gela-comp-off': {
    id: 'nao-gela-comp-off',
    category: 'Compressor Não Parte',
    question: 'O equipamento é Split Convencional (On/Off) ou Inverter?',
    options: [
      {
        label: 'Convencional (On/Off) — ronca e desarma ou não tenta',
        result: {
          title: 'Falha de Partida em Compressor Convencional',
          probableCause: 'Capacitor esgotado, protetor térmico aberto, fio frouxo ou compressor travado.',
          summary: 'Meça o capacitor (± 5%) e as bobinas C-R-S com o compressor frio.',
          cardIds: ['D-003', 'D-026', 'D-028'],
          recommendedCalculator: 'capacitor',
        },
      },
      {
        label: 'Inverter — dá 3 partidas e desarma',
        result: {
          title: 'Desarme de Partida Inverter (3 Tentativas)',
          probableCause: 'Desequilíbrio no IPM, capacitor DC seco ou compressor travado.',
          summary: 'Execute a sequência anti-queima de 4 passos na aba Aferir Vivo.',
          cardIds: ['D-018', 'D-071', 'D-074'],
          recommendedCalculator: 'inverter',
        },
      },
    ],
  },

  'nao-liga-1': {
    id: 'nao-liga-1',
    category: 'Não Liga / Desliga',
    question: 'O que acontece quando você aciona o disjuntor e o controle?',
    options: [
      {
        label: 'Disjuntor ou DR da casa cai na hora',
        nextNodeId: 'nao-liga-disjuntor',
      },
      {
        label: 'Evaporadora totalmente apagada, sem bip e sem LED',
        result: {
          title: 'Unidade Interna Inerte (Sem Alimentação / Fonte Morta)',
          probableCause: 'Falta de tensão na rede, fusível/varistor aberto ou fonte chaveada da placa.',
          summary: 'Teste a tomada/disjuntor primeiro; nunca troque fusível sem testar varistor/ponte.',
          cardIds: ['D-015', 'D-027', 'D-021'],
          recommendedCalculator: 'trava30s',
        },
      },
      {
        label: 'Evaporadora liga normal, mas condensadora não dá sinal de vida',
        nextNodeId: 'nao-liga-cond-morta',
      },
      {
        label: 'Liga normal, mas desliga sozinho após alguns minutos',
        result: {
          title: 'Desligamento por Proteção ou Sensor Alterado',
          probableCause: 'Sensor NTC fora da curva, sobrecarga externa ou falta de sinal Hall do ventilador.',
          summary: 'Cronometre o tempo até o corte e meça os sensores NTC fora da placa.',
          cardIds: ['D-016', 'D-012', 'D-024'],
          recommendedCalculator: 'ntc',
        },
      },
    ],
  },
  'nao-liga-disjuntor': {
    id: 'nao-liga-disjuntor',
    category: 'Desarme Elétrico',
    question: 'O que desarma: o disjuntor comum (curto/sobrecarga) ou o DR (fuga para terra)?',
    options: [
      {
        label: 'Disjuntor comum cai',
        result: {
          title: 'Curto-Circuito ou Sobrecarga Severa',
          probableCause: 'Ponte retificadora/IPM/varistor em curto, fuga no compressor ou disjuntor frouxo.',
          summary: 'Desconecte a máquina da borneira para separar defeito predial de defeito interno.',
          cardIds: ['D-019', 'D-027', 'D-030'],
          recommendedCalculator: 'inverter',
        },
      },
      {
        label: 'Dispositivo DR (Diferencial Residual) cai',
        result: {
          title: 'Fuga de Corrente para o Terra',
          probableCause: 'Umidade na borneira/motor, fuga no compressor ou soma de filtros EMI Inverter.',
          summary: 'Inspecione borneiras pós-chuva e teste isolação sem eliminar o fio terra.',
          cardIds: ['D-020', 'D-028'],
          recommendedCalculator: 'trava30s',
        },
      },
    ],
  },
  'nao-liga-cond-morta': {
    id: 'nao-liga-cond-morta',
    category: 'Condensadora Apagada',
    question: 'Chegam 220V entre L e N na borneira da condensadora?',
    options: [
      {
        label: 'Não chega 220V na condensadora',
        result: {
          title: 'Interrupção na Alimentação ou Interligação',
          probableCause: 'Cabo PP partido, fio invertido, emenda oxidada ou relé da evaporadora.',
          summary: 'Teste continuidade do cabo ponta a ponta e saída da placa interna.',
          cardIds: ['D-025', 'D-017'],
          recommendedCalculator: 'trava30s',
        },
      },
      {
        label: 'Sim, chega 220V, mas a placa externa continua apagada',
        result: {
          title: 'Falha no Barramento DC ou Fonte Auxiliar Externa',
          probableCause: 'Fusível, PTC de pré-carga, reator PFC aberto ou curto em BLDC/EEV derrubando 15V.',
          summary: 'Siga o sequenciador Inverter de 4 passos antes de condenar a placa.',
          cardIds: ['D-070', 'D-072', 'D-017'],
          recommendedCalculator: 'inverter',
        },
      },
    ],
  },

  'agua-gelo-1': {
    id: 'agua-gelo-1',
    category: 'Água e Gelo',
    question: 'Qual é o problema principal com água ou gelo?',
    options: [
      {
        label: 'Pingando água pela frente/parede da evaporadora',
        result: {
          title: 'Entupimento de Dreno, Nivelamento ou Calha Traseira',
          probableCause: 'Biofilme no dreno, barriga na mangueira, desnível ou calha traseira obstruída.',
          summary: 'Teste com água na bandeja e na calha traseira; confira caimento de 1 a 2%.',
          cardIds: ['D-036', 'D-037', 'D-042'],
        },
      },
      {
        label: 'Serpentina da evaporadora virando bloco de gelo',
        result: {
          title: 'Congelamento de Serpentina',
          probableCause: 'Filtros/turbina sujos (baixo fluxo), falta de gás ou sensor de tubo alterado.',
          summary: 'Descongele apenas no modo FAN, limpe o fluxo de ar e só então meça SH.',
          cardIds: ['D-039', 'D-040', 'D-009'],
          recommendedCalculator: 'refrigerant',
        },
      },
      {
        label: 'Tubulação suando e molhando forro de gesso / parede',
        result: {
          title: 'Falha de Isolamento Térmico ou Infiltração Externa',
          probableCause: 'Isolante rasgado/fino nas porcas ou furo da parede sem vedação na chuva.',
          summary: 'Separe sudação de dreno e use borracha elastomérica >= 9 mm.',
          cardIds: ['D-041', 'D-090'],
        },
      },
      {
        label: 'Evaporadora cuspindo gotinhas de água com o vento',
        result: {
          title: 'Arraste de Gotas por Sujeira na Serpentina/Turbina',
          probableCause: 'Biofilme quebrando tensão superficial na serpentina.',
          summary: 'Higienização técnica completa resolve a grande maioria dos casos.',
          cardIds: ['D-038', 'D-009'],
        },
      },
    ],
  },

  'ruido-1': {
    id: 'ruido-1',
    category: 'Ruídos e Vibrações',
    question: 'Onde o ruído ou vibração se origina?',
    options: [
      {
        label: 'Na evaporadora (som de vento oscilando, chiado ou estalo)',
        result: {
          title: 'Ruído Mecânico ou Térmico na Unidade Interna',
          probableCause: 'Turbina suja desbalanceada, mancal seco, aleta pulando dente ou dilatação plástica.',
          summary: 'Varie a velocidade do FAN para isolar turbina/mancal de estalos térmicos.',
          cardIds: ['D-046', 'D-047', 'D-053', 'D-049'],
        },
      },
      {
        label: 'Na condensadora (vibração na parede ou batida metálica)',
        result: {
          title: 'Vibração Estrutural ou Golpe de Líquido',
          probableCause: 'Falta de coxins de borracha, hélice trincada, tubos encostando ou retorno de líquido.',
          summary: 'Confira coxins nos pés e meça SH para descartar golpe de líquido.',
          cardIds: ['D-048', 'D-051', 'D-081'],
          recommendedCalculator: 'refrigerant',
        },
      },
      {
        label: 'Som de água borbulhando / chiado de gás na serpentina',
        result: {
          title: 'Fluxo de Fluido ou Retorno pelo Dreno',
          probableCause: 'Expansão EEV, falta parcial de fluido ou dreno sem sifão.',
          summary: 'Teste em modo FAN para saber se o som é hidráulico ou frigorífico.',
          cardIds: ['D-050', 'D-004'],
          recommendedCalculator: 'refrigerant',
        },
      },
    ],
  },

  'codigo-1': {
    id: 'codigo-1',
    category: 'Códigos e Comando',
    question: 'Qual é a situação do painel ou comando?',
    options: [
      {
        label: 'Controle remoto não responde ou visor em Fahrenheit / apagado',
        result: {
          title: 'Falha de Controle Remoto, Receptor IR ou Configuração',
          probableCause: 'Pilha fraca, receptor IR oxidado, cadeado LOCK ou escala °C/°F.',
          summary: 'Teste o LED do controle com a câmera do celular antes de abrir a máquina.',
          cardIds: ['D-054', 'D-055', 'D-056'],
        },
      },
      {
        label: 'Display mostra código de comunicação (E1, E6, CH05, E101, U4)',
        result: {
          title: 'Erro de Comunicação Serial entre Unidades',
          probableCause: 'Cabo partido/invertido, condensadora apagada ou optoacoplador queimado.',
          summary: 'Meça 220V L-N e pulso DC entre S e N para identificar qual placa não responde.',
          cardIds: ['D-061', 'D-025', 'D-080'],
          recommendedCalculator: 'inverter',
        },
      },
      {
        label: 'Display mostra código de sensor ou proteção de tensão (CH25, P1, dF, H1)',
        result: {
          title: 'Diagnóstico de Sensores NTC ou Alerta Não é Defeito',
          probableCause: 'Sensor NTC aberto/fora da curva ou proteção normal de rede/degelo.',
          summary: 'Consulte a aba Códigos & LED para verificar se é alerta "Não é Defeito".',
          cardIds: ['D-062', 'D-064', 'D-069'],
          recommendedCalculator: 'ntc',
        },
      },
    ],
  },

  'comercial-1': {
    id: 'comercial-1',
    category: 'Comercial, Multi, ACJ e VRF',
    question: 'Qual tipo de equipamento está sendo atendido?',
    options: [
      {
        label: 'Cassete (4 vias / 1 via)',
        result: {
          title: 'Diagnóstico Específico de Cassete',
          probableCause: 'Falha de bomba de dreno/boia, sujeira na serpentina circular ou falta de fase.',
          summary: 'Nunca faça bypass na chave boia; higienize bandeja e bomba.',
          cardIds: ['D-091', 'D-092', 'D-094'],
        },
      },
      {
        label: 'Piso-Teto (Monofásico ou Trifásico)',
        result: {
          title: 'Diagnóstico Específico de Piso-Teto',
          probableCause: 'Inversão/falta de fase R-S-T, contatora carbonizada, mancais ou desnível do dreno.',
          summary: 'Sempre confira sequência R-S-T e saída da contatora trifásica.',
          cardIds: ['D-093', 'D-094', 'D-034'],
          recommendedCalculator: 'trava30s',
        },
      },
      {
        label: 'Multi Split (2 a 5 evaporadoras)',
        result: {
          title: 'Diagnóstico de Multi Split',
          probableCause: 'Conflito de modo (Frio vs Quente), cruzamento de cabos/tubos A-B-C ou EEV.',
          summary: 'Confirme todas as evaporadoras no mesmo modo antes de abrir qualquer tampa.',
          cardIds: ['D-095', 'D-096', 'D-097'],
        },
      },
      {
        label: 'Ar-Condicionado de Janela (ACJ)',
        result: {
          title: 'Diagnóstico de ACJ (Janela)',
          probableCause: 'Capacitor duplo, termostato mecânico, serpentina traseira suja ou caimento errado.',
          summary: 'Mantenha caimento de 1-2 cm para fora e não fure a bandeja splash.',
          cardIds: ['D-098', 'D-099'],
          recommendedCalculator: 'capacitor',
        },
      },
      {
        label: 'Sistema VRF / VRV',
        result: {
          title: 'Fundamentos de Diagnóstico VRF / VRV',
          probableCause: 'Rede RS-485 / endereçamento, retorno de óleo / Refnet ou EEV travada aberta.',
          summary: 'Use busca binária no barramento de comunicação e leia SH/SC no módulo mestre.',
          cardIds: ['D-100', 'D-101', 'D-102'],
          recommendedCalculator: 'refrigerant',
        },
      },
    ],
  },
};
