import { useEffect, useRef, useState } from 'react';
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
  const [completingIds, setCompletingIds] = useState<Set<string>>(() => new Set());
  const [collapsingIds, setCollapsingIds] = useState<Set<string>>(() => new Set());
  const timersRef = useRef<Map<string, number[]>>(new Map());
  const today = getTodayKey();

  useEffect(() => {
    const timersMap = timersRef.current;
    return () => {
      timersMap.forEach((ids) => ids.forEach((id) => window.clearTimeout(id)));
      timersMap.clear();
    };
  }, []);

  const handleAnimatedToggle = (task: TaskItem) => {
    // Allow cancelling an in-progress completion animation on second tap
    const existing = timersRef.current.get(task.id);
    if (existing) {
      existing.forEach((id) => window.clearTimeout(id));
      timersRef.current.delete(task.id);
      setCompletingIds((prev) => {
        const next = new Set(prev);
        next.delete(task.id);
        return next;
      });
      setCollapsingIds((prev) => {
        const next = new Set(prev);
        next.delete(task.id);
        return next;
      });
      return;
    }

    // Play full check-pop -> highlight -> slide & collapse animation when completing
    // on filters where the item will move out of view
    const willExit =
      (!task.completed && (filter === 'open' || filter === 'exams')) ||
      (task.completed && filter === 'done');

    if (!willExit) {
      onToggleTask(task);
      return;
    }

    if (!task.completed) {
      setCompletingIds((prev) => new Set(prev).add(task.id));
      const tCollapse = window.setTimeout(() => {
        setCollapsingIds((prev) => new Set(prev).add(task.id));
      }, 340);
      const tCommit = window.setTimeout(() => {
        timersRef.current.delete(task.id);
        onToggleTask(task);
        setCompletingIds((prev) => {
          const next = new Set(prev);
          next.delete(task.id);
          return next;
        });
        setCollapsingIds((prev) => {
          const next = new Set(prev);
          next.delete(task.id);
          return next;
        });
      }, 640);
      timersRef.current.set(task.id, [tCollapse, tCommit]);
      return;
    }

    // Restoring from Done filter
    setCollapsingIds((prev) => new Set(prev).add(task.id));
    const tCommit = window.setTimeout(() => {
      timersRef.current.delete(task.id);
      onToggleTask(task);
      setCollapsingIds((prev) => {
        const next = new Set(prev);
        next.delete(task.id);
        return next;
      });
    }, 280);
    timersRef.current.set(task.id, [tCommit]);
  };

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
    <div className="pb-6">
      {/* Realistic Sticky Elevated Top App Bar + Segmented Tabs */}
      <header className="sticky top-0 z-30 px-4 pt-3 pb-3 bg-white/95 dark:bg-[#0F1724]/95 backdrop-blur-xl shadow-[0_1px_0_rgba(15,23,42,0.06)] dark:shadow-[0_1px_0_rgba(255,255,255,0.06)] space-y-3">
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
            className="btn-3d min-h-[42px] px-4 rounded-2xl bg-[#18A83B] border-b-[4px] border-[#138A30] text-white font-display font-bold text-sm flex items-center gap-1.5 cursor-pointer whitespace-nowrap shadow-[0_4px_12px_rgba(24,168,59,0.2)]"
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
                className={`min-h-[36px] rounded-xl font-display font-bold text-xs transition-all cursor-pointer whitespace-nowrap ${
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
      </header>

      <div className="px-4 pt-4">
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
          <div>
            {filtered.map((task) => {
              const isCompleting = completingIds.has(task.id);
              const isCollapsing = collapsingIds.has(task.id);
              const checkedVisual = task.completed || isCompleting;
              const isOverdue = !checkedVisual && task.dueDate < today;

              return (
                <div
                  key={task.id}
                  className={`grid transition-all duration-300 ease-out ${
                    isCollapsing
                      ? 'grid-rows-[0fr] opacity-0 mb-0'
                      : 'grid-rows-[1fr] opacity-100 mb-2.5'
                  }`}
                >
                  <div className="overflow-hidden">
                    <article
                      className={`card-tactile p-3.5 transition-all duration-300 ${
                        isCompleting
                          ? 'bg-[#ECFDF0] dark:bg-[#10301C] border-[#B6EBC3] dark:border-[#1E5631]'
                          : task.completed
                            ? 'bg-[#F7F9FB] dark:bg-[#111926] opacity-80'
                            : 'bg-white dark:bg-[#161F2E]'
                      } ${isCollapsing ? 'translate-x-5 scale-[0.97]' : 'translate-x-0 scale-100'}`}
                    >
                      <div className="flex items-start gap-3">
                        <button
                          type="button"
                          onClick={() => handleAnimatedToggle(task)}
                          aria-label={
                            checkedVisual ? `Mark ${task.title} incomplete` : `Complete ${task.title}`
                          }
                          className="relative w-10 h-10 shrink-0 mt-0.5 flex items-center justify-center cursor-pointer"
                        >
                          {isCompleting && (
                            <span
                              aria-hidden="true"
                              className="absolute inset-0 rounded-xl bg-[#18A83B]/40 animate-check-ring"
                            />
                          )}
                          <span
                            className={`btn-3d relative w-10 h-10 rounded-xl flex items-center justify-center transition-colors duration-200 ${
                              checkedVisual
                                ? `bg-[#18A83B] border-b-[3px] border-[#138A30] text-white ${
                                    isCompleting ? 'animate-check-pop' : ''
                                  }`
                                : 'bg-[#F8FAFC] dark:bg-[#0E1624] border-2 border-[#CBD5E1] dark:border-slate-600 border-b-[3px] text-transparent hover:border-[#18A83B]'
                            }`}
                          >
                            <Check weight="bold" className="w-5 h-5" />
                          </span>
                        </button>

                        <div className="flex-1 min-w-0">
                          <h3
                            className={`font-display font-bold text-[15px] leading-snug transition-colors duration-200 ${
                              isCompleting
                                ? 'line-through text-[#127D2C] dark:text-[#5BE07E]'
                                : task.completed
                                  ? 'line-through text-slate-400 dark:text-slate-500'
                                  : 'text-slate-900 dark:text-white'
                            }`}
                          >
                            {task.title}
                          </h3>
                          <p
                            className={`text-xs font-bold mt-0.5 tabular-nums transition-colors ${
                              isCompleting
                                ? 'text-[#127D2C] dark:text-[#5BE07E]'
                                : isOverdue
                                  ? 'text-[#BE123C] dark:text-[#FDA4AF]'
                                  : 'text-slate-500 dark:text-slate-400'
                            }`}
                          >
                            {isCompleting ? (
                              'Completed!'
                            ) : (
                              <>
                                <span className="capitalize">{task.kind}</span>
                                {' · '}
                                <span>{isOverdue ? 'Overdue' : formatReadableDate(task.dueDate)}</span>
                                {task.subjectName ? ` · ${task.subjectName}` : ''}
                              </>
                            )}
                          </p>
                          {task.notes && !checkedVisual && (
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
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
