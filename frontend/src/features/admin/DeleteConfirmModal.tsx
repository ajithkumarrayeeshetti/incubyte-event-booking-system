import React, { useState } from 'react';
import { X, Trash2, Calendar, MapPin } from 'lucide-react';
import { Event } from '../../types';

interface DeleteConfirmModalProps {
  event: Event;
  onClose: () => void;
  onConfirm: () => void;
}

export const DeleteConfirmModal: React.FC<DeleteConfirmModalProps> = ({ event, onClose, onConfirm }) => {
  const [loading, setLoading] = useState(false);

  const handleConfirm = async () => {
    setLoading(true);
    try {
      await onConfirm();
      onClose();
    } catch {
      // Error handled by parent
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-brand-navy/60 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-confirm-title"
    >
      <div className="relative w-full max-w-md bg-white rounded-dialog shadow-xl border border-border overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 bg-bg-muted border-b border-border">
          <div className="flex items-center gap-2" id="delete-confirm-title">
            <Trash2 size={20} className="text-semantic-error" />
            <h3 className="font-heading font-bold text-lg text-brand-navy">Delete Event</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-button text-text-secondary hover:text-brand-navy hover:bg-white"
            aria-label="Close"
          >
            <X size={20} />
          </button>
        </div>

        <div className="p-6 space-y-5">
          <div className="text-center space-y-3">
            <div className="mx-auto w-16 h-16 rounded-full bg-red-50 flex items-center justify-center">
              <Trash2 size={32} className="text-semantic-error" />
            </div>
            <p className="text-sm text-text-secondary">
              Are you sure you want to delete <span className="font-semibold text-brand-navy">"{event.name}"</span>?
              This action cannot be undone.
            </p>
          </div>

          <div className="pt-4 border-t border-border space-y-2">
            <div className="flex items-center gap-2 p-3 text-sm text-text-secondary bg-bg-muted rounded-button">
              <div className="flex items-center gap-1.5 text-xs">
                <span className="font-semibold">Event:</span>
                <span>{event.name}</span>
              </div>
              <div className="flex items-center gap-1.5 text-xs">
                <span className="font-semibold">Code:</span>
                <span className="font-mono">{event.code}</span>
              </div>
            </div>
            <div className="flex items-center gap-1.5 text-sm text-text-secondary">
              <Calendar size={14} className="text-brand-crimson flex-shrink-0" />
              <span>{event.eventDate}</span>
            </div>
            <div className="flex items-center gap-1.5 text-sm text-text-secondary">
              <MapPin size={14} className="text-brand-crimson flex-shrink-0" />
              <span>{event.venue}</span>
            </div>
          </div>

          <div className="pt-4 space-y-3">
            <button
              type="button"
              onClick={onClose}
              className="w-full py-3 text-sm font-semibold text-text-secondary bg-white border border-border rounded-button hover:bg-bg-muted hover:text-brand-navy transition-colors"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleConfirm}
              disabled={loading}
              className="w-full py-3 bg-semantic-error hover:bg-red-700 text-white font-semibold text-sm rounded-button transition-colors shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Deleting…' : 'Delete Event'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
