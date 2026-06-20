import type {
  ScreenConfig,
  ScreenDetail,
  ScreenSummary,
  ComponentTypeDefinition,
  ThemePreset,
} from '@server-drive-ui/shared';

const API_BASE = import.meta.env.VITE_API_URL ?? '/api';

function formatApiError(error: unknown): string {
  if (typeof error === 'string') return error;
  if (!error || typeof error !== 'object') return 'Erro na requisição';

  const e = error as {
    fieldErrors?: Record<string, string[]>;
    formErrors?: string[];
  };

  if (e.fieldErrors) {
    const messages = Object.entries(e.fieldErrors).flatMap(([field, errs]) =>
      (errs ?? []).map((msg) => `${field}: ${msg}`)
    );
    if (messages.length > 0) return messages.join(' · ');
  }

  if (e.formErrors?.length) return e.formErrors.join(' · ');

  return 'Erro na requisição';
}

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const hasBody = options?.body != null && options.body !== '';
  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      ...(hasBody ? { 'Content-Type': 'application/json' } : {}),
      ...options?.headers,
    },
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(formatApiError(body.error) || `Request failed: ${res.status}`);
  }
  return res.json();
}

export const api = {
  getScreen: (slug: string) => request<ScreenConfig>(`/screens/${slug}`),
  listScreens: () => request<ScreenSummary[]>('/admin/screens'),
  getScreenDetail: (id: string) => request<ScreenDetail>(`/admin/screens/${id}`),
  createScreen: (data: { slug: string; title: string }) =>
    request<ScreenDetail>('/admin/screens', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  updateScreen: (
    id: string,
    data: { slug?: string; title?: string; themePreset?: ThemePreset }
  ) =>
    request<ScreenDetail>(`/admin/screens/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    }),
  addSection: (
    screenId: string,
    data: { type: string; props?: Record<string, unknown>; enabled?: boolean }
  ) =>
    request<ScreenDetail>(`/admin/screens/${screenId}/sections`, {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  updateSection: (
    id: string,
    data: { type?: string; props?: Record<string, unknown>; enabled?: boolean }
  ) =>
    request<ScreenDetail>(`/admin/sections/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    }),
  deleteSection: (id: string) =>
    request<ScreenDetail>(`/admin/sections/${id}`, { method: 'DELETE' }),
  reorderSections: (screenId: string, orderedIds: string[]) =>
    request<ScreenDetail>(`/admin/screens/${screenId}/sections/reorder`, {
      method: 'PUT',
      body: JSON.stringify({ orderedIds }),
    }),
  publishScreen: (id: string) =>
    request<ScreenConfig>(`/admin/screens/${id}/publish`, { method: 'POST' }),
  previewScreen: (id: string) =>
    request<ScreenConfig>(`/admin/screens/${id}/preview`),
  getComponentTypes: () =>
    request<ComponentTypeDefinition[]>('/admin/component-types'),
};
