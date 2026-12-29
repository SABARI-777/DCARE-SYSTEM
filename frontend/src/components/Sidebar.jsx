import React, { useState, useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard,
  FileSpreadsheet,
  PlusCircle,
  ShieldAlert,
  BarChart3,
  ScrollText,
  ShieldCheck,
  X,
  Activity
} from 'lucide-react';

export const Sidebar = ({ mobileOpen = false, onClose }) => {
  const { user, isCustomer, canReview, isAdmin, isDemo } = useAuth();
  const [backendOnline, setBackendOnline] = useState(true);

  useEffect(() => {
    let active = true;
    const ping = async () => {
      try {
        const res = await fetch('/api/health');
        if (active) setBackendOnline(res.ok);
      } catch {
        if (active) setBackendOnline(false);
      }
    };
    ping();
    const timer = setInterval(ping, 30000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, []);

  const navItemClass = ({ isActive }) =>
    `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all duration-200 ${
      isActive ? 'dcare-nav-active' : 'dcare-nav-idle'
    }`;

  const content = (
    <aside className="w-64 dcare-sidebar flex flex-col justify-between shrink-0 p-4 h-full">
      <div className="space-y-6">
        <div className="flex items-center justify-between px-2 lg:hidden">
          <span className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--text-secondary)' }}>
            Navigation
          </span>
          <button type="button" onClick={onClose} className="p-1.5 rounded-lg" style={{ color: 'var(--text-secondary)' }}>
            <X size={16} />
          </button>
        </div>

        <div>
          <div className="text-[11px] font-bold uppercase tracking-wider px-3 mb-2 hidden lg:block" style={{ color: 'var(--text-muted)' }}>
            Workspace
          </div>
          <nav className="space-y-1.5" onClick={onClose}>
            <NavLink to="/dashboard" className={navItemClass}>
              <LayoutDashboard size={16} />
              <span>Dashboard</span>
            </NavLink>

            <NavLink to="/claims" className={navItemClass}>
              <FileSpreadsheet size={16} />
              <span>{isCustomer ? 'My Claims' : 'Claims'}</span>
            </NavLink>

            <NavLink to="/claims/new" className={navItemClass}>
              <PlusCircle size={16} />
              <span>New Claim</span>
            </NavLink>

            {canReview && (
              <NavLink to="/investigations" className={navItemClass}>
                <ShieldAlert size={16} />
                <span>Investigations</span>
              </NavLink>
            )}

            {canReview && (
              <NavLink to="/analytics" className={navItemClass}>
                <BarChart3 size={16} />
                <span>Analytics</span>
              </NavLink>
            )}

            {canReview && (
              <NavLink to="/audit-logs" className={navItemClass}>
                <ScrollText size={16} />
                <span>Audit Trail</span>
              </NavLink>
            )}

            {isAdmin && (
              <NavLink to="/admin" className={navItemClass}>
                <ShieldCheck size={16} />
                <span>Users &amp; Access</span>
              </NavLink>
            )}
          </nav>
        </div>
      </div>

      <div className="pt-4 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
        <div
          className="p-3.5 rounded-xl border space-y-1.5"
          style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)' }}
        >
          <div className="flex items-center justify-between text-[10px] uppercase tracking-wider font-bold" style={{ color: 'var(--text-muted)' }}>
            <span>Authorization</span>
            <Activity size={12} style={{ color: 'var(--accent-text)' }} />
          </div>
          <div className="text-xs font-bold" style={{ color: 'var(--text-primary)' }}>
            {user?.role?.replace('ROLE_', '').replace('_', ' ')}
          </div>
          <div className={`text-[10px] font-mono pt-1 flex items-center gap-1.5 ${isDemo ? 'text-amber-500' : backendOnline ? 'text-emerald-500' : 'text-amber-500'}`}>
            <span className="relative flex h-2 w-2">
              <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${isDemo ? 'bg-amber-400' : backendOnline ? 'bg-emerald-400' : 'bg-amber-400'}`} />
              <span className={`relative inline-flex rounded-full h-2 w-2 ${isDemo ? 'bg-amber-500' : backendOnline ? 'bg-emerald-500' : 'bg-amber-500'}`} />
            </span>
            {isDemo ? 'Browser Demo (15m)' : backendOnline ? 'Server JWT Active' : 'Reconnecting…'}
          </div>
        </div>
      </div>
    </aside>
  );

  return (
    <>
      {/* Desktop persistent sidebar */}
      <div className="hidden lg:flex shrink-0">{content}</div>

      {/* Mobile slide-over drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex animate-fade-in">
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
          <div className="relative z-10 h-full">{content}</div>
        </div>
      )}
    </>
  );
};
