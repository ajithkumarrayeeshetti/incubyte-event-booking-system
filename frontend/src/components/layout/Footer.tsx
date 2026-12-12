import React from 'react';
import { Link } from 'react-router-dom';
import { Logo } from '../ui/Logo';
import { useAuth } from '../../features/auth/AuthContext';

export const Footer: React.FC = () => {
  const { user, isAuthenticated } = useAuth();

  return (
    <footer className="border-t border-border bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div className="space-y-2">
            <Logo size="sm" />
            <p className="text-xs text-text-secondary max-w-xs leading-relaxed">
              Discover, search and book tickets for concerts, sports, theatre and live events — one
              trustworthy place.
            </p>
          </div>

          <nav aria-label="Footer" className="flex flex-col sm:flex-row sm:items-center gap-4 text-sm">
            <Link to="/" className="text-text-secondary hover:text-brand-navy transition-colors">
              Discover
            </Link>
            {isAuthenticated && (
              <Link to="/bookings" className="text-text-secondary hover:text-brand-navy transition-colors">
                My Bookings
              </Link>
            )}
            {isAuthenticated && user?.role === 'ADMIN' && (
              <Link to="/admin" className="text-text-secondary hover:text-brand-navy transition-colors">
                Admin
              </Link>
            )}
            {!isAuthenticated && (
              <Link to="/auth" className="text-text-secondary hover:text-brand-navy transition-colors">
                Sign In
              </Link>
            )}
          </nav>
        </div>

        <div className="mt-8 pt-6 border-t border-border flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <p className="text-xs text-text-secondary">
            © {new Date().getFullYear()} Eventra. All rights reserved.
          </p>
          <p className="text-xs text-text-secondary/60">Incubyte Event Booking System — assessment build</p>
        </div>
      </div>
    </footer>
  );
};