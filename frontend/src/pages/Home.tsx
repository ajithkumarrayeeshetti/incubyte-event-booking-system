import React, { useState, useEffect, useCallback } from 'react';
import { Event, SearchFilters } from '../types';
import { fetchEvents } from '../services/api';
import { FeaturedEvent } from '../components/events/FeaturedEvent';
import { EventSearch } from '../components/events/EventSearch';
import { CategoryPills } from '../components/events/CategoryPills';
import { EventCard } from '../components/events/EventCard';
import { EmptyState } from '../components/feedback/EmptyState';
import { BookingModal } from '../features/bookings/BookingModal';
import { useAuth } from '../features/auth/AuthContext';
import { LogIn, CheckCircle2 } from 'lucide-react';

export const Home: React.FC = () => {
  const { isAuthenticated } = useAuth();
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filters, setFilters] = useState<SearchFilters>({});
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);
  const [showAuth, setShowAuth] = useState(false);
  const [bookingSuccess, setBookingSuccess] = useState(false);

  const fetch = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchEvents(filters);
      setEvents(data);
    } catch (err: unknown) {
      if (err instanceof Error && err.message === 'UNAUTHORIZED') {
        setError('SIGNIN_REQUIRED');
      } else {
        setError(err instanceof Error ? err.message : 'Failed to fetch events');
      }
    }
    setLoading(false);
  }, [filters]);

  useEffect(() => {
    fetch();
  }, [fetch]);

  const handleBookEvent = (event: Event) => {
    if (!isAuthenticated) {
      setShowAuth(true);
      return;
    }
    setSelectedEvent(event);
  };

  const handleBookingSuccess = () => {
    setSelectedEvent(null);
    setBookingSuccess(true);
    setTimeout(() => setBookingSuccess(false), 3000);
  };

  return (
    <div className="w-full">
      <div className="mb-8">
        {events.length > 0 && <FeaturedEvent events={events} onBookEvent={handleBookEvent} />}
      </div>

      <div className="mb-6">
        <EventSearch
          filters={filters}
          onFilterChange={setFilters}
          onClearFilters={() => setFilters({})}
        />
      </div>

      <div className="mb-6">
        <CategoryPills
          selectedCategory={filters.category || ''}
          onSelectCategory={(category) => setFilters({ ...filters, category: category || undefined })}
        />
      </div>

      {loading && !error && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="bg-white rounded-poster border border-border animate-pulse h-72" />
          ))}
        </div>
      )}

      {!loading && error === 'SIGNIN_REQUIRED' && (
        <div className="col-span-full">
          <EmptyState
            type="empty"
            title="Sign in to explore events"
            description="Event discovery requires an account. Sign in or create an account to see upcoming events."
            onAction={() => setShowAuth(true)}
            actionLabel="Sign In"
          />
        </div>
      )}

      {!loading && error && error !== 'SIGNIN_REQUIRED' && (
        <div className="col-span-full">
          <EmptyState type="error" description={error} onAction={fetch} actionLabel="Retry" />
        </div>
      )}

      {!loading && !error && events.length === 0 && (
        <div className="col-span-full">
          <EmptyState onAction={() => setFilters({})} />
        </div>
      )}

      {!loading && !error && events.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {events.map((event) => (
            <EventCard key={event.id} event={event} onBook={handleBookEvent} />
          ))}
        </div>
      )}

      {selectedEvent && (
        <BookingModal event={selectedEvent} onClose={() => setSelectedEvent(null)} onBooked={handleBookingSuccess} />
      )}

      {bookingSuccess && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-brand-navy/60 backdrop-blur-sm">
          <div className="w-full max-w-md bg-white rounded-dialog shadow-xl border border-border p-8 text-center space-y-4">
            <div className="mx-auto w-16 h-16 rounded-full bg-green-50 flex items-center justify-center">
              <CheckCircle2 size={32} className="text-semantic-success" />
            </div>
            <h3 className="font-heading font-bold text-xl text-brand-navy">Booking Confirmed</h3>
            <p className="text-sm text-text-secondary">Your tickets have been booked successfully.</p>
            <button
              onClick={() => setBookingSuccess(false)}
              className="w-full py-2.5 bg-brand-crimson hover:bg-brand-crimson-hover text-white font-semibold text-sm rounded-button transition-colors"
            >
              Continue Exploring
            </button>
          </div>
        </div>
      )}

      {showAuth && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-brand-navy/60 backdrop-blur-sm">
          <div className="w-full max-w-md bg-white rounded-dialog shadow-xl border border-border p-8 text-center space-y-4">
            <div className="mx-auto w-14 h-14 rounded-full bg-bg-muted flex items-center justify-center">
              <LogIn size={26} className="text-brand-crimson" />
            </div>
            <h3 className="font-heading font-bold text-xl text-brand-navy">Sign in required</h3>
            <p className="text-sm text-text-secondary">
              Create an account to book tickets for {selectedEvent?.name || 'events'}.
            </p>
            <button
              onClick={() => {
                setShowAuth(false);
                window.location.href = '#/auth';
              }}
              className="w-full py-2.5 bg-brand-crimson hover:bg-brand-crimson-hover text-white font-semibold text-sm rounded-button transition-colors"
            >
              Go to Sign In
            </button>
            <button
              onClick={() => setShowAuth(false)}
              className="w-full py-2.5 text-sm font-medium text-text-secondary hover:text-brand-navy"
            >
              Maybe Later
            </button>
          </div>
        </div>
      )}
    </div>
  );
};