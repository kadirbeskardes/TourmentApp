// Lightweight event emitter implementation (React Native friendly, no Node 'events' dependency)
type Handler = (...args: any[]) => void;

class SimpleEmitter {
  private listeners: Record<string, Set<Handler>> = {};

  on(event: string, handler: Handler) {
    if (!this.listeners[event]) this.listeners[event] = new Set();
    this.listeners[event].add(handler);
  }

  off(event: string, handler: Handler) {
    this.listeners[event]?.delete(handler);
  }

  emit(event: string, ...args: any[]) {
    if (!this.listeners[event]) return;
    // Clone to avoid mutation mid-iteration
    const handlers = Array.from(this.listeners[event]!);
    handlers.forEach(h => {
      try { h(...args); } catch (e) { console.log('[authEvents] handler error', e); }
    });
  }
}

export const authEvents = new SimpleEmitter();
export const AUTH_UNAUTHORIZED = 'auth:unauthorized';
export function emitUnauthorized() { authEvents.emit(AUTH_UNAUTHORIZED); }
