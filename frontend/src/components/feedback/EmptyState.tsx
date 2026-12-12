import React from 'react';
import { CalendarX2, AlertTriangle, RefreshCw } from 'lucide-react';

interface EmptyStateProps {
  type?: 'empty' | 'error';
  title?: string;
  description?: string;
  onAction?: () => void;
  actionLabel?: string;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  type = 'empty',
  title,
  description,
  onAction,
  actionLabel,
}) => {
  const isError = type === 'error';
  const Icon = isError ? AlertTriangle : CalendarX2;

  const defaultTitle = isError ? 'Unable to Load Events' : 'No Events Found';
  const defaultDesc = isError
    ? 'There was an issue connecting to the server. Please check your connection and try again.'
    : 'We couldn’t find any events matching your search criteria. Try adjusting your filters.';

  return (
    <div className="w-full py-16 px-4 text-center bg-white rounded-featured border border-border flex flex-col items-center justify-center space-y-4 shadow-sm">
      <div className={`p-4 rounded-full ${isError ? 'bg-red-50 text-semantic-error' : 'bg-bg-muted text-text-secondary'}`}>
        <Icon size={36} />
      </div>

      <div className="max-w-md space-y-1">
        <h3 className="font-heading font-bold text-xl text-brand-navy">
          {title || defaultTitle}
        </h3>
        <p className="text-sm text-text-secondary leading-relaxed">
          {description || defaultDesc}
        </p>
      </div>

      {onAction && (
        <button
          onClick={onAction}
          className="mt-2 px-5 py-2.5 bg-brand-navy hover:bg-black text-white text-xs font-semibold rounded-button transition-colors flex items-center gap-2"
        >
          {isError && <RefreshCw size={14} />}
          {actionLabel || (isError ? 'Retry' : 'Clear Filters')}
        </button>
      )}
    </div>
  );
};