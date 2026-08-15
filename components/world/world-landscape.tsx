import type { WorldDefinition } from "@/learning/worlds/types";

export function WorldLandscape({ definition }: { definition: WorldDefinition }) {
  return (
    <svg
      aria-hidden="true"
      className="world-landscape"
      preserveAspectRatio="none"
      viewBox={`0 0 ${definition.bounds.width} ${definition.bounds.height}`}
    >
      <rect width="1720" height="1080" fill="#dcebd4" />
      <path d="M0 0H1720V315C1530 270 1390 322 1220 280C980 220 790 295 610 248C410 196 250 270 0 215Z" fill="#cfe2db" />
      <path d="M0 430C170 370 330 420 450 345C590 260 745 280 850 352C980 440 1145 385 1270 330C1450 252 1585 315 1720 380V1080H0Z" fill="#b9d89e" />
      <path d="M0 790C150 735 265 770 395 842C555 930 720 930 860 860C1040 770 1170 804 1320 875C1470 944 1590 930 1720 872V1080H0Z" fill="#98c27d" />

      <path className="world-river" d="M0 270C170 245 250 295 365 270C465 249 510 188 625 185C760 181 815 250 930 242C1065 232 1130 145 1280 152C1440 160 1540 232 1720 187" />
      <path className="world-river-highlight" d="M0 270C170 245 250 295 365 270C465 249 510 188 625 185C760 181 815 250 930 242C1065 232 1130 145 1280 152C1440 160 1540 232 1720 187" />

      <path d="M665 515C760 458 907 470 1015 520L1080 946C955 1015 770 1000 650 920Z" fill="#6e8270" opacity=".92" />
      <path d="M700 555C795 505 910 516 984 552L1028 914C920 958 790 952 704 902Z" fill="#50645a" opacity=".92" />
      <path d="M1110 555C1250 485 1460 510 1590 614L1660 1005H1080Z" fill="#d4cb9a" />
      <path d="M1205 585C1325 525 1455 550 1550 625" fill="none" stroke="#b6aa78" strokeWidth="20" strokeLinecap="round" />

      <g className="world-mountain" transform="translate(1040 52)">
        <path d="M0 280L175 18L340 280Z" fill="#76937e" />
        <path d="M175 18L235 113L186 99L151 137L107 119Z" fill="#f3eee0" />
        <path d="M195 280L330 87L455 280Z" fill="#67836f" />
        <path d="M330 87L370 146L335 137L307 160L278 148Z" fill="#f3eee0" />
      </g>

      <g className="world-village" transform="translate(360 75)">
        <path d="M0 92L55 43L110 92V155H0Z" fill="#f3dfae" stroke="#294a43" strokeWidth="5" />
        <path d="M-8 92L55 34L118 92" fill="none" stroke="#c96a50" strokeWidth="15" strokeLinecap="round" />
        <rect x="45" y="112" width="24" height="43" rx="6" fill="#294a43" />
        <path d="M118 118L168 74L220 118V170H118Z" fill="#eee7d2" stroke="#294a43" strokeWidth="5" />
        <path d="M111 118L168 65L227 118" fill="none" stroke="#d49e3e" strokeWidth="13" strokeLinecap="round" />
        <circle cx="168" cy="133" r="12" fill="#b9d89e" stroke="#294a43" strokeWidth="4" />
      </g>

      <g className="world-bridge" transform="translate(130 362)">
        <path d="M0 0C76-34 160-34 238 0" fill="none" stroke="#263f39" strokeWidth="34" strokeLinecap="round" />
        <path d="M0 0C76-34 160-34 238 0" fill="none" stroke="#d3a763" strokeWidth="24" strokeDasharray="20 7" strokeLinecap="round" />
      </g>

      <g className="world-cave-mouth" transform="translate(755 544)">
        <path d="M0 125C2 38 57 0 121 0C191 0 242 47 243 125Z" fill="#243d38" />
        <path d="M58 125C59 72 84 48 121 48C160 48 187 77 187 125Z" fill="#0d211e" />
        <circle cx="32" cy="44" r="10" fill="#f5c85b" />
        <circle cx="211" cy="52" r="8" fill="#bfe3d1" />
      </g>

      <g className="world-balance-gate" transform="translate(1190 525)">
        <path d="M15 135V30H150V135" fill="none" stroke="#294a43" strokeWidth="18" strokeLinecap="round" />
        <path d="M82 30V0M30 62H135" stroke="#294a43" strokeWidth="10" strokeLinecap="round" />
        <path d="M30 62L15 97H47ZM135 62L120 97H152Z" fill="#f5c85b" stroke="#294a43" strokeWidth="5" />
      </g>

      {tree(110, 500, 1)}{tree(238, 612, .8)}{tree(340, 550, 1.15)}{tree(410, 755, .9)}
      {tree(485, 840, 1.1)}{tree(596, 785, .75)}{tree(720, 970, .9)}{tree(80, 880, .8)}
      {rock(830, 810, 1)}{rock(920, 735, .75)}{rock(1045, 930, 1.1)}{rock(1360, 870, .8)}

      <g className="world-fog" opacity=".74">
        <ellipse cx="1490" cy="735" rx="160" ry="88" fill="#eef2e7" />
        <ellipse cx="1500" cy="950" rx="170" ry="75" fill="#eef2e7" />
        <ellipse cx="1465" cy="420" rx="145" ry="70" fill="#eef2e7" />
      </g>
    </svg>
  );
}

function tree(x: number, y: number, scale: number) {
  return (
    <g className="world-tree" transform={`translate(${x} ${y}) scale(${scale})`}>
      <path d="M31 70V116" stroke="#6d563d" strokeWidth="14" strokeLinecap="round" />
      <path d="M31 0C1 20-7 48 11 65C-2 79 10 99 31 91C50 103 69 84 56 66C77 45 62 16 31 0Z" fill="#3f765c" stroke="#294a43" strokeWidth="4" />
      <path d="M26 23C17 33 17 44 22 50" fill="none" stroke="#78a873" strokeWidth="5" strokeLinecap="round" />
    </g>
  );
}

function rock(x: number, y: number, scale: number) {
  return (
    <path
      className="world-rock"
      d="M0 32L18 4L48 0L70 27L61 54H13Z"
      fill="#7c8b7f"
      stroke="#415750"
      strokeWidth="4"
      transform={`translate(${x} ${y}) scale(${scale})`}
    />
  );
}
