import React from 'react';

export function renderCoreArtwork(
  type:
    | 'split-cooling-cycle'
    | 'electrical-power-chain'
    | 'inverter-pcb-test'
    | 'conventional-compressor'
    | 'drain-and-ice'
    | 'airflow-noise'
): React.ReactNode {
  switch (type) {
    case 'split-cooling-cycle':
      return (
        <g>
          {/* Left: Evaporator Cutaway */}
          <rect x="28" y="46" width="215" height="170" rx="14" fill="#f8fafc" stroke="#0f294a" strokeWidth="2.5" />
          <rect x="44" y="60" width="183" height="16" rx="4" fill="#e2e8f0" stroke="#64748b" strokeWidth="1.5" />
          {/* Evaporator copper/al coil */}
          <path d="M52 94 H212 M52 106 H212 M52 118 H212 M52 130 H212" stroke="#0284c7" strokeWidth="3" />
          <rect x="48" y="88" width="172" height="48" rx="4" fill="none" stroke="#0f294a" strokeWidth="1.5" />
          {/* Blower turbine */}
          <ellipse cx="134" cy="168" rx="74" ry="20" fill="#e0f2fe" stroke="#0284c7" strokeWidth="2" />
          <line x1="70" y1="168" x2="198" y2="168" stroke="#0284c7" strokeWidth="1.5" strokeDasharray="6 4" />
          {/* Cold air arrows */}
          <path d="M90 198 V232 M134 198 V238 M178 198 V232" stroke="#0284c7" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M84 226 L90 234 L96 226 M128 232 L134 240 L140 232 M172 226 L178 234 L184 226" fill="none" stroke="#0284c7" strokeWidth="2" />
          <text x="135" y="34" textAnchor="middle" fill="#0f294a" fontSize="13" fontWeight="800">EVAPORADORA (INTERNA)</text>

          {/* Center: Liquid & Suction Lines + Manifold */}
          <path d="M243 108 H520" stroke="#d97706" strokeWidth="4" />
          <text x="380" y="96" textAnchor="middle" fill="#b45309" fontSize="11" fontWeight="700">Linha de Líquido (Tubo Fino)</text>
          <path d="M243 168 H320 V308 H515" fill="none" stroke="#0284c7" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
          <text x="380" y="330" textAnchor="middle" fill="#0369a1" fontSize="11" fontWeight="700">Linha de Sucção (Tubo Grosso)</text>

          {/* Manifold gauges */}
          <rect x="335" y="192" width="90" height="44" rx="8" fill="#ffffff" stroke="#0f294a" strokeWidth="2" />
          <circle cx="358" cy="214" r="14" fill="#e0f2fe" stroke="#0284c7" strokeWidth="2" />
          <line x1="358" y1="214" x2="366" y2="205" stroke="#0f294a" strokeWidth="2" />
          <circle cx="402" cy="214" r="14" fill="#fee2e2" stroke="#dc2626" strokeWidth="2" />
          <line x1="402" y1="214" x2="410" y2="207" stroke="#0f294a" strokeWidth="2" />
          <path d="M358 236 V308 M402 236 V275 H515" fill="none" stroke="#64748b" strokeWidth="2" strokeDasharray="4 3" />

          {/* Right: Condenser Cutaway */}
          <rect x="520" y="46" width="250" height="315" rx="14" fill="#f8fafc" stroke="#0f294a" strokeWidth="2.5" />
          <text x="645" y="34" textAnchor="middle" fill="#0f294a" fontSize="13" fontWeight="800">CONDENSADORA (EXTERNA)</text>
          {/* Condenser fan */}
          <circle cx="605" cy="140" r="62" fill="#f1f5f9" stroke="#0f294a" strokeWidth="2" />
          <circle cx="605" cy="140" r="12" fill="#0f294a" />
          <path d="M605 128 C616 95, 646 98, 634 128 M616 146 C648 158, 642 188, 612 172 M593 142 C562 154, 562 120, 593 130" fill="#cbd5e1" stroke="#0f294a" strokeWidth="1.5" />
          {/* Condenser coil */}
          <rect x="702" y="68" width="50" height="146" rx="4" fill="#fef3c7" stroke="#d97706" strokeWidth="2" />
          <path d="M712 78 V204 M724 78 V204 M736 78 V204" stroke="#d97706" strokeWidth="2" />
          {/* Service valves */}
          <rect x="510" y="255" width="24" height="28" rx="3" fill="#d97706" stroke="#0f294a" strokeWidth="1.5" />
          <rect x="510" y="294" width="24" height="28" rx="3" fill="#0284c7" stroke="#0f294a" strokeWidth="1.5" />
          {/* Compressor */}
          <rect x="650" y="238" width="90" height="106" rx="22" fill="#e2e8f0" stroke="#0f294a" strokeWidth="2.5" />
          <rect x="676" y="224" width="38" height="16" rx="4" fill="#0f294a" />
          <text x="695" y="295" textAnchor="middle" fill="#0f294a" fontSize="11" fontWeight="800">COMP</text>
        </g>
      );

    case 'electrical-power-chain':
      return (
        <g>
          {/* Breaker Panel */}
          <rect x="24" y="95" width="110" height="190" rx="10" fill="#f8fafc" stroke="#0f294a" strokeWidth="2.5" />
          <text x="79" y="80" textAnchor="middle" fill="#0f294a" fontSize="12" fontWeight="800">QUADRO / DR</text>
          <rect x="42" y="122" width="34" height="65" rx="4" fill="#e2e8f0" stroke="#0f294a" strokeWidth="2" />
          <rect x="82" y="122" width="34" height="65" rx="4" fill="#fef3c7" stroke="#d97706" strokeWidth="2" />
          <rect x="48" y="148" width="22" height="14" rx="2" fill="#0f294a" />
          <rect x="88" y="148" width="22" height="14" rx="2" fill="#d97706" />

          {/* Terminal Block */}
          <rect x="172" y="128" width="102" height="125" rx="8" fill="#f8fafc" stroke="#0f294a" strokeWidth="2.5" />
          <text x="223" y="114" textAnchor="middle" fill="#0f294a" fontSize="12" fontWeight="800">BORNEIRA L/N/T</text>
          {[150, 180, 210].map((y) => (
            <g key={y}>
              <rect x="188" y={y} width="70" height="20" rx="3" fill="#e2e8f0" stroke="#64748b" strokeWidth="1.5" />
              <circle cx="204" cy={y + 10} r="4" fill="#0f294a" />
              <circle cx="242" cy={y + 10} r="4" fill="#0f294a" />
            </g>
          ))}

          {/* Indoor PCB */}
          <rect x="316" y="85" width="150" height="185" rx="10" fill="#ecfdf5" stroke="#047857" strokeWidth="2.5" />
          <text x="391" y="70" textAnchor="middle" fill="#0f294a" fontSize="12" fontWeight="800">PLACA INTERNA</text>
          <rect x="334" y="108" width="44" height="22" rx="3" fill="#ffffff" stroke="#0f294a" strokeWidth="1.5" />
          <rect x="395" y="108" width="52" height="44" rx="4" fill="#0f294a" />
          <rect x="334" y="168" width="50" height="48" rx="4" fill="#fef3c7" stroke="#d97706" strokeWidth="1.5" />
          <rect x="400" y="176" width="48" height="36" rx="4" fill="#e0f2fe" stroke="#0284c7" strokeWidth="1.5" />

          {/* PP Interconnection Cable */}
          <path d="M134 155 H172 M274 160 H316" stroke="#dc2626" strokeWidth="3.5" />
          <path d="M134 185 H172 M274 190 H316" stroke="#0284c7" strokeWidth="3.5" />
          <path d="M466 155 H630" stroke="#dc2626" strokeWidth="3.5" />
          <path d="M466 182 H630" stroke="#0284c7" strokeWidth="3.5" />
          <path d="M466 208 H630" stroke="#d97706" strokeWidth="3.5" strokeDasharray="7 4" />
          <path d="M466 234 H630" stroke="#16a34a" strokeWidth="3" />
          <rect x="515" y="142" width="70" height="104" rx="6" fill="#f1f5f9" fillOpacity="0.6" stroke="#64748b" strokeWidth="1.5" />
          <text x="550" y="268" textAnchor="middle" fill="#0f294a" fontSize="11" fontWeight="700">CABO PP (L / N / S / T)</text>

          {/* Outdoor Condenser */}
          <rect x="630" y="95" width="144" height="190" rx="12" fill="#f8fafc" stroke="#0f294a" strokeWidth="2.5" />
          <text x="702" y="80" textAnchor="middle" fill="#0f294a" fontSize="12" fontWeight="800">CONDENSADORA</text>
          <rect x="648" y="132" width="108" height="110" rx="8" fill="#e2e8f0" stroke="#0f294a" strokeWidth="1.5" />
          <circle cx="702" cy="186" r="28" fill="#ffffff" stroke="#0284c7" strokeWidth="2" />
        </g>
      );

    case 'inverter-pcb-test':
      return (
        <g>
          {/* Main PCB Outline */}
          <rect x="26" y="54" width="560" height="310" rx="14" fill="#f0fdf4" stroke="#0f294a" strokeWidth="2.5" />
          <text x="306" y="38" textAnchor="middle" fill="#0f294a" fontSize="13" fontWeight="800">PLACA CONDENSADORA INVERTER</text>

          {/* AC Input, Fuse, Varistor, Bridge */}
          <rect x="44" y="82" width="110" height="250" rx="8" fill="#ffffff" stroke="#64748b" strokeWidth="1.5" />
          <rect x="58" y="100" width="82" height="34" rx="4" fill="#e2e8f0" stroke="#0f294a" strokeWidth="1.5" />
          <rect x="64" y="152" width="70" height="18" rx="4" fill="#fef3c7" stroke="#d97706" strokeWidth="1.5" />
          <circle cx="99" cy="198" r="16" fill="#dbeafe" stroke="#2563eb" strokeWidth="2" />
          <rect x="64" y="232" width="70" height="72" rx="6" fill="#0f294a" />
          <text x="99" y="272" textAnchor="middle" fill="#ffffff" fontSize="11" fontWeight="700">PONTE</text>

          {/* PFC Reactor & PTC + Relay */}
          <rect x="174" y="82" width="116" height="250" rx="8" fill="#ffffff" stroke="#64748b" strokeWidth="1.5" />
          <rect x="190" y="100" width="84" height="74" rx="8" fill="#fef3c7" stroke="#d97706" strokeWidth="2" />
          <path d="M202 115 H262 M202 130 H262 M202 145 H262 M202 160 H262" stroke="#b45309" strokeWidth="3" />
          <circle cx="212" cy="218" r="16" fill="#dcfce7" stroke="#16a34a" strokeWidth="2" />
          <rect x="238" y="198" width="38" height="44" rx="4" fill="#e2e8f0" stroke="#0f294a" strokeWidth="1.5" />
          <rect x="194" y="262" width="78" height="44" rx="4" fill="#e0f2fe" stroke="#0284c7" strokeWidth="1.5" />

          {/* DC Bus Capacitors */}
          <rect x="310" y="82" width="120" height="250" rx="8" fill="#ffffff" stroke="#64748b" strokeWidth="1.5" />
          <circle cx="370" cy="150" r="42" fill="#1e293b" stroke="#0f294a" strokeWidth="2.5" />
          <circle cx="370" cy="150" r="18" fill="#94a3b8" />
          <circle cx="370" cy="260" r="42" fill="#1e293b" stroke="#0f294a" strokeWidth="2.5" />
          <circle cx="370" cy="260" r="18" fill="#94a3b8" />

          {/* Heatsink + IPM */}
          <rect x="450" y="82" width="118" height="250" rx="8" fill="#e2e8f0" stroke="#0f294a" strokeWidth="2" />
          {[464, 480, 496, 512, 528, 544].map((x) => (
            <line key={x} x1={x} y1="90" x2={x} y2="324" stroke="#94a3b8" strokeWidth="2" />
          ))}
          <rect x="466" y="150" width="86" height="114" rx="6" fill="#0f294a" stroke="#38bdf8" strokeWidth="2" />
          <text x="509" y="212" textAnchor="middle" fill="#ffffff" fontSize="14" fontWeight="800">IPM</text>

          {/* U-V-W Harness & Inverter Compressor */}
          <path d="M568 175 H646 M568 205 H646 M568 235 H646" stroke="#dc2626" strokeWidth="3.5" />
          <rect x="646" y="128" width="128" height="175" rx="28" fill="#e2e8f0" stroke="#0f294a" strokeWidth="2.5" />
          <rect x="684" y="108" width="52" height="24" rx="6" fill="#0f294a" />
          <text x="710" y="214" textAnchor="middle" fill="#0f294a" fontSize="13" fontWeight="800">COMP</text>
          <text x="710" y="232" textAnchor="middle" fill="#0284c7" fontSize="11" fontWeight="700">U · V · W</text>
        </g>
      );

    case 'conventional-compressor':
      return (
        <g>
          {/* Relay / Contactor */}
          <rect x="36" y="110" width="120" height="150" rx="10" fill="#f8fafc" stroke="#0f294a" strokeWidth="2.5" />
          <text x="96" y="94" textAnchor="middle" fill="#0f294a" fontSize="12" fontWeight="800">COMANDO 220V</text>
          <rect x="58" y="138" width="76" height="90" rx="6" fill="#e2e8f0" stroke="#0f294a" strokeWidth="1.5" />

          {/* Capacitor */}
          <rect x="206" y="110" width="110" height="165" rx="16" fill="#e2e8f0" stroke="#0f294a" strokeWidth="2.5" />
          <text x="261" y="94" textAnchor="middle" fill="#0f294a" fontSize="12" fontWeight="800">CAPACITOR</text>
          <rect x="226" y="124" width="22" height="14" rx="2" fill="#d97706" />
          <rect x="274" y="124" width="22" height="14" rx="2" fill="#0284c7" />

          {/* Thermal Protector Klixon */}
          <circle cx="404" cy="186" r="42" fill="#fef3c7" stroke="#d97706" strokeWidth="2.5" />
          <text x="404" y="130" textAnchor="middle" fill="#0f294a" fontSize="12" fontWeight="800">KLIXON</text>

          {/* Compressor C-R-S */}
          <rect x="514" y="90" width="236" height="238" rx="34" fill="#f1f5f9" stroke="#0f294a" strokeWidth="2.5" />
          <text x="632" y="74" textAnchor="middle" fill="#0f294a" fontSize="13" fontWeight="800">COMPRESSOR C - R - S</text>
          <circle cx="632" cy="185" r="56" fill="#ffffff" stroke="#0f294a" strokeWidth="2" />
          <circle cx="632" cy="156" r="9" fill="#d97706" />
          <circle cx="604" cy="204" r="9" fill="#0284c7" />
          <circle cx="660" cy="204" r="9" fill="#dc2626" />
          <text x="632" y="143" textAnchor="middle" fill="#0f294a" fontSize="11" fontWeight="800">C</text>
          <text x="590" y="210" textAnchor="middle" fill="#0f294a" fontSize="11" fontWeight="800">R</text>
          <text x="674" y="210" textAnchor="middle" fill="#0f294a" fontSize="11" fontWeight="800">S</text>

          {/* Wiring */}
          <path d="M156 175 H206 M316 175 H362 M446 186 H514" stroke="#d97706" strokeWidth="3.5" />
          {/* Clamp meter */}
          <ellipse cx="480" cy="276" rx="22" ry="30" fill="none" stroke="#0284c7" strokeWidth="5" />
          <rect x="462" y="302" width="36" height="58" rx="6" fill="#0f294a" />
        </g>
      );

    case 'drain-and-ice':
      return (
        <g>
          {/* Wall section */}
          <rect x="330" y="36" width="46" height="350" fill="#e2e8f0" stroke="#64748b" strokeWidth="2" />
          {/* Evaporator side cutaway */}
          <rect x="52" y="64" width="278" height="225" rx="16" fill="#f8fafc" stroke="#0f294a" strokeWidth="2.5" />
          <text x="190" y="48" textAnchor="middle" fill="#0f294a" fontSize="13" fontWeight="800">CORTE LATERAL EVAPORADORA</text>
          {/* Filter */}
          <path d="M84 82 H286" stroke="#64748b" strokeWidth="6" strokeDasharray="8 4" />
          {/* Tilted Evaporator Coil */}
          <path d="M98 110 L215 110 L275 186 L158 186 Z" fill="#e0f2fe" stroke="#0284c7" strokeWidth="2.5" />
          {/* Turbine */}
          <circle cx="158" cy="224" r="32" fill="#cbd5e1" stroke="#0f294a" strokeWidth="2" />
          {/* Drain Pan + Rear Channel */}
          <path d="M86 246 H244 V270 H86 Z" fill="#bae6fd" stroke="#0284c7" strokeWidth="2" />
          <path d="M254 202 H296 V236 H254 Z" fill="#bae6fd" stroke="#0284c7" strokeWidth="2" />
          {/* Continuous Drain Pipe Slope */}
          <path d="M244 260 H376 L690 326" fill="none" stroke="#0284c7" strokeWidth="14" strokeLinecap="round" />
          <path d="M244 260 H376 L690 326" fill="none" stroke="#e0f2fe" strokeWidth="8" strokeLinecap="round" />
          {/* Siphon / Discharge */}
          <path d="M690 326 V356 C690 374, 736 374, 736 356 V322 H772" fill="none" stroke="#0284c7" strokeWidth="10" strokeLinecap="round" />
          <text x="540" y="274" textAnchor="middle" fill="#0369a1" fontSize="12" fontWeight="700">Caimento continuo 1% a 2%</text>
        </g>
      );

    case 'airflow-noise':
      return (
        <g>
          {/* Left: Exploded Indoor Rotor */}
          <rect x="26" y="54" width="380" height="305" rx="14" fill="#f8fafc" stroke="#0f294a" strokeWidth="2" />
          <text x="216" y="40" textAnchor="middle" fill="#0f294a" fontSize="13" fontWeight="800">CONJUNTO ROTATIVO INTERNO</text>
          {/* Left Bushing / Mancal */}
          <rect x="48" y="168" width="34" height="54" rx="8" fill="#fef3c7" stroke="#d97706" strokeWidth="2" />
          {/* Blower Wheel */}
          <rect x="108" y="154" width="186" height="82" rx="16" fill="#e0f2fe" stroke="#0284c7" strokeWidth="2.5" />
          {[132, 162, 192, 222, 252, 278].map((x) => (
            <line key={x} x1={x} y1="158" x2={x} y2="232" stroke="#0284c7" strokeWidth="1.5" />
          ))}
          {/* Indoor Fan Motor */}
          <rect x="316" y="158" width="66" height="74" rx="10" fill="#cbd5e1" stroke="#0f294a" strokeWidth="2" />
          <line x1="82" y1="195" x2="316" y2="195" stroke="#0f294a" strokeWidth="2" strokeDasharray="5 4" />

          {/* Right: Condenser on Bracket + Rubber Pads */}
          <rect x="434" y="54" width="340" height="305" rx="14" fill="#f8fafc" stroke="#0f294a" strokeWidth="2" />
          <text x="604" y="40" textAnchor="middle" fill="#0f294a" fontSize="13" fontWeight="800">CONDENSADORA E COXINS</text>
          <rect x="480" y="92" width="236" height="190" rx="12" fill="#ffffff" stroke="#0f294a" strokeWidth="2.5" />
          <circle cx="578" cy="186" r="66" fill="#f1f5f9" stroke="#0284c7" strokeWidth="2" />
          <circle cx="578" cy="186" r="12" fill="#0f294a" />
          {/* Rubber Pads */}
          <rect x="500" y="282" width="44" height="18" rx="4" fill="#d97706" stroke="#0f294a" strokeWidth="1.5" />
          <rect x="652" y="282" width="44" height="18" rx="4" fill="#d97706" stroke="#0f294a" strokeWidth="1.5" />
          {/* Wall L-Brackets */}
          <path d="M466 300 H730 M466 300 V346" stroke="#475569" strokeWidth="6" strokeLinecap="round" />
        </g>
      );
  }
}
