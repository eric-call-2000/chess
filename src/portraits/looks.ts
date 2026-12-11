// How each bot is drawn. Original stylised designs inspired by the characters'
// general look (hair, colours, signature marks) — no official artwork is used.
import type { Look } from './types';

const UNI = '#1d2333'; // Jujutsu High uniform
const BLACK = '#16171d';
const WHITE_HAIR = '#f4f6fa';
const PINK_HAIR = '#f2a7a0';
const UNDERCUT = '#3a2b28';

const YUJI: Look = { hair: 'spiky', hc: PINK_HAIR, hc2: UNDERCUT, ec: '#9a6236', outfit: 'hood', oc: UNI, ac: '#c8322e', acc: ['eyebags'], skin: '#f4d2bc' };
const MEGUMI: Look = { hair: 'wild', hc: '#1a1c24', ec: '#2a4a6a', eyes: 'narrow', mouth: 'frown', outfit: 'gakuran', oc: UNI };
const GOJO: Look = { hair: 'messy', hc: WHITE_HAIR, ec: '#6fd0ff', outfit: 'gakuran', oc: BLACK, skin: '#f6dccb' };
const GETO: Look = { hair: 'bunBang', hc: '#1a1a20', eyes: 'narrow', ec: '#3a2a2a', mouth: 'smile', acc: ['gauges'], outfit: 'gakuran', oc: UNI };
const YUTA: Look = { hair: 'messy', hc: '#1e1e26', ec: '#2a2a3a', eyes: 'sleepy', acc: ['eyebags'], outfit: 'white', oc: '#eceef2' };
const KENJAKU: Look = { ...GETO, mouth: 'smirk', acc: ['stitchesHead', 'gauges'], outfit: 'kasaya', oc: '#1a1a20', oc2: '#b8862a' };
const MAHITO: Look = { hair: 'long', hc: '#8aa8c8', ec: '#5a7aa8', eyes: 'wide', mouth: 'grin', acc: ['stitchesFace'], outfit: 'shirt', oc: '#2a2a34', skin: '#f0e2dc' };
const MAKI: Look = { hair: 'ponytail', hc: '#2a4038', ec: '#a8823a', brows: 'angry', mouth: 'smirk', outfit: 'gakuran', oc: UNI };
const TOJI: Look = { hair: 'messy', hc: '#16161a', ec: '#4a8a5a', eyes: 'narrow', mouth: 'smirk', acc: ['scarMouth'], outfit: 'shirt', oc: '#1a1a1e', skin: '#ecc6a8' };
const SUKUNA_EYES = '#c8202c';

