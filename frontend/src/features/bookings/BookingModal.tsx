import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { X, Calendar, MapPin, AlertCircle, CheckCircle2, Ticket } from 'lucide-react';
import { formatCurrency, formatDate } from '../../lib/utils';
import { Event } from '../../types';

const bookingSchema = z.object({
  tickets: z.coerce
    .number({ invalid_type_error: 'Enter a number' })
    .int('Tickets must be a whole number')
    .min(1, 'Select at least 1 ticket')
    .max(10, 'Maximum 10 tickets per booking'),
});

type BookingFormData = z.infer<typeof bookingSchema>;

interface BookingModalProps {
  event: Event;
  onClose: () => void;
  onBooked?: () => void;
}

async function postBooking(eventId: string, tickets: number, authToken: string | null): Promise<void> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (authToken) headers.Authorization = `Bearer ${authToken}`;

  const res = await fetch(`/api/events/${eventId}/book`, {
    method: 'POST',
    headers,
    body: JSON.stringify({ tickets }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(Array.isArray(err.error) ? err.error.join(', ') : err.error || 'Booking failed');
  }
}

export const BookingModal: React.FC<BookingModalProps> = ({ event, onClose, onBooked }) => {
  const [serverError, setServerError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<BookingFormData>({
    resolver: zodResolver(bookingSchema),
    defaultValues: { tickets: 1 },
  });

  const tickets = watch('tickets');
  const total = event.ticketPrice * (tickets || 1);

  const onSubmit = async (data: BookingFormData) => {
    setServerError(null);
    setLoading(true);
    try {
      const token = localStorage.getItem('eventra_token');
      await postBooking(event.id, data.tickets, token);
      setSuccessMsg(true);
      onBooked?.();
      setTimeout(() => onClose(), 1800);
    } catch (err: unknown) {
      setServerError(err instanceof Error ? err.message : 'Booking failed');
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-brand-navy/60 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="booking-modal-title"
    >
      <div className="relative w-full max-w-md bg-white rounded-dialog shadow-xl border border-border overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 bg-bg-muted border-b border-border">
          <div className="flex items-center gap-2" id="booking-modal-title">
            <Ticket size={20} className="text-brand-crimson" />
            <h3 className="font-heading font-bold text-lg text-brand-navy">Book Tickets</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-button text-text-secondary hover:text-brand-navy hover:bg-white"
            aria-label="Close"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-5">
          {/* Event summary */}
          <div className="space-y-2">
            <div className="text-xs font-semibold text-brand-crimson uppercase tracking-wider">{event.category}</div>
            <h4 className="font-heading font-bold text-base text-brand-navy leading-snug">{event.name}</h4>
            <div className="flex items-center gap-2 text-sm text-text-secondary">
              <Calendar size={15} className="text-brand-crimson flex-shrink-0" />
              <span>{formatDate(event.eventDate)}</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-text-secondary">
              <MapPin size={15} className="text-brand-crimson flex-shrink-0" />
              <span>{event.venue}</span>
            </div>
            <div className="text-xs text-text-secondary">
              {event.availableSeats} seats available
            </div>
          </div>

          {/* Ticket quantity stepper */}
          <div>
            <label
              htmlFor="tickets"
              className="block text-xs font-semibold text-text-secondary uppercase tracking-wider mb-1.5"
            >
              Number of Tickets
            </label>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setValue('tickets', Math.max(1, (tickets || 1) - 1), { shouldValidate: true })}
                className="w-10 h-10 flex items-center justify-center bg-white border border-border rounded-button text-lg font-semibold text-brand-navy hover:bg-bg-muted transition-colors"
                aria-label="Decrease tickets"
              >
                −
              </button>
              <input
                id="tickets"
                type="number"
                min={1}
                max={Math.min(10, event.availableSeats)}
                {...register('tickets', { valueAsNumber: true })}
                className="w-16 px-3 py-2.5 bg-white border border-border rounded-input text-center text-sm font-semibold text-text-primary focus:outline-none focus:ring-2 focus:ring-brand-crimson/20 focus:border-brand-crimson"
              />
              <button
                type="button"
                onClick={() => setValue('tickets', Math.min(Math.min(10, event.availableSeats), (tickets || 1) + 1), { shouldValidate: true })}
                className="w-10 h-10 flex items-center justify-center bg-white border border-border rounded-button text-lg font-semibold text-brand-navy hover:bg-bg-muted transition-colors"
                aria-label="Increase tickets"
              >
                +
              </button>
            </div>
            {errors.tickets && <p className="mt-1.5 text-xs text-semantic-error">{errors.tickets.message}</p>}
          </div>

          {/* Price summary */}
          <div className="pt-4 border-t border-border flex items-center justify-between">
            <span className="text-sm font-medium text-text-secondary">Total</span>
            <span className="text-xl font-heading font-extrabold text-brand-navy">{formatCurrency(total)}</span>
          </div>

          <button
            type="submit"
            disabled={loading || successMsg}
            className="w-full py-3 bg-brand-crimson hover:bg-brand-crimson-hover text-white font-semibold text-sm rounded-button transition-colors shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Processing...' : successMsg ? 'Booking Confirmed' : 'Confirm Booking'}
          </button>

          {serverError && !successMsg && (
            <div className="flex items-start gap-2 p-3 text-sm text-semantic-error bg-red-50 border border-red-200 rounded-button">
              <AlertCircle size={16} className="flex-shrink-0 mt-0.5" />
              <span>{serverError}</span>
            </div>
          )}
          {successMsg && (
            <div className="flex items-center gap-2 p-3 text-sm text-semantic-success bg-green-50 border border-green-200 rounded-button">
              <CheckCircle2 size={16} className="flex-shrink-0" />
              <span>Tickets booked successfully.</span>
            </div>
          )}
        </form>
      </div>
    </div>
  );
};