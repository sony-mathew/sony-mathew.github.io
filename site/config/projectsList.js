import DEFAULT_CONFIG from './default_config';
const defaultImageUrl = `${DEFAULT_CONFIG.baseUrl}${DEFAULT_CONFIG.siteImageUrl}`;

export const projectsList = [
  {
    id: 'workout-planner',
    href: '/tools/workout-planner.html',
    date: '2026-12-07',
    title: 'Workout Planner',
    description: 'Follow full-body workouts and an eight-minute mobility routine with animated exercise demos and a guided timer.',
    author: 'Sony Mathew',
    tags: ['fitness', 'workout', 'mobility', 'timer'],
    readingTime: 2,
    imageUrl: defaultImageUrl
  },
  {
    id: 'simple-replace',
    date: '2026-07-29',
    title: 'Simple Replace',
    description: 'A browser-based find-and-replace tool with plain text and regex matching, highlighted results, sequential replacement, and undo support.',
    author: 'Sony Mathew',
    tags: ['find', 'replace', 'regex', 'developer-tools'],
    readingTime: 2,
    imageUrl: defaultImageUrl
  },
  {
    id: 'password-generator',
    date: '2026-06-14',
    title: 'Password Generator',
    description: 'A secure browser-based password generator with length presets, custom length, character controls, and hex digest output.',
    author: 'Sony Mathew',
    tags: ['password', 'generator', 'security'],
    readingTime: 2,
    imageUrl: defaultImageUrl
  },
  {
    id: 'base64-encoder-decoder',
    date: '2026-06-14',
    title: 'Base64 Encoder Decoder',
    description: 'A two-way Base64 text tool for encoding and decoding UTF-8 content in the browser.',
    author: 'Sony Mathew',
    tags: ['base64', 'encoder', 'decoder', 'developer-tools'],
    readingTime: 1,
    imageUrl: defaultImageUrl
  },
  {
    id: 'scientific-calculator',
    date: '2025-08-24',
    title: 'Scientific Calculator',
    description: 'A powerful calculator with scientific functions, keyboard support, and DEG/RAD toggle.',
    author: 'Sony Mathew',
    tags: ['calculator', 'math', 'scientific'],
    readingTime: 2,
    imageUrl: defaultImageUrl
  },
  {
    id: 'typing-speed-test',
    date: '2025-08-23',
    title: 'Typing Speed Test',
    description: 'Typing Speed Test is a tool to help you test your typing speed.',
    author: 'Sony Mathew',
    tags: ['typing', 'speed', 'test'],
    readingTime: 3,
    imageUrl: defaultImageUrl
  },
  {
    id: 'simple-pomodoro-timer',
    date: '2025-08-22',
    title: 'Pomodoro Timer',
    description: 'Pomodoro Timer is a tool to help you focus on your work and improve your productivity.',
    author: 'Sony Mathew',
    tags: ['pomodoro', 'timer', 'productivity'],
    readingTime: 1,
    imageUrl: defaultImageUrl
  },
  {
    id: 'sip-calculator',
    date: '2021-03-13',
    title: 'SIP Calculator - Systematic Investment Plan Calculator',
    description: 'SIP Calculator - Systematic Investment Plan calculator is a tool to calculate your returns over a period of time when you invest in instruments like mutual funds, equity, commodities or any financial instrument for that matter.',
    author: 'Sony Mathew',
    tags: ['sip', 'calculator', 'mutual-funds', 'personal-finance'],
    readingTime: 2,
    imageUrl: defaultImageUrl
  },
];
