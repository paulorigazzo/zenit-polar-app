import { useLayoutEffect, useRef, useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';

const themes = [
  { id: 'noite', name: 'Noite' },
  { id: 'papel', name: 'Papel' },
  { id: 'ambar', name: 'Âmbar' },
];

export function ThemePicker() {
  const [theme, setTheme] = useState(() =>
    themes.find(item => item.id === document.documentElement.dataset.tema) ?? themes[0],
  );
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const root = document.documentElement;
    root.dataset.tema = theme.id;
    const color = getComputedStyle(root).getPropertyValue('--page').trim();
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', color);
  }, [theme]);

  function close() {
    setOpen(false);
    trigger.current?.focus();
  }

  useLayoutEffect(() => {
    if (!open) return;
    menu.current?.querySelector<HTMLButtonElement>('[aria-checked="true"]')?.focus();
    function outside(event: PointerEvent) {
      if (event.target instanceof Node && !menu.current?.parentElement?.contains(event.target)) close();
    }
    document.addEventListener('pointerdown', outside);
    return () => document.removeEventListener('pointerdown', outside);
  }, [open]);

  return (
    <div className="relative float-left z-30 text-sm font-medium text-[color:var(--action)]">
      <button
        ref={trigger}
        className="flex min-h-11 items-center gap-1.5 rounded-lg px-1 hover:text-[color:var(--ink)]"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        onKeyDown={event => {
          if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
            event.preventDefault();
            setOpen(true);
          }
        }}
      >
        <span className="swatch size-4 rounded-full" />
        Tema: {theme.name}
        <ChevronDown aria-hidden="true" size={16} />
      </button>
      {open && (
        <div
          ref={menu}
          role="menu"
          aria-label="Tema"
          className="absolute top-full w-44 rounded-2xl border border-[var(--edge)] bg-[var(--panel)] p-2 shadow-lg"
          onKeyDown={event => {
            if (event.key === 'Tab') return close();
            if (event.key === 'Escape') return close();
            const options = Array.from(event.currentTarget.querySelectorAll('button'));
            const index = options.findIndex(option => option === document.activeElement);
            const targets: Record<string, number> = {
              ArrowDown: (index + 1) % options.length,
              ArrowUp: (index + options.length - 1) % options.length,
              Home: 0, End: options.length - 1,
            };
            if (typeof targets[event.key] === 'number') {
              event.preventDefault();
              options[targets[event.key]].focus();
            }
          }}
        >
          {themes.map(item => (
            <button
              key={item.id}
              role="menuitemradio"
              aria-checked={theme === item}
              tabIndex={-1}
              className="surface flex w-full min-h-11 items-center gap-3 rounded-lg px-2"
              onClick={() => {
                setTheme(item);
                try {
                  localStorage.setItem('zenit-polar-tema', item.id);
                } catch { /* A escolha continua válida nesta sessão. */ }
                close();
              }}
            >
              <span data-tema={item.id} className="swatch size-4 rounded-full" />
              {item.name}
              {theme === item && <Check aria-hidden="true" className="ml-auto" size={16} />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
