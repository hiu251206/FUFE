import swtQuestionsData from '../data/questions.json';
import swrQuestionsData from '../data/swr302_questions.json';
import prnQuestionsData from '../data/prn212_questions.json';
import wduQuestionsData from '../data/wdu_questions.json';
import wdu203cQuestionsData from '../data/wdu203c_questions.json';
import enw493cQuestionsData from '../data/enw493c_questions.json';
import { normalizeQuestion } from '../utils/examHelpers';

export const SUBJECT_SEED_LIST = [
  {
    slug: 'software-testing',
    name: 'Software Testing',
    order: 1,
    examQuestionCount: 60,
    examDurationMinutes: 60,
    questions: swtQuestionsData.map(normalizeQuestion),
  },
  {
    slug: 'swr302',
    name: 'SWR302',
    order: 2,
    examQuestionCount: 60,
    examDurationMinutes: 60,
    questions: swrQuestionsData.map(normalizeQuestion),
  },
  {
    slug: 'prn212',
    name: 'PRN212: Basic Cross-Platform Application Programming With .NET',
    order: 3,
    examQuestionCount: 60,
    examDurationMinutes: 60,
    questions: prnQuestionsData.map(normalizeQuestion),
  },
  {
    slug: 'wdu',
    name: 'WDU: Web Design & Usability',
    order: 4,
    examQuestionCount: 60,
    examDurationMinutes: 60,
    questions: wduQuestionsData.map(normalizeQuestion),
  },
  {
    slug: 'wdu203c',
    name: 'WDU203c: Web Design & Usability',
    order: 5,
    examQuestionCount: 60,
    examDurationMinutes: 60,
    questions: wdu203cQuestionsData.map(normalizeQuestion),
  },
  {
    slug: 'enw493c',
    name: 'ENW493c',
    order: 6,
    examQuestionCount: 30,
    examDurationMinutes: 30,
    questions: enw493cQuestionsData.map(normalizeQuestion),
  },
];

export const FALLBACK_SUBJECTS = SUBJECT_SEED_LIST.map(
  ({ slug, name, order, examQuestionCount, examDurationMinutes, questions }) => ({
    _id: slug,
    slug,
    name,
    order,
    examQuestionCount,
    examDurationMinutes,
    questionCount: questions.length,
  })
);

export const FALLBACK_QUESTIONS_BY_SLUG = Object.fromEntries(
  SUBJECT_SEED_LIST.map((s) => [s.slug, s.questions])
);
