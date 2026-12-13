import React from 'react';
import { Event } from '../../types';
import { getEventImage } from '../../lib/images';
import { formatCurrency, formatShortDate } from '../../lib/utils';
import { MapPin, Ticket } from 'lucide-react';

interface EventCardProps {
  event: Event;
  onBook: (event: Event) => void;
}

export const EventCard: React.FC<EventCardProps> = ({ event, onBook }) => {
  const imageUrl = event.imageUrl || getEventImage(event.category);
  const { month, day } = formatShortDate(event.eventDate);
  const isSoldOut = event.availableSeats <= 0;

  return (
    <div className="group bg-white rounded-poster overflow-hidden border border-border hover:border-brand-navy/30 transition-all duration-300 flex flex-col h-full shadow-sm hover:shadow-md">
      {/* Poster Image Container */}
      <div className="relative aspect-[16/10] overflow-hidden bg-brand-navy">
        <img
          src={imageUrl}
          alt={event.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
          loading="lazy"
        />
        {/* Category Overlay */}
        <div className="absolute top-3 left-3 bg-brand-navy/80 backdrop-blur-md text-white text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full border border-white/10">
          {event.category}
        </div>

        {/* Date Badge Overlay */}
        <div className="absolute top-3 right-3 bg-white text-brand-navy rounded-button p-2 text-center shadow-md border border-border min-w-[48px]">
          <div className="text-[10px] font-bold text-brand-crimson uppercase tracking-wider">{month}</div>
          <div className="text-lg font-heading font-extrabold leading-none">{day}</div>
        </div>

        {/* Sold Out Overlay if applicable */}
        {isSoldOut && (
          <div className="absolute inset-0 bg-brand-navy/80 backdrop-blur-sm flex items-center justify-center">
            <span className="bg-semantic-error text-white font-heading font-bold text-sm uppercase tracking-widest px-4 py-1.5 rounded-full shadow-lg">
              Sold Out
            </span>
          </div>
        )}
      </div>

      {/* Content Details */}
      <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
        <div className="space-y-2">
          {/* Code */}
          <div className="text-[11px] font-mono text-text-secondary tracking-wider uppercase">
            {event.code}
          </div>
          {/* Title */}
          <h3 className="font-heading font-bold text-lg text-brand-navy group-hover:text-brand-crimson transition-colors line-clamp-2 leading-snug">
            {event.name}
          </h3>
          {/* Venue */}
          <div className="flex items-center gap-1.5 text-xs text-text-secondary pt-1">
            <MapPin size={14} className="text-brand-crimson flex-shrink-0" />
            <span className="truncate">{event.venue}</span>
          </div>
        </div>

        {/* Footer info: Price & Action */}
        <div className="pt-3 border-t border-border flex items-center justify-between">
          <div>
            <div className="text-[11px] font-medium text-text-secondary">Price</div>
            <div className="font-heading font-extrabold text-base text-brand-navy">
              {formatCurrency(event.ticketPrice)}
            </div>
          </div>

          <button
            onClick={() => onBook(event)}
            disabled={isSoldOut}
            className={`px-4 py-2 text-xs font-semibold rounded-button transition-colors flex items-center gap-1.5 ${
              isSoldOut
                ? 'bg-bg-muted text-text-secondary cursor-not-allowed'
                : 'bg-brand-navy hover:bg-black text-white shadow-sm'
            }`}
          >
            <Ticket size={14} />
            {isSoldOut ? 'Sold Out' : 'Book Now'}
          </button>
        </div>
      </div>
    </div>
  );
};