import { afterEach, expect, it, vi } from 'vitest';
import { createClearUndo } from './clearUndo';

afterEach(() => { vi.useRealTimers(); });

it('restaura exatamente uma vez antes do prazo', () => {
  vi.useFakeTimers();
  const undo = createClearUndo();
  const text = '  à  è 🌙\n\n'.repeat(500);
  const expired = vi.fn();
  expect(undo.save(text, expired)).toBe(true);
  vi.advanceTimersByTime(5999);
  expect(undo.take()).toBe(text);
  expect(undo.take()).toBe('');
  vi.runAllTimers();
  expect(expired).not.toHaveBeenCalled();
});

it('descarta em seis segundos mesmo se o navegador atrasar o timer', () => {
  vi.useFakeTimers();
  const undo = createClearUndo();
  const expired = vi.fn();
  undo.save('um', expired);
  vi.advanceTimersByTime(6000);
  expect(expired).toHaveBeenCalledOnce();
  expect(undo.take()).toBe('');
  undo.save('dois', expired);
  vi.setSystemTime(Date.now() + 6000);
  expect(undo.take()).toBe('');
});

it('ignora vazio e cancela ao receber texto novo', () => {
  vi.useFakeTimers();
  const undo = createClearUndo();
  expect(undo.save('', vi.fn())).toBe(false);
  undo.save('antes', vi.fn());
  undo.discard();
  expect(undo.take()).toBe('');
  expect(vi.getTimerCount()).toBe(0);
});

it('mantém apenas o último texto e renova o prazo', () => {
  vi.useFakeTimers();
  const undo = createClearUndo();
  undo.save('um', vi.fn());
  vi.advanceTimersByTime(4000);
  undo.save('dois', vi.fn());
  vi.advanceTimersByTime(3000);
  expect(undo.take()).toBe('dois');
});
