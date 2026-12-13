import { PUSH_FOLD_RANGES } from '../../data/push-fold-ranges.js';
import { ISO_LIMP_RANGES } from '../../data/live-preflop-ranges.js';

const RANKS = ['A','K','Q','J','T','9','8','7','6','5','4','3','2'];
const SUITS = [
  { symbol: '♠', color: 'black' },
  { symbol: '♥', color: 'red' },
  { symbol: '♦', color: 'red' },
  { symbol: '♣', color: 'black' }
];
export const POSITIONS_9MAX = ['UTG', 'UTG+1', 'MP', 'LJ', 'HJ', 'CO', 'BTN', 'SB', 'BB'];

// Convertit une liste de notations ("A8s+", "66+") en Set de mains exactes ("A8s", "A9s"...)
export function expandRange(rangeArray) {
  const set = new Set();
  for (const item of rangeArray) {
    if (!item.endsWith('+')) {
      set.add(item);
      continue;
    }
    const base = item.slice(0, -1);
    if (base.length === 2 && base[0] === base[1]) {
      // Paire+ (ex: 66+)
      const startIdx = RANKS.indexOf(base[0]);
      for (let i = 0; i <= startIdx; i++) set.add(RANKS[i] + RANKS[i]);
    } else {
      // Suited ou Offsuit+ (ex: A8s+, KTo+)
      const highIdx = RANKS.indexOf(base[0]);
      const lowIdx = RANKS.indexOf(base[1]);
      const type = base[2]; // 's' ou 'o'
      for (let i = highIdx + 1; i <= lowIdx; i++) {
        set.add(RANKS[highIdx] + RANKS[i] + type);
      }
    }
  }
  return set;
}

// Génère deux cartes physiques correspondant à une main (ex: "AJo")
function dealPhysicalCards(handCode) {
  const r1 = handCode[0];
  const r2 = handCode[1];
  const type = handCode[2] || 'p'; // 's', 'o', ou paire 'p'
  const shuffledSuits = [...SUITS].sort(() => Math.random() - 0.5);
  if (type === 's') {
    return [{ rank: r1, suit: shuffledSuits[0] }, { rank: r2, suit: shuffledSuits[0] }];
  }
  return [{ rank: r1, suit: shuffledSuits[0] }, { rank: r2, suit: shuffledSuits[1] }];
}

// Tire une main aléatoire (biaisée pour éviter trop de poubelles évidentes type 72o)
function pickInterestingHand() {
  const r1Idx = Math.floor(Math.random() * 10); // A à 5
  const r2Idx = Math.floor(Math.random() * 13);
  const high = Math.min(r1Idx, r2Idx);
  const low = Math.max(r1Idx, r2Idx);
  if (high === low) return RANKS[high] + RANKS[low];
  const suited = Math.random() < 0.45 ? 's' : 'o';
  return RANKS[high] + RANKS[low] + suited;
}

export function generateScenario(mode) {
  const actualMode = mode === 'ALL' ? (Math.random() < 0.55 ? 'PUSH_FOLD' : 'ISO_LIMP') : mode;
  return actualMode === 'PUSH_FOLD' ? genPushFold() : genIsoLimp();
}

