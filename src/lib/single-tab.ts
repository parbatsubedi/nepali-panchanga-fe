/**
 * Two tabs changing the same keys would break them, so only one runs messages.
 * The newest tab asks the older one to let go, and takes its place.
 */
const lockName = "puja-connect";

export function holdTab(
  locks: LockManager,
  channel: BroadcastChannel,
  onHeld: () => void,
  onLost: () => void,
  patience = 3000,
): () => void {
  let release = () => {};
  let over = false;
  const waiting = new AbortController();

  const end = (lost: boolean) => {
    if (over) return;
    over = true;
    clearTimeout(timer);
    waiting.abort();
    if (lost) onLost();
    // Lets the page close its socket before the next tab starts on the keys.
    setTimeout(() => release(), 0);
  };
  const hold = () => {
    if (over) return Promise.resolve();
    clearTimeout(timer);
    onHeld();
    return new Promise<void>((resolve) => (release = resolve));
  };

  channel.onmessage = () => end(true);
  channel.postMessage("take-over");
  // Waits its turn: the same page may ask twice before the first one has let go.
  locks.request(lockName, { signal: waiting.signal }, hold).catch(() => {
    if (!waiting.signal.aborted) end(true);
  });
  // A frozen tab cannot answer, so the lock is taken from it.
  const timer = setTimeout(() => {
    waiting.abort();
    locks.request(lockName, { steal: true }, hold).catch(() => end(true));
  }, patience);

  return () => end(false);
}
