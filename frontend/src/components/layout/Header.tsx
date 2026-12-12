import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Logo } from '../ui/Logo';
import { useAuth } from '../../features/auth/AuthContext';
import { LogIn, UserPlus, LogOut, ShieldCheck, Ticket, Menu, X, CircleUser } from 'lucide-react';

export const Header: React.FC = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    setMobileMenuOpen(false);
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <Link to="/" className="flex items-center flex-shrink-0" aria-label="Eventra home">
          <Logo />
        </Link>

        {/* Desktop navigation */}
        <nav className="hidden md:flex items-center gap-8 text-sm font-medium" aria-label="Primary">
          <Link
            to="/"
            className="font-semibold hover:text-brand-crimson transition-colors"
          >
            Discover
          </Link>
          {isAuthenticated && (
            <Link
              to="/bookings"
              className="text-text-secondary hover:text-brand-navy transition-colors flex items-center gap-1.5"
            >
              <Ticket size={15} />
              My Bookings
            </Link>
          )}
          {isAuthenticated && user?.role === 'ADMIN' && (
            <Link
              to="/admin"
              className="text-brand-crimson font-semibold hover:text-brand-crimson-hover transition-colors flex items-center gap-1.5"
            >
              <ShieldCheck size={15} />
              Admin
            </Link>
          )}
        </nav>

        {/* Desktop right actions */}
        <div className="hidden md:flex items-center gap-3">
          {isAuthenticated ? (
            <div className="flex items-center gap-3">
              <span className="text-sm font-medium text-text-primary flex items-center gap-2 max-w-[200px]">
                <CircleUser size={30} className="text-brand-navy" />
                <span className="truncate">{user?.name || user?.email}</span>
                {user?.role === 'ADMIN' && (
                  <span className="bg-brand-crimson/10 text-brand-crimson text-[10px] font-bold px-1.5 py-0.5 rounded uppercase tracking-wide">
                    Admin
                  </span>
                )}
              </span>
              <button
                onClick={handleLogout}
                className="p-2 text-text-secondary hover:text-brand-crimson rounded-button transition-colors"
                title="Sign out"
              >
                <LogOut size={18} />
              </button>
            </div>
          ) : (
            <>
              <Link
                to="/auth"
                className="px-4 py-2 text-sm font-semibold text-brand-navy hover:text-brand-crimson transition-colors flex items-center gap-2"
              >
                <LogIn size={15} />
                Sign In
              </Link>
              <Link
                to="/auth?mode=register"
                className="px-4 py-2 text-sm font-semibold text-white bg-brand-crimson hover:bg-brand-crimson-hover rounded-button transition-colors shadow-sm flex items-center gap-2"
              >
                <UserPlus size={15} />
                Create Account
              </Link>
            </>
          )}
        </div>

        {/* Mobile toggle */}
        <button
          onClick={() => setMobileMenuOpen((v) => !v)}
          className="md:hidden p-2 rounded-button text-text-secondary hover:text-brand-navy hover:bg-bg-muted"
          aria-label="Toggle menu"
          aria-expanded={mobileMenuOpen}
        >
          {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {/* Mobile menu */}
      {mobileMenuOpen && (
        <div className="md:hidden border-b border-border bg-white px-4 pb-5 pt-2 space-y-1">
          <Link
            to="/"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-2.5 text-sm font-semibold text-brand-navy"
          >
            Discover
          </Link>
          {isAuthenticated && (
            <Link
              to="/bookings"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-2.5 text-sm font-medium text-text-secondary hover:text-brand-navy"
            >
              My Bookings
            </Link>
          )}
          {isAuthenticated && user?.role === 'ADMIN' && (
            <Link
              to="/admin"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-2.5 text-sm font-medium text-brand-crimson"
            >
              Admin
            </Link>
          )}
          <div className="pt-3 mt-2 border-t border-border flex flex-col gap-2.5">
            {isAuthenticated ? (
              <button
                onClick={handleLogout}
                className="w-full py-2.5 text-center text-sm font-semibold text-brand-crimson bg-red-50 rounded-button"
              >
                Sign Out ({user?.email})
              </button>
            ) : (
              <>
                <Link
                  to="/auth"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full py-2.5 text-center text-sm font-semibold text-brand-navy border border-border rounded-button"
                >
                  Sign In
                </Link>
                <Link
                  to="/auth?mode=register"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full py-2.5 text-center text-sm font-semibold text-white bg-brand-crimson rounded-button"
                >
                  Create Account
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
};