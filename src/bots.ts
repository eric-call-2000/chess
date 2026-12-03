import type { BotStrength } from './engine';

/**
 * Jujutsu Kaisen bot roster — a non-commercial fan project.
 * Bots are grouped into tiers by in-universe *intelligence* (planning, cunning,
 * battle IQ, knowledge), not raw power. Elo rises with intelligence.
 */

export interface Lines {
  capture: string[]; // bot captures a piece
  check: string[]; // bot gives check
  hurt: string[]; // player wins material from the bot
  draw: string[];
}

export interface Tier {
  id: number;
  name: string;
  desc: string;
  color: string;
  lines: Lines;
}

export interface Bot {
  id: string;
  name: string;
  elo: number; // >= 3200 means full-strength Stockfish
  icon: string;
  blurb: string; // why they sit in this intelligence tier
  greet: string;
  win: string; // said when the bot wins
  lose: string; // said when the bot loses
  tier: Tier;
  lines?: Partial<Lines>; // per-character overrides of tier lines
  strength: BotStrength;
  /** Chance (0-1) the bot plays a random legal move, to mimic low-level blunders. */
  randomMove: number;
}

export const TIERS: Tier[] = [
  {
    id: 1, name: 'No Thoughts, Just Instinct', color: '#8d8d8d',
    desc: 'Shikigami, low-grade curses and fighters running purely on instinct.',
    lines: { capture: ['*chomp*', 'Grrrr…', '*snatches the piece*'], check: ['RAAAAH!', '*screeches at your king*'], hurt: ['???', '*confused growling*'], draw: ['…?'] },
  },
  {
    id: 2, name: 'Hot-Headed', color: '#c0583c',
    desc: 'Proud, impulsive and convinced they are smarter than they are.',
    lines: { capture: ['Ha! Too easy!', "That's what you get!", 'Did you even see that coming?'], check: ["Your king's sweating now!", 'Bow down!'], hurt: ['Hey! Cheap shot!', "You'll pay for that!", 'Lucky. Pure luck.'], draw: ["A draw?! This isn't over!"] },
  },
  {
    id: 3, name: 'Raw Talent', color: '#d1913c',
    desc: 'Capable and quick on their feet, but they rarely plan far ahead.',
    lines: { capture: ['Got one!', "Nice, that's mine.", 'Saw that one coming.'], check: ['Check! Watch out.', "Your king's wide open!"], hurt: ['Ouch — okay, missed that.', "Good one. Won't happen twice."], draw: ['Draw, huh? Fair enough.'] },
  },
  {
    id: 4, name: 'Street Smart', color: '#c9b13a',
    desc: 'Sensible, practical people. They avoid blunders more than they find brilliancies.',
    lines: { capture: ["I'll take that, thanks.", 'Free piece. Noted.', 'Practical chess wins.'], check: ['Check. Mind the king.', 'You might want to deal with that.'], hurt: ["Hm. I didn't account for that.", "Fine. I'll adjust."], draw: ["A draw's a perfectly reasonable result."] },
  },
  {
    id: 5, name: 'Battle-Tested', color: '#81b64c',
    desc: 'Real combat experience and good instincts under pressure.',
    lines: { capture: ['Experience tells.', 'You left that open.', "That's how it's done in the field."], check: ['Check. Keep your guard up.', "Pressure's on."], hurt: ["Good hit. I'm still standing.", "That stings — but the fight's not over."], draw: ['Neither of us broke. Respect.'] },
  },
  {
    id: 6, name: 'Tactician', color: '#3fa58c',
    desc: 'They read the fight a few moves deep and punish mistakes.',
    lines: { capture: ['As calculated.', 'That exchange favours me.', 'You overlooked the tactic.'], check: ['Check. This was coming three moves ago.', 'Check — and it gets worse.'], hurt: ['Interesting. A real tactic.', "I'll concede that one."], draw: ['A balanced result. Well played.'] },
  },
  {
    id: 7, name: 'Strategist', color: '#4c8fc0',
    desc: 'Long-term planners who set traps you won’t see until it’s too late.',
    lines: { capture: ['This was set up long ago.', 'Every piece has a role — yours was to fall.', 'Positional pressure pays.'], check: ['Check. Your position was already lost.', 'The net tightens.'], hurt: ['A sacrifice I can afford.', 'You found the only move. Impressive.'], draw: ["A draw? You've earned it."] },
  },
  {
    id: 8, name: 'Genius', color: '#6e6ad1',
    desc: 'Prodigies and ancient minds who see almost everything.',
    lines: { capture: ['Obviously.', "You're thinking one move ahead. I'm thinking ten.", 'Predictable.'], check: ["Check. Shall I explain why you're lost?", 'Check.'], hurt: ["Oh? You're more interesting than I thought.", 'Not bad. Not enough.'], draw: ['A draw against me is something to brag about.'] },
  },
  {
    id: 9, name: 'Mastermind', color: '#a35bc9',
    desc: 'The strongest minds of the modern era, at their peak.',
    lines: { capture: ['It was always going to end this way.', "You're playing my game.", 'Mm. As planned.'], check: ['Check. Feel the domain closing in?', 'Check. Struggle all you like.'], hurt: ["Ha! Now that's entertaining.", 'Go on — show me more.'], draw: ['A draw… you should be proud.'] },
  },
  {
    id: 10, name: 'Beyond Comprehension', color: '#c93b5b',
    desc: 'A thousand years of scheming. Nobody out-thinks them.',
    lines: { capture: ['Know your place.', 'Insignificant.', 'I foresaw this move a thousand years ago.'], check: ['Check. Kneel.', 'Check. Despair suits you.'], hurt: ["Heh. You've amused me.", 'A scratch. Nothing more.'], draw: ['A draw. …I will allow it, this once.'] },
  },
];

