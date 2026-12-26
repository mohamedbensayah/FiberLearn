import { describe, expect, it } from 'vitest';
import { course, type Language } from './academyContent';

const languages: Language[] = ['en', 'fr', 'ar'];
const referenceIds = course.en.lessons.map((lesson) => lesson.id);

describe('academy content contract', () => {
  it.each(languages)('%s has the same stable lesson identifiers', (language) => {
    const lessons = course[language].lessons;
    expect(lessons).toHaveLength(9);
    expect(lessons.map((lesson) => lesson.id)).toEqual(referenceIds);
    expect(new Set(lessons.map((lesson) => lesson.id)).size).toBe(lessons.length);
  });

  it.each(languages)('%s has complete, valid lesson assessments', (language) => {
    for (const lesson of course[language].lessons) {
      expect(lesson.title.trim()).not.toBe('');
      expect(lesson.outcomes.length).toBeGreaterThan(0);
      expect(lesson.theory.length).toBeGreaterThan(0);
      expect(lesson.formulas.length).toBeGreaterThan(0);
      expect(lesson.example.steps.length).toBeGreaterThan(0);
      expect(lesson.quiz.length).toBeGreaterThan(0);
      for (const question of lesson.quiz) {
        expect(question.q.trim()).not.toBe('');
        expect(question.why.trim()).not.toBe('');
        expect(Number.isInteger(question.answer)).toBe(true);
        expect(question.answer).toBeGreaterThanOrEqual(0);
        expect(question.answer).toBeLessThan(question.options.length);
        expect(question.options.length).toBeGreaterThanOrEqual(2);
      }
    }
  });

  it.each(languages)('%s references use secure web URLs', (language) => {
    for (const reference of course[language].references) {
      expect(new URL(reference.url).protocol).toBe('https:');
    }
  });
});
