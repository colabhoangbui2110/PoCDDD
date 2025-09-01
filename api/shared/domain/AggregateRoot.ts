import { DomainEvent } from './DomainEvent';

export abstract class AggregateRoot {
  private _domainEvents: DomainEvent[] = [];
  protected _version: number = 0;

  constructor(protected readonly _id: string) {}

  get id(): string {
    return this._id;
  }

  get version(): number {
    return this._version;
  }

  protected addDomainEvent(event: DomainEvent): void {
    this._domainEvents.push(event);
    this._version++;
  }

  public getDomainEvents(): DomainEvent[] {
    return [...this._domainEvents];
  }

  public clearDomainEvents(): void {
    this._domainEvents = [];
  }

  public markEventsAsCommitted(): void {
    this.clearDomainEvents();
  }
}