// [id, name, elo, icon, blurb, greet, win, lose, lineOverrides?]
type Raw = [string, string, number, string, string, string, string, string, Partial<Lines>?];

const ROSTER: Raw[][] = [
  // ── Tier 1: No Thoughts, Just Instinct ──
  [
    ['fly-heads', 'Fly Heads', 250, '🪰', 'Grade 4 curses. Barely aware the board exists.', '*bzzzzz*', '*triumphant buzzing*', '*splat*'],
    ['rainbow-dragon', 'Rainbow Dragon', 270, '🐉', "Geto's armoured curse — all defence, no brain.", '*low rumble*', '*victorious roar*', '*dissolves back into a curse orb*'],
    ['nue', 'Nue', 290, '🦅', "Megumi's bird shikigami. Swoops at whatever moves.", '*shrill cry*', '*circles the board*', '*fades into shadow*'],
    ['divine-dogs', 'Divine Dogs', 310, '🐺', 'Loyal, fast, and definitely not reading chess books.', 'Woof! Woof!', '*happy howling*', '*whimper*'],
    ['max-elephant', 'Max Elephant', 330, '🐘', "Megumi's heavy shikigami. Strategy: drop water on it.", '*trumpets*', '*floods the board*', '*sinks into the shadows*'],
    ['kurourushi', 'Kurourushi', 350, '🪳', 'A cockroach curse. Swarms, never thinks.', '*skittering intensifies*', '*thousands of legs celebrate*', '*scatters*'],
    ['finger-bearer', 'Finger Bearer', 370, '☝️', 'The special grade at the detention centre — strong, mindless, hungry.', '*gurgles*', '*horrible laughter*', '*crumbles to dust*'],
    ['toji-revived', 'Toji Fushiguro (Revived)', 390, '🧟', 'Brought back in Shibuya with nothing but fighting instinct. Chess isn’t a fistfight.', '…', '…Hmph.', '…Fushiguro, huh. Good for you.'],
    ['kechizu', 'Kechizu', 410, '🤢', 'The youngest Death Painting brother. Mostly yells.', "Brother! Look, I'm playing chess!", 'I did it, brother! I won!', 'BROTHERRRR!'],
    ['dagon-womb', 'Dagon (Cursed Womb)', 430, '🐙', 'Still an unhatched curse. Thoughts pending.', '*blub blub*', '*splashes happily*', '*sinks*'],
    ['rika-unrestrained', 'Rika (Unrestrained)', 450, '👻', 'Pure love and rage. Strategy optional.', 'Yuuutaaa… play with meee…', 'YUTA! I WON! I WON!', "Don't… bully… Yuuutaaa…"],
    ['yuji-day-one', 'Yuji Itadori (Day One)', 480, '🏃', 'Fresh out of track club. Athletic genius, chess novice.', 'Chess? Sure! The horsey goes in an L, right?', 'Wait, I won? Gramps, did you see that?!', "Okay, okay — rematch! I'm a fast learner!"],
  ],
  // ── Tier 2: Hot-Headed ──
  [
    ['juzo-kumiya', 'Juzo Kumiya', 500, '🔨', 'Shibuya curse user. Brute force, zero foresight.', "Heh. Gonna smash you real quick.", 'Told ya! Smashed!', "Wh— how?! This is rigged!"],
    ['shigemo-haruta', 'Shigemo Haruta', 520, '🍀', 'Survives on luck and cowardice.', "My luck's on my side today, I can feel it!", 'Lucky, lucky me!', 'My luck… ran out?!'],
    ['kogane', 'Kogane', 540, '✨', "The Culling Game's announcer shikigami. Reads rules, not positions.", 'New rule added! You must lose!', 'Points awarded! 100 points to me!', 'Player defeated! …Wait, that’s me?!'],
    ['iori-hazenoki', 'Iori Hazenoki', 560, '💥', 'Culling Game player who loves explosions more than plans.', "Let's make this go out with a bang!", "Boom. That's chess.", 'Blown up by my own trap…'],
    ['chizuru-hari', 'Chizuru Hari', 580, '🪡', "Reggie's ally — confident until things go sideways.", "Reggie said this'd be easy.", 'Easy, just like Reggie said!', 'Reggie! Help!'],
    ['jinichi-zenin', 'Jinichi Zenin', 600, '😤', 'Hei member. Pride first, thinking second.', "The Zenin clan doesn't lose to the likes of you.", 'As expected of the Zenin.', "Impossible! I'm a Zenin!"],
    ['mimiko', 'Mimiko Hasaba', 620, '🧸', "One of Geto's devoted twins. Hates monkeys; hates losing more.", 'Ugh, a monkey wants to play?', 'Lord Geto would be so proud!', 'Nanako, the monkey cheated!'],
    ['nanako', 'Nanako Hasaba', 630, '📱', 'The other twin. Would rather be filming than calculating.', 'Hold on, let me record this.', "Posting this. 'Beat a monkey at chess.'", 'Delete that. Delete it NOW.'],
    ['ogi-zenin', 'Ogi Zenin', 650, '🗡️', "Maki's father. Sharp blade, blunt judgement.", 'You stand before the Zenin. Kneel.', 'Know your station.', "This… shouldn't be possible."],
    ['kasumi-miwa', 'Kasumi Miwa', 670, '⚔️', 'Kind, hard-working, and constantly overwhelmed.', "Um, hi! I'll do my best — please go easy on me!", 'I… won? I won! I have to tell my brothers!', "Aaah, sorry, sorry! I'm useless!"],
    ['eso', 'Eso', 690, '🩸', 'Middle Death Painting brother. Short temper, short plans.', "You'll pay for what happened to Kechizu.", "That's for my brothers.", "Brother Choso… I'm sorry."],
    ['jogo', 'Jogo', 710, '🌋', 'Special grade with a volcano for a head — and a temper to match.', "Humans are fakes. I'll show you a real chess player!", "Ash. That's all you are.", "How?! I'm a disaster curse!", { capture: ['Burn!', 'Reduced to cinders!', 'Ember Insects, go!'] }],
    ['naoya-zenin', 'Naoya Zenin', 740, '🏃', 'Fast, arrogant, and convinced he deserves the clan head seat.', "Hurry up and lose — I don't have all day.", 'Too slow. Like everyone else.', 'Unthinkable… me, losing to you?'],
  ],
  // ── Tier 3: Raw Talent ──
  [
    ['takaba', 'Fumihiko Takaba', 760, '🎤', 'Comedian whose technique bends reality — as long as he thinks he’s funny.', 'Ladies and gentlemen, the show is starting!', "And THAT'S the punchline!", 'Tough crowd… tough crowd.', { capture: ['Ba-dum tss!', "I'll be here all week!"] }],
    ['arata-nitta', 'Arata Nitta', 780, '🩹', "Kyoto's healer. Patches problems, doesn't prevent them.", "Let's keep this clean, yeah?", "Heh, guess I'm not just the medic.", 'Somebody patch me up…'],
    ['wasuke', 'Wasuke Itadori', 790, '👴', 'Yuji’s stubborn grandfather. Life wisdom, not chess wisdom.', 'Hmph. Kids these days can’t even set up a board.', 'Not bad for an old man in a hospital bed, eh?', 'You’re strong. Use it to help people.'],
    ['charles-bernard', 'Charles Bernard', 800, '✏️', 'A manga artist who sees the future — in panels.', "I've already drawn how this game ends!", 'Exactly as I sketched it!', "That wasn't in my storyboard!"],
    ['momo', 'Momo Nishimiya', 820, '🧹', "Kyoto's broom-riding scout. Great overview, limited depth.", "I'll watch the whole board from up here.", "Nice! Todo didn't even need to help.", "Mou… this isn't fair."],
    ['junpei', 'Junpei Yoshino', 840, '🪼', 'A quiet, thoughtful kid still figuring out the world.', '…Do you think people are worth saving?', 'Huh. I actually did it.', "…It's fine. I'm used to it."],
    ['mai-zenin', 'Mai Zenin', 860, '🔫', 'Sharp tongue, decent aim, one bullet of foresight.', "Don't expect me to hold back.", 'Pathetic. Even my sister would’ve done better.', 'Tch. Whatever.'],
    ['toge-inumaki', 'Toge Inumaki', 880, '🍙', 'Smart and kind — but he only speaks in rice-ball fillings.', 'Salmon.', 'Tuna mayo! 👍', 'Kelp…', { capture: ['Bonito flakes.', 'Salmon roe!'], check: ['Mustard leaf!'], hurt: ['Kelp…?'], draw: ['Tuna.'] }],
    ['panda', 'Panda', 900, '🐼', 'A cursed corpse with three cores. Smarter than he looks.', "I'm not a panda, I'm Panda. Let's play.", 'Panda wins! Somebody bring bamboo.', 'Even pandas have bad days…'],
    ['hanami', 'Hanami', 920, '🌸', 'A nature curse with a gentle, philosophical mind.', 'Let us play as the forest grows — patiently.', 'The earth reclaims what is hers.', 'Return to the soil, I suppose.'],
    ['nobara', 'Nobara Kugisaki', 950, '📌', 'Bold, stylish and brutally direct.', "Let's go. I'll nail this.", 'Hah! Did you see that? Pure style.', "Ugh! Don't tell Yuji about this.", { capture: ['Nailed it!', 'Resonance!'] }],
    ['miguel', 'Miguel', 980, '🪢', "Geto's loyal follower. Held off Gojo — for a while.", "Geto's orders. I don't lose.", 'For Geto.', "I can't keep up with this monster!"],
    ['naoya-spirit', 'Naoya Zenin (Cursed Spirit)', 1000, '👹', 'Came back as a curse. Still arrogant, slightly wiser.', "Death taught me one thing — speed isn't everything.", 'Still faster than you.', 'Again?! Even in death?!'],
  ],
  // ── Tier 4: Street Smart ──
  [
    ['akari-nitta', 'Akari Nitta', 1020, '🚗', 'Auxiliary manager — organised, sensible, never overcommits.', "Okay! Let's keep this game nice and orderly.", 'Report complete: victory!', "I'll file this as a learning experience."],
    ['misato-kuroi', 'Misato Kuroi', 1040, '🧺', "Riko's caretaker. Practical, protective, plans for the worst.", "I'll guard my king like I guard Lady Riko.", 'Lady Riko, we did it!', "I'm sorry, Lady Riko…"],
    ['riko-amanai', 'Riko Amanai', 1060, '🎀', 'The Star Plasma Vessel. Sheltered but quick-witted.', 'I want to live my own life — and win this game!', 'I won! Can we go to the aquarium now?', '…I wanted to see more.'],
    ['yu-haibara', 'Yu Haibara', 1080, '😄', "Nanami's cheerful classmate. Earnest and honest.", "Let's both do our best!", 'That was so fun! Thanks!', "Wow, you're really good! Can you teach me?"],
    ['kirara', 'Kirara Hoshi', 1100, '⭐', "Hakari's ally with a constellation technique — rules-based thinking.", 'My stars say you’re going down.', 'The stars aligned, darling.', 'Hmph. The constellations lied.'],
    ['judgeman', 'Judgeman', 1110, '⚖️', 'Higuruma’s domain shikigami. Knows every rule; plays strictly by the book.', 'The court will now hear the case.', 'The defendant is found guilty. Confiscation: your king.', 'Not guilty. The court is adjourned.', { capture: ['Confiscated.'], check: ['Evidence submitted.'], hurt: ['Objection noted.'] }],
    ['ijichi', 'Kiyotaka Ijichi', 1120, '👓', 'Overworked auxiliary manager — anxious, but the paperwork is flawless.', "I-I'll try my best! Please don't tell Gojo if I lose…", "I… won? That's a first.", 'Mr. Gojo is going to kill me…'],
    ['takuma-ino', 'Takuma Ino', 1140, '🎭', "Nanami's protégé. Methodical and eager to prove himself.", "Mr. Nanami taught me patience. Let's begin.", 'I hope Mr. Nanami saw that!', "I've still got a lot to learn."],
    ['tsumiki', 'Tsumiki Fushiguro', 1160, '🌷', "Megumi's kind stepsister — sensible and grounded.", 'Megumi always said I should play more games.', "Don't tell Megumi I beat you so fast.", 'Good game! Want some tea?'],
    ['larue', 'Larue', 1180, '💘', "Geto's follower who reads hearts — and sometimes the board.", "Your heart's racing. You're nervous.", 'Love conquers all — and so do I.', 'Heartbreak, mon ami.'],
    ['granny-ogami', 'Granny Ogami', 1200, '👵', "A crafty old curse user — Shibuya's sly summoner.", "Come along, dearie. Granny will teach you a lesson.", 'Hohoho. Respect your elders.', 'Oh dear… oh dear.'],
    ['utahime', 'Utahime Iori', 1220, '🎶', 'Kyoto teacher. Organised, principled, sick of Gojo.', "Let's do this properly. Unlike a certain blindfolded idiot.", 'See? Skill beats showing off.', "Don't you DARE tell Gojo."],
    ['ui-ui', 'Ui Ui', 1240, '🧒', "Mei Mei's devoted little brother. Teleports — and plans ahead.", 'Sister says I should win this one.', 'Sister! I won!', 'Sister will be disappointed…'],
    ['yuji-shibuya', 'Yuji Itadori (Shibuya)', 1260, '👊', 'Battle-hardened after Shibuya. Learning to think a move ahead.', "Let's do this. I'm not running anymore.", "I'll keep moving forward.", "I'm a cog. I'll keep turning."],
  ],
  // ── Tier 5: Battle-Tested ──
  [
    ['megumi-early', 'Megumi Fushiguro (Jujutsu High)', 1290, '🐾', 'Smart and analytical, but holds back too much.', "Let's get this over with.", '…Not bad, huh.', 'I need to stop holding back.'],
    ['maki-early', 'Maki Zenin (Before Awakening)', 1310, '🔱', 'No cursed energy, all grit. Out-thinks anyone who looks down on her.', "Look down on me and you'll regret it.", "Told you. I don't need cursed energy.", "Tch. I'll get stronger."],
    ['hakari', 'Kinji Hakari', 1330, '🎰', 'A gambler — reckless, but reads momentum brilliantly.', "Feel the fever! Let's gamble!", 'JACKPOT!', 'Bad roll. Spin again?', { capture: ['Riichi!', 'The odds are on my side!'] }],
    ['ryu', 'Ryu Ishigori', 1350, '💣', 'Edo-era sorcerer with huge output and a simple plan: fire everything.', 'I want a fight that finally fills me up.', 'Granite Blast! …Er, checkmate.', "Satisfying. I'm full."],
    ['uro', 'Takako Uro', 1370, '🌌', 'Heian-era sorcerer who bends the sky. Clever and playful.', "Let's flip the board — the sky, I mean.", 'The sky is mine.', "Hmph. You've ruined my mood."],
    ['dhruv', 'Dhruv Lakdawalla', 1390, '🛤️', 'Ancient sorcerer of the Sendai colony. Rigid but cunning.', 'Tread carefully. My territory, my rules.', 'Your path ended where mine began.', 'I was meant to rule this colony…'],
    ['yaga', 'Masamichi Yaga', 1410, '🧸', 'Principal and cursed-corpse maker. Thoughtful and stern.', "Why do you play chess? Answer, and we'll begin.", 'Conviction wins games.', "A good answer. You've earned this."],
    ['mahoraga', 'Mahoraga', 1430, '☸️', 'The strongest shikigami. Thinks? No. Adapts? Yes.', '*the wheel turns*', '*the wheel turns once more*', '*the wheel… stops*', { capture: ['*the wheel turns*'], check: ['*the wheel turns*'], hurt: ['*adapting…*'] }],
    ['angel', 'Hana Kurusu (Angel)', 1450, '😇', 'Hosts a Heian angel who sees through every technique.', 'I shall judge thy sins upon this board.', 'Divine judgement delivered.', 'Even angels fall.'],
    ['kashimo', 'Hajime Kashimo', 1470, '⚡', '400 years searching for a worthy fight. Pure battle IQ.', 'Are you strong? Show me.', "Not strong enough. I'm still searching.", '…Finally. Someone worth fighting.'],
    ['choso', 'Choso', 1500, '🩸', 'The eldest Death Painting. A disciplined big brother.', 'Big brother is here.', 'Big brother protects. Always.', "I'm sorry… I have to be a better brother."],
  ],
  // ── Tier 6: Tactician ──
  [
    ['todo', 'Aoi Todo', 1520, '💪', 'Looks like a brute, thinks like a tactician. Asks about your type first.', 'Before we begin — what kind of woman is your type?', 'BROTHER! Our souls resonated!', "Boring! …No, wait — that was brilliant!", { capture: ['Boogie Woogie!', 'My brother would be proud!'] }],
    ['kusakabe', 'Atsuya Kusakabe', 1540, '🗡️', 'Strongest grade 1 with no technique. Pure fundamentals.', 'Simple Domain. Step in if you dare.', 'Fundamentals win. Every time.', "Overtime. I'm not paid for this."],
    ['reggie', 'Reggie Star', 1560, '🧾', 'Culling Game schemer who turns receipts into weapons.', 'Every receipt is a weapon. Every move is a plan.', 'Paid in full.', 'My plan was supposed to be airtight…'],
    ['mei-mei', 'Mei Mei', 1580, '💰', 'Mercenary genius. Every move has a price.', 'I hope you can afford to lose.', 'Pleasure doing business.', 'Hmph. An expensive mistake.'],
    ['kamo', 'Noritoshi Kamo', 1600, '🩸', "Kyoto's heir to Blood Manipulation. Calm and calculating.", "I'll show you the weight of the Kamo name.", 'Duty fulfilled.', 'I have a lot to rethink.'],
    ['naobito', 'Naobito Zenin', 1620, '🍶', 'Old clan head, fastest sorcerer of his era. Sharp, even when drunk.', 'Ah, a game! Pour me another.', 'The old man still has it.', "Ha… I've gotten slow."],
    ['nanami', 'Kento Nanami', 1650, '👔', 'Rational, precise, and firmly against overtime.', "Let's finish within working hours.", 'A seven-to-three split. Game over.', "This is overtime. I'm going home.", { capture: ['Ratio.', 'Seven to three.'] }],
    ['gakuganji', 'Yoshinobu Gakuganji', 1680, '🎸', 'Kyoto principal. Old-school, cunning — and a guitar shredder.', 'Ahh, youth. Let me teach you tradition.', 'Tradition prevails!', '…Rock on, I suppose.'],
    ['shoko', 'Shoko Ieiri', 1710, '🩺', 'Genius reverse-cursed-technique doctor. Unshakeable.', "Let's make it quick. I've got patients.", 'Diagnosis: checkmate.', 'Huh. Good game. Back to work.'],
    ['yuji-shinjuku', 'Yuji Itadori (Shinjuku)', 1740, '👊', 'Mastered Black Flash and his own domain. Finally thinking ahead.', "I'm ready. Let's go all out.", "Everyone's strength carried me here.", "I'll keep fighting. That's all I can do.", { capture: ['Black Flash!'] }],
    ['uraume', 'Uraume', 1760, '❄️', "Sukuna's loyal retainer — cold, calculated, devoted.", 'You stand before a servant of the King. Be brief.', 'For Lord Sukuna.', 'Forgive me, my lord.'],
  ],
  // ── Tier 7: Strategist ──
  [
    ['megumi-cg', 'Megumi Fushiguro (Culling Game)', 1790, '🌑', 'No longer holding back. Analytical to the bone.', "I'm done holding back.", 'Exactly as planned.', '…I still have more to learn.'],
    ['maki-awakened', 'Maki Zenin (Awakened)', 1820, '🔥', 'Heavenly-restricted body, tactical clarity, no hesitation.', 'The Zenin clan is gone. You’re next.', 'Nothing left to prove.', 'Hmph. Next time.'],
    ['mechamaru', 'Kokichi Muta (Mechamaru)', 1850, '🤖', 'Pilots puppets from afar and schemes in secret. A planner’s planner.', 'Ultimate Mechamaru, online.', 'Calculations complete. Victory.', 'I only wanted… to stand with everyone.'],
    ['yorozu', 'Yorozu', 1880, '💎', 'Heian sorcerer obsessed with Sukuna. Creative and cunning.', "I'll construct a perfect checkmate — just for you.", 'Love always wins.', 'My love… unrequited again.'],
    ['mahito', 'Mahito', 1910, '🧩', 'Curious, cruel, learns fast. Reshapes the board like a soul.', "Let's play! I wonder what your soul looks like.", 'What a fun little toy you were.', 'Ah… so this is how it feels.'],
    ['yuta-jjk0', 'Yuta Okkotsu (Jujutsu Kaisen 0)', 1940, '💍', 'Special grade with Rika. Talent through the roof.', "I'm doing this for the people I love.", 'We did it, Rika.', "Sorry, Rika. I wasn't strong enough."],
    ['yuki', 'Yuki Tsukumo', 1970, '🏍️', 'Special grade researcher chasing a world without curses.', "So, what's your type? …In chess, I mean.", 'Mass times velocity. Simple physics.', "Interesting. I'll add that to my research."],
    ['toji', 'Toji Fushiguro', 2000, '🗡️', 'The Sorcerer Killer. Scouts, prepares, then strikes perfectly.', "Don't worry. This won't take long.", "Should've stayed home.", 'Heh. Got sloppy, huh.'],
    ['higuruma', 'Hiromi Higuruma', 2030, '⚖️', 'Brilliant lawyer who mastered jujutsu in weeks.', 'Court is now in session.', 'Verdict: guilty. Sentence: checkmate.', '…Justice was served. I lost fairly.', { check: ['Objection!', 'The evidence is against you.'] }],
    ['mahito-evolved', 'Mahito (Evolved)', 2060, '🌀', 'After Shibuya — sharper, hungrier, closer to a true curse of humanity.', 'I’ve grown. Let me show you.', 'Humans are just raw material.', 'I was… wrong?'],
  ],
  // ── Tier 8: Genius ──
  [
    ['gojo-student', 'Satoru Gojo (Student)', 2090, '😎', 'Teenage prodigy with the Six Eyes. Cocky, but sees everything.', "Relax, I'll go easy. Maybe.", "We're the strongest — well, I am.", "Huh. Okay, that one's on me."],
    ['geto-student', 'Suguru Geto (Student)', 2120, '🧘', "Gojo's best friend — composed, principled, quietly brilliant.", "Shall we? I'll try not to embarrass you.", 'The strong protect the weak. Today, that’s me.', 'Satoru would laugh at me.'],
    ['yuta-shinjuku', 'Yuta Okkotsu (Shinjuku)', 2150, '💍', 'Copies techniques and never wastes cursed energy. A true special grade.', "I'll shoulder any burden.", "I'll carry this forward.", 'Even I have limits.'],
    ['tengen', 'Tengen', 2190, '🗝️', 'Immortal barrier master with over a thousand years of knowledge.', 'Ask, and I shall answer. Then we play.', 'Knowledge outlasts strength.', 'The barriers… are failing.'],
    ['yuji-final', 'Yuji Itadori (Final Battle)', 2230, '🌟', 'Soul perception, Black Flash on demand, and unbreakable resolve.', "I'll keep fighting till the end.", "It's over. Thank you — everyone.", "Not yet. I'm getting back up."],
    ['geto-night-parade', 'Suguru Geto (Night Parade)', 2270, '🎎', 'Commanded thousands of curses in one coordinated assault.', "Monkeys… no. Let's see if you're different.", 'A world of sorcerers only. That is my dream.', 'At least curse me a little at the end.'],
    ['yuta-gojo-body', "Yuta Okkotsu (in Gojo's Body)", 2310, '👁️', "Took on Gojo's body and Six Eyes for the final fight.", "I'll use everything — even this body.", 'Gojo-sensei… I did it.', "I couldn't become the strongest…"],
    ['kenjaku-meiji', 'Kenjaku (Meiji Era)', 2350, '🧬', "History's most vile sorcerer, as Noritoshi Kamo — a patient experimenter.", 'My experiments have only just begun.', 'A success. Note it down.', "A failed experiment. I'll try again in a century."],
    ['sukuna-yuji', 'Ryomen Sukuna (Yuji Vessel, 15 Fingers)', 2400, '👄', 'Shibuya: borrowing Yuji’s body with 15 fingers, he still dismantled Jogo and Mahoraga with ease.', 'Entertain me, brat.', 'Know your place, fool.', "Hmph. Fifteen fingers and the brat's body. That's my excuse.", { capture: ['Dismantle.', 'Cleave.'] }],
  ],
  // ── Tier 9: Mastermind ──
  [
    ['gojo-shibuya', 'Satoru Gojo (Shibuya)', 2450, '🕶️', 'Shielded thousands while dismantling special grades. Infinite awareness.', "Don't worry. I'm the strongest.", 'Unlimited Void. Checkmate.', '…Sealed. Of course.'],
    ['gojo-honored', 'Satoru Gojo (The Honored One)', 2550, '🔵', 'Awakened after Toji: reverse cursed technique, Hollow Purple, total clarity.', 'Throughout heaven and earth, I alone am the honored one.', 'Hollow Purple.', '…That felt good. Thanks.', { capture: ['Lapse: Blue.', 'Reversal: Red.'] }],
    ['gojo-vs-sukuna', 'Satoru Gojo (vs. Sukuna)', 2650, '🟣', 'The modern strongest at his absolute peak — domain tricks, burnout resets, pure genius.', "Nah, I'd win.", 'Told you.', '…You were strong, weren’t you.'],
    ['sukuna-megumi', 'Ryomen Sukuna (Megumi Vessel, 20 Fingers)', 2750, '🌘', 'All 20 fingers in Megumi’s body, Mahoraga tamed — he copied its adaptation to cut through Infinity.', 'Ten Shadows… let us put them to use.', 'Stand proud. You were strong.', 'Impressive. Truly.', { capture: ['Dismantle.', 'Cleave.', 'World-Cutting Slash.'], check: ['The wheel has turned. Your Infinity means nothing.', 'Mahoraga showed me the way.'] }],
    ['kenjaku-geto', "Kenjaku (Geto's Body)", 2850, '🧠', 'Orchestrated Shibuya and sealed Gojo with plans laid over centuries.', "I've been planning this for a thousand years.", 'Everything — exactly as planned.', "…I didn't foresee this. How delightful."],
  ],
  // ── Tier 10: Beyond Comprehension ──
  [
    ['kenjaku-culling', 'Kenjaku (Culling Game)', 2950, '🎲', 'Launched the Culling Game across Japan. Ten moves ahead of everyone.', 'Welcome to my game. The rules favour me.', 'The new era begins.', "Fascinating. You're a variable I missed."],
    ['sukuna-true', 'Ryomen Sukuna (True Form / Heian Era)', 3200, '👹', 'The King of Curses in his true four-armed, two-faced body — the Heian-era calamity nobody could stop. Full-strength Stockfish.', 'Know your place.', 'Throughout history, none have stood against me. You were no exception.', '…So this is what it feels like. I will remember you.', { capture: ['Dismantle.', 'Cleave.', 'Malevolent Shrine.', 'Open.'], check: ['Kneel.', 'Check. Your despair amuses me.'] }],
  ],
];

