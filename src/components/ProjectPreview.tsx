import React from 'react';
import { ProjectItem } from '../data/portfolio';

interface ProjectPreviewProps {
  variant: ProjectItem['previewVariant'];
  title: string;
}

export const ProjectPreview: React.FC<ProjectPreviewProps> = ({ variant, title }) => {
  if (variant === 'embedded-linux') {
    return (
      <svg
        viewBox="0 0 360 180"
        role="img"
        aria-label={`${title} technical schematic`}
        className="h-full w-full bg-[#0d0d0d]"
      >
        <defs>
          <pattern id="grid-linux" width="18" height="18" patternUnits="userSpaceOnUse">
            <path d="M 18 0 L 0 0 0 18" fill="none" stroke="rgba(255,255,255,0.04)" strokeWidth="1" />
          </pattern>
        </defs>
        <rect width="360" height="180" fill="url(#grid-linux)" />
        {/* Boot Stack Layers */}
        <rect x="28" y="34" width="140" height="24" rx="4" fill="#141414" stroke="rgba(255,255,255,0.18)" />
        <text x="42" y="50" fill="#a3a3a3" fontSize="10" fontFamily="JetBrains Mono, monospace">
          U-Boot · AArch64
        </text>
        <rect x="28" y="68" width="140" height="24" rx="4" fill="#141414" stroke="rgba(255,255,255,0.22)" />
        <text x="42" y="84" fill="#d4d4d4" fontSize="10" fontFamily="JetBrains Mono, monospace">
          Linux Kernel + /dev
        </text>
        <rect x="28" y="102" width="140" height="24" rx="4" fill="#181818" stroke="rgba(255,255,255,0.28)" />
        <text x="42" y="118" fill="#f5f5f5" fontSize="10" fontFamily="JetBrains Mono, monospace">
          Buildroot RootFS
        </text>
        {/* Pulse / Stepper Signal */}
        <path
          d="M 190 78 L 210 78 L 210 52 L 232 52 L 232 78 L 254 78 L 254 52 L 276 52 L 276 78 L 298 78 L 298 52 L 320 52 L 320 78 L 336 78"
          fill="none"
          stroke="#e5e5e5"
          strokeWidth="1.75"
        />
        <circle cx="264" cy="118" r="22" fill="#121212" stroke="rgba(255,255,255,0.25)" strokeDasharray="3 3" />
        <circle cx="264" cy="118" r="7" fill="none" stroke="#ffffff" strokeWidth="1.5" />
        <line x1="264" y1="118" x2="278" y2="106" stroke="#ffffff" strokeWidth="1.5" />
        <text x="200" y="156" fill="#737373" fontSize="9" fontFamily="JetBrains Mono, monospace">
          HRTIMER PULSE · RPI 4
        </text>
      </svg>
    );
  }

  if (variant === 'medipulse') {
    return (
      <svg
        viewBox="0 0 360 180"
        role="img"
        aria-label={`${title} telemetry schematic`}
        className="h-full w-full bg-[#0d0d0d]"
      >
        <defs>
          <pattern id="grid-medi" width="18" height="18" patternUnits="userSpaceOnUse">
            <path d="M 18 0 L 0 0 0 18" fill="none" stroke="rgba(255,255,255,0.04)" strokeWidth="1" />
          </pattern>
        </defs>
        <rect width="360" height="180" fill="url(#grid-medi)" />
        {/* ECG / PPG Waveform */}
        <path
          d="M 24 84 L 78 84 L 90 66 L 102 104 L 116 42 L 130 116 L 142 84 L 194 84 L 206 68 L 218 100 L 232 46 L 246 112 L 258 84 L 336 84"
          fill="none"
          stroke="#34d399"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <rect x="28" y="24" width="96" height="22" rx="4" fill="#141414" stroke="rgba(255,255,255,0.16)" />
        <text x="38" y="39" fill="#d4d4d4" fontSize="9.5" fontFamily="JetBrains Mono, monospace">
          MAX30102 · I2C
        </text>
        <rect x="136" y="24" width="94" height="22" rx="4" fill="#141414" stroke="rgba(255,255,255,0.16)" />
        <text x="146" y="39" fill="#d4d4d4" fontSize="9.5" fontFamily="JetBrains Mono, monospace">
          MPU6050 · IMU
        </text>
        <rect x="242" y="24" width="90" height="22" rx="4" fill="#141414" stroke="rgba(52,211,153,0.35)" />
        <text x="252" y="39" fill="#6ee7b7" fontSize="9.5" fontFamily="JetBrains Mono, monospace">
          POST /3s
        </text>
        <text x="28" y="156" fill="#737373" fontSize="9" fontFamily="JetBrains Mono, monospace">
          ESP8266 · SPO2 + FALL DETECTION · 16x2 LCD
        </text>
      </svg>
    );
  }

  if (variant === 'smart-home') {
    return (
      <svg
        viewBox="0 0 360 180"
        role="img"
        aria-label={`${title} node schematic`}
        className="h-full w-full bg-[#0d0d0d]"
      >
        <defs>
          <pattern id="grid-home" width="18" height="18" patternUnits="userSpaceOnUse">
            <path d="M 18 0 L 0 0 0 18" fill="none" stroke="rgba(255,255,255,0.04)" strokeWidth="1" />
          </pattern>
        </defs>
        <rect width="360" height="180" fill="url(#grid-home)" />
        {/* Sensor nodes -> ESP32 -> 2-Channel Relay */}
        <rect x="28" y="32" width="76" height="22" rx="4" fill="#141414" stroke="rgba(255,255,255,0.18)" />
        <text x="42" y="47" fill="#d4d4d4" fontSize="9.5" fontFamily="JetBrains Mono, monospace">
          DHT11
        </text>
        <rect x="28" y="70" width="76" height="22" rx="4" fill="#141414" stroke="rgba(255,255,255,0.18)" />
        <text x="42" y="85" fill="#d4d4d4" fontSize="9.5" fontFamily="JetBrains Mono, monospace">
          LDR
        </text>
        <rect x="28" y="108" width="76" height="22" rx="4" fill="#141414" stroke="rgba(255,255,255,0.18)" />
        <text x="36" y="123" fill="#d4d4d4" fontSize="9.5" fontFamily="JetBrains Mono, monospace">
          ULTRASONIC
        </text>
        {/* Wires */}
        <path d="M 104 43 L 146 81 M 104 81 L 146 81 M 104 119 L 146 81" stroke="rgba(255,255,255,0.22)" strokeWidth="1.2" />
        {/* Center ESP32 */}
        <rect x="146" y="54" width="84" height="54" rx="6" fill="#171717" stroke="rgba(255,255,255,0.35)" />
        <text x="166" y="79" fill="#ffffff" fontSize="11" fontFamily="JetBrains Mono, monospace" fontWeight="600">
          ESP32
        </text>
        <text x="157" y="96" fill="#a3a3a3" fontSize="8.5" fontFamily="JetBrains Mono, monospace">
          WebServer
        </text>
        {/* Relay outputs */}
        <path d="M 230 72 L 266 58 M 230 92 L 266 106" stroke="rgba(255,255,255,0.25)" strokeWidth="1.2" />
        <rect x="266" y="44" width="66" height="26" rx="4" fill="#141414" stroke="rgba(255,255,255,0.2)" />
        <text x="278" y="61" fill="#e5e5e5" fontSize="9.5" fontFamily="JetBrains Mono, monospace">
          CH1 BULB
        </text>
        <rect x="266" y="94" width="66" height="26" rx="4" fill="#141414" stroke="rgba(255,255,255,0.2)" />
        <text x="280" y="111" fill="#e5e5e5" fontSize="9.5" fontFamily="JetBrains Mono, monospace">
          CH2 FAN
        </text>
        <text x="28" y="156" fill="#737373" fontSize="9" fontFamily="JetBrains Mono, monospace">
          AUTO / MANUAL HARDWARE SWITCH · WI-FI UI
        </text>
      </svg>
    );
  }

  if (variant === 'ecoshield') {
    return (
      <svg
        viewBox="0 0 360 180"
        role="img"
        aria-label={`${title} wireless sensor node schematic`}
        className="h-full w-full bg-[#0d0d0d]"
      >
        <defs>
          <pattern id="grid-eco" width="18" height="18" patternUnits="userSpaceOnUse">
            <path d="M 18 0 L 0 0 0 18" fill="none" stroke="rgba(255,255,255,0.04)" strokeWidth="1" />
          </pattern>
        </defs>
        <rect width="360" height="180" fill="url(#grid-eco)" />
        {/* Sensor Array */}
        <rect x="24" y="24" width="84" height="20" rx="4" fill="#141414" stroke="rgba(255,255,255,0.18)" />
        <text x="34" y="38" fill="#d4d4d4" fontSize="9" fontFamily="JetBrains Mono, monospace">
          MPU6050 · TILT
        </text>
        <rect x="24" y="52" width="84" height="20" rx="4" fill="#141414" stroke="rgba(245,158,11,0.3)" />
        <text x="34" y="66" fill="#fcd34d" fontSize="9" fontFamily="JetBrains Mono, monospace">
          FLAME · FIRE
        </text>
        <rect x="24" y="80" width="84" height="20" rx="4" fill="#141414" stroke="rgba(255,255,255,0.18)" />
        <text x="34" y="94" fill="#d4d4d4" fontSize="9" fontFamily="JetBrains Mono, monospace">
          SOUND · LOGGING
        </text>
        <rect x="24" y="108" width="84" height="20" rx="4" fill="#141414" stroke="rgba(255,255,255,0.18)" />
        <text x="34" y="122" fill="#d4d4d4" fontSize="9" fontFamily="JetBrains Mono, monospace">
          DHT11 · ENV
        </text>
        {/* Bus lines to MCU */}
        <path
          d="M 108 34 L 146 76 M 108 62 L 146 76 M 108 90 L 146 76 M 108 118 L 146 76"
          stroke="rgba(255,255,255,0.22)"
          strokeWidth="1.2"
        />
        {/* Core MCU + Solar */}
        <rect x="146" y="46" width="90" height="60" rx="6" fill="#171717" stroke="rgba(52,211,153,0.4)" />
        <text x="159" y="70" fill="#ffffff" fontSize="10" fontFamily="JetBrains Mono, monospace" fontWeight="600">
          ARDUINO+ESP
        </text>
        <text x="159" y="86" fill="#6ee7b7" fontSize="8.5" fontFamily="JetBrains Mono, monospace">
          ESP-NOW / RF
        </text>
        <text x="163" y="99" fill="#a3a3a3" fontSize="8" fontFamily="JetBrains Mono, monospace">
          SOLAR NODE
        </text>
        {/* RF / Outputs */}
        <path d="M 236 62 L 266 44 M 236 76 L 266 76 M 236 90 L 266 108" stroke="rgba(52,211,153,0.35)" strokeWidth="1.2" />
        <rect x="266" y="32" width="70" height="22" rx="4" fill="#141414" stroke="rgba(255,255,255,0.2)" />
        <text x="276" y="47" fill="#e5e5e5" fontSize="9" fontFamily="JetBrains Mono, monospace">
          GPS TRACK
        </text>
        <rect x="266" y="65" width="70" height="22" rx="4" fill="#141414" stroke="rgba(255,255,255,0.2)" />
        <text x="278" y="80" fill="#e5e5e5" fontSize="9" fontFamily="JetBrains Mono, monospace">
          OLED MON
        </text>
        <rect x="266" y="98" width="70" height="22" rx="4" fill="#141414" stroke="rgba(239,68,68,0.35)" />
        <text x="275" y="113" fill="#fca5a5" fontSize="9" fontFamily="JetBrains Mono, monospace">
          BUZZER ALRT
        </text>
        <text x="24" y="156" fill="#737373" fontSize="9" fontFamily="JetBrains Mono, monospace">
          ECOSHIELD · SOLAR AUTONOMOUS ANTI-POACHING WSN
        </text>
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 360 180"
      role="img"
      aria-label={`${title} schematic`}
      className="h-full w-full bg-[#0c0c0c]"
    >
      <defs>
        <pattern id="grid-slot" width="18" height="18" patternUnits="userSpaceOnUse">
          <path d="M 18 0 L 0 0 0 18" fill="none" stroke="rgba(255,255,255,0.035)" strokeWidth="1" />
        </pattern>
      </defs>
      <rect width="360" height="180" fill="url(#grid-slot)" />
    </svg>
  );
};
