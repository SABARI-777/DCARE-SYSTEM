import React from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { ThemeSwitcher } from './ThemeSwitcher';
import { Shield, LogOut, Menu } from 'lucide-react';

export const Navbar = ({ onToggleMenu }) => {
  const { user, logout } = useAuth();
  const toast = useToast();

  const getRoleBadge = (role) => {
    switch (role) {
      case 'ROLE_ADMIN':
        return { label: 'System Admin', bg: 'bg-purple-950/80 text-purple-300 border-purple-800' };
      case 'ROLE_CLAIM_OFFICER':
        return { label: 'Claim Officer', bg: 'bg-blue-950/80 text-blue-300 border-blue-800' };
      case 'ROLE_FRAUD_INVESTIGATOR':
        return { label: 'Fraud Investigator', bg: 'bg-orange-950/80 text-orange-300 border-orange-800' };
      default:
        return { label: 'Policyholder', bg: 'bg-emerald-950/80 text-emerald-300 border-emerald-800' };
    }
  };

  const badge = getRoleBadge(user?.role);

  const handleLogout = async () => {
    await logout();
    toast.info('Session signed out and JWT revoked.');
  };

  return (
    <header className="dcare-navbar px-4 sm:px-6 py-3 flex items-center justify-between sticky top-0 z-30">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onToggleMenu}
          className="lg:hidden p-2 rounded-xl border transition"
          style={{ borderColor: 'var(--border-card)', color: 'var(--text-primary)' }}
          aria-label="Toggle navigation"
        >
          <Menu size={18} />
        </button>

        <div className="w-9 h-9 rounded-xl dcare-brand-badge flex items-center justify-center shrink-0">
          <Shield size={19} className="text-white preserve-white" />
        </div>
        <div>
          <div className="font-heading font-bold text-lg tracking-tight flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
            DCARE
            <span
              className="text-[10px] px-2 py-0.5 rounded-full font-mono font-bold"
              style={{
                backgroundColor: 'var(--accent-soft)',
                color: 'var(--accent-text)',
                border: '1px solid var(--accent-border)'
              }}
            >
              Enterprise AI
            </span>
          </div>
          <div className="text-[11px] hidden sm:block" style={{ color: 'var(--text-secondary)' }}>
            Document-Centric Automated Risk Evaluation Platform
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2.5 sm:gap-3.5">
        <ThemeSwitcher />

        <div className="h-6 w-px hidden sm:block" style={{ backgroundColor: 'var(--border-subtle)' }} />

        <div className="flex items-center gap-2.5">
          <div className="hidden md:block text-right">
            <div className="text-xs font-bold flex items-center justify-end gap-2" style={{ color: 'var(--text-primary)' }}>
              <span>{user?.fullName}</span>
              <span className={`text-[10px] px-2 py-0.5 rounded-full font-semibold border ${badge.bg}`}>
                {badge.label}
              </span>
            </div>
            <div className="text-[11px] font-mono mt-0.5" style={{ color: 'var(--text-muted)' }}>
              {user?.email}
            </div>
          </div>

          <div
            className="w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs border"
            style={{
              backgroundColor: 'var(--accent-soft)',
              borderColor: 'var(--accent-border)',
              color: 'var(--accent-text)'
            }}
          >
            {user?.fullName?.charAt(0) || 'U'}
          </div>

          <button
            type="button"
            onClick={handleLogout}
            title="Sign Out"
            className="p-2 rounded-xl text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 transition border border-transparent hover:border-rose-500/30"
          >
            <LogOut size={16} />
          </button>
        </div>
      </div>
    </header>
  );
};
