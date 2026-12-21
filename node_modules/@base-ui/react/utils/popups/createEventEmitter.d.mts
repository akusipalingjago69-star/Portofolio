/**
 * An event emitter whose events and payloads are listed in `EventMap`.
 */
export interface EventEmitter<EventMap extends object> {
  emit<Name extends keyof EventMap & string>(event: Name, data: EventMap[Name]): void;
  on<Name extends keyof EventMap & string>(event: Name, handler: (data: EventMap[Name]) => void): void;
  off<Name extends keyof EventMap & string>(event: Name, handler: (data: EventMap[Name]) => void): void;
}
export declare function createEventEmitter<EventMap extends object>(): EventEmitter<EventMap>;