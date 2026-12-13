import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { X, Users, AlertCircle, CheckCircle2 } from 'lucide-react';

const addSeatsSchema = z.object({
  seats: z.coerce
    .number({ invalid_type_error: 'Enter a number' })
    .int('Seats must be a whole number')
    .min(1, 'Add at least 1 seat')
    .max(10000, 'Maximum 10000 seats at a time'),
});

type AddSeatsFormData = z.infer<typeof addSeatsSchema>;

interface AddSeatsModalProps {
  event: { id: string; name: string; availableSeats: number; totalSeats: number };
  onClose: () => void;
  onSubmit: (seats: number) => void;
}

export const AddSeatsModal: React.FC<AddSeatsModalProps> = ({ event, onClose, onSubmit }) => {
  const [serverError, setServerError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<AddSeatsFormData>({
    resolver: zodResolver(addSeatsSchema),
    defaultValues: { seats: 1 },
  });

  const seats = watch('seats');
  const newAvailable = event.availableSeats + (seats || 1);
  const newTotal = event.totalSeats + (seats || 1);

  const handleSubmitClick = async (data: AddSeatsFormData) => {
    setServerError(null);
    setLoading(true);
    try {
      await onSubmit(data.seats);
      setSuccessMsg(true);
      onClose();
    } catch (err: unknown) {
      setServerError(err instanceof Error ? err.message : 'Failed to add seats');
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-brand-navy/60 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-seats-modal-title"
    >
      <div className="relative w-full max-w-md bg-white rounded-dialog shadow-xl border border-border overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 bg-bg-muted border-b border-border">
          <div className="flex items-center gap-2" id="add-seats-modal-title">
            <Users size={20} className="text-brand-crimson" />
            <h3 className="font-heading font-bold text-lg text-brand-navy">Add Seats</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-button text-text-secondary hover:text-brand-navy hover:bg-white"
            aria-label="Close"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit(handleSubmitClick)} className="p-6 space-y-5">
          {/* Event summary */}
          <div className="space-y-2">
            <div className="text-xs font-semibold text-brand-crimson uppercase tracking-wider">{event.name}</div>
            <div className="flex items-center gap-2 text-sm text-text-secondary">
              <span>Current: {event.availableSeats} / {event.totalSeats} seats available</span>
            </div>
          </div>

          {/* Seat quantity stepper */}
          <div>
            <label
              htmlFor="seats"
              className="block text-xs font-semibold text-text-secondary uppercase tracking-wider mb-1.5"
            >
              Seats to Add
            </label>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setValue('seats', Math.max(1, (seats || 1) - 1), { shouldValidate: true })}
                className="w-10 h-10 flex items-center justify-center bg-white border border-border rounded-button text-lg font-semibold text-brand-navy hover:bg-bg-muted transition-colors"
                aria-label="Decrease seats"
              >
                −
              </button>
              <input
                id="seats"
                type="number"
                min={1}
                max={10000}
                {...register('seats')}
                className="w-16 px-3 py-2.5 bg-white border border-border rounded-input text-center text-sm font-semibold text-text-primary focus:outline-none focus:ring-2 focus:ring-brand-crimson/20 focus:border-brand-crimson"
              />
              <button
                type="button"
                onClick={() => setValue('seats', Math.min(10000, (seats || 1) + 1), { shouldValidate: true })}
                className="w-10 h-10 flex items-center justify-center bg-white border border-border rounded-button text-lg font-semibold text-brand-navy hover:bg-bg-muted transition-colors"
                aria-label="Increase seats"
              >
                +
              </button>
            </div>
            {errors.seats && <p className="mt-1.5 text-xs text-semantic-error">{errors.seats.message}</p>}
          </div>

          {/* Availability preview */}
          <div className="pt-4 border-t border-border flex items-center justify-between text-sm font-medium">
            <span className="text-text-secondary">New Availability</span>
            <span className="text-lg font-heading font-extrabold text-brand-navy">
              {newAvailable} / {newTotal} seats
            </span>
          </div>

          <button
            type="submit"
            disabled={loading || successMsg}
            className="w-full py-3 bg-brand-crimson hover:bg-brand-crimson-hover text-white font-semibold text-sm rounded-button transition-colors shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Processing...' : successMsg ? 'Seats Added' : 'Add Seats'}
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
              <span>Seats added successfully.</span>
            </div>
          )}
        </form>
      </div>
    </div>
  );
};
