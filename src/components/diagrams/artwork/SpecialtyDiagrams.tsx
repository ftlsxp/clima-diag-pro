import React from 'react';

export function renderSpecialtyArtwork(
  type:
    | 'control-sensors'
    | 'indoor-fan-motor'
    | 'eev-and-4way'
    | 'installation-piping'
    | 'cassete-pisoteto'
    | 'multisplit-vrf'
    | 'acj-window'
): React.ReactNode {
  switch (type) {
    case 'control-sensors':
      return (
        <g>
          {/* Remote Control */}
          <rect x="34" y="88" width="94" height="225" rx="14" fill="#f8fafc" stroke="#0f294a" strokeWidth="2.5" />
          <rect x="48" y="106" width="66" height="60" rx="6" fill="#e0f2fe" stroke="#0284c7" strokeWidth="1.5" />
          <circle cx="81" cy="205" r="14" fill="#0f294a" />
          <path d="M138 122 Q156 138 138 154 M150 112 Q174 138 150 164" fill="none" stroke="#0284c7" strokeWidth="2.5" strokeLinecap="round" />
          <text x="81" y="74" textAnchor="middle" fill="#0f294a" fontSize="12" fontWeight="800">CONTROLE</text>

          {/* Display IR + Main PCB */}
          <rect x="190" y="78" width="286" height="245" rx="12" fill="#ecfdf5" stroke="#047857" strokeWidth="2.5" />
          <text x="333" y="62" textAnchor="middle" fill="#0f294a" fontSize="12" fontWeight="800">DISPLAY IR & PLACA INTERNA</text>
          <rect x="208" y="102" width="74" height="66" rx="6" fill="#ffffff" stroke="#0f294a" strokeWidth="1.5" />
          <circle cx="245" cy="135" r="12" fill="#0f294a" />
          <rect x="310" y="102" width="144" height="90" rx="6" fill="#ffffff" stroke="#047857" strokeWidth="1.5" />
          <rect x="330" y="120" width="44" height="30" rx="4" fill="#0f294a" />
          <rect x="392" y="120" width="44" height="30" rx="4" fill="#fef3c7" stroke="#d97706" strokeWidth="1.5" />
          <rect x="224" y="220" width="224" height="68" rx="6" fill="#ffffff" stroke="#64748b" strokeWidth="1.5" />

          {/* NTC Air + Pipe Sensors */}
          <rect x="514" y="66" width="256" height="268" rx="12" fill="#f8fafc" stroke="#0f294a" strokeWidth="2.5" />
          <text x="642" y="52" textAnchor="middle" fill="#0f294a" fontSize="12" fontWeight="800">SENSORES NTC</text>
          <rect x="556" y="96" width="176" height="58" rx="8" fill="#ffffff" stroke="#0f294a" strokeWidth="1.5" />
          <rect x="614" y="112" width="60" height="24" rx="10" fill="#0f294a" />
          <path d="M476 135 H614" stroke="#0f294a" strokeWidth="2.5" strokeDasharray="5 3" />

          <rect x="556" y="190" width="176" height="108" rx="8" fill="#e0f2fe" stroke="#0284c7" strokeWidth="2" />
          <rect x="606" y="228" width="74" height="22" rx="6" fill="#d97706" stroke="#0f294a" strokeWidth="1.5" />
          <path d="M476 240 H606" stroke="#d97706" strokeWidth="2.5" />
        </g>
      );

    case 'indoor-fan-motor':
      return (
        <g>
          {/* Left: AC Motor + Capacitor + Hall */}
          <rect x="24" y="52" width="356" height="316" rx="14" fill="#f8fafc" stroke="#0f294a" strokeWidth="2.5" />
          <text x="202" y="36" textAnchor="middle" fill="#0f294a" fontSize="13" fontWeight="800">MOTOR AC (3 FIOS + CAPACITOR + HALL)</text>
          {/* Turbine + AC Motor */}
          <rect x="44" y="102" width="126" height="62" rx="14" fill="#e0f2fe" stroke="#0284c7" strokeWidth="2" />
          <rect x="192" y="96" width="84" height="74" rx="10" fill="#cbd5e1" stroke="#0f294a" strokeWidth="2" />
          <line x1="170" y1="133" x2="192" y2="133" stroke="#0f294a" strokeWidth="4" />
          {/* Board with rectangular capacitor + 3-pin Hall */}
          <rect x="52" y="224" width="300" height="118" rx="8" fill="#ecfdf5" stroke="#047857" strokeWidth="2" />
          <rect x="78" y="246" width="96" height="54" rx="5" fill="#fef3c7" stroke="#d97706" strokeWidth="2" />
          <rect x="220" y="256" width="98" height="38" rx="5" fill="#ffffff" stroke="#0284c7" strokeWidth="2" />
          <path d="M234 170 V224 M254 170 V256" stroke="#d97706" strokeWidth="2.5" fill="none" />

          {/* Divider */}
          <line x1="400" y1="40" x2="400" y2="380" stroke="#94a3b8" strokeWidth="2" strokeDasharray="8 6" />

          {/* Right: BLDC 5-Wire Motor */}
          <rect x="420" y="52" width="356" height="316" rx="14" fill="#f8fafc" stroke="#0f294a" strokeWidth="2.5" />
          <text x="598" y="36" textAnchor="middle" fill="#0284c7" fontSize="13" fontWeight="800">MOTOR BLDC (5 FIOS INVERTER)</text>
          <rect x="456" y="102" width="110" height="92" rx="18" fill="#e2e8f0" stroke="#0f294a" strokeWidth="2.5" />
          <rect x="434" y="138" width="22" height="18" rx="3" fill="#64748b" />
          {/* 5 colored wires */}
          <path d="M566 122 H660" stroke="#dc2626" strokeWidth="3.5" />
          <path d="M566 136 H660" stroke="#0f172a" strokeWidth="3.5" />
          <path d="M566 150 H660" stroke="#94a3b8" strokeWidth="3.5" />
          <path d="M566 164 H660" stroke="#eab308" strokeWidth="3.5" />
          <path d="M566 178 H660" stroke="#0284c7" strokeWidth="3.5" />
          {/* Driver PCB */}
          <rect x="660" y="96" width="96" height="128" rx="8" fill="#ecfdf5" stroke="#047857" strokeWidth="2" />
          <rect x="456" y="238" width="296" height="96" rx="8" fill="#ffffff" stroke="#0284c7" strokeWidth="2" />
          <text x="604" y="274" textAnchor="middle" fill="#0f294a" fontSize="11" fontWeight="700">HV (~310V) | GND | VCC (15V)</text>
          <text x="604" y="298" textAnchor="middle" fill="#0284c7" fontSize="11" fontWeight="700">VSP (0-5V) | FG (Retorno)</text>
        </g>
      );

    case 'eev-and-4way':
      return (
        <g>
          {/* Left: EEV Cutaway */}
          <rect x="28" y="54" width="352" height="310" rx="14" fill="#f8fafc" stroke="#0f294a" strokeWidth="2.5" />
          <text x="204" y="38" textAnchor="middle" fill="#0f294a" fontSize="13" fontWeight="800">VÁLVULA DE EXPANSÃO (EEV)</text>
          <rect x="150" y="94" width="108" height="72" rx="8" fill="#0f294a" />
          <path d="M258 126 H342" stroke="#0284c7" strokeWidth="4" />
          <rect x="174" y="196" width="60" height="84" rx="8" fill="#fef3c7" stroke="#d97706" strokeWidth="2.5" />
          <path d="M84 242 H174 M234 242 H334" stroke="#d97706" strokeWidth="8" />

          {/* Right: 4-Way Reversing Valve */}
          <rect x="420" y="54" width="352" height="310" rx="14" fill="#f8fafc" stroke="#0f294a" strokeWidth="2.5" />
          <text x="596" y="38" textAnchor="middle" fill="#0f294a" fontSize="13" fontWeight="800">VÁLVULA REVERSORA 4 VIAS</text>
          <rect x="556" y="88" width="80" height="52" rx="6" fill="#0f294a" />
          <rect x="506" y="170" width="180" height="64" rx="28" fill="#fef3c7" stroke="#d97706" strokeWidth="2.5" />
          <path d="M596 140 V170" stroke="#dc2626" strokeWidth="10" />
          <path d="M536 234 V320" stroke="#0284c7" strokeWidth="10" />
          <path d="M596 234 V320" stroke="#0284c7" strokeWidth="10" />
          <path d="M656 234 V320" stroke="#d97706" strokeWidth="10" />
        </g>
      );

    case 'installation-piping':
      return (
        <g>
          {/* Evaporator + 15cm clearance */}
          <line x1="26" y1="54" x2="290" y2="54" stroke="#64748b" strokeWidth="2" strokeDasharray="6 4" />
          <rect x="44" y="88" width="190" height="90" rx="10" fill="#f8fafc" stroke="#0f294a" strokeWidth="2.5" />
          {/* Wall + drip loop */}
          <rect x="266" y="70" width="34" height="270" fill="#e2e8f0" stroke="#64748b" strokeWidth="2" />
          <path d="M234 148 H318 C345 148, 345 204, 372 204 H490" fill="none" stroke="#0284c7" strokeWidth="8" />
          {/* Oil trap / Siphon */}
          <path d="M490 204 V285 C490 315, 534 315, 534 285 V148 H608" fill="none" stroke="#0284c7" strokeWidth="8" />
          {/* Vacuum pump + Nitrogen */}
          <rect x="614" y="106" width="150" height="106" rx="10" fill="#f8fafc" stroke="#0f294a" strokeWidth="2" />
          <rect x="614" y="236" width="150" height="122" rx="10" fill="#ecfdf5" stroke="#047857" strokeWidth="2" />
          <text x="689" y="164" textAnchor="middle" fill="#0f294a" fontSize="12" fontWeight="800">FLANGE / TORQUE</text>
          <text x="689" y="302" textAnchor="middle" fill="#047857" fontSize="12" fontWeight="800">VÁCUO / N2</text>
        </g>
      );

    case 'cassete-pisoteto':
      return (
        <g>
          {/* Left: Cassette in ceiling */}
          <rect x="28" y="64" width="356" height="296" rx="14" fill="#f8fafc" stroke="#0f294a" strokeWidth="2.5" />
          <text x="206" y="46" textAnchor="middle" fill="#0f294a" fontSize="13" fontWeight="800">CASSETE (BOMBA & BOIA)</text>
          <rect x="66" y="96" width="280" height="130" rx="10" fill="#e0f2fe" stroke="#0284c7" strokeWidth="2" />
          <rect x="52" y="226" width="308" height="28" rx="4" fill="#ffffff" stroke="#0f294a" strokeWidth="2" />
          <rect x="100" y="280" width="90" height="58" rx="8" fill="#bae6fd" stroke="#0284c7" strokeWidth="2" />
          <rect x="228" y="280" width="90" height="58" rx="8" fill="#fef3c7" stroke="#d97706" strokeWidth="2" />

          {/* Right: Floor-Ceiling + 3-Phase Contactor */}
          <rect x="416" y="64" width="356" height="296" rx="14" fill="#f8fafc" stroke="#0f294a" strokeWidth="2.5" />
          <text x="594" y="46" textAnchor="middle" fill="#0f294a" fontSize="13" fontWeight="800">PISO-TETO & TRIFÁSICO R-S-T</text>
          <rect x="454" y="102" width="130" height="220" rx="10" fill="#ffffff" stroke="#0f294a" strokeWidth="2" />
          <rect x="614" y="102" width="124" height="220" rx="10" fill="#fef3c7" stroke="#d97706" strokeWidth="2" />
          <text x="676" y="218" textAnchor="middle" fill="#0f294a" fontSize="12" fontWeight="800">R · S · T</text>
        </g>
      );

    case 'multisplit-vrf':
      return (
        <g>
          {/* Left: Evap A and Evap B */}
          <rect x="34" y="64" width="190" height="114" rx="12" fill="#f8fafc" stroke="#0f294a" strokeWidth="2.5" />
          <text x="129" y="124" textAnchor="middle" fill="#0f294a" fontSize="13" fontWeight="800">EVAPORADORA A</text>
          <rect x="34" y="226" width="190" height="114" rx="12" fill="#f8fafc" stroke="#0f294a" strokeWidth="2.5" />
          <text x="129" y="286" textAnchor="middle" fill="#0f294a" fontSize="13" fontWeight="800">EVAPORADORA B</text>

          {/* Center: Refnet + RS-485 Bus */}
          <path d="M224 120 H340 V204 H490 M224 284 H340 V204" fill="none" stroke="#0284c7" strokeWidth="6" />
          <circle cx="340" cy="204" r="24" fill="#fef3c7" stroke="#d97706" strokeWidth="2.5" />

          {/* Right: Multi/VRF Condenser with EEV bank */}
          <rect x="490" y="64" width="280" height="276" rx="14" fill="#f8fafc" stroke="#0f294a" strokeWidth="2.5" />
          <text x="630" y="48" textAnchor="middle" fill="#0f294a" fontSize="13" fontWeight="800">CONDENSADORA MULTI / VRF</text>
          <rect x="524" y="96" width="210" height="86" rx="8" fill="#e0f2fe" stroke="#0284c7" strokeWidth="2" />
          <rect x="524" y="210" width="210" height="104" rx="10" fill="#e2e8f0" stroke="#0f294a" strokeWidth="2" />
        </g>
      );

    case 'acj-window':
      return (
        <g>
          <rect x="42" y="68" width="716" height="276" rx="16" fill="#f8fafc" stroke="#0f294a" strokeWidth="2.5" />
          {/* Divider */}
          <rect x="386" y="72" width="24" height="268" fill="#fef3c7" stroke="#d97706" strokeWidth="2" />
          <text x="214" y="52" textAnchor="middle" fill="#0284c7" fontSize="13" fontWeight="800">LADO INTERNO (FRIO)</text>
          <text x="584" y="52" textAnchor="middle" fill="#dc2626" fontSize="13" fontWeight="800">LADO EXTERNO (QUENTE)</text>
          {/* Indoor coil + thermostat */}
          <rect x="76" y="106" width="124" height="176" rx="8" fill="#e0f2fe" stroke="#0284c7" strokeWidth="2" />
          <rect x="234" y="114" width="114" height="90" rx="8" fill="#ffffff" stroke="#0f294a" strokeWidth="2" />
          {/* Outdoor Capacitor + Compressor + Fan */}
          <rect x="442" y="104" width="90" height="114" rx="10" fill="#e2e8f0" stroke="#0f294a" strokeWidth="2" />
          <rect x="564" y="122" width="144" height="176" rx="22" fill="#fee2e2" stroke="#dc2626" strokeWidth="2" />
        </g>
      );
  }
}
