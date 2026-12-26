// Original flat illustrations of each violation type, used as sample evidence for seeded cases.
const INK = "#17231D";

function House({ number, siding = "#DCE3D8", trim = "#FFFFFF" }: { number: string; siding?: string; trim?: string }) {
  return (
    <g>
      <polygon points="70,110 200,40 330,110" fill="#5B6B62" stroke={INK} strokeWidth="3" />
      <rect x="85" y="108" width="230" height="122" fill={siding} stroke={INK} strokeWidth="3" />
      {[0, 1, 2, 3, 4, 5].map((i) => <line key={i} x1="85" x2="315" y1={124 + i * 18} y2={124 + i * 18} stroke="#B9C4B5" strokeWidth="1.5" />)}
      <rect x="180" y="160" width="40" height="70" fill="#1F5C3F" stroke={INK} strokeWidth="3" />
      <circle cx="212" cy="197" r="3" fill="#F2B705" />
      <rect x="105" y="135" width="50" height="40" fill="#BFD4E0" stroke={trim} strokeWidth="4" />
      <line x1="130" x2="130" y1="135" y2="175" stroke={trim} strokeWidth="3" />
      <rect x="245" y="135" width="50" height="40" fill="#BFD4E0" stroke={trim} strokeWidth="4" />
      <line x1="270" x2="270" y1="135" y2="175" stroke={trim} strokeWidth="3" />
      <rect x="226" y="164" width="30" height="16" fill="#FFFFFF" stroke={INK} strokeWidth="2" />
      <text x="241" y="177" textAnchor="middle" fontFamily="Barlow Condensed, sans-serif" fontWeight="700" fontSize="13" fill={INK}>{number}</text>
    </g>
  );
}

function Ground({ lawn = "#7FA36B" }: { lawn?: string }) {
  return (
    <g>
      <rect x="0" y="0" width="400" height="300" fill="#EAF2F6" />
      <rect x="0" y="228" width="400" height="72" fill={lawn} />
      <polygon points="180,230 220,230 250,300 150,300" fill="#C9C2B4" />
      <rect x="0" y="286" width="400" height="14" fill="#9AA39C" />
    </g>
  );
}

const Grass = ({ x, y, h = 22 }: { x: number; y: number; h?: number }) => (
  <g stroke="#3F6B35" strokeWidth="2" fill="none">
    <path d={`M${x} ${y} q-4 ${-h / 2} -8 ${-h}`} /><path d={`M${x} ${y} q1 ${-h / 2} 0 ${-h - 4}`} /><path d={`M${x} ${y} q4 ${-h / 2} 9 ${-h + 2}`} />
  </g>
);

const Weed = ({ x, y }: { x: number; y: number }) => (
  <g><line x1={x} y1={y} x2={x} y2={y - 20} stroke="#3F6B35" strokeWidth="2" /><circle cx={x} cy={y - 22} r="5" fill="#F2B705" stroke={INK} strokeWidth="1" /></g>
);

