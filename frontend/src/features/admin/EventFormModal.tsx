import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { X, Calendar, IndianRupee, AlertCircle } from 'lucide-react';
import { Event } from '../../types';

const eventFormSchema = z.object({
  code: z.string().min(1, 'Event code is required').max(50, 'Event code too long').trim(),
  name: z.string().min(1, 'Event name is required').max(200, 'Event name too long').trim(),
  venue: z.string().min(1, 'Venue is required').max(200, 'Venue name too long').trim(),
  category: z.string().min(1, 'Category is required').max(100, 'Category too long').trim(),
  eventDate: z.string().min(1, 'Event date is required'),
  eventTime: z.string().min(1, 'Event time is required'),
  ticketPrice: z.coerce.number().min(0, 'Ticket price must be non-negative').finite(),
  availableSeats: z.coerce.number().int('Seats must be an integer').min(0, 'Seats must be non-negative').max(1000000, 'Too many seats'),
});

type EventFormData = z.infer<typeof eventFormSchema>;

interface EventFormModalProps {
  event?: Event;
  onClose: () => void;
  onSubmit: (data: Record<string, unknown>) => void;
}

const inputClasses =
  'w-full px-3.5 py-2.5 bg-white border border-border rounded-input text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-brand-crimson/20 focus:border-brand-crimson disabled:bg-bg-muted';

