import React, { useState } from 'react';
import { Maximize2, X } from 'lucide-react';
import type { DiagramType } from '../../types/hvac';
import { renderCoreArtwork } from './artwork/CoreDiagrams';
import { renderSpecialtyArtwork } from './artwork/SpecialtyDiagrams';

export type StepCheckState = 'pending' | 'normal' | 'defect' | 'decision';

export interface DiagramStepPin {
  num: string;
  title: string;
  pinTarget?: string;
  status: StepCheckState;
}

interface TechnicalDiagramProps {
  type: DiagramType;
  steps: DiagramStepPin[];
  activeStep: number;
  onSelectStep: (stepIndex: number) => void;
}

export const DIAGRAM_ANCHORS: Record<
  DiagramType,
  Record<string, { x: number; y: number }>
> = {
  'split-cooling-cycle': {
    'evap-coil': { x: 135, y: 112 },
    'evap-blower': { x: 135, y: 170 },
    'liquid-line': { x: 380, y: 124 },
    'manifold': { x: 380, y: 214 },
    'suction-line': { x: 380, y: 294 },
    'cond-fan': { x: 605, y: 140 },
    'cond-coil': { x: 727, y: 140 },
    'service-valves': { x: 522, y: 288 },
    'compressor': { x: 695, y: 288 },
  },
  'electrical-power-chain': {
    'breaker': { x: 79, y: 156 },
    'terminal-block': { x: 223, y: 185 },
    'indoor-pcb': { x: 391, y: 168 },
    'pp-cable': { x: 550, y: 192 },
    'outdoor-unit': { x: 702, y: 186 },
  },
  'inverter-pcb-test': {
    'ac-input': { x: 99, y: 118 },
    'varistor-fuse': { x: 99, y: 196 },
    'bridge': { x: 99, y: 268 },
    'pfc-reactor': { x: 232, y: 138 },
    'ptc-relay': { x: 232, y: 218 },
    'dc-bus': { x: 370, y: 205 },
    'ipm': { x: 509, y: 205 },
    'compressor-uvw': { x: 710, y: 205 },
  },
  'conventional-compressor': {
    'command-relay': { x: 96, y: 182 },
    'capacitor': { x: 261, y: 190 },
    'klixon': { x: 404, y: 186 },
    'compressor-crs': { x: 632, y: 185 },
    'clamp-amps': { x: 480, y: 305 },
  },
  'drain-and-ice': {
    'air-filter': { x: 185, y: 84 },
    'evap-coil': { x: 185, y: 148 },
    'drain-pan': { x: 165, y: 256 },
    'rear-channel': { x: 275, y: 218 },
    'drain-hose': { x: 520, y: 294 },
    'drain-exit': { x: 713, y: 356 },
  },
  'airflow-noise': {
    'mancal': { x: 65, y: 195 },
    'turbine': { x: 201, y: 195 },
    'indoor-motor': { x: 349, y: 195 },
    'cond-fan': { x: 578, y: 186 },
    'rubber-pads': { x: 598, y: 290 },
  },
  'control-sensors': {
    'remote': { x: 81, y: 180 },
    'display-ir': { x: 245, y: 135 },
    'indoor-pcb': { x: 382, y: 145 },
    'ntc-air': { x: 644, y: 124 },
    'ntc-pipe': { x: 644, y: 240 },
  },
  'indoor-fan-motor': {
    'turbine': { x: 107, y: 133 },
    'motor-ac': { x: 234, y: 133 },
    'capacitor': { x: 126, y: 272 },
    'hall-fg': { x: 269, y: 274 },
    'motor-bldc': { x: 511, y: 148 },
    'bldc-harness': { x: 615, y: 150 },
    'driver-pcb': { x: 708, y: 158 },
  },
  'eev-and-4way': {
    'eev-coil': { x: 204, y: 130 },
    'eev-body': { x: 204, y: 238 },
    'four-way-coil': { x: 596, y: 114 },
    'four-way-body': { x: 596, y: 202 },
    'four-way-tubes': { x: 596, y: 292 },
  },
  'installation-piping': {
    'clearance': { x: 139, y: 128 },
    'wall-hole': { x: 283, y: 148 },
    'piping-siphon': { x: 512, y: 280 },
    'flange-torque': { x: 689, y: 158 },
    'vacuum-n2': { x: 689, y: 296 },
  },
  'cassete-pisoteto': {
    'cassete-coil': { x: 206, y: 162 },
    'drain-pump': { x: 145, y: 308 },
    'float-switch': { x: 273, y: 308 },
    'pisoteto-unit': { x: 519, y: 210 },
    'three-phase': { x: 676, y: 210 },
  },
  'multisplit-vrf': {
    'evap-a': { x: 129, y: 121 },
    'evap-b': { x: 129, y: 283 },
    'refnet-bus': { x: 340, y: 204 },
    'eev-bank': { x: 629, y: 138 },
    'master-comp': { x: 629, y: 262 },
  },
  'acj-window': {
    'acj-evap': { x: 138, y: 194 },
    'thermostat': { x: 291, y: 158 },
    'divider-drain': { x: 398, y: 220 },
    'capacitor-dual': { x: 487, y: 160 },
    'acj-condenser': { x: 636, y: 210 },
  },
};

