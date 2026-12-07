// The story of The Lantern Keeper's Last Night: three painted rooms, one
// storm, one mail boat, and a lamp that has to burn before nine.
//
// Every puzzle is solved from the story, never by combining everything with
// everything: Bram cannot climb the tower, so Wren climbs; Bram cannot see,
// so his spectacles come first; only a man who can see remembers where he
// dropped the flint. Old Bram remembers every deed, and his lines change
// with what Wren has done. The cat, Miso, keeps her own counsel.

import {
  ITEM_BRASS_KEY,
  ITEM_DRIED_FISH,
  ITEM_FLINT,
  ITEM_OIL_CAN,
  ITEM_SPECTACLES,
  SCENE_COTTAGE,
  SCENE_EXTERIOR,
  SCENE_LAMP_ROOM,
} from './config.js';

export const HEROINE_NAME = 'Wren';
export const KEEPER_NAME = 'Old Bram';
export const CAT_NAME = 'Miso';

export function createFlags() {
  return {
    metBram: false,
    bramAskedSpectacles: false,
    hasSpectacles: false,
    bramCanSee: false,
    bramToldFlint: false,
    hasKey: false,
    hasOil: false,
    hasFlint: false,
    hasFish: false,
    catFed: false,
    catFollowed: false,
    doorUnlocked: false,
    oilPoured: false,
    lampLit: false,
    boatSafe: false,
    examinedLogbook: false,
    examinedPortrait: false,
    examinedLens: false,
    barrelSearchedEarly: false,
  };
}

export const OPENING_LINES = [
  { who: HEROINE_NAME, text: 'Nine o\u2019clock the mail boat rounds Gull Rock. Nine o\u2019clock, and the lamp is dark.' },
  { who: HEROINE_NAME, text: 'Bram\u2019s knee gave out on the tower steps this morning. So tonight, the light is mine to raise.' },
  { who: HEROINE_NAME, text: 'Cottage first. If anyone knows that lamp\u2019s moods, it\u2019s the man who lit it for forty years.' },
];

export const OBJECTIVE_STEPS = [
  { id: 'meetBram', text: 'Talk to Old Bram in the cottage', done: (f) => f.metBram },
  { id: 'spectacles', text: 'Find Bram\u2019s spectacles', done: (f) => f.hasSpectacles || f.bramCanSee },
  { id: 'giveSpectacles', text: 'Give Bram his spectacles', done: (f) => f.bramCanSee },
  { id: 'oil', text: 'Take the oil can from the shelf', done: (f) => f.hasOil },
  { id: 'flint', text: 'Search the rain barrel for the flint', done: (f) => f.hasFlint },
  { id: 'unlock', text: 'Unlock the lamp-room door', done: (f) => f.doorUnlocked },
  { id: 'pour', text: 'Pour oil into the reservoir', done: (f) => f.oilPoured },
  { id: 'light', text: 'Strike the flint and light the lamp', done: (f) => f.lampLit },
  { id: 'done', text: 'The light burns. The boat is safe.', done: () => false },
];

export function currentObjective(flags) {
  for (const step of OBJECTIVE_STEPS) {
    if (!step.done(flags)) return step;
  }
  return OBJECTIVE_STEPS[OBJECTIVE_STEPS.length - 1];
}

export const HINT_LINES = {
  meetBram: 'The cottage door is warm and lit. Bram will be by his fire, grumbling at his knee.',
  spectacles: 'Bram squints at the mantelpiece when he talks. Something small and glinting sits up there.',
  giveSpectacles: 'Spectacles in hand. Use them on Bram himself \u2014 a keeper hands over his light properly, eyes first.',
  oil: 'The shelf by the cottage window holds the lamp oil. Bram said to take it.',
  flint: 'Bram dropped his flint striker in the rain barrel outside, the day his knee gave out.',
  unlock: 'The brass key fits the lamp-room door, at the foot of the tower.',
  pour: 'The reservoir under the great lens drinks the oil. Use the can on it.',
  light: 'Oil in, wick trimmed. The flint striker on the lamp\u2019s striking plate \u2014 one good spark.',
  done: 'Nothing left but to watch her pass.',
};

