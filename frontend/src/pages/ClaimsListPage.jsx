import React, { useState, useEffect, useMemo } from 'react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { Link, useNavigate } from 'react-router-dom';
import { StatusBadge } from '../components/StatusBadge';
import { SkeletonTable } from '../components/LoadingStates';
import { DateInput } from '../components/DateInput';
import { formatDate, formatCurrency, formatEnumLabel } from '../utils/dateFormat';
import { Search, Plus, RefreshCw, X } from 'lucide-react';

const STATUS_TABS = [
  { value: 'ALL', label: 'All' },
  { value: 'SUBMITTED', label: 'Submitted' },
  { value: 'RISK_ASSESSED', label: 'Assessed' },
  { value: 'ENHANCED_REVIEW', label: 'In Review' },
  { value: 'INVESTIGATION', label: 'Investigating' },
  { value: 'APPROVED', label: 'Approved' },
  { value: 'REJECTED', label: 'Rejected' }
];

export const ClaimsListPage = () => {
  const navigate = useNavigate();
  const { isCustomer } = useAuth();
  const [claims, setClaims] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [riskFilter, setRiskFilter] = useState('ALL');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');

  useEffect(() => {
    loadClaims();
  }, []);

  const loadClaims = async () => {
    setLoading(true);
    try {
      const data = await api.getClaims();
      setClaims(data || []);
    } finally {
      setLoading(false);
    }
  };

  const hasFilters = Boolean(searchTerm || statusFilter !== 'ALL' || riskFilter !== 'ALL' || fromDate || toDate);

  const clearFilters = () => {
    setSearchTerm('');
    setStatusFilter('ALL');
    setRiskFilter('ALL');
    setFromDate('');
    setToDate('');
  };

  const statusCounts = useMemo(() => {
    const counts = { ALL: claims.length };
    for (const c of claims) {
      counts[c.status] = (counts[c.status] || 0) + 1;
    }
    return counts;
  }, [claims]);

  const filteredClaims = useMemo(() => {
    return claims.filter((c) => {
      const q = searchTerm.trim().toLowerCase();
      const matchesSearch =
        !q ||
        c.claimNumber?.toLowerCase().includes(q) ||
        c.policyNumber?.toLowerCase().includes(q) ||
        c.vehicleNumber?.toLowerCase().includes(q) ||
        c.garageName?.toLowerCase().includes(q) ||
        c.invoiceNumber?.toLowerCase().includes(q);
      const matchesStatus = statusFilter === 'ALL' || c.status === statusFilter;
      const matchesRisk = riskFilter === 'ALL' || c.riskLevel === riskFilter;
      const matchesFrom = !fromDate || (c.incidentDate && c.incidentDate >= fromDate);
      const matchesTo = !toDate || (c.incidentDate && c.incidentDate <= toDate);
      return matchesSearch && matchesStatus && matchesRisk && matchesFrom && matchesTo;
    });
  }, [claims, searchTerm, statusFilter, riskFilter, fromDate, toDate]);

  const totalAmount = filteredClaims.reduce((sum, c) => sum + (Number(c.claimedAmount) || 0), 0);
  const highRiskCount = filteredClaims.filter((c) => c.riskLevel === 'HIGH' || c.riskLevel === 'CRITICAL').length;
  const approvedCount = filteredClaims.filter((c) => c.status === 'APPROVED').length;

  return (
    <div className="page-wrapper">
      {/* YRP Single-Row Header with Inline Search & Primary CTA */}
      <header className="yrp-header">
        <div>
          <h1 className="yrp-header__title">{isCustomer ? 'My Claims' : 'Claims'}</h1>
        </div>

        <div className="flex items-center flex-wrap gap-2">
          <div className="relative w-56 sm:w-64">
            <Search size={14} className="absolute left-3 top-2.5" style={{ color: 'var(--text-muted)' }} />
            <input
              type="text"
              placeholder="Search claim, policy, plate…"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="dcare-input pl-8 py-1.5 text-[13px]"
            />
          </div>

          <button type="button" onClick={loadClaims} className="dcare-btn-secondary py-1.5 px-2.5" title="Refresh">
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
          </button>

          <Link to="/claims/new" className="dcare-btn-primary py-1.5">
            <Plus size={15} />
            <span>New Claim</span>
          </Link>
        </div>
      </header>

      {/* Compact KPI Summary */}
      <section className="yrp-kpis">
        <div className="yrp-kpi">
          <span className="yrp-kpi__label">Claims Shown</span>
          <strong className="yrp-kpi__value">{filteredClaims.length}</strong>
        </div>
        <div className="yrp-kpi yrp-kpi--accent">
          <span className="yrp-kpi__label">Total Value</span>
          <strong className="yrp-kpi__value">{formatCurrency(totalAmount)}</strong>
        </div>
        <div className="yrp-kpi">
          <span className="yrp-kpi__label">High Risk</span>
          <strong className="yrp-kpi__value" style={{ color: highRiskCount > 0 ? 'var(--danger-text)' : undefined }}>
            {highRiskCount}
          </strong>
        </div>
        <div className="yrp-kpi">
          <span className="yrp-kpi__label">Approved</span>
          <strong className="yrp-kpi__value" style={{ color: 'var(--success-text)' }}>
            {approvedCount}
          </strong>
        </div>
      </section>

      {/* YRP Quick Date & Risk Filter Strip */}
      <section className="dcare-card p-3.5">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 items-end">
          <div>
            <label htmlFor="claims-from" className="block text-[11.5px] font-medium mb-1" style={{ color: 'var(--text-muted)' }}>
              From Date
            </label>
            <DateInput id="claims-from" value={fromDate} onChange={setFromDate} showClear />
          </div>
          <div>
            <label htmlFor="claims-to" className="block text-[11.5px] font-medium mb-1" style={{ color: 'var(--text-muted)' }}>
              To Date
            </label>
            <DateInput id="claims-to" value={toDate} onChange={setToDate} showClear />
          </div>
          <div>
            <label htmlFor="claims-risk" className="block text-[11.5px] font-medium mb-1" style={{ color: 'var(--text-muted)' }}>
              Risk Level
            </label>
            <select
              id="claims-risk"
              value={riskFilter}
              onChange={(e) => setRiskFilter(e.target.value)}
              className="dcare-select text-[13px]"
            >
              <option value="ALL">All Risk Levels</option>
              <option value="LOW">Low Risk</option>
              <option value="MEDIUM">Medium Risk</option>
              <option value="HIGH">High Risk</option>
              <option value="CRITICAL">Critical</option>
            </select>
          </div>
          <div className="flex items-center justify-end">
            {hasFilters && (
              <button type="button" onClick={clearFilters} className="dcare-btn-secondary text-[12.5px] py-2">
                <X size={13} /> Clear Filters
              </button>
            )}
          </div>
        </div>
      </section>

      {/* YRP Status Pill Tabs with Live Counts */}
      <nav className="yrp-status-tabs" aria-label="Filter by status">
        {STATUS_TABS.map((tab) => {
          const count = statusCounts[tab.value] || 0;
          const active = statusFilter === tab.value;
          return (
            <button
              key={tab.value}
              type="button"
              onClick={() => setStatusFilter(tab.value)}
              className={`yrp-status-tab ${active ? 'yrp-status-tab--active' : ''}`}
            >
              <span>{tab.label}</span>
              <span className="yrp-status-tab__count">{count}</span>
            </button>
          );
        })}
      </nav>

      {/* Claims Table */}
      <div className="dcare-card p-0 overflow-hidden">
        {loading ? (
          <SkeletonTable rows={6} />
        ) : filteredClaims.length === 0 ? (
          <div className="p-6">
            <div className="yrp-empty">
              <strong style={{ color: 'var(--text-primary)' }}>No matching claims</strong>
              <span className="text-[12.5px]">
                {hasFilters ? 'Try clearing your search or date filters.' : 'Create a new claim to begin.'}
              </span>
              {hasFilters ? (
                <button type="button" onClick={clearFilters} className="dcare-btn-secondary mt-2">
                  Clear Filters
                </button>
              ) : (
                <Link to="/claims/new" className="dcare-btn-primary mt-2">
                  <Plus size={14} /> New Claim
                </Link>
              )}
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
                  <th>Garage</th>
                  <th className="text-right">Claimed Amount</th>
                  <th>Status</th>
                  <th>Risk</th>
                </tr>
              </thead>
              <tbody>
                {filteredClaims.map((c) => (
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
                    <td className="max-w-[180px] truncate" style={{ color: 'var(--text-secondary)' }}>
                      {c.garageName || '—'}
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
                            {Number(c.riskScore).toFixed(1)}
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
    </div>
  );
};
