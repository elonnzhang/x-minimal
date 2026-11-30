// Every lever x–minimal has. Stored in chrome.storage.local and mirrored into
// x.com's localStorage so the first paint at document_start already knows them.

export type Settings = {
  /** Schema version, for one-time migrations of stored settings. */
  v: number;
  enabled: boolean;
  /** auto follows the system's light/dark mode. */
  ground: 'auto' | 'paper' | 'ink';
  /** The face posts are set in: the system's sans, the system's mono, or X's own font. */
  face: 'sans' | 'mono' | 'x';
  /** Reading size in px, as a sans would set it; mono is matched to look the same size. */
  readSize: '12' | '13' | '14' | '15' | '16' | '17';
  /** Handles, times, counts, tabs, actions: one face with the text, or mono. */
  system: 'sans' | 'mono';
  /** How long a post's lines run: a reading measure (31em, about 68 Latin characters or 31 CJK ones), or the column's full width. */
  measure: 'read' | 'full';
  /** The timeline's width on classic X, as a share of the room right of where the 640px column starts (60 to 100, in percent; 100 reaches the window's edge), or 0 for the
   * standing 640px. It grows to the right from the 640px column's left edge; the rail stays put. Pages with their own layout (chat, settings, analytics) and dialogs keep theirs. */
  column: number;
  /** Fonts on this computer, by name, a comma between them, in place of the system's sans wherever the sans is used: posts and
   * details (unless they're mono or X's font), the rail and the palette. Empty: the system's sans. */
  font: string;
  /** Engagement numbers in the feed. A post's own page always shows them in full. */
  counts: 'off' | 'hover' | 'on';
  avatars: 'color' | 'mono' | 'off';
  /** Profile banners: X's 3:1, a calmer 4:1 crop, or none. */
  banner: 'full' | 'slim' | 'off';
  density: 'airy' | 'compact';
  /** Verified checks: the text color, X's blue, or none. Gold and gray checks keep their own color. */
  badges: 'ink' | 'blue' | 'hide';
  /** Interface labels in lowercase, or as X writes them. Names and posts are never changed. */
  case: 'lower' | 'x';
  /** The Grok button on posts (and beside a translation). */
  grok: 'show' | 'hide';
  /** X Chat threads: stacked (avatar, name and time once per run, messages under it on one edge) or bubbles on two sides. */
  chat: 'stacked' | 'bubbles';
  /** Links with no picture worth showing: a small outlined card, or two lines behind a hairline. */
  links: 'card' | 'line';
  /** Posts someone paid to boost: hidden like ads, or shown with a small gray label. */
  boosted: 'hide' | 'show';
  /** Show Lists in the rail. */
  railLists: boolean;
  /** A plain "highlights" tab on profiles (the posts tab's menu is gone). */
  highlights: boolean;
  /** Which home timeline to hold: For you, Following, or whatever X picks. */
  home: 'for you' | 'following' | 'free';
  /** The tab bar on home (for you · following · lists). */
  homeTabs: 'show' | 'hide';
  /** "keep": the save button also likes (and un-keeping removes both). Off by default:
   * a like is public and a bookmark is private, so joining them is a choice. */
  keep: boolean;
  /** View counts: on the opened post's date line, or nowhere. */
  views: 'post' | 'off';
  /** A small ✦ on posts in the top ~5% of what you've scrolled past, by saves-weighted velocity. */
  signal: boolean;
  /** Click X's own "Show translation" on posts as they come up. */
  translate: boolean;
  /** Set aside "@grok is this true" replies. */
  asideGrok: boolean;
  /** Set aside replies that are only emoji. */
  asideEmoji: boolean;
  /** A line in Following where you left off last time. */
  marker: boolean;
};

export const DEFAULTS: Settings = {
  v: 10,
  enabled: true,
  ground: 'ink',
  face: 'sans',
  readSize: '14',
  system: 'sans',
  measure: 'read',
  column: 0,
  font: '',
  counts: 'on',
  avatars: 'color',
  banner: 'off',
  density: 'airy',
  badges: 'ink',
  case: 'lower',
  grok: 'show',
  links: 'card',
  boosted: 'hide',
  chat: 'stacked',
  railLists: false,
  highlights: false,
  home: 'for you',
  homeTabs: 'hide',
  keep: false,
  views: 'post',
  signal: true,
  translate: true,
  asideGrok: true,
  asideEmoji: true,
  marker: true,
};

