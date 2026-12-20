import { type User } from 'firebase/auth';
import {
  AlertCircle,
  Calendar,
  Check,
  CheckCircle2,
  Circle,
  FolderPlus,
  ListChecks,
  Loader2,
  LogOut,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Trash2,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  clearCompletedTasks,
  createTask,
  createTaskList,
  deleteTask,
  deleteTaskList,
  formatDueDate,
  GoogleTasksApiError,
  listTaskLists,
  listTasks,
  toDateInputValue,
  updateTask,
  type GoogleTask,
  type GoogleTaskList,
} from '../lib/googleTasksApi';
import { GoogleSignInButton } from './GoogleSignInButton';
import { Modal } from './Modal';

type StatusFilter = 'ALL' | 'ACTIVE' | 'COMPLETED';

interface ConfirmActionState {
  title: string;
  description: string;
  details?: string[];
  confirmLabel: string;
  danger?: boolean;
  onConfirm: () => Promise<void>;
}

interface GoogleTasksViewProps {
  googleUser: User | null;
  accessToken: string | null;
  isCheckingAuth: boolean;
  needsAuth: boolean;
  isSigningIn: boolean;
  authNotice: string | null;
  onSignIn: () => void;
  onSignOut: () => void;
  onAuthExpired: (message: string) => void;
  onNotify: (text: string, tone?: 'ok' | 'warn' | 'bad' | 'info') => void;
}

