import { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import {
  ClipboardPaste, Trash2, Copy, ArrowDownUp,
  MessageCircle, Check, Sparkles, Type, CircleAlert, Info, ChevronDown,
} from 'lucide-react';
import { translateZenitPolar, cipherPairs, cipherPairIndexForChar } from '@/lib/cipher';
import {
  ANIMATED_OUTPUT_LIMIT, countCharacters, countWords, plural, tokenizeOutput,
} from '@/lib/text';
import { usePrefersReducedMotion } from '@/lib/usePrefersReducedMotion';
import { RippleButton } from '@/components/RippleButton';
import { ZenitPolarLogo } from '@/components/ZenitPolarLogo';

type ToastKind = 'success' | 'error' | 'info';
type ToastState = { message: string; kind: ToastKind; visible: boolean; id: number };

function App() {
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const [toast, setToast] = useState<ToastState>({ message: '', kind: 'info', visible: false, id: 0 });
  const [copied, setCopied] = useState(false);
  const [isSwapping, setIsSwapping] = useState(false);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    setOutput(translateZenitPolar(input));
  }, [input]);

  useEffect(() => {
    if (!toast.visible) return;
    const t = setTimeout(() => setToast((s) => ({ ...s, visible: false })), 2200);
    return () => clearTimeout(t);
  }, [toast]);

  const reducedMotion = usePrefersReducedMotion();

  const showToast = useCallback((message: string, kind: ToastKind = 'success') => {
    setToast({ message, kind, visible: true, id: Date.now() });
  }, []);

  const lastChar = useMemo(() => {
    const chars = Array.from(input.trimEnd());
    return chars.length === 0 ? '' : chars[chars.length - 1];
  }, [input]);

  const activePairIndex = useMemo(
    () => (lastChar ? cipherPairIndexForChar(lastChar) : -1),
    [lastChar],
  );

  const charCount = countCharacters(input);
  const wordCount = countWords(input);
  const outCharCount = countCharacters(output);
  const outWordCount = countWords(output);

  const handleCopy = useCallback(async () => {
    if (!output) {
      showToast('Digite algo para copiar', 'error');
      return;
    }
    try {
      await navigator.clipboard.writeText(output);
      setCopied(true);
      showToast('Copiado com sucesso!');
      setTimeout(() => setCopied(false), 1600);
    } catch {
      showToast('Não foi possível copiar', 'error');
    }
  }, [output, showToast]);

  const handlePaste = useCallback(async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text) {
        setInput(text);
        inputRef.current?.focus();
        showToast('Texto colado!');
      } else {
        showToast('Área de transferência vazia', 'error');
      }
    } catch {
      showToast('Permissão de colar negada', 'error');
    }
  }, [showToast]);

  const handleClear = useCallback(() => {
    if (!input) {
      showToast('Nada para limpar', 'info');
      inputRef.current?.focus();
      return;
    }
    setInput('');
    inputRef.current?.focus();
    showToast('Campos limpos');
  }, [input, showToast]);

  const handleSwap = useCallback(() => {
    if (!output) {
      showToast('Nada para inverter', 'info');
      return;
    }
    setIsSwapping(true);
    setInput(output);
    setTimeout(() => setIsSwapping(false), 400);
    showToast('Campos invertidos');
  }, [output, showToast]);

  const handleWhatsApp = useCallback(() => {
    const text = output || input;
    if (!text) {
      showToast('Digite um texto primeiro', 'error');
      return;
    }
    window.open(
      `https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`,
      '_blank',
    );
  }, [output, input, showToast]);

  // Letter-by-letter only for short text. Longer results are plain text,
  // and even the animated form keeps words and paragraphs intact.
  const isAnimated = !reducedMotion && outCharCount <= ANIMATED_OUTPUT_LIMIT;
  const outputTokens = useMemo(
    () => (isAnimated ? tokenizeOutput(output) : []),
    [isAnimated, output],
  );

  return (
    <div className="noise-overlay min-h-[100dvh] bg-slate-950 text-slate-50 flex flex-col md:justify-center relative overflow-hidden">
      {/* Ambient gradient background */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute -top-40 -left-20 w-80 h-80 rounded-full bg-indigo-600/20 blur-3xl" />
        <div className="absolute top-1/3 -right-20 w-72 h-72 rounded-full bg-cyan-500/15 blur-3xl" />
        <div className="absolute bottom-0 left-1/4 w-72 h-72 rounded-full bg-blue-700/15 blur-3xl" />
      </div>

      {/* App bar */}
      <header className="w-full sm:max-w-[640px] lg:max-w-[1050px] mx-auto px-5 lg:px-8 pt-4 pb-2 md:pt-5 md:pb-3 flex items-center justify-between relative z-10">
        <div className="flex items-center gap-3">
          <div className="shadow-lg shadow-indigo-500/40 ring-1 ring-white/10 rounded-2xl overflow-hidden">
            <ZenitPolarLogo size={44} />
          </div>
          <div>
            <h1 className="font-display text-xl font-bold leading-tight tracking-tight">Zenit Polar</h1>
            <p className="text-[11px] text-slate-400 font-medium">Tradutor Simétrico</p>
          </div>
        </div>
        <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-white/5 ring-1 ring-white/10 text-indigo-300">
          Cifra
        </span>
      </header>

      {/* Cipher strip — reactive */}
      <div className="w-full sm:max-w-[640px] lg:max-w-[1050px] mx-auto px-5 lg:px-8 pt-1 md:pt-2 relative z-10">
        <div
          role="img"
          aria-label="Pares da cifra: Z com P, E com O, N com L, I com A e T com R"
          className="bg-white/[0.03] backdrop-blur-xl ring-1 ring-white/10 rounded-2xl px-2 py-2.5 lg:max-w-md lg:mx-auto flex justify-around items-center overflow-x-auto gap-1"
        >
          {cipherPairs.map((pair, idx) => {
            const isActive = activePairIndex === idx;
            return (
              <div key={pair.from} className="flex items-center gap-1.5">
                {idx > 0 && <div className="w-px h-5 bg-white/10 mx-0.5" />}
                <div
                  className={`flex flex-col items-center transition-all duration-300 ${
                    isActive ? 'scale-125' : 'scale-100'
                  }`}
                >
                  <span
                    className={`font-mono text-sm font-bold leading-none transition-colors duration-300 ${
                      isActive ? 'text-white' : 'text-indigo-400'
                    }`}
                  >
                    {pair.from}
                  </span>
                  <span className="text-slate-400 text-[10px] my-0.5">↕</span>
                  <span
                    className={`font-mono text-sm font-bold leading-none transition-colors duration-300 ${
                      isActive ? 'text-white' : 'text-cyan-400'
                    }`}
                  >
                    {pair.to}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* How it works */}
      <div className="w-full sm:max-w-[640px] lg:max-w-[1050px] mx-auto px-5 lg:px-8 relative z-10">
        <details className="group lg:max-w-2xl lg:mx-auto">
          <summary className="min-h-11 flex items-center justify-center gap-1.5 cursor-pointer list-none text-xs font-semibold text-slate-300 hover:text-white rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 [&::-webkit-details-marker]:hidden">
            Como funciona a cifra
            <ChevronDown aria-hidden="true" className="w-3.5 h-3.5 transition-transform group-open:rotate-180" />
          </summary>
          <div className="mb-1 rounded-2xl bg-white/[0.04] backdrop-blur-xl ring-1 ring-white/10 px-4 py-3 text-sm leading-relaxed text-slate-300">
            <p>
              Cada letra de <strong className="text-indigo-300">ZENIT</strong> troca
              com a correspondente de <strong className="text-cyan-300">POLAR</strong>:
              Z↔P, E↔O, N↔L, I↔A e T↔R. Assim, “Zenit” vira “Polar”.
            </p>
            <p className="mt-2">
              A cifra é simétrica: para decifrar, basta colar o texto cifrado no
              mesmo campo. Acentos acompanham a letra, e o resto — ç, números,
              pontuação e emoji — fica como está.
            </p>
          </div>
        </details>
      </div>

      {/* Main body */}
      <main className="w-full sm:max-w-[640px] lg:max-w-[1050px] mx-auto px-5 lg:px-8 py-2 md:py-4 flex flex-col gap-2.5 flex-1 md:flex-none lg:grid lg:grid-cols-2 lg:gap-5 lg:items-stretch relative z-10">
        {/* Input card */}
        <section className="bg-white/[0.04] backdrop-blur-xl ring-1 ring-white/10 rounded-3xl p-4 transition-all duration-300 focus-within:ring-indigo-500/40 focus-within:bg-white/[0.06]">
          <div className="flex justify-between items-center mb-2.5">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-indigo-500/15 flex items-center justify-center">
                <Type className="w-3.5 h-3.5 text-indigo-400" />
              </div>
              <label htmlFor="cipher-input" className="font-display text-sm font-semibold text-slate-200">Entrada</label>
            </div>
            <div className="flex gap-1.5">
              <RippleButton
                onClick={handlePaste}
                className="flex items-center gap-1 bg-white/5 hover:bg-white/10 active:scale-95 text-slate-300 min-h-11 px-3 rounded-lg text-xs font-medium transition-all ring-1 ring-white/5"
              >
                <ClipboardPaste className="w-3.5 h-3.5" /> Colar
              </RippleButton>
              <RippleButton
                onClick={handleClear}
                className="flex items-center gap-1 bg-white/5 hover:bg-white/10 active:scale-95 text-slate-300 min-h-11 px-3 rounded-lg text-xs font-medium transition-all ring-1 ring-white/5"
              >
                <Trash2 className="w-3.5 h-3.5" /> Limpar
              </RippleButton>
            </div>
          </div>
          <textarea
            id="cipher-input"
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Digite ou cole o texto aqui..."
            className="w-full h-32 md:h-40 lg:h-64 bg-slate-950/50 border border-white/5 rounded-2xl p-3.5 text-slate-50 font-mono text-[15px] leading-relaxed resize-y lg:resize-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 focus:border-indigo-400/60 transition-all placeholder:text-slate-400"
          />
          <div className="mt-2 flex items-center gap-3 text-[11px] text-slate-400 font-medium">
            <span>{plural(charCount, 'caractere', 'caracteres')}</span>
            <span className="w-1 h-1 rounded-full bg-slate-600" />
            <span>{plural(wordCount, 'palavra', 'palavras')}</span>
          </div>
        </section>

        {/* Swap divider */}
        <div className="flex justify-center -my-1 relative z-20 lg:absolute lg:left-1/2 lg:top-1/2 lg:-translate-x-1/2 lg:-translate-y-1/2 lg:my-0">
          <RippleButton
            onClick={handleSwap}
            ariaLabel="Inverter campos"
            className={`w-11 h-11 rounded-full bg-gradient-to-br from-slate-700 to-slate-800 ring-1 ring-white/10 text-indigo-300 flex items-center justify-center hover:from-slate-600 hover:to-slate-700 active:scale-90 transition-all duration-300 shadow-xl shadow-slate-950/50 ${isSwapping ? 'rotate-180' : ''}`}
          >
            <ArrowDownUp className="w-4 h-4 lg:rotate-90" />
          </RippleButton>
        </div>

        {/* Output card */}
        <section className="bg-white/[0.04] backdrop-blur-xl ring-1 ring-white/10 rounded-3xl p-4">
          <div className="flex justify-between items-center mb-2.5">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-cyan-500/15 flex items-center justify-center">
                <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
              </div>
              <span id="resultado-titulo" className="font-display text-sm font-semibold text-slate-200">Resultado</span>
            </div>
            <RippleButton
              onClick={handleCopy}
              className={`flex items-center gap-1 min-h-11 px-3 rounded-lg text-xs font-semibold transition-all active:scale-95 ${
                copied
                  ? 'bg-emerald-700 text-white'
                  : 'bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-300 ring-1 ring-cyan-500/20'
              }`}
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? 'Copiado!' : 'Copiar'}
            </RippleButton>
          </div>
          <div
            role="region"
            aria-labelledby="resultado-titulo"
            tabIndex={0}
            className="w-full h-32 md:h-40 lg:h-64 bg-slate-950/50 border border-white/5 rounded-2xl p-3.5 overflow-y-auto font-mono text-[15px] leading-relaxed whitespace-pre-wrap break-words focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
          >
            {output === '' ? (
              <span className="text-slate-400">A tradução aparecerá aqui...</span>
            ) : !isAnimated ? (
              output
            ) : (
              <>
                {/* Screen readers get the intact text, never spelled letters,
                    and nothing here is a live region: no announcement per key. */}
                <span className="sr-only">{output}</span>
                <span aria-hidden="true">
                  {outputTokens.map((token) =>
                    token.isSpace ? (
                      token.text
                    ) : (
                      <span key={token.start} className="inline-block max-w-full">
                        {Array.from(token.text).map((char, i) => (
                          <span
                            key={i}
                            className="inline-block animate-reveal-in text-slate-50"
                            style={{
                              animationDelay: `${Math.min((token.start + i) * 12, 500)}ms`,
                            }}
                          >
                            {char}
                          </span>
                        ))}
                      </span>
                    ),
                  )}
                </span>
              </>
            )}
          </div>
          <div className="mt-2 flex items-center gap-3 text-[11px] text-slate-400 font-medium">
            <span>{plural(outCharCount, 'caractere', 'caracteres')}</span>
            <span className="w-1 h-1 rounded-full bg-slate-600" />
            <span>{plural(outWordCount, 'palavra', 'palavras')}</span>
          </div>
        </section>
      </main>

      {/* Bottom bar */}
      <footer className="w-full sm:max-w-[640px] lg:max-w-[1050px] mx-auto px-5 lg:px-8 pb-[max(1rem,env(safe-area-inset-bottom))] pt-2 relative z-10">
        <div className="grid grid-cols-2 gap-3 mb-2 md:mb-3 md:flex md:justify-end">
          <RippleButton
            onClick={handleCopy}
            className="h-14 md:h-11 md:px-6 rounded-2xl bg-gradient-to-br from-indigo-600 to-blue-700 hover:from-indigo-600 hover:to-blue-600 active:scale-[0.97] text-white font-bold text-sm transition-all shadow-lg shadow-indigo-500/30 ring-1 ring-white/10"
          >
            <Copy className="w-4 h-4" /> Copiar
          </RippleButton>
          <RippleButton
            onClick={handleWhatsApp}
            className="h-14 md:h-11 md:px-6 rounded-2xl bg-gradient-to-br from-[#25d366] to-[#1ebe5a] hover:from-[#25d366] hover:to-[#1eb55a] active:scale-[0.97] text-slate-950 font-bold text-sm transition-all shadow-lg shadow-green-500/25 ring-1 ring-white/10"
          >
            <MessageCircle className="w-4 h-4" /> WhatsApp
          </RippleButton>
        </div>
        <p className="text-center text-[11px] text-slate-400 font-medium">
          Paulo Rigazzo • Zenit Polar
        </p>
      </footer>

      {/* Toast */}
      <div
        aria-live={toast.kind === 'error' ? 'assertive' : 'polite'}
        aria-atomic="true"
        role={toast.kind === 'error' ? 'alert' : 'status'}
        className={`fixed bottom-24 left-1/2 z-50 transition-all duration-300 ${
          toast.visible
            ? 'opacity-100 translate-x-[-50%] translate-y-0'
            : 'opacity-0 translate-x-[-50%] translate-y-4 pointer-events-none'
        }`}
      >
        <div
          className={`bg-slate-800/95 backdrop-blur-xl text-slate-100 px-4 py-2.5 rounded-full text-sm font-semibold shadow-2xl ring-1 flex items-center gap-2 whitespace-nowrap ${
            toast.kind === 'error'
              ? 'ring-rose-300/50'
              : toast.kind === 'info'
                ? 'ring-cyan-300/40'
                : 'ring-emerald-400/40'
          }`}
        >
          {toast.kind === 'error' ? (
            <CircleAlert aria-hidden="true" className="w-4 h-4 text-rose-300" />
          ) : toast.kind === 'info' ? (
            <Info aria-hidden="true" className="w-4 h-4 text-cyan-300" />
          ) : (
            <Check aria-hidden="true" className="w-4 h-4 text-emerald-400" />
          )}
          {toast.message}
        </div>
      </div>
    </div>
  );
}

export default App;