export const KEY = 'rx:settings';

export function sanitize(raw: unknown): Settings {
  const s = { ...DEFAULTS, v: 0 };
  if (raw && typeof raw === 'object') {
    for (const k of Object.keys(DEFAULTS) as (keyof Settings)[]) {
      const v = (raw as Record<string, unknown>)[k];
      if (typeof v === typeof DEFAULTS[k]) (s as Record<string, unknown>)[k] = v;
    }
  }
  // Migrations are for settings stored by an older version. A fresh install
  // (nothing stored, so no version number) simply gets today's defaults.
  const stored = !!raw && typeof (raw as Record<string, unknown>).v === 'number';
  if (stored) {
    // v2: counts show by default (they were hover-only).
    if (s.v < 2) s.counts = 'on';
    // v4: details in sans by default.
    if (s.v < 4) s.system = 'sans';
    // (v5 once turned keep on. It now stays off unless you choose it: a like is public, a save is not.)
    // v6: profile banners off.
    if (s.v < 6) s.banner = 'off';
    // v7: home held on For you, tab bar hidden.
    if (s.v < 7) {
      s.home = 'for you';
      s.homeTabs = 'hide';
    }
    // v9: badges are ink, blue or hidden (was show / hide).
    if (s.v < 9 || !['ink', 'blue', 'hide'].includes(s.badges)) s.badges = s.badges === 'hide' ? 'hide' : 'ink';
  }
  if (s.chat !== 'bubbles') s.chat = 'stacked';
  if (s.links !== 'line') s.links = 'card';
  // Avatars were stored as 'color' before 1.0; any value outside the list is color.
  if (!['color', 'mono', 'off'].includes(s.avatars)) s.avatars = 'color';
  // v10: post text is 14px by default (was 15).
  if (stored && s.v < 10 && s.readSize === '15') s.readSize = '14';
  // Every choice is one the palette offers, whatever the source: a copy of the settings also lives in x.com's own
  // page storage (for the first frame), where any script on the page could write.
  for (const [k, list] of Object.entries(CHOICES) as [keyof typeof CHOICES, readonly string[]][]) {
    if (!list.includes(s[k] as string)) (s as Record<string, unknown>)[k] = DEFAULTS[k];
  }
  // v10: the serif reading face is gone (sans · mono · x).
  if (!['sans', 'mono', 'x'].includes(s.face)) s.face = 'sans';
  s.font = cleanFont(s.font);
  // A whole percent from 60 to 100, or 0 (640px): the page's own storage can hold anything.
  s.column = Number.isFinite(s.column) && s.column > 0 ? Math.min(100, Math.max(60, Math.round(s.column))) : 0;
  s.v = 10;
  return s;
}

/** The choices the palette offers for each enumerable setting, in order. */
export const CHOICES = {
  face: ['sans', 'mono', 'x'],
  readSize: ['12', '13', '14', '15', '16', '17'],
  system: ['sans', 'mono'],
  measure: ['read', 'full'],
  counts: ['off', 'hover', 'on'],
  avatars: ['color', 'mono', 'off'],
  banner: ['full', 'slim', 'off'],
  views: ['post', 'off'],
  home: ['for you', 'following', 'free'],
  homeTabs: ['show', 'hide'],
  density: ['airy', 'compact'],
  ground: ['ink', 'paper', 'auto'],
  badges: ['ink', 'blue', 'hide'],
  case: ['lower', 'x'],
  grok: ['show', 'hide'],
  links: ['card', 'line'],
  boosted: ['hide', 'show'],
  chat: ['stacked', 'bubbles'],
} as const;

/** Font names as typed, a comma between them (`Inter, LXGW WenKai`): each name keeps only letters, digits, spaces,
 * dots, dashes and underscores, nothing that could end the CSS string it's set in (no quotes or backslashes). Up to
 * six names. The page's own storage can be written by anyone. */
export function cleanFont(v: string) {
  return v
    .split(',')
    .map((n) => n.replace(/[^\p{L}\p{N} ._-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 64))
    .filter(Boolean)
    .slice(0, 6)
    .join(', ');
}

/** The sans stack for the typed fonts: each in turn (the first that has a character draws it, so a Latin font then
 * a CJK one sets each script in its own), then the system's sans for anything none of them has. */
export function fontStack(font: string) {
  return `${font.split(', ').map((n) => `"${n}"`).join(', ')}, system-ui, sans-serif`;
}
