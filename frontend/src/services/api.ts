import { Event, SearchFilters, EventsResponse, User, Booking } from '../types';

function getAuthHeader(): Record<string, string> {
  const token = localStorage.getItem('eventra_token');
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export async function fetchEvents(filters: SearchFilters = {}): Promise<Event[]> {
  const params = new URLSearchParams();
  const hasFilters =
    filters.name ||
    filters.venue ||
    (filters.category && filters.category !== 'All Events') ||
    filters.minPrice !== undefined ||
    filters.maxPrice !== undefined ||
    filters.startDate ||
    filters.endDate;

  const endpoint = hasFilters ? '/api/events/search' : '/api/events';

  if (filters.name) params.append('name', filters.name);
  if (filters.venue) params.append('venue', filters.venue);
  if (filters.category && filters.category !== 'All Events') params.append('category', filters.category);
  if (filters.startDate) params.append('startDate', filters.startDate);
  if (filters.endDate) params.append('endDate', filters.endDate);
  if (filters.minPrice !== undefined) params.append('minPrice', String(filters.minPrice));
  if (filters.maxPrice !== undefined) params.append('maxPrice', String(filters.maxPrice));

  const queryString = params.toString();
  const response = await fetch(`${endpoint}${queryString ? `?${queryString}` : ''}`, {
    headers: {
      'Content-Type': 'application/json',
      ...getAuthHeader(),
    },
  });

  if (response.status === 401) {
    const err = new Error('UNAUTHORIZED');
    (err as any).status = 401;
    throw err;
  }

  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    const message = Array.isArray(body.error) ? body.error.join(', ') : body.error;
    throw new Error(message || 'Failed to fetch events');
  }

  const result = (await response.json()) as EventsResponse;
  return result.data;
}

export async function fetchMyBookings(): Promise<Booking[]> {
  const response = await fetch('/api/bookings/me', {
    headers: {
      'Content-Type': 'application/json',
      ...getAuthHeader(),
    },
  });

  if (response.status === 401) {
    const err = new Error('UNAUTHORIZED');
    (err as any).status = 401;
    throw err;
  }

  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    const message = Array.isArray(body.error) ? body.error.join(', ') : body.error;
    throw new Error(message || 'Failed to fetch bookings');
  }

  const result = await response.json();
  return result.data as Booking[];
}

export async function cancelBooking(bookingId: string): Promise<void> {
  const response = await fetch(`/api/bookings/${bookingId}/cancel`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...getAuthHeader(),
    },
  });

  if (response.status === 401) {
    const err = new Error('UNAUTHORIZED');
    (err as any).status = 401;
    throw err;
  }

  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    const message = Array.isArray(body.error) ? body.error.join(', ') : body.error;
    throw new Error(message || 'Cancellation failed');
  }
}

export async function loginApi(email: string, password: string): Promise<{ token: string; user: User }> {
  const res = await fetch('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    const message = Array.isArray(err.error) ? err.error.join(', ') : err.error;
    throw new Error(message || 'Invalid credentials');
  }

  return res.json();
}

export async function registerApi(name: string, email: string, password: string): Promise<{ id: string; email: string; name: string }> {
  const res = await fetch('/api/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, email, password }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    const message = Array.isArray(err.error) ? err.error.join(', ') : err.error;
    throw new Error(message || 'Registration failed');
  }

  return res.json();
}
