import React, { useState } from 'react';
import { Event } from '../../types';
import { getEventImage } from '../../lib/images';
import { formatCurrency, formatDate } from '../../lib/utils';
import { Calendar, MapPin, Ticket, ChevronLeft, ChevronRight } from 'lucide-react';

interface FeaturedEventProps {
  events: Event[];
  onBookEvent: (event: Event) => void;
}

export const FeaturedEvent: React.FC<FeaturedEventProps> = ({ events, onBookEvent }) => {
  const [currentIndex, setCurrentIndex] = useState(0);

  if (!events || events.length === 0) return null;

  const currentEvent = events[currentIndex] || events[0];
  const imageUrl = getEventImage(currentEvent.category, currentEvent.imageUrl);

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev === 0 ? events.length - 1 : prev - 1));
  };

  const handleNext = () => {
    setCurrentIndex((prev) => (prev === events.length - 1 ? 0 : prev + 1));
  };

  return (
    <section className="relative w-full rounded-featured overflow-hidden shadow-lg border border-border bg-brand-navy text-white">
      {/* Background Image with Dark Gradient Overlay */}
      <div className="absolute inset-0 z-0">
        <img
          src={imageUrl}
          alt={currentEvent.name}
          className="w-full h-full object-cover object-center opacity-40 transition-opacity duration-500"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-brand-navy via-brand-navy/70 to-transparent" />
      </div>

      {/* Content Area */}
      <div className="relative z-10 p-6 sm:p-10 lg:p-12 min-h-[380px] sm:min-h-[440px] flex flex-col justify-end">
        <div className="max-w-3xl space-y-4">
          {/* Category Badge & Code */}
          <div className="flex items-center gap-3">
            <span className="px-3 py-1 bg-brand-crimson text-white text-xs font-bold uppercase tracking-wider rounded-full shadow-sm">
              {currentEvent.category}
            </span>
            <span className="text-xs font-mono text-gray-300 tracking-wider">
              CODE: {currentEvent.code}
            </span>
          </div>

          {/* Event Title */}
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-heading font-extrabold tracking-tight leading-tight text-white">
            {currentEvent.name}
          </h1>

          {/* Metadata Grid */}
          <div className="flex flex-wrap items-center gap-6 text-sm text-gray-200 pt-1">
            <div className="flex items-center gap-2">
              <Calendar size={18} className="text-brand-crimson" />
              <span>{formatDate(currentEvent.eventDate)}</span>
            </div>
            <div className="flex items-center gap-2">
              <MapPin size={18} className="text-brand-crimson" />
              <span>{currentEvent.venue}</span>
            </div>
            <div className="flex items-center gap-2 font-semibold text-white">
              <Ticket size={18} className="text-brand-crimson" />
              <span>{formatCurrency(currentEvent.ticketPrice)} / ticket</span>
            </div>
          </div>

          {/* Actions */}
          <div className="pt-4 flex items-center gap-4">
            <button
              onClick={() => onBookEvent(currentEvent)}
              className="px-6 py-3 bg-brand-crimson hover:bg-brand-crimson-hover text-white font-semibold text-sm rounded-button transition-all shadow-md flex items-center gap-2"
            >
              <Ticket size={18} />
              Book Tickets Now
            </button>
            <span className="text-xs text-gray-300 font-medium">
              {currentEvent.availableSeats} seats remaining
            </span>
          </div>
        </div>
      </div>

      {/* Manual Slider Navigation (If > 1 event) */}
      {events.length > 1 && (
        <div className="absolute bottom-6 right-6 z-20 flex items-center gap-2">
          <button
            onClick={handlePrev}
            className="p-2 bg-white/10 hover:bg-white/20 backdrop-blur-md rounded-full text-white transition-colors"
            aria-label="Previous featured event"
          >
            <ChevronLeft size={20} />
          </button>
          <span className="text-xs font-medium text-white/80 px-2">
            {currentIndex + 1} / {events.length}
          </span>
          <button
            onClick={handleNext}
            className="p-2 bg-white/10 hover:bg-white/20 backdrop-blur-md rounded-full text-white transition-colors"
            aria-label="Next featured event"
          >
            <ChevronRight size={20} />
          </button>
        </div>
      )}
    </section>
  );
};