export function bramGreeting(flags) {
  if (!flags.metBram) {
    return [
      { who: KEEPER_NAME, text: 'Wren? That you, girl? Come closer \u2014 my eyes are no use tonight, and neither is this knee.' },
      { who: HEROINE_NAME, text: 'It\u2019s me, Bram. The lamp\u2019s dark and the mail boat comes at nine. I\u2019m lighting it.' },
      {
        who: KEEPER_NAME,
        text: 'Forty years I climbed those steps. One wet morning and the tower belongs to you. Hmph.',
        choices: [
          { label: 'Tell me what the lamp needs.', goto: 'needs' },
          { label: 'How is the knee, really?', goto: 'knee' },
          { label: 'Miso looks smug. What did she do?', goto: 'cat' },
        ],
      },
    ];
  }
  if (!flags.bramCanSee) {
    return [
      { who: KEEPER_NAME, text: 'Still a blur, you are. My spectacles, Wren \u2014 I set them down somewhere foolish this morning.' },
      { who: HEROINE_NAME, text: 'I\u2019ll find them, Bram. Sit tight.' },
    ];
  }
  if (!flags.hasOil || !flags.hasFlint) {
    return [
      { who: KEEPER_NAME, text: 'Oil from the shelf, flint from the rain barrel where I dropped it, key from my pocket \u2014 which you have. The rest is climbing.' },
      { who: HEROINE_NAME, text: 'Oil, flint, key. I\u2019ll be back before the boat rounds the rock.' },
    ];
  }
  if (!flags.lampLit) {
    return [
      { who: KEEPER_NAME, text: 'You have everything, girl. Pour slow, strike sure, and mind the third step \u2014 it sings underfoot.' },
      { who: HEROINE_NAME, text: 'I remember. You taught me on that step.' },
    ];
  }
  return [
    { who: KEEPER_NAME, text: 'Look at that beam sweep. Forty years, and tonight it was yours. Well kept, keeper.' },
    { who: HEROINE_NAME, text: 'Well taught, Bram.' },
  ];
}

export function bramChoiceLines(choiceId, flags) {
  if (choiceId === 'needs') {
    return [
      { who: KEEPER_NAME, text: 'Oil in her belly, a spark at her wick, and the key to her door. The key\u2019s in my pocket \u2014 and there it stays till I can see to hand it over.' },
      { who: HEROINE_NAME, text: 'Your spectacles, then. Where did you last have them?' },
      { who: KEEPER_NAME, text: 'Reading the log at the mantel, before the knee. They\u2019ll be up there still, glinting at me. Taunting me.' },
    ];
  }
  if (choiceId === 'knee') {
    return [
      { who: KEEPER_NAME, text: 'Swollen like a plum. The tower steps won this round. But a keeper who can\u2019t climb can still keep \u2014 through you.' },
      { who: HEROINE_NAME, text: 'Then keep through me. What does the lamp need?' },
      { who: KEEPER_NAME, text: 'Oil, a spark, and my key. And my spectacles first, unless you fancy a blind man handing you brass by feel.' },
    ];
  }
  if (choiceId === 'cat') {
    return [
      { who: KEEPER_NAME, text: 'Sat on my logbook all morning, that one. Then knocked my spectacles clean off the mantel edge, I\u2019d swear it.' },
      { who: HEROINE_NAME, text: 'Miso. We\u2019ll discuss your crimes later.' },
      { who: KEEPER_NAME, text: 'Find those spectacles, Wren, and I\u2019ll give you the key myself. A keeper hands over his light properly.' },
    ];
  }
  if (choiceId === 'step') {
    return [
      { who: KEEPER_NAME, text: 'Ha! Taught you that at nine years old, and it stuck. The step sings, the rail holds, the keeper climbs. Go.' },
      { who: HEROINE_NAME, text: 'The step sings, the rail holds. I\u2019ll hear you all the way up, Bram.' },
    ];
  }
  if (choiceId === 'misoAfter') {
    return [
      { who: KEEPER_NAME, text: flags.catFed ? 'Fed and following you already, I see. She only supervises keepers she trusts. Mind you earn it.' : 'Still judging you from the door, is she? The dried fish on the table, Wren. Even a cat keeps better company fed.' },
      { who: HEROINE_NAME, text: 'Miso and I have an arrangement. She judges, I climb.' },
    ];
  }
  if (choiceId === 'boat') {
    return [
      { who: KEEPER_NAME, text: 'Nine o\u2019clock, and every letter aboard comes home. That\u2019s the whole of it. That was always the whole of it.' },
      { who: HEROINE_NAME, text: 'Every letter home. Watch for my beam, Bram.' },
    ];
  }
  return bramGreeting(flags);
}

// Bram remembers every deed: the ending card names what Wren actually did,
// in the order a keeper would recount it by the fire.
export function bramRemembersDeeds(flags) {
  const deeds = [];
  if (flags.bramCanSee) deeds.push('spectacles returned');
  if (flags.hasKey || flags.doorUnlocked) deeds.push('key handed over');
  if (flags.hasFlint) deeds.push('flint remembered');
  if (flags.catFed) deeds.push('Miso fed');
  if (flags.oilPoured) deeds.push('oil poured slow');
  if (flags.lampLit) deeds.push('the light raised');
  return deeds;
}

