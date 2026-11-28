import { BOOKS } from './books';
import { GRADE7_CHAPTERS } from './grade7';
import { GRADE8_CHAPTERS } from './grade8';
import { GRADE9_CHAPTERS } from './grade9';
import { CHAPTER_QUIZZES_7 } from './quizzes/chQuizzes7';
import { CHAPTER_QUIZZES_8 } from './quizzes/chQuizzes8';
import { CHAPTER_QUIZZES_9 } from './quizzes/chQuizzes9';
import { BookId, ChapterData, QuizQuestion } from '../types/curriculum';

export { BOOKS };
export { BOOK_EXAMS, BOOK_EXAM_LIST } from './exams';

const ALL_QUIZZES: Record<string, QuizQuestion[]> = {
  ...CHAPTER_QUIZZES_7,
  ...CHAPTER_QUIZZES_8,
  ...CHAPTER_QUIZZES_9,
};

const RAW_CHAPTERS: ChapterData[] = [
  ...GRADE7_CHAPTERS,
  ...GRADE8_CHAPTERS,
  ...GRADE9_CHAPTERS,
];

export const CHAPTERS: ChapterData[] = RAW_CHAPTERS.map((ch) => ({
  ...ch,
  quiz: ALL_QUIZZES[ch.id] ?? ch.quiz,
}));

export const CHAPTER_MAP: Record<string, ChapterData> = Object.fromEntries(
  CHAPTERS.map((ch) => [ch.id, ch])
);

export function getChaptersByBook(bookId: BookId): ChapterData[] {
  return CHAPTERS.filter((ch) => ch.bookId === bookId);
}

export function getBookMeta(bookId: BookId) {
  return BOOKS.find((b) => b.id === bookId)!;
}
