import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { quizQuestions, type Level, type QuizQuestion } from '@/lib/sensora-quiz';
import { quizResult, shuffle } from '@/lib/sensora-stats.mjs';

type Selection = Level | 'all';
type SessionQuestion = QuizQuestion & { order: number[] };
type Answer = { question: SessionQuestion; selected: number; correct: boolean };
const levels: {id:Selection; name:string}[] = [{id:'easy',name:'Легкий'},{id:'medium',name:'Середній'},{id:'hard',name:'Складний'},{id:'all',name:'Усі рівні'}];
export function SensoraQuizPanel() {
  const [level,setLevel] = useState<Selection>('all');
  const [session,setSession] = useState<SessionQuestion[]>([]);
  const [answers,setAnswers] = useState<Answer[]>([]);
  const [index,setIndex] = useState(0);
  const [review,setReview] = useState(false);
  const q = session[index];
  const answer = answers[index];
  const result = quizResult(answers);
  function start() {
    const pool = quizQuestions.filter(q=>level==='all'||q.level===level);
    setSession(shuffle(pool).map(q=>({...q,order:shuffle(q.options.map((_,i)=>i))})));
    setAnswers([]); setIndex(0); setReview(false);
  }
  function choose(selected:number) {
    if (!q || answer) return;
    setAnswers(old=>old.length!==index?old:[...old,{question:q,selected,correct:selected===q.correct}]);
  }
  function reset(){setSession([]);setAnswers([]);setIndex(0);setReview(false);}
  return <div className="mx-auto max-w-2xl rounded-3xl border border-border bg-background/80 p-5 sm:p-8">
    {!session.length ? <div className="space-y-5">
      <h2 className="font-display text-2xl font-bold">Обери рівень складності</h2>
      <p className="text-sm text-muted-foreground">Одна правильна відповідь — один бал. Порядок запитань та відповідей випадковий.</p>
      <div className="grid gap-3 sm:grid-cols-2">{levels.map(l=><button type="button" key={l.id} aria-pressed={level===l.id} onClick={()=>setLevel(l.id)} className={`rounded-2xl border p-4 text-left ${level===l.id?'border-primary bg-primary/10':'border-border hover:border-primary'}`}><strong>{l.name}</strong><span className="mt-1 block text-sm text-muted-foreground">{quizQuestions.filter(q=>l.id==='all'||q.level===l.id).length} запитань</span></button>)}</div>
      <Button onClick={start}>Почати тренажер</Button>
    </div> : q ? <div className="space-y-4">
      <div className="flex flex-wrap justify-between gap-2 text-sm text-muted-foreground"><span>Питання {index+1} з {session.length}</span><span>Балів: {result.correct}</span></div>
      <div role="progressbar" aria-label="Прогрес тренажера" aria-valuemin={0} aria-valuemax={session.length} aria-valuenow={answers.length} className="h-2 overflow-hidden rounded-full bg-muted"><div className="h-full rounded-full bg-primary transition-all" style={{width:`${answers.length/session.length*100}%`}} /></div>
      <p className="text-xs font-semibold text-primary">{q.topic}</p><h2 className="text-xl font-bold">{q.q}</h2>
      <div className="space-y-2">{q.order.map(i=><button type="button" key={i} disabled={!!answer} onClick={()=>choose(i)} className={`block w-full rounded-xl border p-3 text-left text-sm ${answer&&i===q.correct?'border-emerald-500 bg-emerald-500/10':answer?.selected===i?'border-red-500 bg-red-500/10':'border-border hover:border-primary'}`}>{q.options[i]}</button>)}</div>
      {answer && <><p role="status" className="rounded-xl bg-muted p-3 text-sm"><strong>{answer.correct?'Правильно!':'Не зовсім.'}</strong> {q.why}</p><Button onClick={()=>setIndex(i=>i+1)}>{index+1===session.length?'Показати результат':'Далі'}</Button></>}
      <Button variant="ghost" onClick={reset}>Почати заново</Button>
    </div> : <div className="space-y-5">
      <h2 className="font-display text-2xl font-bold">Результат тренажера</h2>
      <div className="text-center"><p className="font-display text-5xl font-bold text-primary">{result.percent}%</p><p className="mt-2">Правильних відповідей: {result.correct} з {result.total}</p><p className="text-sm text-muted-foreground">Помилок: {result.total-result.correct}</p></div>
      <p className="text-sm">{result.percent>=80?'Чудовий результат у цьому наборі запитань.':result.percent>=50?'Є хороша основа. Переглянь пояснення до помилок.':'Варто повторити основні принципи перевірки джерел і доказів.'} Це результат тесту, а не повна оцінка критичного мислення.</p>
      <div className="space-y-2">{Array.from(new Set(session.map(q=>q.topic))).map(topic=>{const s=quizResult(answers.filter(a=>a.question.topic===topic));return <div key={topic} className="flex justify-between gap-2 text-sm"><span>{topic}</span><span>{s.correct}/{s.total}</span></div>;})}</div>
      <div className="flex flex-wrap gap-2"><Button onClick={reset}>Нове проходження</Button><Button variant="outline" onClick={()=>setReview(v=>!v)}>{review?'Приховати розбір':'Розібрати відповіді'}</Button></div>
      {review && <div className="space-y-3">{answers.map(a=><div key={a.question.id} className="rounded-xl border border-border p-3 text-sm"><p className="font-semibold">{a.question.q}</p><p className={a.correct?'text-emerald-600 dark:text-emerald-400':'text-destructive'}>{a.correct?'Правильно':'Помилка'}: {a.question.options[a.selected]}</p>{!a.correct&&<p>Правильна відповідь: {a.question.options[a.question.correct]}</p>}<p className="mt-1 text-muted-foreground">{a.question.why}</p></div>)}</div>}
    </div>}
  </div>;
}
