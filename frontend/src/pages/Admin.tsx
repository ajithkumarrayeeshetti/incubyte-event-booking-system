import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../features/auth/AuthContext';
import { ShieldCheck, Plus, Edit, Trash2, Users, Search, Calendar } from 'lucide-react';
import { Event } from '../types';
import { fetchEvents } from '../services/api';
import { formatCurrency, formatDate } from '../lib/utils';
import { getEventImage } from '../lib/images';
import { EventFormModal } from '../features/admin/EventFormModal';
import { DeleteConfirmModal } from '../features/admin/DeleteConfirmModal';
import { AddSeatsModal } from '../features/admin/AddSeatsModal';

export const Admin: React.FC = () => {
  const { user } = useAuth();
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingEvent, setEditingEvent] = useState<Event | null>(null);
  const [deletingEvent, setDeletingEvent] = useState<Event | null>(null);
  const [addingSeatsEvent, setAddingSeatsEvent] = useState<Event | null>(null);

  const fetchEventsList = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchEvents();
      setEvents(data);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to load events');
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchEventsList();
  }, [fetchEventsList]);

  const handleCreateEvent = async (eventData: Record<string, unknown>) => {
    try {
      const token = localStorage.getItem('eventra_token');
      const res = await fetch('/api/events', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(eventData),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || 'Failed to create event');
      }

      const newEvent = await res.json();
      setEvents(prev => [newEvent, ...prev]);
      setShowCreateModal(false);
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'Failed to create event');
    }
  };

  const handleUpdateEvent = async (eventData: Record<string, unknown>) => {
    try {
      const token = localStorage.getItem('eventra_token');
      const res = await fetch(`/api/events/${editingEvent?.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(eventData),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || 'Failed to update event');
      }

      const updatedEvent = await res.json();
      setEvents(prev => prev.map(e => e.id === editingEvent?.id ? updatedEvent : e));
      setEditingEvent(null);
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'Failed to update event');
    }
  };

  const handleDeleteEvent = async () => {
    if (!deletingEvent) return;
    try {
      const token = localStorage.getItem('eventra_token');
      const res = await fetch(`/api/events/${deletingEvent.id}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || 'Failed to delete event');
      }

      setEvents(prev => prev.filter(e => e.id !== deletingEvent.id));
      setDeletingEvent(null);
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'Failed to delete event');
    }
  };

  const handleAddSeats = async (seats: number) => {
    if (!addingSeatsEvent) return;
    try {
      const token = localStorage.getItem('eventra_token');
      const res = await fetch(`/api/events/${addingSeatsEvent.id}/add-seats`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ seats }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || 'Failed to add seats');
      }

      const updatedEvent = await res.json();
      setEvents(prev => prev.map(e => e.id === addingSeatsEvent.id ? updatedEvent : e));
      setAddingSeatsEvent(null);
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'Failed to add seats');
    }
  };

  const filteredEvents = events
    .filter(e => {
      const matchesSearch = e.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           e.venue.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           e.code.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory = !categoryFilter || e.category === categoryFilter;
      return matchesSearch && matchesCategory;
    })
    .sort((a, b) => new Date(a.eventDate).getTime() - new Date(b.eventDate).getTime());

  const categories = Array.from(new Set(events.map(e => e.category)));

  if (user?.role !== 'ADMIN') {
    return (
      <div className="max-w-md mx-auto bg-white rounded-dialog border border-border p-10 text-center space-y-3">
        <ShieldCheck size={40} className="mx-auto text-text-secondary" />
        <h2 className="font-heading font-bold text-xl text-brand-navy">Admins only</h2>
        <p className="text-sm text-text-secondary">This area is reserved for administrator accounts.</p>
      </div>
    );
  }

  return (
    <div className="w-full">
      {/* Header */}
      <div className="mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-heading font-extrabold text-2xl sm:text-3xl text-brand-navy">Event Management</h1>
          <p className="text-sm text-text-secondary mt-1">Manage events, seats, and bookings</p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="flex items-center gap-2 px-4 py-2.5 bg-brand-crimson hover:bg-brand-crimson-hover text-white font-semibold text-sm rounded-button transition-colors shadow-sm"
        >
          <Plus size={18} />
          Create Event
        </button>
      </div>

      {/* Search and Filters */}
      <div className="mb-6 bg-white rounded-featured border border-border p-4 sm:p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row items-center gap-4">
          <div className="relative flex-1 w-full">
            <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-secondary" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search events by title or keyword..."
              className="w-full pl-10 pr-4 py-2.5 bg-bg-page border border-border rounded-input text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-brand-crimson/20 focus:border-brand-crimson"
            />
          </div>
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="w-full md:w-48 px-4 py-2.5 bg-bg-page border border-border rounded-input text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-brand-crimson/20 focus:border-brand-crimson"
          >
            <option value="">All Categories</option>
            {categories.map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Events Table */}
      <div className="bg-white rounded-featured border border-border shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-8 text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-4 border-brand-crimson border-t-transparent mx-auto"></div>
            <p className="mt-4 text-text-secondary">Loading events...</p>
          </div>
        ) : error ? (
          <div className="p-8 text-center text-semantic-error">
            <p>{error}</p>
            <button
              onClick={fetchEventsList}
              className="mt-4 px-4 py-2 bg-brand-crimson hover:bg-brand-crimson-hover text-white text-sm font-semibold rounded-button"
            >
              Retry
            </button>
          </div>
        ) : filteredEvents.length === 0 ? (
          <div className="p-12 text-center">
            <div className="mx-auto w-16 h-16 rounded-full bg-bg-muted flex items-center justify-center mb-4">
              <Calendar size={32} className="text-text-secondary" />
            </div>
            <h3 className="font-heading font-bold text-lg text-brand-navy mb-2">No events found</h3>
            <p className="text-sm text-text-secondary">
              {searchTerm || categoryFilter
                ? 'Try adjusting your search or filters.'
                : 'No events have been created yet.'}
            </p>
            {!searchTerm && !categoryFilter && (
              <button
                onClick={() => setShowCreateModal(true)}
                className="mt-4 px-5 py-2.5 bg-brand-crimson hover:bg-brand-crimson-hover text-white text-xs font-semibold rounded-button transition-colors"
              >
                Create Your First Event
              </button>
            )}
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-bg-muted">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-text-secondary uppercase tracking-wider">Event</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-text-secondary uppercase tracking-wider">Code</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-text-secondary uppercase tracking-wider hidden sm:table-cell">Category</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-text-secondary uppercase tracking-wider hidden md:table-cell">Venue</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-text-secondary uppercase tracking-wider hidden sm:table-cell">Date & Time</th>
                    <th className="px-4 py-3 text-right text-xs font-semibold text-text-secondary uppercase tracking-wider hidden sm:table-cell">Price</th>
                    <th className="px-4 py-3 text-right text-xs font-semibold text-text-secondary uppercase tracking-wider hidden md:table-cell">Seats</th>
                    <th className="px-4 py-3 text-right text-xs font-semibold text-text-secondary uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {filteredEvents.map((event) => {
                    const available = event.availableSeats;
                    const isSoldOut = available <= 0;
                    const isPast = new Date(event.eventDate) < new Date();
                    return (
                      <tr key={event.id} className="hover:bg-bg-page transition-colors">
                        <td className="px-4 py-4">
                          <div className="flex items-center gap-3">
                            <div className="relative w-14 h-14 rounded-poster overflow-hidden flex-shrink-0">
                              <img
                                src={getEventImage(event.category, event.imageUrl)}
                                alt={event.name}
                                className="w-full h-full object-cover"
                                loading="lazy"
                              />
                            </div>
                            <div className="min-w-0">
                              <p className="font-heading font-semibold text-brand-navy truncate">{event.name}</p>
                              <p className="text-xs text-text-secondary truncate">{event.venue}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-4 hidden sm:table-cell">
                          <span className="text-xs font-mono text-text-secondary tracking-wider">{event.code}</span>
                        </td>
                        <td className="px-4 py-4 hidden sm:table-cell">
                          <span className="px-2 py-0.5 bg-brand-navy/5 text-brand-navy text-[10px] font-bold uppercase tracking-wider rounded-full">
                            {event.category}
                          </span>
                        </td>
                        <td className="px-4 py-4 hidden md:table-cell">
                          <p className="text-sm text-text-secondary truncate max-w-xs">{event.venue}</p>
                        </td>
                        <td className="px-4 py-4 hidden sm:table-cell">
                          <div className="flex items-center gap-1.5 text-sm text-text-secondary">
                            <Calendar size={14} className="text-brand-crimson flex-shrink-0" />
                            <span>{formatDate(event.eventDate)}</span>
                          </div>
                        </td>
                        <td className="px-4 py-4 hidden sm:table-cell text-right">
                          <span className="font-heading font-extrabold text-brand-navy">{formatCurrency(event.ticketPrice)}</span>
                        </td>
                        <td className="px-4 py-4 hidden md:table-cell text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            <span className={`text-sm font-semibold ${isSoldOut || isPast ? 'text-semantic-error' : 'text-brand-navy'}`}>
                              {available} / {event.totalSeats}
                            </span>
                            {isSoldOut && (
                              <span className="px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-widest bg-semantic-error text-white rounded-full">
                                Sold Out
                              </span>
                            )}
                            {isPast && !isSoldOut && (
                              <span className="px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-widest bg-amber-100 text-amber-700 rounded-full">
                                Ended
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="px-4 py-4 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              onClick={() => setEditingEvent(event)}
                              className="p-2 text-text-secondary hover:text-brand-navy hover:bg-bg-muted rounded-button transition-colors"
                              aria-label="Edit event"
                            >
                              <Edit size={16} />
                            </button>
                            <button
                              onClick={() => setAddingSeatsEvent(event)}
                              disabled={event.availableSeats <= 0 || new Date(event.eventDate) < new Date()}
                              className={`p-2 transition-colors rounded-button ${event.availableSeats <= 0 || new Date(event.eventDate) < new Date() ? 'text-text-secondary hover:text-text-secondary cursor-not-allowed' : 'text-brand-navy hover:bg-brand-navy/10 hover:bg-brand-crimson/5'}`}
                              aria-label="Add seats"
                            >
                              <Users size={16} />
                            </button>
                            <button
                              onClick={() => setDeletingEvent(event)}
                              className="p-2 text-text-secondary hover:text-semantic-error hover:bg-red-50 rounded-button transition-colors"
                              aria-label="Delete event"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </>
        )}

        {/* Create Event Modal */}
        {showCreateModal && (
          <EventFormModal
            onClose={() => setShowCreateModal(false)}
            onSubmit={handleCreateEvent}
          />
        )}

        {/* Edit Event Modal */}
        {editingEvent && (
          <EventFormModal
            event={editingEvent}
            onClose={() => setEditingEvent(null)}
            onSubmit={handleUpdateEvent}
          />
        )}

        {/* Delete Confirmation Modal */}
        {deletingEvent && (
          <DeleteConfirmModal
            event={deletingEvent}
            onClose={() => setDeletingEvent(null)}
            onConfirm={handleDeleteEvent}
          />
        )}

        {/* Add Seats Modal */}
        {addingSeatsEvent && (
          <AddSeatsModal
            event={addingSeatsEvent}
            onClose={() => setAddingSeatsEvent(null)}
            onSubmit={handleAddSeats}
          />
        )}
      </div>
    </div>
  );
};