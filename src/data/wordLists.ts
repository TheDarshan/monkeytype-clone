export interface QuoteEntry {
  id: number;
  text: string;
  source: string;
  length: 'short' | 'medium' | 'long' | 'thorough';
}

export const ENGLISH_WORDS: string[] = [
  'the', 'be', 'of', 'and', 'a', 'to', 'in', 'he', 'have', 'it',
  'that', 'for', 'they', 'with', 'as', 'not', 'on', 'she', 'at', 'by',
  'this', 'we', 'you', 'do', 'but', 'from', 'or', 'which', 'one', 'would',
  'all', 'will', 'there', 'say', 'who', 'make', 'when', 'can', 'more', 'if',
  'no', 'man', 'out', 'other', 'so', 'what', 'time', 'up', 'go', 'about',
  'than', 'into', 'could', 'state', 'only', 'new', 'year', 'some', 'take', 'come',
  'these', 'know', 'see', 'use', 'get', 'like', 'then', 'first', 'any', 'work',
  'now', 'may', 'such', 'give', 'over', 'think', 'most', 'even', 'find', 'day',
  'also', 'after', 'way', 'many', 'must', 'look', 'before', 'great', 'back', 'through',
  'long', 'where', 'much', 'should', 'well', 'people', 'down', 'own', 'just', 'because',
  'good', 'each', 'those', 'feel', 'seem', 'how', 'high', 'too', 'place', 'little',
  'world', 'very', 'still', 'nation', 'hand', 'old', 'life', 'tell', 'write', 'become',
  'here', 'show', 'house', 'both', 'between', 'need', 'mean', 'call', 'develop', 'under',
  'last', 'right', 'move', 'thing', 'general', 'school', 'never', 'same', 'another', 'begin',
  'while', 'number', 'part', 'turn', 'real', 'leave', 'might', 'want', 'point', 'form',
  'off', 'child', 'few', 'small', 'since', 'against', 'ask', 'late', 'home', 'interest',
  'large', 'person', 'end', 'open', 'public', 'follow', 'during', 'present', 'without', 'again',
  'hold', 'govern', 'around', 'possible', 'head', 'consider', 'word', 'program', 'problem', 'however',
  'lead', 'system', 'set', 'order', 'eye', 'plan', 'run', 'keep', 'face', 'fact',
  'group', 'play', 'stand', 'increase', 'early', 'course', 'change', 'help', 'line', 'city',
];

export const QUOTES: QuoteEntry[] = [
  {
    id: 1,
    text: 'The best way to predict the future is to invent it.',
    source: 'Alan Kay',
    length: 'short',
  },
  {
    id: 2,
    text: 'Simplicity is prerequisite for reliability.',
    source: 'Edsger W. Dijkstra',
    length: 'short',
  },
  {
    id: 3,
    text: 'Talk is cheap. Show me the code.',
    source: 'Linus Torvalds',
    length: 'short',
  },
  {
    id: 4,
    text: 'Perfection is achieved not when there is nothing more to add, but when there is nothing left to take away.',
    source: 'Antoine de Saint-Exupery',
    length: 'short',
  },
  {
    id: 5,
    text: 'Focus is a matter of deciding what things you are not going to do.',
    source: 'John Carmack',
    length: 'short',
  },
  {
    id: 6,
    text: 'Any sufficiently advanced technology is indistinguishable from magic.',
    source: 'Arthur C. Clarke',
    length: 'short',
  },
  {
    id: 7,
    text: 'Programs must be written for people to read, and only incidentally for machines to execute. When you look at a function weeks later, clarity saves hours of guesswork.',
    source: 'Harold Abelson',
    length: 'medium',
  },
  {
    id: 8,
    text: 'Good design is as little design as possible. Less, but better, because it concentrates on the essential aspects, and the products are not burdened with non-essentials.',
    source: 'Dieter Rams',
    length: 'medium',
  },
  {
    id: 9,
    text: 'We are what we repeatedly do. Excellence, then, is not an act, but a habit. Small improvements compounded daily create remarkable outcomes over time.',
    source: 'Will Durant',
    length: 'medium',
  },
  {
    id: 10,
    text: 'The details are not the details. They make the design. Every spacing decision, every contrast curve, and every keystroke response shapes how a tool feels in the hands.',
    source: 'Charles Eames',
    length: 'medium',
  },
  {
    id: 11,
    text: 'It is not enough to be busy; so are the ants. The question is: what are we busy about? Deliberate practice requires slowing down enough to notice every single mistake.',
    source: 'Henry David Thoreau',
    length: 'medium',
  },
  {
    id: 12,
    text: 'First, solve the problem. Then, write the code. Too many engineers rush into syntax before understanding the constraints, edge cases, and true shape of what they are building.',
    source: 'John Johnson',
    length: 'medium',
  },
  {
    id: 13,
    text: 'In the beginner mind there are many possibilities, but in the expert mind there are few. When you approach each practice session with curiosity rather than ego, speed follows accuracy naturally. Never sacrifice clean rhythm for reckless bursts.',
    source: 'Shunryu Suzuki',
    length: 'long',
  },
  {
    id: 14,
    text: 'Great craftsmanship comes from caring deeply about the parts nobody else will ever inspect. Just as a carpenter sands the back of a wooden drawer, software built with pride feels solid under your fingers from the very first interaction.',
    source: 'Steve Jobs',
    length: 'long',
  },
  {
    id: 15,
    text: 'Typing is one of the rare everyday skills where tactile memory, visual anticipation, and steady breathing intersect. Reading two words ahead while letting your fingers trust the keyboard rhythm turns thought directly into clear prose.',
    source: 'Typing Craft Handbook',
    length: 'long',
  },
  {
    id: 16,
    text: 'The measure of intelligence is the ability to change. Systems that endure are rarely the ones built with the most complexity on day one; they are the ones shaped carefully around real human workflows, refined through steady feedback, and stripped of unnecessary friction.',
    source: 'Systems Notes',
    length: 'thorough',
  },
  {
    id: 17,
    text: 'Do not wait to strike till the iron is hot, but make it hot by striking. Momentum in any discipline begins long before inspiration arrives. Show up at the desk, place your fingers on the home row, keep your eyes moving steadily forward, and trust that consistent repetition builds effortless fluency.',
    source: 'William Butler Yeats',
    length: 'thorough',
  },
];
