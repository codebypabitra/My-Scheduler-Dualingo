import { useState } from 'react';
import { Check, PencilSimple, Plus, Trash } from '@phosphor-icons/react';
import {
  ASSETS,
  formatReadableDate,
  getTodayKey,
  type TaskItem,
} from '../types';
import { SafeImage } from './UiPrimitives';

interface TasksViewProps {
  tasks: TaskItem[];
  onAddTask: () => void;
  onEditTask: (task: TaskItem) => void;
  onToggleTask: (task: TaskItem) => void;
  onDeleteTask: (taskId: string) => void;
}

type FilterKey = 'open' | 'exams' | 'done' | 'all';

export function TasksView({
  tasks,
  onAddTask,
  onEditTask,
  onToggleTask,
  onDeleteTask,
}: TasksViewProps) {
  const [filter, setFilter] = useState<FilterKey>('open');
  const today = getTodayKey();

  const openCount = tasks.filter((t) => !t.completed).length;
  const doneCount = tasks.filter((t) => t.completed).length;

  const filtered = tasks
    .filter((t) => {
      if (filter === 'open') return !t.completed;
      if (filter === 'done') return t.completed;
      if (filter === 'exams') return t.kind === 'exam' && !t.completed;
      return true;
    })
    .sort((a, b) => {
      if (a.completed !== b.completed) return a.completed ? 1 : -1;
      return a.dueDate.localeCompare(b.dueDate);
    });

  const tabs: { key: FilterKey; label: string }[] = [
    { key: 'open', label: 'To do' },
    { key: 'exams', label: 'Exams' },
    { key: 'done', label: 'Done' },
    { key: 'all', label: 'All' },
  ];

  return (
    <div className="px-4 pt-3 pb-6 space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white leading-tight">
            Tasks
          </h1>
          <p className="text-xs font-bold text-slate-500 dark:text-slate-400 tabular-nums">
            {openCount} remaining · {doneCount} finished
          </p>
        </div>
        <button
          type="button"
          onClick={onAddTask}
          className="btn-3d min-h-[44px] px-4 rounded-2xl bg-[#18A83B] border-b-[4px] border-[#138A30] text-white font-display font-bold text-sm flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
        >
          <Plus weight="bold" className="w-4 h-4" />
          New task
        </button>
      </div>

      {/* Segmented Filter Control */}
      <div className="grid grid-cols-4 gap-1 p-1 rounded-2xl bg-[#EEF2F6] dark:bg-[#161F2E]">
        {tabs.map((tab) => {
          const active = filter === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setFilter(tab.key)}
              className={`min-h-[38px] rounded-xl font-display font-bold text-xs transition-colors cursor-pointer whitespace-nowrap ${
                active
                  ? 'bg-white dark:bg-[#223047] text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {filtered.length === 0 ? (
        <div className="card-tactile p-6 text-center bg-[#F7F9FB] dark:bg-[#161F2E]">
          <SafeImage
            src={filter === 'open' && tasks.length > 0 ? ASSETS.mascotCelebrate : ASSETS.emptyFox}
            alt="Tasks empty state"
            className="w-24 h-24 mx-auto object-contain mix-blend-multiply dark:mix-blend-normal dark:rounded-2xl mb-2"
            fallbackLabel="0"
          />
          <p className="font-display font-bold text-lg text-slate-900 dark:text-white">
            {filter === 'done'
              ? 'No completed tasks yet'
              : filter === 'exams'
                ? 'No upcoming exams'
                : 'Nothing left here!'}
          </p>
          <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mt-1 mb-4">
            Add assignments, quizzes, lab reports, or daily study goals.
          </p>
          <button
            type="button"
            onClick={onAddTask}
            className="btn-3d min-h-[44px] px-5 rounded-2xl bg-[#0E9CE6] border-b-[4px] border-[#0A7BB8] text-white font-display font-bold text-sm cursor-pointer"
          >
            Add a task
          </button>
        </div>
      ) : (
        <div className="space-y-2.5">
          {filtered.map((task) => {
            const isOverdue = !task.completed && task.dueDate < today;
            return (
              <article
                key={task.id}
                className={`card-tactile p-3.5 transition-colors ${
                  task.completed
                    ? 'bg-[#F7F9FB] dark:bg-[#111926] opacity-80'
                    : 'bg-white dark:bg-[#161F2E]'
                }`}
              >
                <div className="flex items-start gap-3">
                  <button
                    type="button"
                    onClick={() => onToggleTask(task)}
                    aria-label={
                      task.completed ? `Mark ${task.title} incomplete` : `Complete ${task.title}`
                    }
                    className={`btn-3d w-10 h-10 rounded-xl flex items-center justify-center shrink-0 mt-0.5 cursor-pointer ${
                      task.completed
                        ? 'bg-[#18A83B] border-b-[3px] border-[#138A30] text-white'
                        : 'bg-[#F8FAFC] dark:bg-[#0E1624] border-2 border-[#CBD5E1] dark:border-slate-600 border-b-[3px] text-transparent hover:border-[#18A83B]'
                    }`}
                  >
                    <Check weight="bold" className="w-5 h-5" />
                  </button>

                  <div className="flex-1 min-w-0">
                    <h3
                      className={`font-display font-bold text-[15px] leading-snug ${
                        task.completed
                          ? 'line-through text-slate-400 dark:text-slate-500'
                          : 'text-slate-900 dark:text-white'
                      }`}
                    >
                      {task.title}
                    </h3>
                    <p
                      className={`text-xs font-bold mt-0.5 tabular-nums ${
                        isOverdue
                          ? 'text-[#BE123C] dark:text-[#FDA4AF]'
                          : 'text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      <span className="capitalize">{task.kind}</span>
                      {' · '}
                      <span>{isOverdue ? 'Overdue' : formatReadableDate(task.dueDate)}</span>
                      {task.subjectName ? ` · ${task.subjectName}` : ''}
                      {` · +${task.xpReward} XP`}
                    </p>
                    {task.notes && !task.completed && (
                      <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mt-1.5 leading-relaxed">
                        {task.notes}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-col gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => onEditTask(task)}
                      aria-label={`Edit ${task.title}`}
                      className="w-8 h-8 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-700 dark:hover:text-slate-200 flex items-center justify-center cursor-pointer"
                    >
                      <PencilSimple weight="duotone" className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteTask(task.id)}
                      aria-label={`Delete ${task.title}`}
                      className="w-8 h-8 rounded-lg text-slate-400 hover:bg-[#FFF1F2] dark:hover:bg-[#3B1520] hover:text-[#BE123C] dark:hover:text-[#FDA4AF] flex items-center justify-center cursor-pointer"
                    >
                      <Trash weight="duotone" className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