export function GoogleTasksView({
  googleUser,
  accessToken,
  isCheckingAuth,
  needsAuth,
  isSigningIn,
  authNotice,
  onSignIn,
  onSignOut,
  onAuthExpired,
  onNotify,
}: GoogleTasksViewProps) {
  const [lists, setLists] = useState<GoogleTaskList[]>([]);
  const [selectedListId, setSelectedListId] = useState<string | null>(null);
  const [tasks, setTasks] = useState<GoogleTask[]>([]);

  const [loadingLists, setLoadingLists] = useState(false);
  const [loadingTasks, setLoadingTasks] = useState(false);
  const [mutating, setMutating] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [statusFilter, setStatusFilter] = useState<StatusFilter>('ALL');
  const [query, setQuery] = useState('');

  const [newListOpen, setNewListOpen] = useState(false);
  const [newListTitle, setNewListTitle] = useState('');

  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<GoogleTask | null>(null);
  const [taskTitle, setTaskTitle] = useState('');
  const [taskNotes, setTaskNotes] = useState('');
  const [taskDue, setTaskDue] = useState('');

  const [confirmAction, setConfirmAction] = useState<ConfirmActionState | null>(null);

  const handleApiError = useCallback(
    (err: unknown, fallback: string) => {
      if (err instanceof GoogleTasksApiError && err.status === 401) {
        onAuthExpired('Your Google Tasks session expired. Please sign in again.');
        return;
      }
      const message = err instanceof Error ? err.message : fallback;
      setErrorMsg(message);
      onNotify(message, 'bad');
    },
    [onAuthExpired, onNotify],
  );

  const fetchTaskLists = useCallback(
    async (token: string, preferredListId?: string | null) => {
      setLoadingLists(true);
      setErrorMsg(null);
      try {
        const fetched = await listTaskLists(token);
        setLists(fetched);
        if (fetched.length === 0) {
          setSelectedListId(null);
          setTasks([]);
          return;
        }
        setSelectedListId((prev) => {
          if (preferredListId && fetched.some((l) => l.id === preferredListId)) {
            return preferredListId;
          }
          if (prev && fetched.some((l) => l.id === prev)) {
            return prev;
          }
          return fetched[0].id;
        });
      } catch (err) {
        handleApiError(err, 'Failed to load Google Task lists.');
      } finally {
        setLoadingLists(false);
      }
    },
    [handleApiError],
  );

  const fetchTasksForList = useCallback(
    async (token: string, listId: string) => {
      setLoadingTasks(true);
      setErrorMsg(null);
      try {
        const fetched = await listTasks(token, listId);
        setTasks(fetched.filter((t) => !t.deleted));
      } catch (err) {
        handleApiError(err, 'Failed to load tasks from Google Tasks.');
      } finally {
        setLoadingTasks(false);
      }
    },
    [handleApiError],
  );

  useEffect(() => {
    if (!accessToken || needsAuth) {
      setLists([]);
      setSelectedListId(null);
      setTasks([]);
      setErrorMsg(null);
      return;
    }
    void fetchTaskLists(accessToken);
  }, [accessToken, needsAuth, fetchTaskLists]);

  useEffect(() => {
    if (!accessToken || needsAuth || !selectedListId) return;
    void fetchTasksForList(accessToken, selectedListId);
  }, [accessToken, needsAuth, selectedListId, fetchTasksForList]);

  const selectedList = useMemo(
    () => lists.find((l) => l.id === selectedListId) || null,
    [lists, selectedListId],
  );

  const counts = useMemo(() => {
    let completed = 0;
    let active = 0;
    for (const task of tasks) {
      if (task.status === 'completed') completed += 1;
      else active += 1;
    }
    return { total: tasks.length, active, completed };
  }, [tasks]);

  const filteredTasks = useMemo(() => {
    const q = query.trim().toLowerCase();
    return tasks.filter((t) => {
      if (statusFilter === 'ACTIVE' && t.status === 'completed') return false;
      if (statusFilter === 'COMPLETED' && t.status !== 'completed') return false;
      if (!q) return true;
      return (
        (t.title || '').toLowerCase().includes(q) ||
        (t.notes || '').toLowerCase().includes(q)
      );
    });
  }, [tasks, statusFilter, query]);

  const handleRefresh = () => {
    if (!accessToken) return;
    if (selectedListId) {
      void fetchTaskLists(accessToken, selectedListId);
      void fetchTasksForList(accessToken, selectedListId);
    } else {
      void fetchTaskLists(accessToken);
    }
  };

  const handleCreateList = async (e: FormEvent) => {
    e.preventDefault();
    if (!accessToken || !newListTitle.trim()) return;
    setMutating(true);
    setErrorMsg(null);
    try {
      const created = await createTaskList(accessToken, newListTitle.trim());
      setLists((prev) => [...prev, created]);
      setSelectedListId(created.id);
      setNewListTitle('');
      setNewListOpen(false);
      onNotify(`Created list "${created.title}".`, 'ok');
    } catch (err) {
      handleApiError(err, 'Failed to create task list.');
    } finally {
      setMutating(false);
    }
  };

  const openCreateTask = () => {
    setEditingTask(null);
    setTaskTitle('');
    setTaskNotes('');
    setTaskDue('');
    setTaskModalOpen(true);
  };

  const openEditTask = (task: GoogleTask) => {
    setEditingTask(task);
    setTaskTitle(task.title || '');
    setTaskNotes(task.notes || '');
    setTaskDue(toDateInputValue(task.due));
    setTaskModalOpen(true);
  };

  const handleTaskFormSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!accessToken || !selectedListId || !taskTitle.trim()) return;

    const trimmedTitle = taskTitle.trim();
    const trimmedNotes = taskNotes.trim();

    if (!editingTask) {
      setMutating(true);
      setErrorMsg(null);
      try {
        await createTask(accessToken, selectedListId, {
          title: trimmedTitle,
          notes: trimmedNotes,
          due: taskDue || undefined,
        });
        setTaskModalOpen(false);
        setTaskTitle('');
        setTaskNotes('');
        setTaskDue('');
        await fetchTasksForList(accessToken, selectedListId);
        onNotify(`Added "${trimmedTitle}" to Google Tasks.`, 'ok');
      } catch (err) {
        handleApiError(err, 'Failed to create task.');
      } finally {
        setMutating(false);
      }
      return;
    }

    const details: string[] = [`Title: ${trimmedTitle}`];
    if (trimmedNotes) details.push(`Notes: ${trimmedNotes}`);
    else if (editingTask.notes) details.push('Notes: (cleared)');
    if (taskDue) details.push(`Due date: ${taskDue}`);
    else if (editingTask.due) details.push('Due date: (removed)');

    setConfirmAction({
      title: 'Update Google Task?',
      description: `Apply these changes to "${editingTask.title}" in your Google Tasks list "${selectedList?.title || 'Tasks'}"?`,
      details,
      confirmLabel: 'Confirm Update',
      onConfirm: async () => {
        await updateTask(accessToken, selectedListId, editingTask.id, {
          title: trimmedTitle,
          notes: trimmedNotes,
          due: taskDue || '',
        });
        setTaskModalOpen(false);
        setEditingTask(null);
        await fetchTasksForList(accessToken, selectedListId);
        onNotify(`Updated "${trimmedTitle}".`, 'ok');
      },
    });
  };

  const requestToggleStatus = (task: GoogleTask) => {
    if (!accessToken || !selectedListId) return;
    const nextStatus = task.status === 'completed' ? 'needsAction' : 'completed';
    const actionText =
      nextStatus === 'completed' ? 'mark this task as completed' : 'reopen this task';
    setConfirmAction({
      title: nextStatus === 'completed' ? 'Complete Task?' : 'Reopen Task?',
      description: `Are you sure you want to ${actionText} in Google Tasks?`,
      details: [`Task: ${task.title}`, `List: ${selectedList?.title || 'Tasks'}`],
      confirmLabel: nextStatus === 'completed' ? 'Mark Completed' : 'Reopen Task',
      onConfirm: async () => {
        await updateTask(accessToken, selectedListId, task.id, {
          status: nextStatus,
        });
        await fetchTasksForList(accessToken, selectedListId);
        onNotify(
          nextStatus === 'completed'
            ? `Marked "${task.title}" completed.`
            : `Reopened "${task.title}".`,
          'ok',
        );
      },
    });
  };

  const requestDeleteTask = (task: GoogleTask) => {
    if (!accessToken || !selectedListId) return;
    setConfirmAction({
      title: 'Delete Google Task?',
      description:
        'This task will be permanently deleted from your Google Tasks account and cannot be undone.',
      details: [`Task: ${task.title}`, `List: ${selectedList?.title || 'Tasks'}`],
      confirmLabel: 'Delete Task',
      danger: true,
      onConfirm: async () => {
        await deleteTask(accessToken, selectedListId, task.id);
        await fetchTasksForList(accessToken, selectedListId);
        onNotify(`Deleted "${task.title}".`, 'info');
      },
    });
  };

  const requestDeleteList = () => {
    if (!accessToken || !selectedList) return;
    setConfirmAction({
      title: 'Delete Task List?',
      description: `Permanently delete "${selectedList.title}" and all ${counts.total} task(s) inside it from Google Tasks? This action cannot be undone.`,
      details: [`List: ${selectedList.title}`, `Tasks affected: ${counts.total}`],
      confirmLabel: 'Delete List',
      danger: true,
      onConfirm: async () => {
        const deletedId = selectedList.id;
        await deleteTaskList(accessToken, deletedId);
        await fetchTaskLists(accessToken);
        onNotify(`Deleted list "${selectedList.title}".`, 'info');
      },
    });
  };

  const requestClearCompleted = () => {
    if (!accessToken || !selectedList || counts.completed === 0) return;
    const completedTitles = tasks
      .filter((t) => t.status === 'completed')
      .slice(0, 4)
      .map((t) => t.title || 'Untitled task');
    if (counts.completed > 4) {
      completedTitles.push(`...and ${counts.completed - 4} more`);
    }
    setConfirmAction({
      title: 'Clear Completed Tasks?',
      description: `Hide and clear ${counts.completed} completed task(s) from "${selectedList.title}"?`,
      details: completedTitles,
      confirmLabel: `Clear ${counts.completed} Completed`,
      danger: true,
      onConfirm: async () => {
        await clearCompletedTasks(accessToken, selectedList.id);
        await fetchTasksForList(accessToken, selectedList.id);
        onNotify(`Cleared ${counts.completed} completed task(s).`, 'ok');
      },
    });
  };

  const runConfirmedAction = async () => {
    if (!confirmAction) return;
    const action = confirmAction;
    setMutating(true);
    setErrorMsg(null);
    try {
      await action.onConfirm();
      setConfirmAction(null);
    } catch (err) {
      setConfirmAction(null);
      handleApiError(err, 'Google Tasks update failed.');
    } finally {
      setMutating(false);
    }
  };

  if (isCheckingAuth) {
    return (
      <div className="max-w-lg mx-auto mt-12 surface-panel rounded-3xl p-10 text-center space-y-3">
        <Loader2 className="w-8 h-8 text-[var(--color-gold)] animate-spin mx-auto" />
        <p className="text-sm text-[var(--color-ink-muted)]">
          Checking Google Tasks connection...
        </p>
      </div>
    );
  }

  if (needsAuth || !accessToken) {
    return (
      <div className="max-w-2xl mx-auto mt-6 sm:mt-10 surface-gold-border rounded-3xl p-6 sm:p-10 space-y-6 text-center">
        <div className="w-14 h-14 rounded-2xl bg-[var(--color-gold)]/12 border border-[var(--color-line)] flex items-center justify-center mx-auto">
          <ListChecks className="w-7 h-7 text-[var(--color-gold)]" />
        </div>

        <div className="space-y-2.5">
          <h1 className="text-2xl sm:text-3xl font-bold text-[var(--color-ink)]">
            Connect Google Tasks
          </h1>
          <p className="text-sm sm:text-base text-[var(--color-ink-muted)] max-w-lg mx-auto leading-relaxed">
            Sign in with your Google account to view, create, edit, complete, and organize
            your live Google Tasks lists right inside TrustEarn 3D Pro.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-left max-w-xl mx-auto">
          <div className="rounded-xl bg-[var(--color-surface-input)] border border-[var(--color-line-subtle)] p-3.5">
            <div className="text-xs font-semibold text-[var(--color-gold)]">Live Lists</div>
            <p className="text-xs text-[var(--color-ink-muted)] mt-1">
              Sync task lists directly from your Google Tasks account.
            </p>
          </div>
          <div className="rounded-xl bg-[var(--color-surface-input)] border border-[var(--color-line-subtle)] p-3.5">
            <div className="text-xs font-semibold text-[var(--color-gold)]">
              Create &amp; Organize
            </div>
            <p className="text-xs text-[var(--color-ink-muted)] mt-1">
              Add tasks with notes and due dates, or switch between lists.
            </p>
          </div>
          <div className="rounded-xl bg-[var(--color-surface-input)] border border-[var(--color-line-subtle)] p-3.5">
            <div className="text-xs font-semibold text-[var(--color-gold)]">
              Safe Controls
            </div>
            <p className="text-xs text-[var(--color-ink-muted)] mt-1">
              Every update or delete asks for confirmation before running.
            </p>
          </div>
        </div>

        {authNotice && (
          <div className="max-w-md mx-auto rounded-xl bg-[var(--color-bad)]/12 border border-[var(--color-bad)]/35 px-4 py-3 text-xs text-[var(--color-bad)] flex items-start gap-2 text-left">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{authNotice}</span>
          </div>
        )}

        <div className="flex flex-col items-center gap-3 pt-1">
          <GoogleSignInButton
            onClick={onSignIn}
            disabled={isSigningIn}
            label={isSigningIn ? 'Signing in...' : 'Sign in with Google'}
            className="min-w-[240px]"
          />
          <p className="text-xs text-[var(--color-ink-muted)]">
            Access is granted only with your permission and stays in memory for this session.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <section className="surface-gold-border rounded-2xl p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5 min-w-0">
          {googleUser?.photoURL ? (
            <img
              src={googleUser.photoURL}
              alt={googleUser.displayName || googleUser.email || 'Google account'}
              referrerPolicy="no-referrer"
              className="w-11 h-11 rounded-xl border border-[var(--color-line)] object-cover shrink-0"
            />
          ) : (
            <div className="w-11 h-11 rounded-xl bg-[var(--color-gold)]/15 border border-[var(--color-line)] flex items-center justify-center shrink-0">
              <ListChecks className="w-5 h-5 text-[var(--color-gold)]" />
            </div>
          )}
          <div className="min-w-0">
            <h1 className="text-xl sm:text-2xl font-bold text-[var(--color-ink)] truncate">
              Google Tasks
            </h1>
            <p className="text-xs text-[var(--color-ink-muted)] truncate">
              Connected as{' '}
              <span className="font-mono text-[var(--color-gold)]">
                {googleUser?.email || googleUser?.displayName || 'Google User'}
              </span>
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleRefresh}
            disabled={loadingLists || loadingTasks}
            className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 rounded-xl bg-white/8 hover:bg-white/12 border border-[var(--color-line-subtle)] text-xs font-semibold text-[var(--color-ink)] disabled:opacity-50 cursor-pointer"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 ${loadingLists || loadingTasks ? 'animate-spin' : ''}`}
            />
            <span>Refresh</span>
          </button>
          <button
            type="button"
            onClick={() => setNewListOpen(true)}
            className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 rounded-xl bg-white/8 hover:bg-white/12 border border-[var(--color-line)] text-xs font-semibold text-[var(--color-gold)] cursor-pointer"
          >
            <FolderPlus className="w-3.5 h-3.5" />
            <span>New List</span>
          </button>
          {selectedListId && (
            <button
              type="button"
              onClick={openCreateTask}
              className="btn-3d inline-flex items-center gap-1.5 min-h-[40px] px-4 rounded-xl text-xs font-bold cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add Task</span>
            </button>
          )}
          <button
            type="button"
            onClick={onSignOut}
            className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-medium text-[var(--color-ink-muted)] hover:text-[var(--color-ink)] cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Disconnect</span>
          </button>
        </div>
      </section>

      {errorMsg && (
        <div className="rounded-2xl bg-[var(--color-bad)]/10 border border-[var(--color-bad)]/35 px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-2.5 text-sm text-[var(--color-bad)]">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleRefresh}
              className="min-h-[36px] px-3 rounded-lg bg-white/10 hover:bg-white/15 text-xs font-semibold text-[var(--color-ink)] cursor-pointer"
            >
              Retry
            </button>
            <button
              type="button"
              onClick={onSignIn}
              className="min-h-[36px] px-3 rounded-lg bg-[var(--color-crimson)] text-xs font-semibold text-white cursor-pointer"
            >
              Re-authenticate
            </button>
          </div>
        </div>
      )}

      {loadingLists && lists.length === 0 ? (
        <div className="flex gap-2 overflow-hidden">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-10 w-32 rounded-xl bg-white/8 animate-pulse shrink-0"
            />
          ))}
        </div>
      ) : lists.length === 0 ? (
        <div className="surface-panel rounded-2xl p-10 text-center space-y-3">
          <ListChecks className="w-9 h-9 text-[var(--color-ink-muted)] mx-auto" />
          <h2 className="text-lg font-bold text-[var(--color-ink)]">No task lists found</h2>
          <p className="text-sm text-[var(--color-ink-muted)] max-w-md mx-auto">
            Your Google Tasks account does not have any lists yet. Create your first list to
            start organizing tasks.
          </p>
          <button
            type="button"
            onClick={() => setNewListOpen(true)}
            className="btn-gold-3d rounded-xl px-5 py-2.5 text-sm font-extrabold min-h-[44px] cursor-pointer"
          >
            Create First List
          </button>
        </div>
      ) : (
        <>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
              {lists.map((list) => {
                const active = list.id === selectedListId;
                return (
                  <button
                    key={list.id}
                    type="button"
                    onClick={() => setSelectedListId(list.id)}
                    className={`min-h-[40px] px-4 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                      active
                        ? 'bg-[var(--color-crimson)] text-white'
                        : 'bg-[var(--color-surface)] text-[var(--color-ink-muted)] hover:text-[var(--color-ink)] border border-[var(--color-line-subtle)]'
                    }`}
                  >
                    {list.title}
                  </button>
                );
              })}
            </div>

            {selectedList && (
              <div className="flex items-center gap-2 shrink-0">
                {counts.completed > 0 && (
                  <button
                    type="button"
                    onClick={requestClearCompleted}
                    disabled={mutating}
                    className="inline-flex items-center gap-1.5 min-h-[38px] px-3 rounded-xl bg-white/6 hover:bg-white/12 border border-[var(--color-line-subtle)] text-xs font-semibold text-[var(--color-gold)] cursor-pointer disabled:opacity-50"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>Clear Completed ({counts.completed})</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={requestDeleteList}
                  disabled={mutating}
                  title="Delete selected list"
                  className="inline-flex items-center gap-1.5 min-h-[38px] px-3 rounded-xl bg-[var(--color-bad)]/10 hover:bg-[var(--color-bad)]/18 border border-[var(--color-bad)]/25 text-xs font-semibold text-[var(--color-bad)] cursor-pointer disabled:opacity-50"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete List</span>
                </button>
              </div>
            )}
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="surface-panel rounded-xl px-4 py-3">
              <div className="text-xs text-[var(--color-ink-muted)]">Total Tasks</div>
              <div className="text-xl font-bold font-mono tabular-nums text-[var(--color-ink)] mt-0.5">
                {counts.total}
              </div>
            </div>
            <div className="surface-panel rounded-xl px-4 py-3">
              <div className="text-xs text-[var(--color-ink-muted)]">Active</div>
              <div className="text-xl font-bold font-mono tabular-nums text-[var(--color-gold)] mt-0.5">
                {counts.active}
              </div>
            </div>
            <div className="surface-panel rounded-xl px-4 py-3">
              <div className="text-xs text-[var(--color-ink-muted)]">Completed</div>
              <div className="text-xl font-bold font-mono tabular-nums text-[var(--color-ok)] mt-0.5">
                {counts.completed}
              </div>
            </div>
          </div>

          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="inline-flex p-1 rounded-xl bg-[var(--color-surface-input)] border border-[var(--color-line-subtle)] self-start">
              {(
                [
                  { key: 'ALL', label: `All (${counts.total})` },
                  { key: 'ACTIVE', label: `Active (${counts.active})` },
                  { key: 'COMPLETED', label: `Completed (${counts.completed})` },
                ] as const
              ).map((item) => (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setStatusFilter(item.key)}
                  className={`min-h-[36px] px-3.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    statusFilter === item.key
                      ? 'bg-[var(--color-crimson)] text-white'
                      : 'text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            <label className="relative md:w-72 shrink-0 block">
              <Search className="w-4 h-4 text-[var(--color-ink-muted)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search Google Tasks..."
                className="w-full min-h-[42px] rounded-xl bg-[var(--color-surface-input)] border border-[var(--color-line-subtle)] pl-10 pr-4 text-sm text-[var(--color-ink)] placeholder:text-[var(--color-ink-muted)]/60 focus:border-[var(--color-gold)]/50 focus:outline-none"
              />
            </label>
          </div>

          {loadingTasks ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="surface-panel rounded-2xl p-5 h-20 animate-pulse bg-white/5"
                />
              ))}
            </div>
          ) : filteredTasks.length === 0 ? (
            <div className="surface-panel rounded-2xl p-10 text-center space-y-2">
              <p className="text-base font-semibold text-[var(--color-ink)]">
                {tasks.length === 0
                  ? `No tasks in "${selectedList?.title || 'this list'}" yet`
                  : 'No tasks match your filter'}
              </p>
              <p className="text-sm text-[var(--color-ink-muted)]">
                {tasks.length === 0
                  ? 'Add a task above to save it straight to Google Tasks.'
                  : 'Try clearing the search query or switching status filter.'}
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {filteredTasks.map((task) => {
                const isDone = task.status === 'completed';
                const dueLabel = formatDueDate(task.due);
                const isOverdue =
                  !isDone &&
                  Boolean(task.due) &&
                  new Date(task.due!).getTime() < new Date(new Date().toDateString()).getTime();
                return (
                  <article
                    key={task.id}
                    className={`surface-panel rounded-2xl p-4 sm:p-5 flex items-start gap-3.5 transition-colors ${
                      isDone ? 'opacity-75' : 'hover:border-[var(--color-line)]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => requestToggleStatus(task)}
                      disabled={mutating}
                      aria-label={isDone ? 'Reopen task' : 'Mark task completed'}
                      className="mt-0.5 text-[var(--color-gold)] hover:scale-105 transition-transform cursor-pointer shrink-0 disabled:opacity-50"
                    >
                      {isDone ? (
                        <CheckCircle2 className="w-6 h-6 text-[var(--color-ok)]" />
                      ) : (
                        <Circle className="w-6 h-6 text-[var(--color-gold)]" />
                      )}
                    </button>

                    <div className="flex-1 min-w-0 space-y-1">
                      <h2
                        className={`text-sm sm:text-base font-bold break-words ${
                          isDone
                            ? 'line-through text-[var(--color-ink-muted)]'
                            : 'text-[var(--color-ink)]'
                        }`}
                      >
                        {task.title || 'Untitled task'}
                      </h2>
                      {task.notes && (
                        <p className="text-xs sm:text-sm text-[var(--color-ink-muted)] whitespace-pre-line break-words">
                          {task.notes}
                        </p>
                      )}
                      {dueLabel && (
                        <div
                          className={`inline-flex items-center gap-1.5 text-xs font-mono pt-1 ${
                            isOverdue
                              ? 'text-[var(--color-bad)]'
                              : 'text-[var(--color-ink-muted)]'
                          }`}
                        >
                          <Calendar className="w-3.5 h-3.5" />
                          <span>Due {dueLabel}</span>
                        </div>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => openEditTask(task)}
                        disabled={mutating}
                        aria-label={`Edit ${task.title}`}
                        className="min-h-[38px] min-w-[38px] flex items-center justify-center rounded-xl bg-white/6 hover:bg-white/12 text-[var(--color-ink-muted)] hover:text-[var(--color-ink)] cursor-pointer disabled:opacity-50"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => requestDeleteTask(task)}
                        disabled={mutating}
                        aria-label={`Delete ${task.title}`}
                        className="min-h-[38px] min-w-[38px] flex items-center justify-center rounded-xl bg-[var(--color-bad)]/10 hover:bg-[var(--color-bad)]/20 text-[var(--color-bad)] cursor-pointer disabled:opacity-50"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </>
      )}

      <Modal
        open={newListOpen}
        title="New Google Task List"
        onClose={() => setNewListOpen(false)}
      >
        <form onSubmit={handleCreateList} className="space-y-4">
          <label className="block space-y-1">
            <span className="text-xs text-[var(--color-ink-muted)]">List Name</span>
            <input
              type="text"
              value={newListTitle}
              onChange={(e) => setNewListTitle(e.target.value)}
              required
              autoFocus
              placeholder="e.g., Daily Micro-Jobs"
              className="w-full min-h-[44px] rounded-xl bg-[var(--color-surface-input)] border border-[var(--color-line-subtle)] px-3.5 text-sm text-[var(--color-ink)]"
            />
          </label>
          <div className="flex justify-end gap-2.5">
            <button
              type="button"
              onClick={() => setNewListOpen(false)}
              className="min-h-[42px] px-4 rounded-xl bg-white/8 hover:bg-white/12 text-xs font-semibold text-[var(--color-ink)] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={mutating || !newListTitle.trim()}
              className="btn-3d min-h-[42px] px-5 rounded-xl text-xs font-bold cursor-pointer disabled:opacity-50"
            >
              {mutating ? 'Creating...' : 'Create List'}
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        open={taskModalOpen}
        title={editingTask ? 'Edit Google Task' : 'Add Google Task'}
        onClose={() => setTaskModalOpen(false)}
      >
        <form onSubmit={handleTaskFormSubmit} className="space-y-4">
          <label className="block space-y-1">
            <span className="text-xs text-[var(--color-ink-muted)]">Title</span>
            <input
              type="text"
              value={taskTitle}
              onChange={(e) => setTaskTitle(e.target.value)}
              required
              autoFocus
              placeholder="What do you need to do?"
              className="w-full min-h-[44px] rounded-xl bg-[var(--color-surface-input)] border border-[var(--color-line-subtle)] px-3.5 text-sm text-[var(--color-ink)]"
            />
          </label>
          <label className="block space-y-1">
            <span className="text-xs text-[var(--color-ink-muted)]">Notes (optional)</span>
            <textarea
              rows={3}
              value={taskNotes}
              onChange={(e) => setTaskNotes(e.target.value)}
              placeholder="Add extra details or links..."
              className="w-full rounded-xl bg-[var(--color-surface-input)] border border-[var(--color-line-subtle)] p-3 text-sm text-[var(--color-ink)]"
            />
          </label>
          <label className="block space-y-1">
            <span className="text-xs text-[var(--color-ink-muted)]">Due date (optional)</span>
            <input
              type="date"
              value={taskDue}
              onChange={(e) => setTaskDue(e.target.value)}
              className="w-full min-h-[44px] rounded-xl bg-[var(--color-surface-input)] border border-[var(--color-line-subtle)] px-3.5 font-mono text-sm text-[var(--color-ink)]"
            />
          </label>
          <div className="flex justify-end gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => setTaskModalOpen(false)}
              className="min-h-[42px] px-4 rounded-xl bg-white/8 hover:bg-white/12 text-xs font-semibold text-[var(--color-ink)] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={mutating || !taskTitle.trim()}
              className="btn-3d min-h-[42px] px-5 rounded-xl text-xs font-bold cursor-pointer disabled:opacity-50"
            >
              {editingTask ? 'Review Update' : mutating ? 'Adding...' : 'Add Task'}
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        open={Boolean(confirmAction)}
        title={confirmAction?.title || 'Confirm Action'}
        onClose={() => {
          if (!mutating) setConfirmAction(null);
        }}
        maxWidthClass="sm:max-w-md"
      >
        {confirmAction && (
          <div className="space-y-4">
            <p className="text-sm text-[var(--color-ink-muted)] leading-relaxed">
              {confirmAction.description}
            </p>
            {confirmAction.details && confirmAction.details.length > 0 && (
              <ul className="rounded-xl bg-[var(--color-surface-input)] border border-[var(--color-line-subtle)] p-3.5 space-y-1.5 text-xs text-[var(--color-ink)]">
                {confirmAction.details.map((item, idx) => (
                  <li key={`${idx}-${item}`} className="break-words">
                    • {item}
                  </li>
                ))}
              </ul>
            )}
            <div className="flex justify-end gap-2.5 pt-1">
              <button
                type="button"
                disabled={mutating}
                onClick={() => setConfirmAction(null)}
                className="min-h-[42px] px-4 rounded-xl bg-white/8 hover:bg-white/12 text-xs font-semibold text-[var(--color-ink)] cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={mutating}
                onClick={runConfirmedAction}
                className={`min-h-[42px] px-5 rounded-xl text-xs font-bold cursor-pointer disabled:opacity-50 ${
                  confirmAction.danger
                    ? 'bg-[var(--color-bad)] hover:brightness-110 text-[#1b0509]'
                    : 'btn-gold-3d'
                }`}
              >
                {mutating ? 'Processing...' : confirmAction.confirmLabel}
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
