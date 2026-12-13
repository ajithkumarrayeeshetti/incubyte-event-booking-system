import { Event, SearchFilters, EventsResponse, User, Booking } from '../types';
import { getEventImage } from '../lib/images';

// Get API base URL from Vite environment variable, default to relative paths for dev
export const API_BASE_URL = import.meta.env.VITE_API_URL || '';

function getAuthHeader(): Record<string, string> {
  const token = localStorage.getItem('eventra_token');
  return token ? { Authorization: `Bearer ${token}` } : {};
}

function getHeaders(): HeadersInit {
  return { 'Content-Type': 'application/json', ...getAuthHeader() };
}

interface BookingResponse {
  data: Booking[];
}

export async function fetchEvents(filters: SearchFilters = {}): Promise<Event[]> {
  const params = new URLSearchParams();
  const hasFilters = filters.name || filters.venue || (filters.category && filters.category !== 'All Events') || filters.minPrice !== undefined || filters.maxPrice !== undefined || filters.startDate || filters.endDate;
  const endpoint = hasFilters ? '/api/events/search' : '/api/events';

  if (filters.name) params.append('name', filters.name);
  if (filters.venue) params.append('venue', filters.venue);
  if (filters.category && filters.category !== 'All Events') params.append('category', filters.category);
  if (filters.startDate) params.append('startDate', filters.startDate);
  if (filters.endDate) params.append('endDate', filters.endDate);
  if (filters.minPrice !== undefined) params.append('minPrice', String(filters.minPrice));
  if (filters.maxPrice !== undefined) params.append('maxPrice', String(filters.maxPrice));

  const response = await fetch(`${API_BASE_URL}${endpoint}?${params.toString()}`, {
    headers: getHeaders(),
  });

  if (!response.ok) throw new Error('Failed to fetch events');
  const result = (await response.json()) as EventsResponse;

  // Attach image URLs client-side based on category
  return result.data.map(e => ({ ...e, imageUrl: getEventImage(e.category) }));
}

export async function fetchMyBookings(): Promise<Booking[]> {
  const response = await fetch(`${API_BASE_URL}/api/bookings/me`, {
    headers: getHeaders(),
  });
  if (!response.ok) throw new Error('Failed to fetch bookings');
  const result = await response.json() as BookingResponse;
  return result.data.map((b) => ({
    ...b,
    event: {
      ...b.event,
      eventDate: b.event.eventDate ?? (b.event as { dateTime?: string }).dateTime,
      imageUrl: getEventImage(b.event.category)
    }
  }));
}

export async function cancelBooking(bookingId: string): Promise<void> {
  const response = await fetch(`${API_BASE_URL}/api/bookings/${bookingId}/cancel`, {
    method: 'POST',
    headers: getHeaders(),
  });
  if (!response.ok) throw new Error('Cancellation failed');
}

export async function loginApi(email: string, password: string): Promise<{ token: string; user: User }> {
  const res = await fetch(`${API_BASE_URL}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  if (!res.ok) throw new Error('Invalid credentials');
  return res.json();
}

export async function registerApi(name: string, email: string, password: string): Promise<void> {
  const res = await fetch(`${API_BASE_URL}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, email, password }),
  });
  if (!res.ok) throw new Error('Registration failed');
}

// Admin event management APIs
export async function createEventApi(eventData: Record<string, unknown>): Promise<Event> {
  const res = await fetch(`${API_BASE_URL}/api/events`, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify(eventData),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(Array.isArray(err.error) ? err.error.join(', ') : err.error || 'Failed to create event');
  }
  return res.json();
}

export async function updateEventApi(eventId: string, eventData: Record<string, unknown>): Promise<Event> {
  const res = await fetch(`${API_BASE_URL}/api/events/${eventId}`, {
    method: 'PUT',
    headers: getHeaders(),
    body: JSON.stringify(eventData),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(Array.isArray(err.error) ? err.error.join(', ') : err.error || 'Failed to update event');
  }
  return res.json();
}

export async function deleteEventApi(eventId: string): Promise<void> {
  const res = await fetch(`${API_BASE_URL}/api/events/${eventId}`, {
    method: 'DELETE',
    headers: getHeaders(),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(Array.isArray(err.error) ? err.error.join(', ') : err.error || 'Failed to delete event');
  }
}

export async function addSeatsApi(eventId: string, seats: number): Promise<Event> {
  const res = await fetch(`${API_BASE_URL}/api/events/${eventId}/add-seats`, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify({ seats }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(Array.isArray(err.error) ? err.error.join(', ') : err.error || 'Failed to add seats');
  }
  return res.json();
}

// Booking API
export async function bookEventApi(eventId: string, tickets: number): Promise<Booking> {
  const res = await fetch(`${API_BASE_URL}/api/events/${eventId}/book`, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify({ tickets }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(Array.isArray(err.error) ? err.error.join(', ') : err.error || 'Booking failed');
  }
  return res.json();
}