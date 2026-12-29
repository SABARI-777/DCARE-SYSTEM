import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../api/client';
import { StatusBadge } from '../components/StatusBadge';
import { AnimatedCounter, SkeletonDashboard } from '../components/LoadingStates';
import { formatDate, formatCurrency, formatEnumLabel } from '../utils/dateFormat';
import {
  ArrowRight,
  Plus,
  FileText,
  Upload,
  ShieldCheck,
  Users
} from 'lucide-react';

export const DashboardPage = () => {
  const navigate = useNavigate();
  const { user, isCustomer, isAdmin } = useAuth();
  const [claims, setClaims] = useState([]);
  const [policies, setPolicies] = useState([]);
  const [pendingApprovals, setPendingApprovals] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, [user]);

  const loadDashboardData = async () => {
    setLoading(true);
    try {
      const [claimsData, policiesData] = await Promise.all([
        api.getClaims().catch(() => []),
        api.getPolicies().catch(() => [])
      ]);
      setClaims(claimsData || []);
      setPolicies(policiesData || []);
      if (user?.role === 'ROLE_ADMIN') {
        const pending = await api.getPendingApprovals().catch(() => []);
        setPendingApprovals(pending || []);
      }
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <SkeletonDashboard />;
  }

  const pendingReview = claims.filter((c) =>
    ['SUBMITTED', 'DOCUMENT_PROCESSING', 'VALIDATION_REQUIRED', 'RISK_ASSESSED', 'ENHANCED_REVIEW', 'INVESTIGATION'].includes(c.status)
  );
  const highRiskClaims = claims.filter((c) => c.riskLevel === 'HIGH' || c.riskLevel === 'CRITICAL');
  const approvedClaims = claims.filter((c) => c.status === 'APPROVED');
  const totalValue = claims.reduce((sum, c) => sum + (Number(c.claimedAmount) || 0), 0);
  const activePolicy = policies[0] || null;

  return (
    <div className="page-wrapper">
      {/* Clean YRP Page Header */}
      <header className="yrp-header">
        <div>
          <h1 className="yrp-header__title">Welcome, {user?.fullName?.split(' ')[0] || 'User'}</h1>
          <p className="yrp-header__sub">
            {isCustomer ? 'Track your motor claims and upload supporting documents.' : 'Review claims, verify documents, and resolve flagged risks.'}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link to="/claims" className="dcare-btn-secondary">
            All Claims
          </Link>
          <Link to="/claims/new" className="dcare-btn-primary">
            <Plus size={15} />
            <span>New Claim</span>
          </Link>
        </div>
      </header>

      {/* Admin Pending Clearance Alert */}
      {isAdmin && pendingApprovals.length > 0 && (
        <div
          className="px-4 py-3 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          style={{ backgroundColor: 'var(--warning-soft)', borderColor: '#F3D9A6' }}
        >
          <div className="flex items-center gap-2.5 text-[13px]" style={{ color: 'var(--warning-text)' }}>
            <Users size={16} />
            <strong>{pendingApprovals.length} staff account(s)</strong> waiting for approval.
          </div>
          <Link to="/admin" className="dcare-btn-primary py-1.5 px-3 text-[12px]">
            Review Now <ArrowRight size={13} />
          </Link>
        </div>
      )}

      {/* YRP Compact 4-KPI Strip */}
      <section className="yrp-kpis" aria-label="Claim summary">
        <div className="yrp-kpi animate-stagger-1">
          <span className="yrp-kpi__label">Total Claims</span>
          <strong className="yrp-kpi__value"><AnimatedCounter value={claims.length} /></strong>
        </div>
        <div className="yrp-kpi animate-stagger-2">
          <span className="yrp-kpi__label">In Review</span>
          <strong className="yrp-kpi__value" style={{ color: 'var(--warning-text)' }}>
            <AnimatedCounter value={pendingReview.length} />
          </strong>
        </div>
        <div className="yrp-kpi animate-stagger-3">
          <span className="yrp-kpi__label">High Risk Flagged</span>
          <strong className="yrp-kpi__value" style={{ color: 'var(--danger-text)' }}>
            <AnimatedCounter value={highRiskClaims.length} />
          </strong>
        </div>
        <div className="yrp-kpi yrp-kpi--accent animate-stagger-4">
          <span className="yrp-kpi__label">{isCustomer ? 'Approved Claims' : 'Claimed Volume'}</span>
          <strong className="yrp-kpi__value">
            {isCustomer ? (
              <AnimatedCounter value={approvedClaims.length} />
            ) : (
              <AnimatedCounter value={totalValue} prefix="$" decimals={0} />
            )}
          </strong>
        </div>
      </section>

      {/* Simple 3-Step Workflow Guide for New Users */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <Link to="/claims/new" className="dcare-card-lift p-4 flex items-center gap-3.5">
          <div className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0" style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent-text)' }}>
            <FileText size={17} />
          </div>
          <div className="min-w-0">
            <div className="text-[13px] font-semibold" style={{ color: 'var(--text-primary)' }}>1. File a Claim</div>
            <div className="text-[12px]" style={{ color: 'var(--text-muted)' }}>Enter incident date, vehicle &amp; amount</div>
          </div>
        </Link>

        <Link to="/claims" className="dcare-card-lift p-4 flex items-center gap-3.5">
          <div className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0" style={{ backgroundColor: 'var(--info-soft)', color: 'var(--info-text)' }}>
            <Upload size={17} />
          </div>
          <div className="min-w-0">
            <div className="text-[13px] font-semibold" style={{ color: 'var(--text-primary)' }}>2. Upload Documents</div>
            <div className="text-[12px]" style={{ color: 'var(--text-muted)' }}>Auto-reads invoices &amp; accident reports</div>
          </div>
        </Link>

        <Link to={isCustomer ? '/claims' : '/investigations'} className="dcare-card-lift p-4 flex items-center gap-3.5">
          <div className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0" style={{ backgroundColor: 'var(--success-soft)', color: 'var(--success-text)' }}>
            <ShieldCheck size={17} />
          </div>
          <div className="min-w-0">
            <div className="text-[13px] font-semibold" style={{ color: 'var(--text-primary)' }}>3. Check Risk &amp; Decide</div>
            <div className="text-[12px]" style={{ color: 'var(--text-muted)' }}>Review score, explanations &amp; approve</div>
          </div>
        </Link>
      </section>

      {/* Main Content: Recent Claims Table + Active Policy (if Customer) */}
      <div className={`grid grid-cols-1 ${isCustomer ? 'lg:grid-cols-3' : ''} gap-5`}>
        <div className={`${isCustomer ? 'lg:col-span-2' : ''} dcare-card p-0 overflow-hidden`}>
          <div className="px-5 py-3.5 border-b flex justify-between items-center" style={{ borderColor: 'var(--border-subtle)' }}>
            <h2 className="font-heading font-semibold text-[15px]" style={{ color: 'var(--text-primary)' }}>
              {isCustomer ? 'My Recent Claims' : 'Recent Claims'}
            </h2>
            <Link to="/claims" className="text-[12.5px] font-semibold inline-flex items-center gap-1" style={{ color: 'var(--accent-text)' }}>
              View all <ArrowRight size={13} />
            </Link>
          </div>

          {claims.length === 0 ? (
            <div className="p-6">
              <div className="yrp-empty">
                <strong style={{ color: 'var(--text-primary)' }}>No claims yet</strong>
                <span className="text-[12.5px]">Create your first claim to get started.</span>
                <Link to="/claims/new" className="dcare-btn-primary mt-2">
                  <Plus size={14} /> New Claim
                </Link>
              </div>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="dcare-table">
                <thead>
                  <tr>
                    <th>Claim</th>
                    <th>Incident Date</th>
                    <th>Policy / Vehicle</th>
                    <th className="text-right">Amount</th>
                    <th>Status</th>
                    <th>Risk</th>
                  </tr>
                </thead>
                <tbody>
                  {claims.slice(0, 6).map((c) => (
                    <tr
                      key={c.id}
                      onClick={() => navigate(`/claims/${c.id}`)}
                      className="cursor-pointer"
                    >
                      <td>
                        <div className="font-semibold" style={{ color: 'var(--accent-text)' }}>{c.claimNumber}</div>
                        <div className="text-[11.5px]" style={{ color: 'var(--text-muted)' }}>{formatEnumLabel(c.claimType)}</div>
                      </td>
                      <td className="tabular-nums whitespace-nowrap">{formatDate(c.incidentDate)}</td>
                      <td>
                        <div className="font-medium">{c.policyNumber}</div>
                        <div className="text-[11.5px] font-mono" style={{ color: 'var(--text-muted)' }}>{c.vehicleNumber}</div>
                      </td>
                      <td className="text-right font-semibold tabular-nums whitespace-nowrap">
                        {formatCurrency(c.claimedAmount)}
                      </td>
                      <td><StatusBadge status={c.status} /></td>
                      <td>
                        <div className="flex items-center gap-2">
                          <StatusBadge status={c.riskLevel} type="risk" />
                          {Number(c.riskScore) > 0 && (
                            <span className="text-[12px] font-semibold tabular-nums" style={{ color: 'var(--text-muted)' }}>
                              {Number(c.riskScore).toFixed(0)}
                            </span>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {isCustomer && (
          <div className="dcare-card space-y-3 h-fit">
            <h2 className="font-heading font-semibold text-[15px]" style={{ color: 'var(--text-primary)' }}>
              Active Policy
            </h2>
            {activePolicy ? (
              <div className="space-y-2.5 text-[13px]">
                <div className="flex justify-between py-1.5 border-b" style={{ borderColor: 'var(--border-subtle)' }}>
                  <span style={{ color: 'var(--text-muted)' }}>Policy No.</span>
                  <span className="font-mono font-semibold">{activePolicy.policyNumber}</span>
                </div>
                <div className="flex justify-between py-1.5 border-b" style={{ borderColor: 'var(--border-subtle)' }}>
                  <span style={{ color: 'var(--text-muted)' }}>Vehicle</span>
                  <span className="font-mono font-semibold">{activePolicy.vehicleNumber}</span>
                </div>
                <div className="flex justify-between py-1.5 border-b" style={{ borderColor: 'var(--border-subtle)' }}>
                  <span style={{ color: 'var(--text-muted)' }}>Plan</span>
                  <span className="font-medium">{formatEnumLabel(activePolicy.policyType)}</span>
                </div>
                <div className="flex justify-between py-1.5">
                  <span style={{ color: 'var(--text-muted)' }}>Coverage</span>
                  <span className="font-semibold tabular-nums" style={{ color: 'var(--success-text)' }}>
                    {formatCurrency(activePolicy.coverageAmount)}
                  </span>
                </div>
              </div>
            ) : (
              <p className="text-[12.5px]" style={{ color: 'var(--text-muted)' }}>
                No linked motor policy on this account yet.
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
