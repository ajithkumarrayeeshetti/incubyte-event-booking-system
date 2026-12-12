export type Role = 'USER' | 'ADMIN';

export interface User {
  id: string;
  name?: string;
  email: string;
  role: Role;
}

export interface Event {
  id: string;
  code: string;
  name: string;
  venue: string;
  category: string;
  eventDate: string;
  ticketPrice: number;
  availableSeats: number;
  totalSeats: number;
  imageUrl?: string;
}

export interface Booking {
  id: string;
  tickets: number;
  unitPrice: number;
  totalPrice: number;
  status: 'CONFIRMED' | 'CANCELLED';
  bookedAt: string;
  cancelledAt?: string;
  event: Event;
}

export interface SearchFilters {
  name?: string;
  venue?: string;
  category?: string;
  startDate?: string;
  endDate?: string;
  minPrice?: number;
  maxPrice?: number;
}

export interface EventsResponse {
  data: Event[];
}