function getPinCoords(type: DiagramType, step: DiagramStepPin, idx: number) {
  const map = DIAGRAM_ANCHORS[type];
  if (step.pinTarget && map[step.pinTarget]) {
    return map[step.pinTarget];
  }
  const list = Object.values(map);
  return list[idx % list.length] ?? { x: 120 + idx * 130, y: 210 };
}

function renderArtwork(type: DiagramType): React.ReactNode {
  if (
    type === 'split-cooling-cycle' ||
    type === 'electrical-power-chain' ||
    type === 'inverter-pcb-test' ||
    type === 'conventional-compressor' ||
    type === 'drain-and-ice' ||
    type === 'airflow-noise'
  ) {
    return renderCoreArtwork(type);
  }
  return renderSpecialtyArtwork(type);
}

export const TechnicalDiagram: React.FC<TechnicalDiagramProps> = ({
  type,
  steps,
  activeStep,
  onSelectStep,
}) => {
  const [zoomed, setZoomed] = useState(false);

  const resolvedCoords = React.useMemo(() => {
    const base = steps.map((step, idx) => getPinCoords(type, step, idx));
    const result = base.map((c) => ({ ...c }));
    const visited = new Set<number>();

    for (let i = 0; i < base.length; i++) {
      if (visited.has(i)) continue;
      const group = [i];
      visited.add(i);
      for (let j = i + 1; j < base.length; j++) {
        if (visited.has(j)) continue;
        const dx = base[j].x - base[i].x;
        const dy = base[j].y - base[i].y;
        if (Math.hypot(dx, dy) < 18) {
          group.push(j);
          visited.add(j);
        }
      }

      if (group.length === 2) {
        const offsets = [-21, 21];
        group.forEach((stepIdx, k) => {
          const cx = Math.min(776, Math.max(24, base[stepIdx].x + offsets[k]));
          result[stepIdx] = { x: cx, y: base[stepIdx].y };
        });
      } else if (group.length >= 3) {
        const radius = 24;
        group.forEach((stepIdx, k) => {
          const angle = (2 * Math.PI * k) / group.length - Math.PI / 2;
          const cx = Math.min(776, Math.max(24, Math.round(base[stepIdx].x + radius * Math.cos(angle))));
          const cy = Math.min(396, Math.max(24, Math.round(base[stepIdx].y + radius * Math.sin(angle))));
          result[stepIdx] = { x: cx, y: cy };
        });
      }
    }

    return result;
  }, [type, steps]);

  const renderSvg = (large = false) => (
    <svg
      viewBox="0 0 800 420"
      className={large ? 'w-full h-auto max-h-[75vh] select-none' : 'w-full h-auto max-h-72 select-none'}
      role="img"
      aria-label="Diagrama técnico ilustrado de pontos de verificação"
    >
      {/* Clean white CAD background with subtle grid */}
      <rect width="800" height="420" rx="10" fill="#ffffff" />
      <defs>
        <pattern id={`grid-${type}-${large ? 'lg' : 'sm'}`} width="40" height="40" patternUnits="userSpaceOnUse">
          <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#f1f5f9" strokeWidth="1" />
        </pattern>
      </defs>
      <rect width="800" height="420" rx="10" fill={`url(#grid-${type}-${large ? 'lg' : 'sm'})`} />

      {renderArtwork(type)}

      {steps.map((step, idx) => {
        const coords = resolvedCoords[idx] ?? getPinCoords(type, step, idx);
        const isActive = activeStep === idx;

        let fill = '#0284c7';
        if (step.status === 'normal') fill = '#16a34a';
        if (step.status === 'defect') fill = '#dc2626';
        if (step.status === 'decision') fill = '#d97706';

        return (
          <g
            key={`${step.num}-${idx}`}
            onClick={() => onSelectStep(idx)}
            className="cursor-pointer"
          >
            {isActive && (
              <circle
                cx={coords.x}
                cy={coords.y}
                r="24"
                fill="none"
                stroke="#0ea5e9"
                strokeWidth="3"
                strokeDasharray="5 3"
              />
            )}
            <circle
              cx={coords.x}
              cy={coords.y}
              r="17"
              fill={fill}
              stroke="#ffffff"
              strokeWidth="3"
            />
            <text
              x={coords.x}
              y={coords.y + 4.5}
              textAnchor="middle"
              fill="#ffffff"
              fontSize="12"
              fontWeight="800"
            >
              {step.num}
            </text>
          </g>
        );
      })}
    </svg>
  );

  return (
    <>
      <div className="rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-700/80 dark:bg-slate-900/90">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          <span>Esquema de Pontos de Verificação (clique nos números)</span>
          <div className="flex items-center gap-3">
            <span className="text-cyan-600 dark:text-cyan-400">
              Passo ativo: {steps[activeStep]?.num ?? '01'}
            </span>
            <button
              type="button"
              onClick={() => setZoomed(true)}
              className="no-print inline-flex items-center gap-1 rounded-md border border-slate-300 bg-slate-50 px-2 py-0.5 text-[10px] font-bold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              <Maximize2 className="h-3 w-3" />
              Ampliar Esquema
            </button>
          </div>
        </div>

        <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
          {renderSvg(false)}
        </div>

        {/* Synchronized interactive legend with real step titles */}
        <div className="mt-2.5 flex flex-wrap gap-1.5">
          {steps.map((step, idx) => {
            const isActive = activeStep === idx;
            const dotColor =
              step.status === 'normal'
                ? 'bg-emerald-600'
                : step.status === 'defect'
                ? 'bg-rose-600'
                : step.status === 'decision'
                ? 'bg-amber-600'
                : 'bg-sky-600';
            return (
              <button
                key={`${step.num}-leg`}
                type="button"
                onClick={() => onSelectStep(idx)}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-2 py-1 text-left text-[11px] transition ${
                  isActive
                    ? 'border-cyan-500 bg-cyan-500/10 font-bold text-cyan-800 dark:text-cyan-300'
                    : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300'
                }`}
              >
                <span className={`inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full text-[9px] font-extrabold text-white ${dotColor}`}>
                  {step.num}
                </span>
                <span className="max-w-[220px] truncate">{step.title}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Fullscreen Lightbox Modal */}
      {zoomed && (
        <div
          className="no-print fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-4 backdrop-blur-sm"
          onClick={() => setZoomed(false)}
        >
          <div
            className="w-full max-w-5xl rounded-2xl border border-slate-700 bg-white p-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-2 flex items-center justify-between">
              <span className="text-xs font-extrabold uppercase tracking-wider text-slate-700">
                Visualização Ampliada do Esquema Técnico
              </span>
              <button
                type="button"
                onClick={() => setZoomed(false)}
                className="rounded-lg bg-slate-100 p-1.5 text-slate-700 hover:bg-slate-200"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            {renderSvg(true)}
          </div>
        </div>
      )}
    </>
  );
};