function genPushFold() {
  const positions = ['UTG', 'MP', 'CO', 'BTN', 'SB'];
  const heroPos = positions[Math.floor(Math.random() * positions.length)];
  const stackBB = Math.floor(Math.random() * 10) + 5; // 5 à 14 BB
  const bucket = stackBB <= 7 ? '5-7' : (stackBB <= 10 ? '8-10' : '11-14');

  const handCode = pickInterestingHand();
  const pushSet = expandRange(PUSH_FOLD_RANGES[heroPos][bucket]);
  const isPush = pushSet.has(handCode);

  const heroIdx = POSITIONS_9MAX.indexOf(heroPos);
  const seats = POSITIONS_9MAX.map((pos, idx) => ({
    pos,
    stack: idx === heroIdx ? stackBB : Math.floor(Math.random() * 20) + 12,
    status: idx < heroIdx ? 'folded' : (idx === heroIdx ? 'hero' : 'active'),
    actionTag: null
  }));

  return {
    type: 'PUSH_FOLD',
    contextBadge: `9-MAX • BBA 1BB • ${stackBB} BB EFFECTIFS • CHIP EV`,
    potBB: 2.5,
    seats,
    heroCards: dealPhysicalCards(handCode),
    heroHandCode: handCode,
    question: `Tout le monde fold jusqu'à vous en ${heroPos} (${stackBB} BB). Quelle est la décision optimale ?`,
    options: [
      { id: 'PUSH', title: 'ALL-IN (PUSH)', sub: `${stackBB} BB • Pression maximale` },
      { id: 'FOLD', title: 'SE COUCHER (FOLD)', sub: 'Préserver son tapis' }
    ],
    correctId: isPush ? 'PUSH' : 'FOLD',
    matrixSet: pushSet,
    explanation: isPush
      ? `Avec ${stackBB} BB en ${heroPos} (ante 1 BB), ${handCode} génère une EV positive en Push pur. La fold equity combinée à l'équité de la main rend le tapis rentable.`
      : `À ${stackBB} BB en ${heroPos}, ${handCode} est trop faible face aux ranges de call des joueurs restants à parler. Le fold est supérieur.`
  };
}

function genIsoLimp() {
  const heroPositions = ['CO', 'BTN', 'SB', 'BB'];
  const heroPos = heroPositions[Math.floor(Math.random() * heroPositions.length)];
  const isIP = heroPos === 'CO' || heroPos === 'BTN';
  const stackBB = Math.floor(Math.random() * 20) + 16; // 16 à 35 BB effectifs
  const numLimpers = Math.random() < 0.65 ? 1 : 2;

  const limperPool = ['UTG', 'MP', 'LJ', 'HJ'];
  const limpers = limperPool.sort(() => Math.random() - 0.5).slice(0, numLimpers);

  const handCode = pickInterestingHand();
  const data = isIP ? ISO_LIMP_RANGES.IP : ISO_LIMP_RANGES.OOP;
  const isoSet = expandRange(data.iso);
  const limpSet = expandRange(data.overlimp);

  let correctId = heroPos === 'BB' ? 'LIMP' : 'FOLD';
  if (isoSet.has(handCode)) correctId = 'ISO';
  else if (limpSet.has(handCode)) correctId = 'LIMP';

  const isoSize = (isIP ? 3 : 4) + numLimpers; // 3x + 1/limper IP, 4x + 1/limper OOP
  const heroIdx = POSITIONS_9MAX.indexOf(heroPos);

  const seats = POSITIONS_9MAX.map((pos, idx) => {
    let status = 'active';
    let actionTag = null;
    if (idx === heroIdx) status = 'hero';
    else if (limpers.includes(pos)) { status = 'limper'; actionTag = 'LIMP 1BB'; }
    else if (idx < heroIdx) status = 'folded';
    return {
      pos,
      stack: idx === heroIdx ? stackBB : Math.floor(Math.random() * 20) + 18,
      status,
      actionTag
    };
  });

  const options = [
    { id: 'ISO', title: `ISO-RAISE (${isoSize} BB)`, sub: `Isoler le(s) ${numLimpers} limper(s) pour value` },
    { id: 'LIMP', title: heroPos === 'BB' ? 'CHECK' : 'OVERLIMP (1 BB)', sub: 'Voir un flop pas cher' }
  ];
  if (heroPos !== 'BB') {
    options.push({ id: 'FOLD', title: 'SE COUCHER (FOLD)', sub: 'Main dominée hors de range' });
  }

  return {
    type: 'ISO_LIMP',
    contextBadge: `LIVE 100-500€ • ${numLimpers} LIMPER(S) • ${stackBB} BB EFF.`,
    potBB: 2.5 + numLimpers,
    seats,
    heroCards: dealPhysicalCards(handCode),
    heroHandCode: handCode,
    question: `${limpers.join(' et ')} limp(ent). Vous êtes en ${heroPos} (${stackBB} BB). Action ?`,
    options,
    correctId,
    matrixSet: isoSet,
    explanation: data.explanation
  };
}
