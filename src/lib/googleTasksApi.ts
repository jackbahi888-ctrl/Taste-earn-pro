const TASKS_API_BASE = 'https://tasks.googleapis.com/tasks/v1';

export interface GoogleTaskList {
  id: string;
  title: string;
  updated?: string;
  selfLink?: string;
}

export interface GoogleTask {
  id: string;
  title: string;
  notes?: string;
  status: 'needsAction' | 'completed';
  due?: string;
  completed?: string;
  updated?: string;
  parent?: string;
  position?: string;
  hidden?: boolean;
  deleted?: boolean;
  webViewLink?: string;
}

export interface GoogleTaskInput {
  title: string;
  notes?: string;
  due?: string;
  status?: 'needsAction' | 'completed';
}

export class GoogleTasksApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'GoogleTasksApiError';
    this.status = status;
  }
}

async function requestTasksApi<T>(
  path: string,
  accessToken: string,
  init: RequestInit = {},
): Promise<T> {
  const res = await fetch(`${TASKS_API_BASE}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${accessToken}`,
      ...(init.body ? { 'Content-Type': 'application/json' } : {}),
      ...init.headers,
    },
  });

  if (res.status === 204) {
    return undefined as T;
  }

  let data: unknown = null;
  try {
    data = await res.json();
  } catch {
    data = null;
  }

  if (!res.ok) {
    const apiMessage =
      typeof data === 'object' &&
      data !== null &&
      'error' in data &&
      typeof (data as { error?: { message?: unknown } }).error?.message === 'string'
        ? (data as { error: { message: string } }).error.message
        : `Google Tasks request failed (${res.status})`;
    throw new GoogleTasksApiError(apiMessage, res.status);
  }

  return data as T;
}

export async function listTaskLists(accessToken: string): Promise<GoogleTaskList[]> {
  const data = await requestTasksApi<{ items?: GoogleTaskList[] }>(
    '/users/@me/lists?maxResults=100',
    accessToken,
  );
  return Array.isArray(data?.items) ? data.items : [];
}

export async function createTaskList(
  accessToken: string,
  title: string,
): Promise<GoogleTaskList> {
  return requestTasksApi<GoogleTaskList>('/users/@me/lists', accessToken, {
    method: 'POST',
    body: JSON.stringify({ title }),
  });
}

export async function deleteTaskList(
  accessToken: string,
  tasklistId: string,
): Promise<void> {
  await requestTasksApi<void>(
    `/users/@me/lists/${encodeURIComponent(tasklistId)}`,
    accessToken,
    { method: 'DELETE' },
  );
}

export async function listTasks(
  accessToken: string,
  tasklistId: string,
): Promise<GoogleTask[]> {
  const params = new URLSearchParams({
    showCompleted: 'true',
    showHidden: 'false',
    maxResults: '100',
  });
  const data = await requestTasksApi<{ items?: GoogleTask[] }>(
    `/lists/${encodeURIComponent(tasklistId)}/tasks?${params.toString()}`,
    accessToken,
  );
  return Array.isArray(data?.items) ? data.items : [];
}

export async function createTask(
  accessToken: string,
  tasklistId: string,
  input: GoogleTaskInput,
): Promise<GoogleTask> {
  const payload: Record<string, unknown> = {
    title: input.title,
  };
  if (input.notes !== undefined && input.notes.trim() !== '') {
    payload.notes = input.notes.trim();
  }
  if (input.due) {
    payload.due = toRfc3339Date(input.due);
  }
  return requestTasksApi<GoogleTask>(
    `/lists/${encodeURIComponent(tasklistId)}/tasks`,
    accessToken,
    {
      method: 'POST',
      body: JSON.stringify(payload),
    },
  );
}

export async function updateTask(
  accessToken: string,
  tasklistId: string,
  taskId: string,
  input: Partial<GoogleTaskInput>,
): Promise<GoogleTask> {
  const payload: Record<string, unknown> = {};
  if (input.title !== undefined) payload.title = input.title;
  if (input.notes !== undefined) payload.notes = input.notes;
  if (input.status !== undefined) {
    payload.status = input.status;
    payload.completed = input.status === 'completed' ? new Date().toISOString() : null;
  }
  if (input.due !== undefined) {
    payload.due = input.due ? toRfc3339Date(input.due) : null;
  }
  return requestTasksApi<GoogleTask>(
    `/lists/${encodeURIComponent(tasklistId)}/tasks/${encodeURIComponent(taskId)}`,
    accessToken,
    {
      method: 'PATCH',
      body: JSON.stringify(payload),
    },
  );
}

export async function deleteTask(
  accessToken: string,
  tasklistId: string,
  taskId: string,
): Promise<void> {
  await requestTasksApi<void>(
    `/lists/${encodeURIComponent(tasklistId)}/tasks/${encodeURIComponent(taskId)}`,
    accessToken,
    { method: 'DELETE' },
  );
}

export async function clearCompletedTasks(
  accessToken: string,
  tasklistId: string,
): Promise<void> {
  await requestTasksApi<void>(
    `/lists/${encodeURIComponent(tasklistId)}/clear`,
    accessToken,
    { method: 'POST' },
  );
}

function toRfc3339Date(dateStr: string): string {
  if (dateStr.includes('T')) return dateStr;
  return `${dateStr}T00:00:00.000Z`;
}

export function formatDueDate(rfc3339?: string): string {
  if (!rfc3339) return '';
  const date = new Date(rfc3339);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  });
}

export function toDateInputValue(rfc3339?: string): string {
  if (!rfc3339) return '';
  return rfc3339.slice(0, 10);
}
