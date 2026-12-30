import React from 'react';
import {
  Cpu,
  Gauge,
  ShieldCheck,
  Thermometer,
  Wind,
  Zap,
} from 'lucide-react';
import type { CalculatorKind, MeasuredReading, RefrigerantType } from '../../types/hvac';
import { CapacitorAmpPanel } from './CapacitorAmpPanel';
import { DeltaTBtuPanel } from './DeltaTBtuPanel';
import { InverterSequencerPanel } from './InverterSequencerPanel';
import { NtcTesterPanel } from './NtcTesterPanel';
import { RefrigerantShScPanel } from './RefrigerantShScPanel';
import { Trava30sPanel } from './Trava30sPanel';

interface BenchSuiteProps {
  activeSubTab: CalculatorKind;
  onChangeSubTab: (tab: CalculatorKind) => void;
  defaultFluid: RefrigerantType;
  onAddReading: (reading: MeasuredReading, warrantyLabel?: string) => void;
}

const SUB_TABS: Array<{ id: CalculatorKind; label: string; icon: React.ReactNode }> = [
  { id: 'trava30s', label: 'Trava 30s', icon: <ShieldCheck className="h-4 w-4" /> },
  { id: 'ntc', label: 'Sensor NTC', icon: <Thermometer className="h-4 w-4" /> },
  { id: 'refrigerant', label: 'Gás & SH/SC', icon: <Gauge className="h-4 w-4" /> },
  { id: 'inverter', label: 'Inverter 4 Passos', icon: <Cpu className="h-4 w-4" /> },
  { id: 'deltat', label: 'Delta T & BTUs', icon: <Wind className="h-4 w-4" /> },
  { id: 'capacitor', label: 'Capacitor & Amp', icon: <Zap className="h-4 w-4" /> },
];

export const BenchSuite: React.FC<BenchSuiteProps> = ({
  activeSubTab,
  onChangeSubTab,
  defaultFluid,
  onAddReading,
}) => {
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2 rounded-2xl border border-slate-200 bg-white p-2.5 shadow-sm dark:border-slate-800 dark:bg-slate-900/80">
        {SUB_TABS.map((tab) => {
          const active = activeSubTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onChangeSubTab(tab.id)}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold transition ${
                active
                  ? 'bg-cyan-600 text-white shadow-sm'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
              }`}
            >
              {tab.icon}
              {tab.label}
            </button>
          );
        })}
      </div>

      {activeSubTab === 'trava30s' && <Trava30sPanel onAddReading={onAddReading} />}
      {activeSubTab === 'ntc' && <NtcTesterPanel onAddReading={onAddReading} />}
      {activeSubTab === 'refrigerant' && (
        <RefrigerantShScPanel defaultFluid={defaultFluid} onAddReading={onAddReading} />
      )}
      {activeSubTab === 'inverter' && <InverterSequencerPanel onAddReading={onAddReading} />}
      {activeSubTab === 'deltat' && <DeltaTBtuPanel onAddReading={onAddReading} />}
      {activeSubTab === 'capacitor' && <CapacitorAmpPanel onAddReading={onAddReading} />}
    </div>
  );
};
