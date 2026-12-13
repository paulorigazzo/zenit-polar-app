const duration = 6000;

export function createClearUndo() {
  let saved = '';
  let deadline = 0;
  let timer: ReturnType<typeof setTimeout> | undefined;

  function discard() {
    clearTimeout(timer);
    saved = '';
    deadline = 0;
  }

  function save(text: string, onExpire: () => void) {
    discard();
    if (!text) return false;
    saved = text;
    deadline = Date.now() + duration;
    timer = setTimeout(() => {
      discard();
      onExpire();
    }, duration);
    return true;
  }

  function take() {
    // A background tab can delay the timeout beyond the actual deadline.
    const text = Date.now() < deadline ? saved : '';
    discard();
    return text;
  }

  return { save, take, discard };
}
