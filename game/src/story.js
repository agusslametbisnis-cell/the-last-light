// The story in words: every dialogue line, hint and task label. The world only
// picks lines from here; it never invents text of its own.

export const TITLE = 'The Last Light';
export const SUBTITLE = 'A point-and-click tale of Tanjung Bay';

export const INTRO = {
  speaker: 'Keeper Bram',
  text: 'Mira — the beacon is dark, and the fishing boats are out past the point. Before dawn we must light it again, or they will not find the bay.',
};

export const LINES = {
  keeperFirst: [
    { speaker: 'Keeper Bram', text: 'The storm took the beacon wick and the oil is low. My old chest holds a spare wick — but I have forgotten its numbers.' },
    { speaker: 'Mira', text: 'Then I will find them. The chart on your desk always had numbers scribbled in the margins…' },
    { speaker: 'Keeper Bram', text: 'Aye. Read the chart, open the chest, and mind the lantern on the shelf. It has waited years for a steady hand.' },
  ],
  keeperHint: [
    { speaker: 'Keeper Bram', text: 'The chart on the desk holds the chest numbers. Three numbers: a gull, a star, a wave.' },
  ],
  keeperAfterChest: [
    { speaker: 'Keeper Bram', text: 'The spare wick! Now oil the lantern, strike a match, and carry the light to the beacon window.' },
  ],
  keeperAfterLit: [
    { speaker: 'Keeper Bram', text: 'That flame… I have not seen it burn so bright in forty years. Go on, girl — light the beacon!' },
  ],
  keeperDone: [
    { speaker: 'Keeper Bram', text: 'Dawn over Tanjung Bay, and every boat safe home. You did it, Mira. You are the keeper now.' },
  ],
  mapFirst: [
    { speaker: 'Mira', text: 'The chart is marked in the old keeper’s hand: “Gull — 2. Star — 4. Wave — 7.” The chest wants three numbers: 2, 4, 7.' },
  ],
  mapAgain: [
    { speaker: 'Mira', text: 'Gull — 2. Star — 4. Wave — 7. That is the chest code, I am sure of it.' },
  ],
  chestLocked: [
    { speaker: 'Mira', text: 'Locked tight. Three brass dials, and no keyhole. The numbers must be written down somewhere in this room.' },
  ],
  chestWrong: [
    { speaker: 'Mira', text: 'The lock clicks… and holds. Wrong numbers. The chart on the desk — what did it say?' },
  ],
  chestOpen: [
    { speaker: 'Mira', text: 'Click — the lid swings open! Inside, wrapped in oilcloth: a spare beacon wick, still dry after all these years.' },
  ],
  chestEmpty: [
    { speaker: 'Mira', text: 'The chest is empty now, except for the smell of cedar and old rope.' },
  ],
  lanternTake: [
    { speaker: 'Mira', text: 'The brass lantern is heavier than it looks. Its glass is clean, its wick is missing — the chest should hold a spare.' },
  ],
  lanternAgain: [
    { speaker: 'Mira', text: 'The lantern is already in my pack. It needs a wick, oil, and a match before it will burn.' },
  ],
  oilTake: [
    { speaker: 'Mira', text: 'The oil can is almost full. One careful pour is all the lantern needs.' },
  ],
  oilAgain: [
    { speaker: 'Mira', text: 'I already have the oil can. The lantern is what needs it.' },
  ],
  windowDark: [
    { speaker: 'Mira', text: 'Through the beacon window the bay is black as ink. No light, no boats — only the sound of the sea.' },
  ],
  windowNeedLight: [
    { speaker: 'Mira', text: 'The beacon glass is cold and dark. I need a lit lantern to wake it — a flame I can carry up there.' },
  ],
  combineWick: [
    { speaker: 'Mira', text: 'I thread the spare wick through the lantern and trim it short. Now it can hold a flame.' },
  ],
  combineWickWrong: [
    { speaker: 'Mira', text: 'The wick needs a lantern to go into — not that.' },
  ],
  combineOil: [
    { speaker: 'Mira', text: 'A slow pour, and the lantern drinks the oil. Now only a spark is missing.' },
  ],
  combineOilWrong: [
    { speaker: 'Mira', text: 'Pouring oil on that would only make a mess. The lantern is what drinks oil.' },
  ],
  combineOilNoWick: [
    { speaker: 'Mira', text: 'There is no wick inside the lantern for the oil to soak into. The chest should hold a spare.' },
  ],
  combineMatch: [
    { speaker: 'Mira', text: 'The match flares — and the lantern catches! Warm gold light spills across the whole room.' },
  ],
  combineMatchDry: [
    { speaker: 'Mira', text: 'The match sparks, but the wick is dry. This lantern needs oil first.' },
  ],
  combineMatchNoWick: [
    { speaker: 'Mira', text: 'There is nothing in the lantern for the match to catch. It needs a wick first.' },
  ],
  combineNothing: [
    { speaker: 'Mira', text: 'Those two do not belong together. Think, Mira — what does the story need next?' },
  ],
  useLitLantern: [
    { speaker: 'Mira', text: 'I lift the burning lantern to the beacon glass — and the whole lighthouse answers, light upon light!' },
  ],
  useItemWrong: [
    { speaker: 'Mira', text: 'That does nothing here. Every thing in this room has its own place in the story.' },
  ],
  selectItem: (name) => ({ speaker: 'Mira', text: `Holding: ${name}. Click something in the room to use it — or click it again to put it away.` }),
  win: [
    { speaker: 'Mira', text: 'The light is back! Out on the water, the boats turn toward home — and dawn breaks over Tanjung Bay.' },
  ],
};

/** The four objectives, shown with checkmarks as the player finishes them. */
export const TASKS = [
  { id: 'talk', label: 'Talk to Keeper Bram' },
  { id: 'chest', label: 'Open the locked chest' },
  { id: 'lantern', label: 'Light the brass lantern' },
  { id: 'beacon', label: 'Light the beacon' },
];

export const HINT_IDLE = 'Click a glowing hotspot — or press Tab to move between them, Enter to use one.';
export const HINT_CODE = 'Click a dial to turn it. Enter opens the chest, Esc closes the lock.';
