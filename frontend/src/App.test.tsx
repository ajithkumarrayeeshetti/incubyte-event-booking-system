import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import React from 'react';
import { Logo } from './components/ui/Logo';
import { CategoryPills } from './components/events/CategoryPills';
import { EventCard } from './components/events/EventCard';
import { EventSearch } from './components/events/EventSearch';
import { Event } from './types';

const sampleEvent: Event = {
  id: 'evt-1',
  code: 'DEV-MUSIC-001',
  name: 'Sunburn Arena Live',
  venue: 'Gachibowli Stadium',
  category: 'Concert',
  eventDate: '2027-12-25T18:00:00Z',
  ticketPrice: 1499,
  availableSeats: 50,
  totalSeats: 100,
};

describe('Logo', () => {
  it('renders Eventra brand wordmark', () => {
    render(<Logo />);
    expect(screen.getByText(/EVENT/)).toBeInTheDocument();
    expect(screen.getByText(/RA/)).toBeInTheDocument();
  });
});

describe('CategoryPills', () => {
  it('renders all category pills', () => {
    const onSelect = vi.fn();
    render(<CategoryPills selectedCategory="" onSelectCategory={onSelect} />);
    expect(screen.getByText('All Events')).toBeInTheDocument();
    expect(screen.getByText('Concert')).toBeInTheDocument();
    expect(screen.getByText('Sports')).toBeInTheDocument();
  });

  it('triggers onSelectCategory when pill is clicked', () => {
    const onSelect = vi.fn();
    render(<CategoryPills selectedCategory="" onSelectCategory={onSelect} />);
    fireEvent.click(screen.getByText('Sports'));
    expect(onSelect).toHaveBeenCalledWith('Sports');
  });
});

describe('EventCard', () => {
  it('renders event details correctly', () => {
    const onBook = vi.fn();
    render(<EventCard event={sampleEvent} onBook={onBook} />);
    expect(screen.getByText('Sunburn Arena Live')).toBeInTheDocument();
    expect(screen.getByText('Gachibowli Stadium')).toBeInTheDocument();
    expect(screen.getByText('Concert')).toBeInTheDocument();
    expect(screen.getByText(/1,499/)).toBeInTheDocument();
  });

  it('triggers onBook when book button clicked', () => {
    const onBook = vi.fn();
    render(<EventCard event={sampleEvent} onBook={onBook} />);
    fireEvent.click(screen.getByRole('button', { name: /Book Now/i }));
    expect(onBook).toHaveBeenCalledWith(sampleEvent);
  });

  it('disables book button when sold out', () => {
    const soldOutEvent = { ...sampleEvent, availableSeats: 0 };
    render(<EventCard event={soldOutEvent} onBook={vi.fn()} />);
    const button = screen.getByRole('button', { name: /Sold Out/i });
    expect(button).toBeDisabled();
  });
});

describe('EventSearch', () => {
  it('renders search input', () => {
    const onFilterChange = vi.fn();
    render(
      <EventSearch
        filters={{}}
        onFilterChange={onFilterChange}
        onClearFilters={vi.fn()}
      />
    );
    const input = screen.getByPlaceholderText(/Search events by title/i);
    expect(input).toBeInTheDocument();
  });
});
