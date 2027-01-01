// @vitest-environment jsdom
import { expect, test, vi } from 'vitest';
import { fakeSupabase, sampleMenu } from './fake-supabase';

const $ = <T extends HTMLElement>(sel: string) => document.querySelector<T>(sel)!;
const text = () => $('#app').textContent;

async function open(db: ReturnType<typeof fakeSupabase>, ready: string) {
  vi.resetModules();
  vi.doMock('../src/supabase', () => ({ supabase: db.client }));
  document.body.innerHTML = '<div id="app"></div>';
  await import('../src/admin');
  await vi.waitFor(() => expect(text()).toContain(ready));
}

test('asks for login without a session', async () => {
  const db = fakeSupabase(sampleMenu());
  db.client.auth.getSession.mockResolvedValue({ data: { session: null } });
  await open(db, 'Panel de administración');
  expect($('#password')).not.toBeNull();
});

test('a click acts once, even after several repaints', async () => {
  const db = fakeSupabase(sampleMenu());
  await open(db, 'Categorías');
  for (const name of ['Postres', 'Vinos', 'Cafés']) {
    $<HTMLInputElement>('#new-cat').value = name;
    $('#add-cat').click();
    await vi.waitFor(() => expect(db.tables.categories.some((c) => c.name === name)).toBe(true));
    await vi.waitFor(() => expect($<HTMLInputElement>('#new-cat').value).toBe(''));
  }

  const confirm = vi.spyOn(window, 'confirm').mockReturnValue(true);
  db.state.calls.length = 0;
  $('[data-item-del="1"]').click();
  await vi.waitFor(() => expect($('[data-item="1"]')).toBeNull());
  expect(confirm).toHaveBeenCalledTimes(1);
  expect(db.state.calls).toHaveLength(1);
});

test('saves an edited item', async () => {
  const db = fakeSupabase(sampleMenu());
  await open(db, 'Categorías');
  $<HTMLInputElement>('[data-f="price"][data-id="1"]').value = '10.5';
  $('[data-item-save="1"]').click();
  await vi.waitFor(() => expect(db.tables.menu_items[0].price).toBe(10.5));
  expect(db.state.calls).toHaveLength(1);
});

test('reorders categories and items', async () => {
  const db = fakeSupabase(sampleMenu());
  await open(db, 'Categorías');
  expect($<HTMLButtonElement>('[data-cat-up="1"]').disabled).toBe(true);

  $('[data-cat-down="1"]').click();
  await vi.waitFor(() => expect($('[data-cat]').dataset.cat).toBe('2'));

  $('[data-item-up="2"]').click();
  await vi.waitFor(() => expect($('[data-item]').dataset.item).toBe('2'));
  expect(db.tables.menu_items.map((i) => i.position)).toEqual([1, 0, 2]);
});

test('shows an error instead of an empty menu, and can retry', async () => {
  const db = fakeSupabase(sampleMenu());
  db.state.failReads = true;
  await open(db, 'No se pudo cargar la carta');
  db.state.failReads = false;
  $('#retry').click();
  await vi.waitFor(() => expect(text()).toContain('Categorías'));
});
