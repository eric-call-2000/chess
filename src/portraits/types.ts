export type Hair =
  | 'spiky' | 'wild' | 'whiteUp' | 'messy' | 'bob' | 'ponytail' | 'bunBang' | 'long' | 'longBlunt'
  | 'sidePart' | 'slicked' | 'bowl' | 'topknot' | 'buzz' | 'bald' | 'baldTufts' | 'fringe' | 'pompadour'
  | 'tufts' | 'dreads' | 'oldBun' | 'wavy' | 'swept';

export type Eyes = 'normal' | 'wide' | 'narrow' | 'sleepy' | 'slit' | 'closed' | 'glow' | 'blank' | 'curse' | 'covered';
export type Brows = 'normal' | 'angry' | 'worried' | 'raised' | 'none';
export type Mouth = 'neutral' | 'smile' | 'grin' | 'smirk' | 'frown' | 'open' | 'fangs' | 'none';
export type Outfit =
  | 'gakuran' | 'hood' | 'white' | 'suit' | 'robe' | 'kasaya' | 'shirt' | 'hoodie' | 'jacket'
  | 'sailor' | 'maid' | 'miko' | 'coat' | 'hospital' | 'zip';

export type Acc =
  | 'glasses' | 'glassesRect' | 'roundShades' | 'shades' | 'goggles' | 'blindfold'
  | 'scarMouth' | 'scarFace' | 'scarNose' | 'scarCheek' | 'bandage' | 'burns'
  | 'stitchesHead' | 'stitchesFace' | 'sukuna' | 'eyesBelow' | 'eyesAbove' | 'secondFace'
  | 'choso' | 'mole' | 'cigarette' | 'eyebags' | 'earrings' | 'gauges' | 'piercings'
  | 'beard' | 'mustache' | 'goatee' | 'stubble' | 'wrinkles' | 'sweat' | 'blood' | 'halo'
  | 'heart' | 'mic' | 'phone' | 'hammer' | 'pen' | 'beret' | 'beanie' | 'maidBand' | 'hairband'
  | 'star' | 'braid' | 'sideLock' | 'cracks' | 'halfCurse' | 'badge' | 'leopard';

export type Custom =
  | 'fly' | 'dragon' | 'nue' | 'dog' | 'elephant' | 'roach' | 'finger' | 'octopus' | 'rika'
  | 'kechizu' | 'kogane' | 'panda' | 'hanami' | 'jogo' | 'judge' | 'mahoraga' | 'robot';

/** A character's visual description. Colours are 6-digit hex. */
export interface Look {
  custom?: Custom; // non-human characters get a bespoke drawing
  skin?: string;
  hair?: Hair;
  hc?: string; // hair colour
  hc2?: string; // secondary hair colour (undercut, roots)
  eyes?: Eyes;
  ec?: string; // eye colour
  brows?: Brows;
  mouth?: Mouth;
  outfit?: Outfit;
  oc?: string; // outfit colour
  oc2?: string; // outfit accent (tie, collar band, sash, scarf)
  acc?: Acc[];
  ac?: string; // accessory colour (hood, hat, hairband)
  energy?: string; // cursed-energy colour used by the "Cursed Energy" style
  blush?: boolean;
}