function Scene({ ruleId, number }: { ruleId: string; number: string }) {
  switch (ruleId) {
    case "r-lawn":
      return (
        <g>
          <Ground lawn="#9CA35E" />
          <House number={number} />
          {Array.from({ length: 26 }, (_, i) => <Grass key={i} x={8 + i * 15.5} y={250 + (i % 3) * 12} h={26 + (i % 4) * 6} />)}
          {[30, 95, 290, 350, 130].map((x, i) => <Weed key={i} x={x} y={262 + (i % 2) * 10} />)}
          <path d="M20 268 q20 -8 40 0 q20 8 40 0" stroke="#8C7A4A" strokeWidth="3" fill="none" />
        </g>
      );
    case "r-trash":
      return (
        <g>
          <Ground />
          <House number={number} />
          {[{ x: 280, c: "#3B4A42" }, { x: 322, c: "#2F5D8A" }].map((b, i) => (
            <g key={i}>
              <polygon points={`${b.x},208 ${b.x + 36},208 ${b.x + 32},272 ${b.x + 4},272`} fill={b.c} stroke={INK} strokeWidth="3" />
              <rect x={b.x - 3} y="200" width="42" height="10" fill={b.c} stroke={INK} strokeWidth="3" transform={i ? `rotate(-14 ${b.x} 205)` : undefined} />
              <circle cx={b.x + 8} cy="274" r="5" fill={INK} />
            </g>
          ))}
          <rect x="326" y="186" width="16" height="14" fill="#E9EFE7" stroke={INK} strokeWidth="2" transform="rotate(20 334 193)" />
          <path d="M360 270 l14 -4 l6 8 l-12 6 z" fill="#FFFFFF" stroke={INK} strokeWidth="2" />
          <path d="M262 278 l10 -6 l8 6 l-8 6 z" fill="#C9D3C6" stroke={INK} strokeWidth="2" />
        </g>
      );
    case "r-paint":
      return (
        <g>
          <Ground />
          <House number={number} siding="#D3D0BE" trim="#C9C2B4" />
          {[[95, 120], [160, 190], [270, 118], [290, 200], [120, 205], [255, 150]].map(([x, y], i) => (
            <path key={i} d={`M${x} ${y} l14 -3 l6 8 l-5 10 l-12 -2 z`} fill="#A89C7C" stroke="#6E6450" strokeWidth="1.5" />
          ))}
          <rect x="92" y="133" width="10" height="44" fill="#6E8A7A" stroke={INK} strokeWidth="2" transform="rotate(8 97 155)" />
          <path d="M100 112 l-12 18" stroke={INK} strokeWidth="2" />
          <path d="M312 140 q-6 20 2 40" stroke="#6E6450" strokeWidth="2" fill="none" />
        </g>
      );
    case "r-vehicle":
      return (
        <g>
          <Ground />
          <House number={number} />
          <rect x="230" y="234" width="150" height="10" fill="#6B6F6C" stroke={INK} strokeWidth="2" />
          <circle cx="270" cy="252" r="11" fill={INK} /><circle cx="300" cy="252" r="11" fill={INK} />
          <path d="M226 234 q12 -44 70 -48 l90 0 q-8 30 -40 48 z" fill="#FFFFFF" stroke={INK} strokeWidth="3" />
          <path d="M246 212 l110 0" stroke="#2F5D8A" strokeWidth="5" />
          <rect x="300" y="176" width="34" height="14" fill="#BFD4E0" stroke={INK} strokeWidth="2" />
          <line x1="226" y1="242" x2="198" y2="242" stroke={INK} strokeWidth="3" />
        </g>
      );
    case "r-arch":
      return (
        <g>
          <Ground />
          <House number={number} />
          <rect x="318" y="168" width="70" height="62" fill="#B07D4F" stroke={INK} strokeWidth="3" />
          <polygon points="312,170 353,140 394,170" fill="#7A5236" stroke={INK} strokeWidth="3" />
          <rect x="342" y="190" width="22" height="40" fill="#7A5236" stroke={INK} strokeWidth="2" />
          {Array.from({ length: 9 }, (_, i) => <rect key={i} x={6 + i * 9} y="176" width="7" height="58" fill="#C99A68" stroke={INK} strokeWidth="1.5" />)}
          <line x1="4" x2="88" y1="190" y2="190" stroke={INK} strokeWidth="2" />
          <text x="353" y="162" textAnchor="middle" fontFamily="Barlow, sans-serif" fontSize="10" fill="#FFFFFF">NEW</text>
        </g>
      );
    case "r-signs":
      return (
        <g>
          <Ground />
          <House number={number} />
          <line x1="300" y1="270" x2="300" y2="214" stroke={INK} strokeWidth="4" />
          <line x1="370" y1="270" x2="370" y2="214" stroke={INK} strokeWidth="4" />
          <rect x="290" y="186" width="92" height="44" fill="#F2B705" stroke={INK} strokeWidth="3" />
          <text x="336" y="206" textAnchor="middle" fontFamily="Barlow Condensed, sans-serif" fontWeight="700" fontSize="15" fill={INK}>ROOFING</text>
          <text x="336" y="222" textAnchor="middle" fontFamily="Barlow, sans-serif" fontSize="10" fill={INK}>CALL 555-0142</text>
          <rect x="40" y="238" width="54" height="24" fill="#FFFFFF" stroke={INK} strokeWidth="2" />
          <line x1="67" y1="262" x2="67" y2="278" stroke={INK} strokeWidth="2" />
        </g>
      );
    case "r-debris":
      return (
        <g>
          <Ground />
          <House number={number} />
          <rect x="250" y="226" width="96" height="30" rx="4" fill="#8A6F5A" stroke={INK} strokeWidth="3" />
          <rect x="250" y="208" width="96" height="22" rx="4" fill="#9E8270" stroke={INK} strokeWidth="3" />
          <rect x="242" y="214" width="14" height="40" rx="3" fill="#7A604D" stroke={INK} strokeWidth="2" />
          {[0, 1, 2, 3].map((i) => <rect key={i} x={30 + i * 4} y={256 - i * 8} width="110" height="8" fill="#C99A68" stroke={INK} strokeWidth="1.5" transform={`rotate(${i * 2 - 3} 80 250)`} />)}
          <rect x="350" y="244" width="30" height="24" fill="#C2A878" stroke={INK} strokeWidth="2" />
          <line x1="350" y1="252" x2="380" y2="252" stroke={INK} strokeWidth="1.5" />
        </g>
      );
    case "r-pet":
      return (
        <g>
          <Ground />
          <House number={number} />
          <g transform="translate(290 220)">
            <ellipse cx="30" cy="20" rx="30" ry="14" fill="#B07D4F" stroke={INK} strokeWidth="3" />
            <circle cx="62" cy="6" r="12" fill="#B07D4F" stroke={INK} strokeWidth="3" />
            <path d="M58 -4 l-4 -12 l10 6 z" fill="#7A5236" stroke={INK} strokeWidth="2" />
            {[6, 20, 40, 54].map((x) => <line key={x} x1={x} y1="30" x2={x} y2="46" stroke={INK} strokeWidth="4" />)}
            <path d="M0 16 q-14 -10 -8 -22" stroke={INK} strokeWidth="3" fill="none" />
            <text x="84" y="-4" fontFamily="Barlow Condensed, sans-serif" fontWeight="700" fontSize="14" fill={INK}>WOOF</text>
          </g>
          {[[60, 262], [110, 270], [140, 256]].map(([x, y], i) => <ellipse key={i} cx={x} cy={y} rx="7" ry="4" fill="#5A4231" stroke={INK} strokeWidth="1" />)}
        </g>
      );
    default:
      return <g><Ground /><House number={number} /></g>;
  }
}

export function Illustration({ ruleId, number, className }: { ruleId: string; number: string; className?: string }) {
  return (
    <svg viewBox="0 0 400 300" role="img" aria-label={`Sample illustration of the violation at ${number}`} className={className}>
      <Scene ruleId={ruleId} number={number} />
    </svg>
  );
}