export const EventFormModal: React.FC<EventFormModalProps> = ({ event, onClose, onSubmit }) => {
  const isEditing = !!event;
  const [serverError, setServerError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<EventFormData>({
    resolver: zodResolver(eventFormSchema),
    defaultValues: event ? {
      code: event.code,
      name: event.name,
      venue: event.venue,
      category: event.category,
      eventDate: event.eventDate ? event.eventDate.split('T')[0] : '',
      eventTime: event.eventDate ? event.eventDate.split('T')[1].slice(0, 5) : '',
      ticketPrice: event.ticketPrice,
      availableSeats: event.availableSeats,
    } : {
      code: '',
      name: '',
      venue: '',
      category: '',
      eventDate: '',
      eventTime: '',
      ticketPrice: 0,
      availableSeats: 100,
    },
  });

  const categories = [
    'Concert', 'Music', 'Sports', 'Theatre', 'Conference', 'Comedy', 'Workshop', 'Webinar'
  ];

  const handleSubmitClick = async (data: EventFormData) => {
    const combinedDateTime = `${data.eventDate}T${data.eventTime}:00`;
    setServerError(null);
    setLoading(true);
    try {
      await onSubmit({
        ...data,
        eventDate: combinedDateTime,
      });
      onClose();
    } catch (err: unknown) {
      setServerError(err instanceof Error ? err.message : 'Failed to save event');
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-brand-navy/60 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby={isEditing ? 'edit-event-title' : 'create-event-title'}
    >
      <div className="relative w-full max-w-2xl bg-white rounded-dialog shadow-xl border border-border overflow-hidden max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between px-6 py-4 bg-bg-muted border-b border-border">
          <div className="flex items-center gap-2" id={isEditing ? 'edit-event-title' : 'create-event-title'}>
            <div className="w-10 h-10 rounded-button bg-brand-crimson/10 flex items-center justify-center">
              <Calendar size={24} className="text-brand-crimson" />
            </div>
            <h3 className="font-heading font-bold text-lg text-brand-navy">{isEditing ? 'Edit Event' : 'Create Event'}</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-button text-text-secondary hover:text-brand-navy hover:bg-white"
            aria-label="Close"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit(handleSubmitClick)} className="p-6 space-y-5 max-h-[70vh] overflow-y-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="event-form-code" className="block text-xs font-semibold text-text-secondary uppercase tracking-wider mb-1.5">
                Event Code
              </label>
              <input
                id="event-form-code"
                type="text"
                {...register('code')}
                placeholder="EVT-2024-001"
                disabled={isEditing}
                className={inputClasses}
              />
              {errors.code && <p className="mt-1.5 text-xs text-semantic-error">{errors.code.message}</p>}
            </div>

            <div>
              <label htmlFor="event-form-name" className="block text-xs font-semibold text-text-secondary uppercase tracking-wider mb-1.5">
                Event Name
              </label>
              <input
                id="event-form-name"
                type="text"
                {...register('name')}
                placeholder="Event Name"
                className={inputClasses}
              />
              {errors.name && <p className="mt-1.5 text-xs text-semantic-error">{errors.name.message}</p>}
            </div>
          </div>

          <div>
            <label htmlFor="event-form-venue" className="block text-xs font-semibold text-text-secondary uppercase tracking-wider mb-1.5">
              Venue
            </label>
            <input
              id="event-form-venue"
              type="text"
              {...register('venue')}
              placeholder="Venue Name"
              className={inputClasses}
            />
            {errors.venue && <p className="mt-1.5 text-xs text-semantic-error">{errors.venue.message}</p>}
          </div>

          <div>
            <label htmlFor="event-form-category" className="block text-xs font-semibold text-text-secondary uppercase tracking-wider mb-1.5">
              Category
            </label>
            <select
              id="event-form-category"
              {...register('category')}
              className="w-full px-3.5 py-2.5 bg-white border border-border rounded-input text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-brand-crimson/20 focus:border-brand-crimson"
            >
              <option value="">Select Category</option>
              {categories.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
            {errors.category && <p className="mt-1.5 text-xs text-semantic-error">{errors.category.message}</p>}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="event-form-date" className="block text-xs font-semibold text-text-secondary uppercase tracking-wider mb-1.5">
                Event Date
              </label>
              <input
                id="event-form-date"
                type="date"
                {...register('eventDate')}
                className={inputClasses}
              />
              {errors.eventDate && <p className="mt-1.5 text-xs text-semantic-error">{errors.eventDate.message}</p>}
            </div>

            <div>
              <label htmlFor="event-form-time" className="block text-xs font-semibold text-text-secondary uppercase tracking-wider mb-1.5">
                Event Time
              </label>
              <input
                id="event-form-time"
                type="time"
                {...register('eventTime')}
                className={inputClasses}
              />
              {errors.eventTime && <p className="mt-1.5 text-xs text-semantic-error">{errors.eventTime.message}</p>}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="event-form-price" className="block text-xs font-semibold text-text-secondary uppercase tracking-wider mb-1.5">
                Ticket Price (₹)
              </label>
              <div className="relative">
                <IndianRupee size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary" />
                <input
                  id="event-form-price"
                  type="number"
                  {...register('ticketPrice')}
                  min={0}
                  step="1"
                  className="w-full pl-9 pr-3 py-2.5 bg-white border border-border rounded-input text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-brand-crimson/20 focus:border-brand-crimson"
                />
              </div>
              {errors.ticketPrice && <p className="mt-1.5 text-xs text-semantic-error">{errors.ticketPrice.message}</p>}
            </div>

            <div>
              <label htmlFor="event-form-seats" className="block text-xs font-semibold text-text-secondary uppercase tracking-wider mb-1.5">
                Available Seats
              </label>
              <input
                id="event-form-seats"
                type="number"
                {...register('availableSeats')}
                min={0}
                max={1000000}
                className={inputClasses}
              />
              {errors.availableSeats && <p className="mt-1.5 text-xs text-semantic-error">{errors.availableSeats.message}</p>}
            </div>
          </div>

          {serverError && (
            <div className="flex items-start gap-2 p-3 text-sm text-semantic-error bg-red-50 border border-red-200 rounded-button">
              <AlertCircle size={16} className="flex-shrink-0 mt-0.5" />
              <span>{serverError}</span>
            </div>
          )}

          <div className="pt-4 border-t border-border flex flex-wrap gap-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-3 px-4 text-sm font-semibold text-text-secondary bg-white border border-border rounded-button hover:bg-bg-muted hover:text-brand-navy transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 py-3 px-4 bg-brand-crimson hover:bg-brand-crimson-hover text-white font-semibold text-sm rounded-button transition-colors shadow-sm disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {loading ? 'Saving...' : (isEditing ? 'Update Event' : 'Create Event')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
