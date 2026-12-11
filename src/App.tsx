import { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import {
  ClipboardPaste, Trash2, Copy, ArrowDownUp,
  Check, CircleAlert, Info, ChevronDown, Share2, ShieldCheck,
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
  const [howOpen, setHowOpen] = useState(false);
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

  const handleShare = useCallback(async () => {
    const text = output || input;
    if (!text) {
      showToast('Digite um texto primeiro', 'error');
      return;
    }
    if (navigator.share) {
      try {
        await navigator.share({ title: 'Zenit Polar', text });
      } catch (error) {
        // Closing the share sheet is a choice, not a failure.
        if ((error as DOMException).name !== 'AbortError') {
          showToast('Não foi possível compartilhar', 'error');
        }
      }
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
    <div className="h-[100dvh] overflow-y-auto bg-[#0a0f1c] text-[#eef2fb] flex flex-col relative">
      <header className="w-full sm:max-w-[640px] lg:max-w-[1050px] mx-auto px-5 lg:px-8 pt-5 flex items-center gap-3">
        <div className="rounded-[10px] overflow-hidden flex-none">
          <ZenitPolarLogo size={44} />
        </div>
        <div>
          <h1 className="font-display text-[21px] font-bold leading-none tracking-tight">Zenit Polar</h1>
          <p className="text-[13px] text-[#98a5bf] mt-1">
            A cifra clássica, na hora ·{' '}
            <span>v{__APP_VERSION__}</span>
          </p>
        </div>
        <RippleButton
          onClick={() => setHowOpen((open) => !open)}
          ariaLabel="Como funciona a cifra"
          className="ml-auto w-11 h-11 rounded-full border border-[#26314d] text-[#b9c4da] text-lg font-semibold hover:bg-white/5"
        >
          ?
        </RippleButton>
      </header>

      {/* Cipher strip — reactive */}
      <div className="w-full sm:max-w-[640px] lg:max-w-[1050px] mx-auto px-5 lg:px-8 mt-5">
        <div
          role="img"
          aria-label="Pares da cifra: Z com P, E com O, N com L, I com A e T com R"
          className="bg-[#111829] border border-[#222d47] rounded-2xl px-2 h-[62px] lg:max-w-md lg:mx-auto flex justify-around items-center"
        >
          {cipherPairs.map((pair, idx) => {
            const isActive = activePairIndex === idx;
            return (
              <div
                key={pair.from}
                className={`flex flex-col items-center text-center font-mono font-bold text-[15px] leading-none transition-transform duration-300 ${isActive ? 'scale-125' : 'scale-100'}`}
              >
                <span className={isActive ? 'text-white' : 'text-[#9aa7ff]'}>{pair.from}</span>
                <span className="text-[#8492ad] text-[10px] my-[3px] font-display">↕</span>
                <span className={isActive ? 'text-white' : 'text-[#39d5e8]'}>{pair.to}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* How it works */}
      <div className="w-full sm:max-w-[640px] lg:max-w-[1050px] mx-auto px-5 lg:px-8">
        <details
          className="group lg:max-w-2xl lg:mx-auto"
          open={howOpen}
          onToggle={(e) => setHowOpen(e.currentTarget.open)}
        >
          <summary className="min-h-11 flex items-center justify-end gap-1.5 cursor-pointer list-none text-sm font-medium text-[#aebad2] hover:text-white rounded-lg px-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 [&::-webkit-details-marker]:hidden">
            Como funciona
            <ChevronDown aria-hidden="true" className="w-4 h-4 transition-transform group-open:rotate-180" />
          </summary>
          <div className="mb-3 rounded-2xl bg-[#111829] border border-[#222d47] px-4 py-3 text-sm leading-relaxed text-[#c6d0e8]">
            <p>
              Cada letra de <strong className="text-[#aab5ff]">ZENIT</strong> troca
              com a correspondente de <strong className="text-[#5ee0ee]">POLAR</strong>:
              Z↔P, E↔O, N↔L, I↔A e T↔R. Assim, “Zenit” vira “Polar”.
            </p>
            <p className="mt-2">
              A cifra é simétrica: para decifrar, basta colar o texto cifrado no
              mesmo campo. Acentos acompanham a letra, e o resto — ç, números,
              pontuação e emoji — fica como está.
            </p>
            <p className="mt-2">É brincadeira, não proteção de segredos.</p>
          </div>
        </details>
      </div>

      <main className="w-full sm:max-w-[640px] lg:max-w-[1050px] mx-auto px-5 lg:px-8 flex flex-col flex-1 min-h-0 lg:grid lg:grid-cols-2 lg:gap-5 lg:items-stretch relative">
        <section className="bg-[#141c2f] border border-[#283552] rounded-[22px] px-[18px] pt-2 pb-[18px] flex flex-col flex-1 min-h-[200px] lg:min-h-[320px] focus-within:border-[#9aa7ff] focus-within:ring-1 focus-within:ring-[#9aa7ff]">
          <div className="flex items-center min-h-[52px]">
            <label htmlFor="cipher-input" className="text-[13px] font-bold tracking-[0.12em] uppercase text-[#aab5ff]">Entrada</label>
            <div className="ml-auto flex gap-0.5">
              <RippleButton onClick={handlePaste} className="min-h-11 px-2.5 rounded-[10px] text-[#aebad2] text-[13.5px] font-medium hover:bg-white/5 active:scale-95">
                <ClipboardPaste className="w-[17px] h-[17px]" /> Colar
              </RippleButton>
              <RippleButton onClick={handleClear} className="min-h-11 px-2.5 rounded-[10px] text-[#aebad2] text-[13.5px] font-medium hover:bg-white/5 active:scale-95">
                <Trash2 className="w-[17px] h-[17px]" /> Limpar
              </RippleButton>
            </div>
          </div>
          <textarea
            id="cipher-input"
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Digite ou cole o texto aqui..."
            className="w-full flex-1 min-h-0 bg-transparent pt-1 font-mono text-[16.5px] leading-[1.62] resize-none focus:outline-none placeholder:text-[#8492ad]"
          />
          <p className="text-[#8492ad] text-[12.5px] mt-2">
            {plural(charCount, 'caractere', 'caracteres')} · {plural(wordCount, 'palavra', 'palavras')}
          </p>
        </section>

        <div className="h-[54px] flex-none grid place-items-center relative z-20 lg:absolute lg:left-1/2 lg:top-1/2 lg:-translate-x-1/2 lg:-translate-y-1/2 lg:h-auto">
          <span aria-hidden="true" className="absolute left-3 right-3 top-1/2 h-px bg-[#202a43] lg:hidden" />
          <RippleButton
            onClick={handleSwap}
            ariaLabel="Inverter campos"
            className={`relative w-12 h-12 rounded-full bg-[#1b2742] border border-[#35466d] text-[#c6d0e8] hover:bg-[#222f4f] active:scale-90 transition-transform duration-300 ${isSwapping ? 'rotate-180' : ''}`}
          >
            <ArrowDownUp className="w-5 h-5 lg:rotate-90" />
          </RippleButton>
        </div>

        <section className="bg-[#101a2a] border border-[#1e3a47] rounded-[22px] px-[18px] pt-2 pb-[18px] flex flex-col flex-1 min-h-[200px] lg:min-h-[320px]">
          <div className="flex items-center min-h-[52px]">
            <span id="resultado-titulo" className="text-[13px] font-bold tracking-[0.12em] uppercase text-[#5ee0ee]">Resultado</span>
          </div>
          <div
            role="region"
            aria-labelledby="resultado-titulo"
            tabIndex={0}
            className="w-full flex-1 min-h-0 pt-1 overflow-y-auto font-mono text-[16.5px] leading-[1.62] whitespace-pre-wrap break-words rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
          >
            {output === '' ? (
              <span className="text-[#8492ad]">A tradução aparecerá aqui...</span>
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
                            className="inline-block animate-reveal-in"
                            style={{ animationDelay: `${Math.min((token.start + i) * 12, 500)}ms` }}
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
        </section>
      </main>

      <footer className="w-full sm:max-w-[640px] lg:max-w-[1050px] mx-auto px-5 lg:px-8 pb-[max(1.125rem,env(safe-area-inset-bottom))]">
        <div className="flex gap-2.5 mt-4 md:justify-end">
          <RippleButton
            onClick={handleCopy}
            className={`flex-[1.35] md:flex-none md:min-w-[180px] h-14 rounded-2xl text-white text-base font-bold active:scale-[0.97] ${copied ? 'bg-emerald-700' : 'bg-[#5b5ce2] hover:bg-[#4f50d6]'}`}
          >
            {copied ? <Check className="w-5 h-5" /> : <Copy className="w-5 h-5" />}
            {copied ? 'Copiado!' : 'Copiar cifra'}
          </RippleButton>
          <RippleButton
            onClick={handleShare}
            className="flex-1 md:flex-none md:min-w-[170px] h-14 rounded-2xl border border-[#2d3a5a] text-[#d6deee] text-[15px] font-semibold hover:bg-white/5 active:scale-[0.97]"
          >
            <Share2 className="w-5 h-5" /> Compartilhar
          </RippleButton>
        </div>
        <p className="flex items-center justify-center gap-2 text-[#7f8da8] text-[12.5px] pt-3">
          <ShieldCheck aria-hidden="true" className="w-[15px] h-[15px]" />
          Privado e offline · o texto não sai do aparelho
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
          className={`bg-[#1b2742] text-slate-100 px-4 py-2.5 rounded-full text-sm font-semibold shadow-2xl ring-1 flex items-center gap-2 whitespace-nowrap ${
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
