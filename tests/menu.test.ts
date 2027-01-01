// @vitest-environment jsdom
import { beforeEach, expect, test, vi } from 'vitest';
import { fakeSupabase, sampleMenu } from './fake-supabase';

async function open(db: ReturnType<typeof fakeSupabase>) {
  vi.resetModules();
  vi.doMock('../src/supabase', () => ({ supabase: db.client }));
  document.body.innerHTML = '<main id="menu">Cargando</main>';
  await import('../src/menu');
  await vi.waitFor(() => expect(document.body.textContent).not.toContain('Cargando'));
  return document.getElementById('menu')!;
}

beforeEach(() => localStorage.clear());

test('shows visible items with Spanish prices and skips empty categories', async () => {
  const menu = await open(fakeSupabase(sampleMenu()));
  expect(menu.textContent).toContain('Margherita');
  expect(menu.textContent).toContain('9,50');
  expect(menu.textContent).not.toContain('Secreta');
  expect(menu.textContent).not.toContain('Bebidas');
});

test('escapes HTML coming from the database', async () => {
  const data = sampleMenu();
  data.menu_items[0].name = '<img src=x>';
  const menu = await open(fakeSupabase(data));
  expect(menu.querySelector('img')).toBeNull();
  expect(menu.textContent).toContain('<img src=x>');
});

test('falls back to the last good menu, or an error if there is none', async () => {
  const db = fakeSupabase(sampleMenu());
  db.state.failReads = true;
  expect((await open(db)).textContent).toContain('No se pudo cargar');

  db.state.failReads = false;
  await open(db);
  db.state.failReads = true;
  expect((await open(db)).textContent).toContain('Margherita');
});