export const LOOKS: Record<string, Look> = {
  // ── Tier 1
  'fly-heads': { custom: 'fly' },
  'rainbow-dragon': { custom: 'dragon' },
  nue: { custom: 'nue' },
  'divine-dogs': { custom: 'dog' },
  'max-elephant': { custom: 'elephant' },
  kurourushi: { custom: 'roach' },
  'finger-bearer': { custom: 'finger' },
  'toji-revived': { ...TOJI, eyes: 'blank', brows: 'angry', mouth: 'frown' },
  kechizu: { custom: 'kechizu' },
  'dagon-womb': { custom: 'octopus' },
  'rika-unrestrained': { custom: 'rika' },
  'yuji-day-one': { ...YUJI, outfit: 'gakuran', oc: '#1a1a22', eyes: 'wide', mouth: 'grin' },

  // ── Tier 2
  'juzo-kumiya': { hair: 'buzz', hc: '#2a2420', brows: 'angry', mouth: 'grin', outfit: 'jacket', oc: '#3a3f2a', acc: ['hammer', 'stubble'], skin: '#e8c0a0' },
  'shigemo-haruta': { hair: 'slicked', hc: '#2a2420', eyes: 'narrow', mouth: 'smirk', outfit: 'suit', oc: '#2c2c34', oc2: '#2a8a4a', acc: ['scarCheek'] },
  kogane: { custom: 'kogane' },
  'iori-hazenoki': { hair: 'wild', hc: '#3a2a1a', eyes: 'wide', brows: 'angry', mouth: 'grin', outfit: 'jacket', oc: '#4a3a2a', oc2: '#e0582a', acc: ['goggles'] },
  'chizuru-hari': { hair: 'bob', hc: '#2a2a34', ec: '#6a4a8a', mouth: 'smirk', outfit: 'jacket', oc: '#4a2a3a', acc: ['earrings'], blush: true },
  'jinichi-zenin': { hair: 'buzz', hc: '#1a1a1a', eyes: 'narrow', brows: 'angry', mouth: 'frown', outfit: 'robe', oc: '#2a2a2e', oc2: '#5a5a62', acc: ['stubble'] },
  mimiko: { hair: 'bob', hc: '#e8d6a4', eyes: 'sleepy', ec: '#6a5a3a', mouth: 'frown', outfit: 'sailor', oc: '#2a2a3a', oc2: '#c8322e', blush: true },
  nanako: { hair: 'ponytail', hc: '#2a2220', ec: '#4a3a2a', mouth: 'smirk', outfit: 'sailor', oc: '#2a2a3a', oc2: '#c8322e', acc: ['phone'], blush: true },
  'ogi-zenin': { hair: 'slicked', hc: '#1a1a1a', eyes: 'narrow', brows: 'angry', mouth: 'frown', outfit: 'robe', oc: '#2a2a2e', oc2: '#5a5a62', acc: ['mustache', 'wrinkles'] },
  'kasumi-miwa': { hair: 'longBlunt', hc: '#6fa8dc', ec: '#3a5a8a', brows: 'worried', mouth: 'smile', outfit: 'suit', oc: '#1f2230', oc2: '#1f2230', blush: true },
  eso: { hair: 'tufts', hc: '#3a4a2a', skin: '#a8b886', eyes: 'narrow', ec: '#c8322e', brows: 'angry', mouth: 'fangs', outfit: 'shirt', oc: '#3a3a2a', acc: ['cracks'] },
  jogo: { custom: 'jogo' },
  'naoya-zenin': { hair: 'messy', hc: '#ecc860', eyes: 'narrow', ec: '#3a2a1a', mouth: 'smirk', outfit: 'robe', oc: '#2a2a34', oc2: '#7a7a88', acc: ['piercings'] },

  // ── Tier 3
  takaba: { hair: 'baldTufts', hc: '#3a2a20', eyes: 'wide', brows: 'raised', mouth: 'grin', outfit: 'suit', oc: '#2c3550', oc2: '#ffd84a', acc: ['mic', 'sweat'] },
  'arata-nitta': { hair: 'sidePart', hc: '#2a2220', outfit: 'gakuran', oc: UNI, acc: ['bandage'] },
  wasuke: { hair: 'baldTufts', hc: '#d8d4cc', eyes: 'narrow', brows: 'angry', mouth: 'frown', outfit: 'hospital', oc: '#a8c8d8', acc: ['wrinkles'], skin: '#eccab0' },
  'charles-bernard': { hair: 'wavy', hc: '#d8b070', eyes: 'wide', ec: '#5a8ad8', mouth: 'grin', outfit: 'shirt', oc: '#f4f0e6', acc: ['beret', 'pen'], ac: '#c8322e' },
  momo: { hair: 'long', hc: '#f0d28a', eyes: 'wide', ec: '#7a5a3a', mouth: 'smile', outfit: 'sailor', oc: UNI, oc2: '#7a5adf', acc: ['hairband'], ac: '#2a2a3a', blush: true },
  junpei: { hair: 'fringe', hc: '#2a2a30', eyes: 'sleepy', ec: '#3a3a4a', outfit: 'shirt', oc: '#3a4a5a', acc: ['eyebags'] },
  'mai-zenin': { hair: 'bob', hc: '#1f3a32', eyes: 'narrow', ec: '#8a6a2a', mouth: 'smirk', outfit: 'sailor', oc: UNI, oc2: '#1f3a32' },
  'toge-inumaki': { hair: 'messy', hc: '#eef0f4', ec: '#8a6adf', outfit: 'zip', oc: UNI, mouth: 'none' },
  panda: { custom: 'panda' },
  hanami: { custom: 'hanami' },
  nobara: { hair: 'bob', hc: '#c86a3a', ec: '#7a4a2a', mouth: 'smirk', outfit: 'gakuran', oc: UNI, acc: ['hammer'], blush: true },
  miguel: { hair: 'dreads', hc: '#1a1614', skin: '#6a4434', mouth: 'smirk', outfit: 'jacket', oc: '#c8b890', oc2: '#2a2a30', acc: ['goatee'] },
  'naoya-spirit': { hair: 'messy', hc: '#ecc860', skin: '#cfd3d6', eyes: 'curse', ec: '#ffd84a', mouth: 'fangs', acc: ['cracks', 'piercings'], outfit: 'robe', oc: '#2a2a34', oc2: '#7a7a88' },

  // ── Tier 4
  'akari-nitta': { hair: 'ponytail', hc: '#4a3a30', ec: '#5a4030', mouth: 'smile', outfit: 'suit', oc: '#2c2c34', oc2: '#2c2c34', blush: true },
  'misato-kuroi': { hair: 'bob', hc: '#3a2a24', mouth: 'smile', outfit: 'maid', oc: '#1f1f26', acc: ['maidBand'] },
  'riko-amanai': { hair: 'long', hc: '#1e1e26', eyes: 'wide', ec: '#3a5a8a', mouth: 'smile', outfit: 'sailor', oc: '#2c3550', oc2: '#c8322e', acc: ['hairband'], ac: '#e8e4ec', blush: true },
  'yu-haibara': { hair: 'messy', hc: '#2a2220', eyes: 'wide', mouth: 'grin', outfit: 'gakuran', oc: UNI },
  kirara: { hair: 'bob', hc: '#f2a0c8', ec: '#5a3a8a', mouth: 'smile', outfit: 'jacket', oc: '#2a2a3a', oc2: '#f2a0c8', acc: ['star', 'earrings'], blush: true },
  judgeman: { custom: 'judge' },
  ijichi: { hair: 'sidePart', hc: '#2a2420', brows: 'worried', mouth: 'frown', outfit: 'suit', oc: '#1f1f26', oc2: '#2c3550', acc: ['glassesRect', 'sweat'] },
  'takuma-ino': { hair: 'messy', hc: '#3a2a20', mouth: 'grin', outfit: 'suit', oc: '#3a3a44', oc2: '#2a2a34', acc: ['beanie'], ac: '#2a2a34' },
  tsumiki: { hair: 'bob', hc: '#6a4a34', ec: '#6a4a34', brows: 'worried', mouth: 'smile', outfit: 'sailor', oc: '#2c3550', oc2: '#e0b040', blush: true },
  larue: { hair: 'pompadour', hc: '#2a2220', mouth: 'smile', outfit: 'jacket', oc: '#7a2a4a', acc: ['heart', 'shades'] },
  'granny-ogami': { hair: 'oldBun', hc: '#d8d4cc', eyes: 'narrow', mouth: 'smirk', outfit: 'robe', oc: '#5a3a5a', oc2: '#2a2a2e', acc: ['wrinkles'], skin: '#ecccb2' },
  utahime: { hair: 'long', hc: '#1e1e26', ec: '#3a2a2a', brows: 'angry', mouth: 'frown', outfit: 'miko', oc: '#f4f2ee', oc2: '#c8322e', acc: ['scarNose'] },
  'ui-ui': { hair: 'longBlunt', hc: '#ece4d4', ec: '#6a6a8a', mouth: 'smile', outfit: 'robe', oc: '#2a2a34', oc2: '#d4ad3f', blush: true },
  'yuji-shibuya': { ...YUJI, brows: 'angry', mouth: 'frown', acc: ['eyebags', 'blood'] },

  // ── Tier 5
  'megumi-early': { ...MEGUMI },
  'maki-early': { ...MAKI, acc: ['glasses'] },
  hakari: { hair: 'spiky', hc: '#e8d488', hc2: '#3a2a1a', ec: '#3a2a1a', mouth: 'grin', outfit: 'jacket', oc: UNI, oc2: '#2a2a30', acc: ['earrings', 'piercings'] },
  ryu: { hair: 'pompadour', hc: '#1a1a1e', brows: 'angry', mouth: 'grin', outfit: 'jacket', oc: '#2a2a3a', oc2: '#f4f2ee', acc: ['stubble'] },
  uro: { hair: 'long', hc: '#2a2a3a', ec: '#8a6adf', mouth: 'smile', outfit: 'robe', oc: '#3a2a5a', oc2: '#d4ad3f', acc: ['earrings'] },
  dhruv: { hair: 'long', hc: '#1a1614', skin: '#a87454', eyes: 'narrow', outfit: 'robe', oc: '#c86a2a', oc2: '#d4ad3f', acc: ['beard'] },
  yaga: { hair: 'buzz', hc: '#2a2220', skin: '#d8a888', mouth: 'frown', outfit: 'jacket', oc: '#2a2a30', oc2: '#2a2a30', acc: ['shades', 'goatee'] },
  mahoraga: { custom: 'mahoraga' },
  angel: { hair: 'long', hc: '#3a2a2a', eyes: 'closed', mouth: 'smile', outfit: 'robe', oc: '#f4f2ee', oc2: '#d4ad3f', acc: ['halo'] },
  kashimo: { hair: 'ponytail', hc: '#8ad0e8', eyes: 'wide', ec: '#3a6aa8', mouth: 'grin', outfit: 'robe', oc: '#2a2a3a', oc2: '#8ad0e8' },
  choso: { hair: 'tufts', hc: '#1e1a1a', eyes: 'sleepy', ec: '#3a2a2a', outfit: 'robe', oc: '#3a3a3a', oc2: '#f2ede4', acc: ['choso'] },

  // ── Tier 6
  todo: { hair: 'topknot', hc: '#2a2220', skin: '#e0b08a', brows: 'angry', mouth: 'grin', outfit: 'jacket', oc: UNI, oc2: '#e0b08a', acc: ['scarFace'] },
  kusakabe: { hair: 'messy', hc: '#2a2220', eyes: 'sleepy', outfit: 'jacket', oc: '#2a2a30', acc: ['stubble'] },
  reggie: { hair: 'slicked', hc: '#2a2220', hc2: '#e8d6a4', eyes: 'narrow', mouth: 'smirk', outfit: 'coat', oc: '#3a3a44', oc2: '#f4f2ee', acc: ['earrings'] },
  'mei-mei': { hair: 'longBlunt', hc: '#eef0f4', eyes: 'sleepy', ec: '#8a8aa8', mouth: 'smirk', outfit: 'robe', oc: '#1f1f26', oc2: '#d4ad3f', acc: ['braid'] },
  kamo: { hair: 'ponytail', hc: '#2a2220', eyes: 'closed', outfit: 'robe', oc: '#2a2a3a', oc2: '#7a2a3a' },
  naobito: { hair: 'slicked', hc: '#c8c4bc', mouth: 'grin', outfit: 'robe', oc: '#2a2a2e', oc2: '#5a5a62', acc: ['mustache', 'wrinkles', 'glasses'] },
  nanami: { hair: 'sidePart', hc: '#e8d090', ec: '#5a4a2a', eyes: 'narrow', outfit: 'suit', oc: '#ece4cc', oc2: '#e0c060', acc: ['goggles', 'leopard'] },
  gakuganji: { hair: 'baldTufts', hc: '#e4e0d8', eyes: 'narrow', brows: 'angry', outfit: 'robe', oc: '#3a2a2a', oc2: '#2a2a2e', acc: ['beard', 'wrinkles'], skin: '#e8c8b0' },
  shoko: { hair: 'long', hc: '#5a3a2a', eyes: 'sleepy', ec: '#5a3a2a', outfit: 'coat', oc: '#f2f0ec', oc2: '#2a2a34', acc: ['mole', 'eyebags', 'cigarette'] },
  'yuji-shinjuku': { ...YUJI, eyes: 'narrow', brows: 'angry', acc: ['eyebags', 'scarCheek'] },
  uraume: { hair: 'bob', hc: '#f2f4f8', eyes: 'sleepy', ec: '#d87a9a', outfit: 'robe', oc: '#e8eef4', oc2: '#8ac0e8', skin: '#f4e4dc' },

  // ── Tier 7
  'megumi-cg': { ...MEGUMI, brows: 'angry', mouth: 'neutral', acc: ['blood'] },
  'maki-awakened': { ...MAKI, hair: 'messy', ec: '#c8a040', mouth: 'frown', acc: ['burns'] },
  mechamaru: { custom: 'robot' },
  yorozu: { hair: 'bob', hc: '#6a4a34', eyes: 'wide', ec: '#c8322e', mouth: 'grin', outfit: 'robe', oc: '#3a2a4a', oc2: '#c8a8ff', acc: ['heart', 'blood'] },
  mahito: { ...MAHITO },
  'yuta-jjk0': { ...YUTA, brows: 'worried' },
  yuki: { hair: 'long', hc: '#e8c870', ec: '#a87a3a', mouth: 'smirk', outfit: 'jacket', oc: '#2a2a30', oc2: '#f2ede4', acc: ['earrings'] },
  toji: { ...TOJI },
  higuruma: { hair: 'messy', hc: '#2a2220', eyes: 'sleepy', outfit: 'suit', oc: '#2a2a30', oc2: '#2a2a30', acc: ['eyebags', 'stubble', 'badge', 'hammer'] },
  'mahito-evolved': { ...MAHITO, eyes: 'curse', ec: '#8ad0ff', mouth: 'fangs', acc: ['stitchesFace', 'cracks'], skin: '#e8e0e0' },

  // ── Tier 8
  'gojo-student': { ...GOJO, mouth: 'smirk', acc: ['roundShades'] },
  'geto-student': { ...GETO },
  'yuta-shinjuku': { ...YUTA, eyes: 'narrow', brows: 'angry' },
  tengen: { hair: 'bald', skin: '#e8e6e0', ec: '#8a8aa8', brows: 'none', mouth: 'none', outfit: 'robe', oc: '#2a2a34', oc2: '#d4ad3f', acc: ['eyesAbove'] },
  'yuji-final': { ...YUJI, outfit: 'gakuran', eyes: 'narrow', brows: 'angry', acc: ['eyebags', 'scarFace'] },
  'geto-night-parade': { ...GETO, outfit: 'kasaya', oc: '#1a1a20', oc2: '#b8862a' },
  'yuta-gojo-body': { ...GOJO, eyes: 'narrow', outfit: 'white', oc: '#eceef2', acc: ['stitchesHead'] },
  'kenjaku-meiji': { hair: 'long', hc: '#1a1a20', eyes: 'closed', mouth: 'smirk', outfit: 'kasaya', oc: '#2a2a34', oc2: '#7a2a3a', acc: ['stitchesHead'] },
  'sukuna-yuji': { ...YUJI, hair: 'swept', eyes: 'narrow', ec: SUKUNA_EYES, brows: 'angry', mouth: 'fangs', acc: ['sukuna', 'eyesBelow'] },

  // ── Tier 9
  'gojo-shibuya': { ...GOJO, hair: 'whiteUp', eyes: 'covered', mouth: 'smirk', acc: ['blindfold'] },
  'gojo-honored': { ...GOJO, eyes: 'wide', mouth: 'grin', acc: ['blood'] },
  'gojo-vs-sukuna': { ...GOJO, eyes: 'narrow', mouth: 'smirk' },
  'sukuna-megumi': { ...MEGUMI, ec: SUKUNA_EYES, brows: 'angry', mouth: 'smirk', outfit: 'robe', oc: '#ece6da', oc2: '#2a2a30', acc: ['sukuna'] },
  'kenjaku-geto': { ...KENJAKU },

  // ── Tier 10
  'kenjaku-culling': { ...KENJAKU, eyes: 'wide', mouth: 'grin', oc: '#2a2a34', oc2: '#7a2a3a' },
  'sukuna-true': { hair: 'swept', hc: PINK_HAIR, hc2: '#d8786e', skin: '#f0c8b0', eyes: 'narrow', ec: SUKUNA_EYES, brows: 'angry', mouth: 'fangs', outfit: 'robe', oc: '#f2ede4', oc2: '#2a2a30', acc: ['sukuna', 'eyesBelow', 'secondFace'] },
};
