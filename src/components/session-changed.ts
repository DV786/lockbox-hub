// The session watcher keeps its own idea of when the session ends, so it is told when that changes.
const listeners = new Set<() => void>();

export const sessionChanged = () => listeners.forEach((listener) => listener());

export function onSessionChanged(listener: () => void) {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}