export function spectaclesGivenLines() {
  return [
    { who: HEROINE_NAME, text: 'Here, Bram. On the mantel, behind the clock. Miso sends her regards.' },
    { who: KEEPER_NAME, text: 'Ahh. There she is \u2014 there YOU are. Wren, you\u2019ve your mother\u2019s steady hands.' },
    { who: KEEPER_NAME, text: 'Now. The key to the lamp room. Forty years in my pocket; tonight it rides in yours.' },
    { who: KEEPER_NAME, text: 'And hear this: my flint striker \u2014 I dropped it in the rain barrel the morning my knee went. Fish it out before you climb. The oil\u2019s on the shelf; take the whole can.' },
    { who: HEROINE_NAME, text: 'Key, flint, oil. Thank you, Bram.' },
    {
      who: KEEPER_NAME,
      text: 'Thank me by lighting her. And mind yourself on that tower, girl.',
      choices: [
        { label: 'The third step sings. I remember.', goto: 'step' },
        { label: 'What about Miso?', goto: 'misoAfter' },
        { label: 'Nine o\u2019clock, Bram. I\u2019ll be back.', goto: 'boat' },
      ],
    },
  ];
}

export function misoLines(flags) {
  if (flags.catFed && flags.catFollowed) {
    return [
      { who: CAT_NAME, text: 'Mrrp. (Miso weaves between your boots, then stares pointedly at the tower. She has decided you need supervision.)' },
    ];
  }
  if (flags.catFed) {
    return [
      { who: CAT_NAME, text: 'Mrrrow. (Fed and forgiving. Miso butts her head against your shin \u2014 the highest honour the cottage offers.)' },
    ];
  }
  return [
    { who: CAT_NAME, text: 'Mrrp? (Miso regards you from beside the door. The look says: the dried fish on the table. You know the one.)' },
  ];
}

export function wrongUseLine(itemId, hotspotId, flags) {
  const key = `${itemId}:${hotspotId}`;
  const lines = {
    [`${ITEM_OIL_CAN}:lamp`]: 'Oil on the lens would smoke her blind. The reservoir underneath drinks first.',
    [`${ITEM_FLINT}:reservoir`]: 'A spark in the oil reservoir? Bram would feel that in his knee. The striking plate is on the lamp itself.',
    [`${ITEM_BRASS_KEY}:cottageDoor`]: 'The cottage door has never known a lock. Island rules.',
    [`${ITEM_SPECTACLES}:lampDoor`]: 'Bram\u2019s spectacles open nothing but Bram\u2019s eyes. They belong on his nose.',
    [`${ITEM_DRIED_FISH}:lamp`]: 'The lamp does not eat fish, however hopeful Miso looks.',
    [`${ITEM_OIL_CAN}:rainBarrel`]: 'Pouring lamp oil into the rain barrel would poison the garden and waste the light. No.',
    [`${ITEM_FLINT}:cottageDoor`]: 'Striking sparks at the cottage door helps no one, and the thatch has opinions.',
  };
  if (lines[key]) return lines[key];
  if (itemId === ITEM_SPECTACLES && hotspotId !== 'bram') {
    return 'These belong to Bram. Everything else is just a blur to them.';
  }
  if (itemId === ITEM_DRIED_FISH && hotspotId !== 'miso') {
    return 'The dried fish has one destiny, and she is sitting by the door pretending not to watch.';
  }
  if (itemId === ITEM_BRASS_KEY && hotspotId !== 'lampDoor') {
    return 'The brass key fits one lock on this rock: the lamp-room door.';
  }
  if (itemId === ITEM_OIL_CAN && hotspotId !== 'reservoir') {
    return 'Lamp oil is precious tonight. It goes in the reservoir, nowhere else.';
  }
  if (itemId === ITEM_FLINT && hotspotId !== 'lamp') {
    return 'The flint wants the lamp\u2019s striking plate. Sparks elsewhere are just showing off.';
  }
  void flags;
  return 'That won\u2019t help the light. Think like a keeper, Wren.';
}

