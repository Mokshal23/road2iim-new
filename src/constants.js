export const SECTIONS = {
  VARC: {
    key: 'VARC',
    label: 'VARC',
    full: 'Verbal Ability & Reading Comprehension',
    color: '#E8A33D',
    subsections: ['Verbal Ability', 'Reading Comprehension'],
  },
  LRDI: {
    key: 'LRDI',
    label: 'LRDI',
    full: 'Logical Reasoning & Data Interpretation',
    color: '#5B8DEF',
    subsections: ['Logical Reasoning', 'Data Interpretation'],
  },
  QA: {
    key: 'QA',
    label: 'QA',
    full: 'Quantitative Ability',
    color: '#2BB3A3',
    subsections: ['Quantitative Ability'],
  },
};

export const SECTION_LIST = Object.values(SECTIONS);

export const TOPIC_SUGGESTIONS = {
  'Verbal Ability': [
    'Para jumbles', 'Para summary', 'Odd sentence out', 'Sentence correction',
    'Critical reasoning', 'Vocabulary', 'Para completion',
  ],
  'Reading Comprehension': [
    'Economics', 'Business', 'Science & Tech', 'Philosophy', 'History',
    'Sociology', 'Psychology', 'Literature & Arts', 'Politics', 'Environment',
  ],
  'Logical Reasoning': [
    'Arrangements', 'Puzzles', 'Blood relations', 'Syllogisms',
    'Binary logic', 'Games & tournaments', 'Selections', 'Routes & networks',
  ],
  'Data Interpretation': [
    'Tables', 'Bar graphs', 'Line graphs', 'Pie charts', 'Caselets', 'Mixed sets',
  ],
  'Quantitative Ability': [
    'Arithmetic', 'Algebra', 'Geometry & Mensuration', 'Number Systems',
    'Modern Math (P&C, Probability)', 'Logarithms & Functions',
  ],
};

export const MISTAKE_TAGS = [
  'Conceptual gap',
  'Calculation error',
  'Careless mistake',
  'Misread question',
  'Time pressure',
  'Vocab / formula gap',
  'Logic error',
  'Wrong approach',
  'Silly slip',
  'Other',
];

export const SOURCES = [
  'Aeon article',
  'IMS mock',
  'New test series',
  'Self practice',
  'Other',
];

export const MAX_MISTAKE_TAGS = 3;
