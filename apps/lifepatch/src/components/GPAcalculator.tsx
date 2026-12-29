import { useState } from 'react';
import { Plus, Trash2, RotateCcw } from 'lucide-react';

const GRADE_OPTIONS = [
  { label: 'A+', value: 4.0 },
  { label: 'A',  value: 4.0 },
  { label: 'A-', value: 3.7 },
  { label: 'B+', value: 3.3 },
  { label: 'B',  value: 3.0 },
  { label: 'B-', value: 2.7 },
  { label: 'C+', value: 2.3 },
  { label: 'C',  value: 2.0 },
  { label: 'C-', value: 1.7 },
  { label: 'D+', value: 1.3 },
  { label: 'D',  value: 1.0 },
  { label: 'D-', value: 0.7 },
  { label: 'F',  value: 0.0 },
];

interface Course {
  id: number;
  name: string;
  grade: string;
  credits: number;
}

let nextId = 1;

function createCourse(): Course {
  return { id: nextId++, name: '', grade: 'A', credits: 3 };
}

function getGradeValue(grade: string): number {
  return GRADE_OPTIONS.find(g => g.label === grade)?.value ?? 0;
}

function GPARow({ course, onChange, onRemove }: {
  course: Course;
  onChange: (c: Course) => void;
  onRemove: () => void;
}) {
  return (
    <div className="flex items-center gap-2">
      <input
        className="flex-1 min-w-0 rounded-md border border-border bg-background px-3 py-2 text-sm"
        placeholder="Course name"
        value={course.name}
        onChange={e => onChange({ ...course, name: e.target.value })}
      />
      <select
        className="rounded-md border border-border bg-background px-2 py-2 text-sm w-20"
        value={course.grade}
        onChange={e => onChange({ ...course, grade: e.target.value })}
      >
        {GRADE_OPTIONS.map(g => (
          <option key={g.label} value={g.label}>{g.label}</option>
        ))}
      </select>
      <input
        type="number"
        min={0}
        max={12}
        className="rounded-md border border-border bg-background px-2 py-2 text-sm w-20 text-center"
        value={course.credits}
        onChange={e => onChange({ ...course, credits: Number(e.target.value) || 0 })}
      />
      <button onClick={onRemove} className="p-1.5 rounded-md hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors">
        <Trash2 size={16} />
      </button>
    </div>
  );
}

export default function GPAcalculator() {
  const [courses, setCourses] = useState<Course[]>(() => [createCourse(), createCourse(), createCourse()]);

  const updateCourse = (id: number, updated: Course) => {
    setCourses(prev => prev.map(c => c.id === id ? updated : c));
  };

  const removeCourse = (id: number) => {
    setCourses(prev => prev.filter(c => c.id !== id));
  };

  const totalCredits = courses.reduce((s, c) => s + c.credits, 0);
  const totalPoints = courses.reduce((s, c) => s + getGradeValue(c.grade) * c.credits, 0);
  const gpa = totalCredits > 0 ? totalPoints / totalCredits : 0;

  const gpaColor = gpa >= 3.5 ? 'text-emerald-500' : gpa >= 2.5 ? 'text-amber-500' : 'text-red-500';

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-border bg-card p-6 text-center">
        <p className="text-sm text-muted-foreground mb-1">Your GPA</p>
        <p className={`text-5xl font-bold tabular-nums ${gpaColor}`}>{gpa.toFixed(2)}</p>
        <p className="text-xs text-muted-foreground mt-2">{totalCredits} credit{totalCredits !== 1 ? 's' : ''} total</p>
      </div>

      <div className="space-y-2">
        <div className="flex items-center gap-2 text-xs text-muted-foreground px-1">
          <span className="flex-1">Course</span>
          <span className="w-20 text-center">Grade</span>
          <span className="w-20 text-center">Credits</span>
          <span className="w-8" />
        </div>
        {courses.map(c => (
          <GPARow key={c.id} course={c} onChange={u => updateCourse(c.id, u)} onRemove={() => removeCourse(c.id)} />
        ))}
      </div>

      <div className="flex gap-2">
        <button
          onClick={() => setCourses(prev => [...prev, createCourse()])}
          className="flex-1 flex items-center justify-center gap-2 rounded-md border border-border px-3 py-2 text-sm hover:bg-accent transition-colors"
        >
          <Plus size={16} /> Add Course
        </button>
        <button
          onClick={() => { nextId = 1; setCourses([createCourse(), createCourse(), createCourse()]); }}
          className="flex items-center gap-2 rounded-md border border-border px-3 py-2 text-sm hover:bg-accent transition-colors text-muted-foreground"
        >
          <RotateCcw size={16} /> Reset
        </button>
      </div>
    </div>
  );
}
