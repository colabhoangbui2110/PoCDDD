// Common value objects used across bounded contexts

export class Email {
  private readonly value: string;

  constructor(email: string) {
    if (!this.isValid(email)) {
      throw new Error('Invalid email format');
    }
    this.value = email.toLowerCase();
  }

  public getValue(): string {
    return this.value;
  }

  public equals(other: Email): boolean {
    return this.value === other.value;
  }

  private isValid(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  public toString(): string {
    return this.value;
  }
}

export class Money {
  private readonly amount: number; // in cents
  private readonly currency: string;

  constructor(amount: number, currency: string = 'USD') {
    if (amount < 0) {
      throw new Error('Amount cannot be negative');
    }
    if (!currency || currency.length !== 3) {
      throw new Error('Currency must be a 3-letter code');
    }
    this.amount = Math.round(amount);
    this.currency = currency.toUpperCase();
  }

  public getAmount(): number {
    return this.amount;
  }

  public getCurrency(): string {
    return this.currency;
  }

  public getAmountInDollars(): number {
    return this.amount / 100;
  }

  public add(other: Money): Money {
    if (this.currency !== other.currency) {
      throw new Error('Cannot add money with different currencies');
    }
    return new Money(this.amount + other.amount, this.currency);
  }

  public subtract(other: Money): Money {
    if (this.currency !== other.currency) {
      throw new Error('Cannot subtract money with different currencies');
    }
    return new Money(this.amount - other.amount, this.currency);
  }

  public multiply(factor: number): Money {
    return new Money(this.amount * factor, this.currency);
  }

  public equals(other: Money): boolean {
    return this.amount === other.amount && this.currency === other.currency;
  }

  public toString(): string {
    return `${this.getAmountInDollars().toFixed(2)} ${this.currency}`;
  }
}

export class DateRange {
  private readonly startDate: Date;
  private readonly endDate: Date;

  constructor(startDate: Date, endDate: Date) {
    if (startDate >= endDate) {
      throw new Error('Start date must be before end date');
    }
    this.startDate = new Date(startDate);
    this.endDate = new Date(endDate);
  }

  public getStartDate(): Date {
    return new Date(this.startDate);
  }

  public getEndDate(): Date {
    return new Date(this.endDate);
  }

  public getDurationInDays(): number {
    const diffTime = this.endDate.getTime() - this.startDate.getTime();
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  }

  public contains(date: Date): boolean {
    return date >= this.startDate && date <= this.endDate;
  }

  public overlaps(other: DateRange): boolean {
    return this.startDate <= other.endDate && this.endDate >= other.startDate;
  }

  public equals(other: DateRange): boolean {
    return this.startDate.getTime() === other.startDate.getTime() &&
           this.endDate.getTime() === other.endDate.getTime();
  }

  public toString(): string {
    return `${this.startDate.toISOString().split('T')[0]} to ${this.endDate.toISOString().split('T')[0]}`;
  }
}

export class Priority {
  private readonly value: number;
  private readonly label: string;

  public static readonly LOW = new Priority(1, 'Low');
  public static readonly MEDIUM = new Priority(2, 'Medium');
  public static readonly HIGH = new Priority(3, 'High');
  public static readonly CRITICAL = new Priority(4, 'Critical');

  private constructor(value: number, label: string) {
    this.value = value;
    this.label = label;
  }

  public getValue(): number {
    return this.value;
  }

  public getLabel(): string {
    return this.label;
  }

  public isHigherThan(other: Priority): boolean {
    return this.value > other.value;
  }

  public equals(other: Priority): boolean {
    return this.value === other.value;
  }

  public toString(): string {
    return this.label;
  }

  public static fromValue(value: number): Priority {
    switch (value) {
      case 1: return Priority.LOW;
      case 2: return Priority.MEDIUM;
      case 3: return Priority.HIGH;
      case 4: return Priority.CRITICAL;
      default: throw new Error(`Invalid priority value: ${value}`);
    }
  }

  public static fromLabel(label: string): Priority {
    switch (label.toLowerCase()) {
      case 'low': return Priority.LOW;
      case 'medium': return Priority.MEDIUM;
      case 'high': return Priority.HIGH;
      case 'critical': return Priority.CRITICAL;
      default: throw new Error(`Invalid priority label: ${label}`);
    }
  }
}