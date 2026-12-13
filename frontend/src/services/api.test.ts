import { describe, it, expect, vi, afterEach } from 'vitest';
import { fetchMyBookings } from './api';
import { formatDate, formatShortDate } from '../lib/utils';

describe('fetchMyBookings date normalization (regression)', () => {
  const originalFetch = globalThis.fetch;

  afterEach(() => {
    globalThis.fetch = originalFetch;
    vi.restoreAllMocks();
  });

  it('maps Prisma dateTime into eventDate for bookings from GET /api/bookings/me', async () => {
    const bookings = [
      {
        id: 'bk-1',
        tickets: 2,
        unitPrice: 500,
        totalPrice: 1000,
        status: 'CONFIRMED',
        bookedAt: '2026-12-01T10:00:00Z',
        event: {
          id: 'evt-1',
          code: 'DEV-001',
          name: 'Incubyte Live',
          venue: 'Hyderabad',
          category: 'Concert',
          dateTime: '2027-01-15T18:30:00+05:30',
          ticketPrice: 500,
          availableSeats: 10,
          totalSeats: 50,
        },
      },
    ];

    globalThis.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ data: bookings }),
    }) as unknown as typeof fetch;

    const result = await fetchMyBookings();

    expect(result).toHaveLength(1);
    // Backend sends dateTime (Prisma), frontend expects eventDate
    expect(result[0].event.eventDate).toBe('2027-01-15T18:30:00+05:30');
    // History, quantities and prices preserved
    expect(result[0].tickets).toBe(2);
    expect(result[0].totalPrice).toBe(1000);
    expect(result[0].status).toBe('CONFIRMED');
  });

  it('prefers eventDate when both eventDate and dateTime are present', async () => {
    const bookings = [
      {
        id: 'bk-2',
        tickets: 1,
        unitPrice: 100,
        totalPrice: 100,
        status: 'CONFIRMED',
        bookedAt: '2026-12-01T10:00:00Z',
        event: {
          id: 'evt-2',
          code: 'DEV-002',
          name: 'Workshop',
          venue: 'Pune',
          category: 'Workshop',
          eventDate: '2027-03-01T09:00:00+05:30',
          dateTime: '2027-03-01T09:00:00+05:30',
          ticketPrice: 100,
          availableSeats: 5,
          totalSeats: 20,
        },
      },
    ];

    globalThis.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ data: bookings }),
    }) as unknown as typeof fetch;

    const result = await fetchMyBookings();
    expect(result[0].event.eventDate).toBe('2027-03-01T09:00:00+05:30');
  });
});

describe('formatDate safety (regression)', () => {
  it('returns Invalid date for undefined, null and malformed input without throwing', () => {
    expect(formatDate(undefined)).toBe('Invalid date');
    expect(formatDate(null)).toBe('Invalid date');
    expect(formatDate('not-a-date')).toBe('Invalid date');
  });

  it('formats a valid date string', () => {
    const out = formatDate('2027-01-15T18:30:00+05:30');
    expect(out).not.toBe('Invalid date');
    expect(out).toMatch(/2027/);
  });

  it('formatShortDate returns placeholder for missing/invalid input', () => {
    expect(formatShortDate(undefined)).toEqual({ month: '---', day: '---' });
    expect(formatShortDate('garbage')).toEqual({ month: '---', day: '---' });
  });
});
