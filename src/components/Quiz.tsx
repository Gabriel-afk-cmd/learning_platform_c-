import { useState } from 'react';
import type { Question } from '../lib/scenes';
import { solveQuiz } from '../lib/progress';
import { tellPet } from '../lib/pet';
import { beep } from '../lib/sound';
import { setProgress, useProgress } from '../lib/store';

/** Die richtige Antwort steht in den Dateien zuoberst. Hier wird sie verschoben, immer gleich pro Frage. */
function arrange(q: Question, index: number) {
  if (q.fixed) return q.options;
  const shift = (q.q.length + index) % q.options.length;
  return [...q.options.slice(shift), ...q.options.slice(0, shift)];
}

/** Mit `taskId` zählt das Ergebnis für die Aufgabe, ohne ist es eine freie Übung. */
export default function Quiz({ questions, taskId }: { questions: Question[]; taskId?: string }) {
  const progress = useProgress();
  const [tried, setTried] = useState<Record<number, number[]>>({});
  const [again, setAgain] = useState(false);
  const saved = taskId ? progress.quiz[taskId]?.solved === true : false;

  const options = questions.map(arrange);
  const right = (n: number) => (tried[n] ?? []).some((o) => options[n][o].ok);
  const solvedCount = questions.filter((_, n) => right(n)).length;

  function answer(n: number, o: number) {
    if (right(n)) return;
    const next = { ...tried, [n]: [...(tried[n] ?? []), o] };
    setTried(next);
    const ok = options[n][o].ok === true;
    beep(ok ? [660, 880] : [220, 180]);
    tellPet(ok ? 'right' : 'wrong');
    const all = questions.every((_, k) => (next[k] ?? []).some((x) => options[k][x].ok));
    if (all && taskId) {
      const firstTry = questions.every((_, k) => next[k].length === 1);
      setProgress((p) => solveQuiz(p, taskId, firstTry, new Date()));
    }
  }

  if (saved && !again && solvedCount === 0) {
    return (
      <div className="quiz-done">
        <p><b>Test gelöst.</b> {progress.quiz[taskId!].firstTry && 'Alles beim ersten Versuch richtig.'}</p>
        <button type="button" className="btn quiet" onClick={() => setAgain(true)}>Nochmals üben</button>
      </div>
    );
  }

  return (
    <div className="quiz">
      {questions.map((q, n) => {
        const picks = tried[n] ?? [];
        const last = picks.at(-1);
        return (
          <fieldset key={n}>
            <legend dangerouslySetInnerHTML={{ __html: q.q }} />
            <div className="answers">
              {options[n].map((o, k) => {
                const picked = picks.includes(k);
                const state = picked ? (o.ok ? 'ok' : 'no') : '';
                return (
                  <button key={k} type="button" className={`answer ${state}`} aria-disabled={picked || right(n)} onClick={() => !picked && answer(n, k)}>
                    <span dangerouslySetInnerHTML={{ __html: o.t }} />
                    {picked && <em>{o.ok ? 'Richtig' : 'Falsch'}</em>}
                  </button>
                );
              })}
            </div>
            <p className={`why ${last === undefined ? '' : options[n][last].ok ? 'ok' : 'no'}`} role="status">
              {last !== undefined && <span dangerouslySetInnerHTML={{ __html: options[n][last].why }} />}
              {last !== undefined && !options[n][last].ok && ' Versuch es nochmals.'}
            </p>
          </fieldset>
        );
      })}
      {!taskId && solvedCount === questions.length && (
        <div className="quiz-done">
          <p><b>Geschafft!</b> {questions.filter((_, n) => tried[n]?.length === 1).length} von {questions.length} beim ersten Versuch richtig.</p>
          <button type="button" className="btn quiet" onClick={() => setTried({})}>Nochmals üben</button>
        </div>
      )}
    </div>
  );
}
