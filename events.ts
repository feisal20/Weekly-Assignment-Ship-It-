export type DomainEvent = { type: string; payload: Record<string, unknown>; occurredAt: string };
type Listener = (event: DomainEvent) => void | Promise<void>;
const listeners = new Map<string, Set<Listener>>();
export function on(eventType: string, listener: Listener) { const group = listeners.get(eventType) ?? new Set<Listener>(); group.add(listener); listeners.set(eventType, group); return () => group.delete(listener); }
export async function emit(eventType: string, payload: Record<string, unknown>) { const event = { type: eventType, payload, occurredAt: new Date().toISOString() }; await Promise.all([...(listeners.get(eventType) ?? [])].map((listener) => listener(event))); }
