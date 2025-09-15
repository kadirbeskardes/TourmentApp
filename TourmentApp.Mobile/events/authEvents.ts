import { EventEmitter } from 'events';

// Simple singleton event emitter for auth-related events
class AuthEventBus extends EventEmitter {}

export const authEvents = new AuthEventBus();

export const AUTH_UNAUTHORIZED = 'auth:unauthorized';

export function emitUnauthorized() {
  authEvents.emit(AUTH_UNAUTHORIZED);
}
