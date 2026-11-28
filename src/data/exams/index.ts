import { BookExamData, BookId } from '../../types/curriculum';
import { BOOK_EXAMS_7 } from './bookExams7';
import { BOOK_EXAMS_8 } from './bookExams8';
import { BOOK_EXAMS_9 } from './bookExams9';

export const BOOK_EXAMS: Record<BookId, BookExamData> = {
  '7a': BOOK_EXAMS_7['7a'],
  '7b': BOOK_EXAMS_7['7b'],
  '8a': BOOK_EXAMS_8['8a'],
  '8b': BOOK_EXAMS_8['8b'],
  '9a': BOOK_EXAMS_9['9a'],
  '9b': BOOK_EXAMS_9['9b'],
};

export const BOOK_EXAM_LIST: BookExamData[] = [
  BOOK_EXAMS['7a'],
  BOOK_EXAMS['7b'],
  BOOK_EXAMS['8a'],
  BOOK_EXAMS['8b'],
  BOOK_EXAMS['9a'],
  BOOK_EXAMS['9b'],
];
