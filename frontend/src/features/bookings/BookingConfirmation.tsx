import React from 'react';
import { X, CheckCircle2, Calendar, MapPin, Ticket } from 'lucide-react';
import { Event } from '../../types';
import { formatDate } from '../../lib/utils';

interface BookingConfirmationProps {
  event: Event;
  booking: {
    id: string;
    tickets: number;
    unitPrice: number;
    totalPrice: number;
    status: string;
    bookedAt: string;
  };
  onViewBookings: () => void;
  onContinueExploring: () => void;
}

export const BookingConfirmation: React.FC<BookingConfirmationProps> = ({
  event,
  booking,
  onViewBookings,
  onContinueExploring,
}) => {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-brand-navy/60 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirmation-title"
    >
      <div className="relative w-full max-w-md bg-white rounded-dialog shadow-xl border border-border overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 bg-bg-muted border-b border-border">
          <div className="flex items-center gap-2" id="confirmation-title">
            <CheckCircle2 size={20} className="text-semantic-success" />
            <h3 className="font-heading font-bold text-lg text-brand-navy">Booking Confirmed</h3>
          </div>
          <button
            onClick={() => {}}
            className="p-1 rounded-button text-text-secondary hover:text-brand-navy hover:bg-white"
            aria-label="Close"
          >
            <X size={20} />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {/* Success Indicator */}
          <div className="text-center space-y-3">
            <div className="mx-auto w-16 h-16 rounded-full bg-green-50 flex items-center justify-center">
              <CheckCircle2 size={32} className="text-semantic-success" />
            </div>
            <h3 className="font-heading font-bold text-xl text-brand-navy">Booking Confirmed</h3>
            <p className="text-sm text-text-secondary">Your tickets have been successfully booked.</p>
          </div>

          {/* Booking Reference */}
          <div className="pt-4 border-t border-border flex items-center justify-between text-sm font-medium">
            <span className="text-text-secondary">Booking Reference</span>
            <span className="font-mono font-semibold text-brand-navy">{booking.id.slice(0, 8).toUpperCase()}</span>
          </div>

          {/* Event Preview */}
          <div className="space-y-2">
            <div className="flex items-center gap-3">
              <div className="w-14 h-14 rounded-button bg-brand-navy/5 flex items-center justify-center text-brand-navy">
                <Ticket size={24} />
              </div>
              <div>
                <div className="text-xs font-medium text-brand-crimson uppercase tracking-wider">
                  {event.category}
                </div>
                <h4 className="font-heading font-bold text-base text-brand-navy">{event.name}</h4>
              </div>
            </div>
            <div className="flex items-center gap-2 text-sm text-text-secondary">
              <Calendar size={16} className="text-brand-crimson flex-shrink-0" />
              <span>{formatDate(event.eventDate)}</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-text-secondary">
              <MapPin size={16} className="text-brand-crimson flex-shrink-0" />
              <span>{event.venue}</span>
            </div>
          </div>

          {/* Booking Details */}
          <div className="pt-4 border-t border-border space-y-3">
            <div className="flex items-center justify-between text-sm font-medium">
              <span className="text-text-secondary">Tickets</span>
              <span className="font-semibold text-brand-navy">{booking.tickets}</span>
            </div>
            <div className="flex items-center justify-between text-sm font-medium">
              <span className="text-text-secondary">Unit Price</span>
              <span className="font-semibold text-brand-navy">{event.ticketPrice.toLocaleString('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 })}</span>
            </div>
            <div className="flex items-center justify-between text-sm font-medium">
              <span className="text-text-secondary">Total Amount</span>
              <span className="font-heading font-extrabold text-brand-navy">
                {booking.totalPrice.toLocaleString('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 })}
              </span>
            </div>
            <div className="flex items-center justify-between text-sm font-medium">
              <span className="text-text-secondary">Status</span>
              <span className="px-2 py-0.5 bg-green-50 text-semantic-success text-xs font-bold uppercase tracking-wider rounded-full">
                Confirmed
              </span>
            </div>
          </div>

          {/* Booking Date */}
          <div className="pt-4 border-t border-border flex items-center justify-between text-sm font-medium">
            <span className="text-text-secondary">Booked On</span>
            <span className="font-medium text-brand-navy">{new Date(booking.bookedAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}</span>
          </div>

          {/* Actions */}
          <div className="pt-4 space-y-3">
            <button
              onClick={onViewBookings}
              className="w-full py-3 bg-brand-crimson hover:bg-brand-crimson-hover text-white font-semibold text-sm rounded-button transition-colors shadow-sm"
            >
              View My Bookings
            </button>
            <button
              onClick={onContinueExploring}
              className="w-full py-3 text-sm font-semibold text-brand-navy hover:text-brand-crimson hover:bg-bg-muted rounded-button transition-colors border border-border"
            >
              Continue Exploring
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};