import { Event, SearchFilters, EventsResponse, User, Booking } from '../types';
import { getEventImage } from '../lib/images';

function getAuthHeader(): Record<string, string> {
  const token = localStorage.getItem('eventra_token');
  return token ? { Authorization: `Bearer ${token}` } : {};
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

  const response = await fetch(`${endpoint}?${params.toString()}`, {
    headers: { 'Content-Type': 'application/json', ...getAuthHeader() },
  });

  if (!response.ok) throw new Error('Failed to fetch events');
  const result = (await response.json()) as EventsResponse;

  // Attach image URLs client-side based on category
  return result.data.map(e => ({ ...e, imageUrl: getEventImage(e.category) }));
}

export async function fetchMyBookings(): Promise<Booking[]> {
  const response = await fetch('/api/bookings/me', {
    headers: { 'Content-Type': 'application/json', ...getAuthHeader() },
  });
  if (!response.ok) throw new Error('Failed to fetch bookings');
  const result = await response.json() as BookingResponse;
  return result.data.map((b) => ({ ...b, event: { ...b.event, imageUrl: getEventImage(b.event.category) } }));
}

export async function cancelBooking(bookingId: string): Promise<void> {
  const response = await fetch(`/api/bookings/${bookingId}/cancel`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...getAuthHeader() },
  });
  if (!response.ok) throw new Error('Cancellation failed');
}

export async function loginApi(email: string, password: string): Promise<{ token: string; user: User }> {
  const res = await fetch('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  if (!res.ok) throw new Error('Invalid credentials');
  return res.json();
}

export async function registerApi(name: string, email: string, password: string): Promise<void> {
  const res = await fetch('/api/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, email, password }),
  });
  if (!res.ok) throw new Error('Registration failed');
}