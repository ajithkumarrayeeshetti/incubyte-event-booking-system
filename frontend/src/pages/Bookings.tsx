import React, { useEffect, useState, useCallback } from 'react';
import { Ticket, MapPin, Calendar, XCircle, Banknote, RotateCcw } from 'lucide-react';
import { Booking } from '../types';
import { fetchMyBookings, cancelBooking } from '../services/api';
import { formatCurrency, formatDate } from '../lib/utils';
import { EmptyState } from '../components/feedback/EmptyState';

export const Bookings: React.FC = () => {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [cancellingId, setCancellingId] = useState<string | null>(null);
  const [cancelError, setCancelError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setBookings(await fetchMyBookings());
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to load bookings');
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleCancel = async (bookingId: string) => {
    setCancelError(null);
    setCancellingId(bookingId);
    try {
      await cancelBooking(bookingId);
      await load();
    } catch (err: unknown) {
      setCancelError(err instanceof Error ? err.message : 'Cancellation failed');
      setCancellingId(null);
    }
  };

  const canCancel = (b: Booking) =>
    b.status === 'CONFIRMED' &&
    new Date(b.event.eventDate || (b.event as Event & { dateTime?: string }).dateTime).getTime() > Date.now();

  if (loading) {
    return (
      <div className="space-y-4">
        <h1 className="font-heading font-extrabold text-2xl sm:text-3xl text-brand-navy">My Bookings</h1>
        <div className="space-y-3">
          {Array.from({ length: 2 }).map((_, i) => (
            <div key={i} className="h-28 bg-white rounded-poster border border-border animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl">
      <h1 className="font-heading font-extrabold text-2xl sm:text-3xl text-brand-navy mb-1">My Bookings</h1>
      <p className="text-sm text-text-secondary mb-6">Your ticket history — confirmed and cancelled.</p>

      {error && (
        <EmptyState type="error" description={error} onAction={load} actionLabel="Retry" />
      )}

      {!error && bookings.length === 0 && (
        <EmptyState
          title="No bookings yet"
          description="Tickets you book will appear here. Head to Discover to find events."
          actionLabel="Browse Events"
        />
      )}

      {!error && bookings.length > 0 && (
        <div className="space-y-4">
          {cancelError && (
            <div className="flex items-start gap-2 p-3 text-sm text-semantic-error bg-red-50 border border-red-200 rounded-button">
              <XCircle size={16} className="flex-shrink-0 mt-0.5" />
              <span>{cancelError}</span>
            </div>
          )}

          {bookings.map((b) => {
            const isCancelled = b.status === 'CANCELLED';
            return (
              <article key={b.id} className="bg-white rounded-poster border border-border overflow-hidden">
                <div className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-heading font-bold text-brand-navy">{b.event.name}</h3>
                      <span
                        data-testid="booking-status"
                        className={`booking-status text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                          isCancelled
                            ? 'bg-gray-100 text-text-secondary'
                            : 'bg-green-50 text-semantic-success'
                        }`}
                      >
                        {isCancelled ? 'Cancelled' : 'Confirmed'}
                      </span>
                    </div>

                    <div className="mt-2 space-y-1.5 text-sm text-text-secondary">
                      <div className="flex items-center gap-1.5">
                        <Calendar size={14} className="text-brand-crimson flex-shrink-0" />
                        {formatDate(b.event.eventDate || (b.event as Event & { dateTime?: string }).dateTime)}
                      </div>
                      <div className="flex items-center gap-1.5">
                        <MapPin size={14} className="text-brand-crimson flex-shrink-0" />
                        {b.event.venue}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-6 sm:gap-8 sm:flex-col sm:items-end">
                    <div className="text-right">
                      <div className="flex items-center justify-end gap-1.5 text-sm font-semibold text-brand-navy">
                        <Ticket size={14} className="text-brand-crimson" />
                        {b.tickets} {b.tickets === 1 ? 'ticket' : 'tickets'}
                      </div>
                      <div className="flex items-center justify-end gap-1.5 font-heading font-extrabold text-brand-navy">
                        <Banknote size={14} className="text-brand-crimson" />
                        {formatCurrency(Number(b.totalPrice))}
                      </div>
                    </div>

                    {!isCancelled && canCancel(b) && (
                      <button
                        onClick={() => handleCancel(b.id)}
                        disabled={cancellingId === b.id}
                        className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-semantic-error bg-red-50 hover:bg-red-100 border border-red-200 rounded-button transition-colors disabled:opacity-50"
                      >
                        <RotateCcw size={13} />
                        {cancellingId === b.id ? 'Cancelling…' : 'Cancel Booking'}
                      </button>
                    )}
                    {isCancelled && b.cancelledAt && (
                      <div className="text-xs text-text-secondary">
                        Cancelled {formatDate(b.cancelledAt)}
                      </div>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};