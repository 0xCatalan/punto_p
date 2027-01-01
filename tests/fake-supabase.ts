import { vi } from 'vitest';

type Row = Record<string, unknown> & { id: number };
type Call = { table: string; op: 'insert' | 'update' | 'delete'; id?: number; values?: object };

/** Tiny in-memory stand-in for the Supabase client: just what the site uses. */
export function fakeSupabase(tables: Record<string, Row[]>) {
  const state = { failReads: false, calls: [] as Call[] };

  function from(table: string) {
    let op: 'select' | Call['op'] = 'select';
    let values: object | undefined;
    const filters: [string, unknown][] = [];
    let orderBy = '';

    const run = () => {
      const matches = (r: Row) => filters.every(([k, v]) => String(r[k]) === String(v));
      if (op === 'select') {
        if (state.failReads) return { data: null, error: { message: 'down' } };
        const data = tables[table].filter(matches).map((r) => ({ ...r }));
        data.sort((a, b) => Number(a[orderBy]) - Number(b[orderBy]));
        return { data, error: null };
      }
      const id = filters.find(([k]) => k === 'id')?.[1];
      state.calls.push({ table, op, id: id === undefined ? undefined : Number(id), values });
      if (op === 'insert') {
        const next = Math.max(0, ...tables[table].map((r) => r.id)) + 1;
        tables[table].push({ id: next, visible: true, ...values });
      }
      if (op === 'update') tables[table].filter(matches).forEach((r) => Object.assign(r, values));
      if (op === 'delete') tables[table] = tables[table].filter((r) => !matches(r));
      return { data: null, error: null };
    };

    const query = {
      select: () => query,
      order: (k: string) => ((orderBy = k), query),
      eq: (k: string, v: unknown) => (filters.push([k, v]), query),
      insert: (v: object) => ((op = 'insert'), (values = v), query),
      update: (v: object) => ((op = 'update'), (values = v), query),
      delete: () => ((op = 'delete'), query),
      then: (ok: (r: unknown) => unknown, ko?: (e: unknown) => unknown) =>
        Promise.resolve().then(run).then(ok, ko),
    };
    return query;
  }

  const auth = {
    getSession: vi.fn(async () => ({ data: { session: {} as object | null } })),
    signInWithPassword: vi.fn(async () => ({ error: null })),
    signOut: vi.fn(async () => ({})),
  };
  return { state, tables, client: { from, auth } };
}

export const sampleMenu = () => ({
  categories: [
    { id: 1, name: 'Rojas', position: 0 },
    { id: 2, name: 'Bebidas', position: 1 },
  ],
  menu_items: [
    { id: 1, category_id: 1, name: 'Margherita', ingredients: 'Tomate', price: 9.5, position: 0, visible: true },
    { id: 2, category_id: 1, name: 'Diavola', ingredients: null, price: 12, position: 1, visible: true },
    { id: 3, category_id: 1, name: 'Secreta', ingredients: null, price: 99, position: 2, visible: false },
  ],
});
