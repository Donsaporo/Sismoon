import type {
  BookingConfig,
  ExtraSelection,
  GuestInfo,
  InventoryProvider,
  QuoteResult,
  PaymentStart,
  Reservation,
  ReservationProvider,
  SearchQuery,
} from './types';
import { LobbyInventoryAdapter, LobbyReservationAdapter } from './LobbyAdapters';
import { isQuoteExpired } from './utils';

export class BookingService {
  private inventory: InventoryProvider;
  private reservations: ReservationProvider;
  private config: BookingConfig;

  constructor(config: BookingConfig) {
    this.config = config;
    this.inventory = new LobbyInventoryAdapter();
    this.reservations = new LobbyReservationAdapter();
  }

  async searchAvailability(query: SearchQuery) {
    return this.inventory.searchAvailability(query);
  }

  async getQuote(query: SearchQuery, accommodationId: string, planId: number | null, extras: ExtraSelection[]): Promise<QuoteResult | null> {
    return this.inventory.getQuote(query, accommodationId, planId, extras);
  }

  isQuoteValid(quote: QuoteResult | null): boolean {
    if (!quote) return false;
    return !isQuoteExpired(quote.expiresAt);
  }

  async startPayment(quote: QuoteResult, guest: GuestInfo, idempotencyKey: string): Promise<PaymentStart> {
    if (!this.isQuoteValid(quote)) throw new Error('La cotización ha expirado. Solicita una nueva.');
    return this.reservations.startPayment(quote, guest, idempotencyKey);
  }

  async createPendingReservation(quote: QuoteResult, guest: GuestInfo, idempotencyKey: string, paymentId: string): Promise<Reservation> {
    if (!this.isQuoteValid(quote)) {
      throw new Error('La cotización ha expirado. Solicita una nueva.');
    }
    return this.reservations.createPendingReservation(quote, guest, idempotencyKey, paymentId);
  }

  getReservation(lookupToken: string) {
    return this.reservations.getReservation(lookupToken);
  }
}
