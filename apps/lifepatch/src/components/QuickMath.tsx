import { useState } from 'react';

const OPS = ['+','-','×','÷'] as const;

export default function QuickMath() {
  const [difficulty, setDifficulty] = useState<'easy'|'medium'|'hard'>('easy');
  const [score, setScore] = useState({ correct: 0, total: 0 });
  const [answer, setAnswer] = useState('');
  const [feedback, setFeedback] = useState<string|null>(null);
  const [problem, setProblem] = useState(() => genProblem('easy'));

  function genProblem(diff: string) {
    const op = OPS[Math.floor(Math.random() * (diff === 'easy' ? 2 : 4))];
    const max = diff === 'easy' ? 20 : diff === 'medium' ? 100 : 500;
    let a = Math.floor(Math.random() * max) + 1;
    let b = Math.floor(Math.random() * (diff === 'easy' ? 10 : max / 2)) + 1;
    if (op === '÷') { b = Math.floor(Math.random() * 12) + 1; a = b * (Math.floor(Math.random() * 12) + 1); }
    let result: number;
    if (op === '+') result = a + b;
    else if (op === '-') result = a - b;
    else if (op === '×') result = a * b;
    else result = a / b;
    return { a, b, op, result };
  }

  const check = () => {
    const correct = parseFloat(answer) === problem.result;
    setFeedback(correct ? '✓ Correct!' : `✗ Answer: ${problem.result}`);
    setScore(s => ({ correct: s.correct + (correct ? 1 : 0), total: s.total + 1 }));
    setTimeout(() => { setProblem(genProblem(difficulty)); setAnswer(''); setFeedback(null); }, 1200);
  };

  return (
    <div className="space-y-5">
      <div className="flex gap-1.5">
        {(['easy','medium','hard'] as const).map(d => (
          <button key={d} onClick={() => { setDifficulty(d); setProblem(genProblem(d)); setScore({ correct: 0, total: 0 }); }}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium border capitalize transition ${d === difficulty ? 'border-primary bg-primary/10 text-primary' : 'border-border text-muted-foreground'}`}>{d}</button>
        ))}
        <span className="ml-auto text-sm font-mono text-muted-foreground">{score.correct}/{score.total}</span>
      </div>
      <div className="text-center py-8">
        <p className="text-4xl font-black font-mono">{problem.a} {problem.op} {problem.b} = ?</p>
        {feedback && <p className={`text-lg font-bold mt-3 ${feedback.startsWith('✓') ? 'text-green-500' : 'text-destructive'}`}>{feedback}</p>}
      </div>
      <div className="flex gap-2 max-w-xs mx-auto">
        <input type="number" value={answer} onChange={e => setAnswer(e.target.value)} onKeyDown={e => e.key === 'Enter' && check()}
          className="flex-1 rounded-lg border border-border bg-background px-4 py-3 text-center text-lg font-mono focus:outline-none focus:ring-2 focus:ring-primary/30" autoFocus />
        <button onClick={check} disabled={!answer} className="px-5 py-3 rounded-lg bg-primary text-primary-foreground font-bold hover:brightness-110 transition disabled:opacity-40">Check</button>
      </div>
    </div>
  );
}