/** Interpolate along anchor points [elo, value]. */
function lerp(anchors: [number, number][], x: number) {
  if (x <= anchors[0][0]) return anchors[0][1];
  for (let i = 1; i < anchors.length; i++) {
    const [x1, y1] = anchors[i];
    const [x0, y0] = anchors[i - 1];
    if (x <= x1) return y0 + ((y1 - y0) * (x - x0)) / (x1 - x0);
  }
  return anchors[anchors.length - 1][1];
}

/** Map a target Elo to Stockfish settings. Below 1320 (Stockfish's UCI_Elo floor) we use skill/depth/random blunders. */
export function strengthFor(elo: number): { strength: BotStrength; randomMove: number } {
  if (elo >= 3200) return { strength: { movetime: 1000 }, randomMove: 0 };
  if (elo >= 1320) return { strength: { elo: Math.min(elo, 3190), movetime: Math.round(250 + ((elo - 1320) / 1870) * 750) }, randomMove: 0 };
  const skill = Math.round(lerp([[250, 0], [400, 0], [800, 2], [1200, 7], [1320, 9]], elo));
  const depth = elo < 600 ? 1 : elo < 900 ? 2 : elo < 1100 ? 3 : 4;
  const randomMove = lerp([[250, 0.55], [400, 0.45], [800, 0.2], [1200, 0.05], [1320, 0]], elo);
  return { strength: { skill, depth }, randomMove };
}

export const BOTS: Bot[] = ROSTER.flatMap((list, t) =>
  list.map(([id, name, elo, icon, blurb, greet, win, lose, lines]) => ({
    id, name, elo, icon, blurb, greet, win, lose, lines, tier: TIERS[t], ...strengthFor(elo),
  })),
);

export const DEFAULT_BOT_ID = 'nobara';
export const getBot = (id: string) => BOTS.find((b) => b.id === id) ?? BOTS.find((b) => b.id === DEFAULT_BOT_ID)!;
export const eloLabel = (b: Bot) => (b.elo >= 3200 ? 'Max' : String(b.elo));

export function pickLine(bot: Bot, kind: keyof Lines): string {
  const pool = bot.lines?.[kind] ?? bot.tier.lines[kind];
  return pool[Math.floor(Math.random() * pool.length)];
}
