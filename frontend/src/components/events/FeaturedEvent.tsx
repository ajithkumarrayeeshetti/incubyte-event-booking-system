import React, { useState } from 'react';
import { Event } from '../../types';
import { getHeroImage } from '../../lib/images';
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
  const imageUrl = getHeroImage(currentEvent.category);

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev === 0 ? events.length - 1 : prev - 1));
  };

  const handleNext = () => {
    setCurrentIndex((prev) => (prev === events.length - 1 ? 0 : prev + 1));
  };

  return (
    <section className="relative w-full rounded-featured overflow-hidden shadow-xl border border-border bg-brand-navy text-white">
      {/* Background Image with Controlled Editorial Gradient Overlay */}
      <div className="absolute inset-0 z-0">
        <img
          src={imageUrl}
          alt={currentEvent.name}
          className="w-full h-full object-cover object-center opacity-55 transition-opacity duration-500 scale-105"
          fetchPriority="high"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-brand-navy via-brand-navy/60 to-transparent" />
      </div>

      {/* Content Area */}
      <div className="relative z-10 p-6 sm:p-10 lg:p-12 min-h-[400px] sm:min-h-[460px] flex flex-col justify-end">
        <div className="max-w-3xl space-y-4">
          <div className="flex items-center gap-3">
            <span className="px-3.5 py-1.5 bg-brand-crimson text-white text-xs font-bold uppercase tracking-wider rounded-full shadow-sm">
              {currentEvent.category}
            </span>
          </div>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-heading font-extrabold tracking-tight leading-tight text-white drop-shadow-sm">
            {currentEvent.name}
          </h1>

          <div className="flex flex-wrap items-center gap-6 text-sm text-gray-200 pt-1 font-medium">
            <div className="flex items-center gap-2">
              <Calendar size={18} className="text-brand-crimson" />
              <span>{formatDate(currentEvent.eventDate)}</span>
            </div>
            <div className="flex items-center gap-2">
              <MapPin size={18} className="text-brand-crimson" />
              <span>{currentEvent.venue}</span>
            </div>
            <div className="flex items-center gap-2 font-bold text-white">
              <Ticket size={18} className="text-brand-crimson" />
              <span>From {formatCurrency(currentEvent.ticketPrice)}</span>
            </div>
          </div>

          <div className="pt-4 flex flex-wrap items-center gap-4">
            <button
              onClick={() => onBookEvent(currentEvent)}
              className="px-6 py-3.5 bg-brand-crimson hover:bg-brand-crimson-hover text-white font-semibold text-sm rounded-button transition-all shadow-md flex items-center gap-2"
            >
              <Ticket size={18} />
              Book Tickets Now
            </button>
            <span className="text-xs text-gray-300 font-medium">
              {currentEvent.availableSeats} seats available
            </span>
          </div>
        </div>
      </div>

      {events.length > 1 && (
        <div className="absolute bottom-6 right-6 z-20 flex items-center gap-2 bg-black/30 backdrop-blur-md p-1.5 rounded-full border border-white/10">
          <button
            onClick={handlePrev}
            className="p-2 hover:bg-white/20 rounded-full text-white transition-colors"
            aria-label="Previous featured event"
          >
            <ChevronLeft size={18} />
          </button>
          <span className="text-xs font-semibold text-white px-2">
            {currentIndex + 1} / {events.length}
          </span>
          <button
            onClick={handleNext}
            className="p-2 hover:bg-white/20 rounded-full text-white transition-colors"
            aria-label="Next featured event"
          >
            <ChevronRight size={18} />
          </button>
        </div>
      )}
    </section>
  );
};