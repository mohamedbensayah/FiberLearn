import { useMemo, useState } from 'react';
import { optionOrder } from './quizOrder';
import { normalizeCompletedLessonIds } from './academyProgress';
import { course, type Language } from './academyContent';

type AnswerMap = Record<string, (number | undefined)[]>;
const STORAGE_KEY = 'fiberlearn.academy.progress.v1';

function readProgress(): string[] {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    const knownLessonIds = course.en.lessons.map((lesson) => lesson.id);
    return normalizeCompletedLessonIds(value, knownLessonIds);
  } catch {
    return [];
  }
}

export default function LearningAcademy({ language }: { language: Language }) {
  const locale = course[language];
  const [query, setQuery] = useState('');
  const [activeId, setActiveId] = useState(course[language].lessons[0].id);
  const [answers, setAnswers] = useState<AnswerMap>({});
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const [completed, setCompleted] = useState<string[]>(readProgress);
  const lessons = useMemo(() => locale.lessons.filter((lesson) => `${lesson.title} ${lesson.category} ${lesson.intro}`.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase())), [locale.lessons, query]);
  const active = locale.lessons.find((lesson) => lesson.id === activeId) ?? locale.lessons[0];
  const currentAnswers = answers[active.id] ?? [];
  const isCorrect = active.quiz.every((item, index) => currentAnswers[index] === item.answer);
  const hasAllAnswers = active.quiz.every((_, index) => currentAnswers[index] !== undefined);
  const percentage = Math.round((completed.length / locale.lessons.length) * 100);

  function chooseLesson(id: string) {
    setActiveId(id);
  }

  function chooseAnswer(questionIndex: number, optionIndex: number) {
    setAnswers((current) => ({ ...current, [active.id]: active.quiz.map((_, index) => index === questionIndex ? optionIndex : current[active.id]?.[index]) }));
    setChecked((current) => ({ ...current, [active.id]: false }));
  }

  function markComplete() {
    if (!hasAllAnswers || !isCorrect) {
      setChecked((current) => ({ ...current, [active.id]: true }));
      return;
    }
    setCompleted((current) => {
      const next = current.includes(active.id) ? current : [...current, active.id];
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(next)); } catch { /* Browser storage is optional. */ }
      return next;
    });
  }

  const passed = checked[active.id] && hasAllAnswers && isCorrect;
  const attempted = checked[active.id] && (!hasAllAnswers || !isCorrect);

  return (
    <section className="academy" dir={language === 'ar' ? 'rtl' : 'ltr'} aria-label={locale.eyebrow}>
      <header className="academy-header">
        <div className="academy-kicker">{locale.eyebrow}</div>
        <p>{locale.subtitle}</p>
        <div className="academy-progress-head"><span>{locale.progress}</span><strong>{completed.length}/{locale.lessons.length} · {percentage}%</strong></div>
        <div className="academy-progress-track" role="progressbar" aria-valuenow={percentage} aria-valuemin={0} aria-valuemax={100}><span style={{ width: `${percentage}%` }} /></div>
      </header>

      <div className="academy-layout">
        <aside className="academy-sidebar">
          <label className="academy-search"><span className="sr-only">{locale.search}</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={locale.search} /></label>
          <div className="academy-course-count">{locale.lessons.length} {locale.topics}</div>
          <nav className="academy-lesson-list" aria-label={locale.eyebrow}>
            {lessons.map((lesson) => (
              <button key={lesson.id} type="button" className={`academy-lesson-link ${active.id === lesson.id ? 'active' : ''}`} onClick={() => chooseLesson(lesson.id)} aria-current={active.id === lesson.id ? 'step' : undefined}>
                <span className="academy-lesson-number">{String(locale.lessons.findIndex((item) => item.id === lesson.id) + 1).padStart(2, '0')}</span>
                <span className="academy-lesson-link-copy"><strong>{lesson.title}</strong><small>{lesson.category} · {lesson.minutes} {locale.minutes}</small></span>
                {completed.includes(lesson.id) && <span className="academy-done" aria-label={locale.done}>✓</span>}
              </button>
            ))}
            {lessons.length === 0 && <p className="academy-empty">{locale.noResults}</p>}
          </nav>
        </aside>

        <article className="academy-content">
          <div className="academy-lesson-meta"><span>{active.category}</span><span>{active.level}</span><span>{active.minutes} {locale.minutes}</span></div>
          <h2>{active.title}</h2>
          <p className="academy-intro">{active.intro}</p>

          <section className="academy-section">
            <h3>{locale.outcomes}</h3>
            <ul className="academy-outcomes">{active.outcomes.map((item) => <li key={item}>{item}</li>)}</ul>
          </section>

          <section className="academy-section">
            <h3>{locale.theory}</h3>
            <div className="academy-theory">{active.theory.map((item, index) => <section key={item.title}><span className="academy-section-number">0{index + 1}</span><div><h4>{item.title}</h4><p>{item.body}</p></div></section>)}</div>
          </section>

          <section className="academy-section">
            <h3>{locale.formulas}</h3>
            <div className="academy-formulas">{active.formulas.map((item) => <div key={item.expression}><code>{item.expression}</code><p>{item.variables}</p></div>)}</div>
          </section>

          <section className="academy-section academy-example">
            <h3>{locale.example}</h3>
            <h4>{active.example.title}</h4>
            <ol>{active.example.steps.map((step) => <li key={step}>{step}</li>)}</ol>
            <p className="academy-result">{active.example.result}</p>
          </section>

          <section className="academy-section academy-field">
            <h3>{locale.field}</h3>
            <p>{active.field}</p>
          </section>

          <section className="academy-section academy-pitfalls">
            <h3>{locale.pitfalls}</h3>
            <ul>{active.pitfalls.map((item) => <li key={item}>{item}</li>)}</ul>
          </section>

          <section className="academy-section academy-assessment">
            <h3>{locale.assessment}</h3>
            {active.quiz.map((question, questionIndex) => (
              <fieldset className="academy-question" key={question.q}>
                <legend><span>{String(questionIndex + 1).padStart(2, '0')}</span>{question.q}</legend>
                <div className="academy-options">{optionOrder(`${active.id}-${questionIndex}`, question.options.length).map((optionIndex) => { const option = question.options[optionIndex]; return <label key={option}><input type="radio" name={`academy-${active.id}-${questionIndex}`} checked={currentAnswers[questionIndex] === optionIndex} onChange={() => chooseAnswer(questionIndex, optionIndex)} /><span>{option}</span></label>; })}</div>
                {checked[active.id] && <p className={`academy-explanation ${currentAnswers[questionIndex] === question.answer ? 'good' : 'bad'}`}>{currentAnswers[questionIndex] === question.answer ? locale.passed : locale.retry} {question.why}</p>}
              </fieldset>
            ))}
            <div className="academy-assessment-actions"><button type="button" className="workspace-button primary" disabled={!hasAllAnswers} onClick={() => setChecked((current) => ({ ...current, [active.id]: true }))}>{locale.check}</button><button type="button" className="workspace-button secondary" disabled={!checked[active.id] || !hasAllAnswers || !isCorrect} onClick={markComplete}>{locale.finish}</button>{completed.includes(active.id) && <span className="academy-completed-label">✓ {locale.done}</span>}</div>
            {attempted && <p className="academy-retry-note">{locale.retry}</p>}
            {passed && <p className="academy-pass-note">{locale.passed} {locale.finish}</p>}
          </section>
          <section className="academy-section academy-references">
            <h3>{locale.referencesTitle}</h3>
            <div>{locale.references.map((reference) => <a key={reference.label} href={reference.url} target="_blank" rel="noreferrer"><strong>{reference.label}</strong><span>{reference.purpose}</span></a>)}</div>
          </section>
          <p className="academy-note">{locale.note}</p>
        </article>
      </div>
    </section>
  );
}