export const SCENES = {
  [SCENE_EXTERIOR]: {
    name: 'Gull Rock at dusk',
    walk: { minX: 90, maxX: 1190, minY: 430, maxY: 585 },
    entry: { x: 560, y: 545 },
    hotspots: [
      {
        id: 'cottageDoor',
        label: 'Cottage door',
        verb: 'Open',
        rect: { x: 238, y: 330, width: 74, height: 150 },
        stand: { x: 320, y: 520 },
      },
      {
        id: 'rainBarrel',
        label: 'Rain barrel',
        verb: 'Search',
        rect: { x: 372, y: 430, width: 92, height: 96 },
        stand: { x: 420, y: 545 },
      },
      {
        id: 'lampDoor',
        label: 'Lamp-room door',
        verb: 'Open',
        rect: { x: 1012, y: 356, width: 80, height: 150 },
        stand: { x: 985, y: 530 },
      },
      {
        id: 'garden',
        label: 'Bram\u2019s garden',
        verb: 'Look at',
        rect: { x: 96, y: 452, width: 150, height: 84 },
        stand: { x: 250, y: 555 },
      },
      {
        id: 'seaView',
        label: 'The mail-boat channel',
        verb: 'Look at',
        rect: { x: 580, y: 395, width: 230, height: 95 },
        stand: { x: 700, y: 520 },
      },
    ],
  },
  [SCENE_COTTAGE]: {
    name: 'The keeper\u2019s cottage',
    walk: { minX: 110, maxX: 1170, minY: 450, maxY: 585 },
    entry: { x: 300, y: 545 },
    hotspots: [
      {
        id: 'bram',
        label: 'Old Bram',
        verb: 'Talk to',
        rect: { x: 790, y: 300, width: 190, height: 220 },
        stand: { x: 665, y: 505 },
      },
      {
        id: 'mantel',
        label: 'Mantelpiece',
        verb: 'Look at',
        rect: { x: 420, y: 268, width: 230, height: 66 },
        stand: { x: 535, y: 520 },
      },
      {
        id: 'oilShelf',
        label: 'Oil shelf',
        verb: 'Take',
        rect: { x: 1006, y: 250, width: 150, height: 110 },
        stand: { x: 1040, y: 520 },
      },
      {
        id: 'tableFish',
        label: 'Dried fish',
        verb: 'Take',
        rect: { x: 600, y: 400, width: 120, height: 60 },
        stand: { x: 655, y: 540 },
      },
      {
        id: 'miso',
        label: 'Miso the cat',
        verb: 'Talk to',
        rect: { x: 70, y: 485, width: 105, height: 68 },
        stand: { x: 235, y: 550 },
      },
      {
        id: 'logbook',
        label: 'Keeper\u2019s logbook',
        verb: 'Read',
        rect: { x: 700, y: 400, width: 90, height: 56 },
        stand: { x: 720, y: 545 },
      },
      {
        id: 'exitDoor',
        label: 'Door to the rock',
        verb: 'Open',
        rect: { x: 120, y: 300, width: 86, height: 190 },
        stand: { x: 250, y: 540 },
      },
    ],
  },
  [SCENE_LAMP_ROOM]: {
    name: 'The lamp room',
    walk: { minX: 180, maxX: 1100, minY: 460, maxY: 585 },
    entry: { x: 260, y: 550 },
    hotspots: [
      {
        id: 'reservoir',
        label: 'Oil reservoir',
        verb: 'Look at',
        rect: { x: 560, y: 396, width: 160, height: 92 },
        stand: { x: 740, y: 510 },
      },
      {
        id: 'lamp',
        label: 'The great lamp',
        verb: 'Look at',
        rect: { x: 545, y: 190, width: 190, height: 210 },
        stand: { x: 540, y: 505 },
      },
      {
        id: 'lensWindow',
        label: 'Storm window',
        verb: 'Look through',
        rect: { x: 920, y: 170, width: 210, height: 230 },
        stand: { x: 950, y: 540 },
      },
      {
        id: 'portrait',
        label: 'Portrait of the first keeper',
        verb: 'Look at',
        rect: { x: 240, y: 190, width: 130, height: 160 },
        stand: { x: 330, y: 540 },
      },
      {
        id: 'stairsDown',
        label: 'Stairs down',
        verb: 'Climb down',
        rect: { x: 150, y: 420, width: 110, height: 120 },
        stand: { x: 270, y: 550 },
      },
    ],
  },
};

export const ENDING_LINES = [
  { who: HEROINE_NAME, text: 'There. Burn, old girl. Burn like you mean it.' },
  { who: HEROINE_NAME, text: 'She sees it. She\u2019s turning \u2014 clear of the rock, clear of the teeth. Nine o\u2019clock, and every soul aboard goes home.' },
  { who: KEEPER_NAME, text: '(from below, faint and proud) That\u2019s my girl. That\u2019s my keeper.' },
  { who: HEROINE_NAME, text: 'The Lantern Keeper\u2019s Last Night \u2014 Bram\u2019s last, anyway. Mine is just beginning.' },
];
