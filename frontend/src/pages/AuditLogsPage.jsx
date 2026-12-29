import React, { useState, useEffect, useMemo } from 'react';
import { api } from '../api/client';
import { SkeletonTable } from '../components/LoadingStates';
import { formatDateTime, prettyDate, formatEnumLabel, formatDatesInText } from '../utils/dateFormat';
import { Search, RefreshCw, X } from 'lucide-react';

export const AuditLogsPage = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterAction, setFilterAction] = useState('ALL');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    loadLogs();
  }, []);

  const loadLogs = async () => {
    setLoading(true);
    try {
      const data = await api.getAuditLogs();
      setLogs(data || []);
    } finally {
      setLoading(false);
    }
  };

  const filteredLogs = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return logs.filter((l) => {
      const matchesAction = filterAction === 'ALL' || l.action === filterAction;
      const matchesSearch =
        !q ||
        l.userEmail?.toLowerCase().includes(q) ||
        l.description?.toLowerCase().includes(q) ||
        l.entityType?.toLowerCase().includes(q);
      return matchesAction && matchesSearch;
    });
  }, [logs, filterAction, searchTerm]);

  const hasFilters = Boolean(searchTerm || filterAction !== 'ALL');

  return (
    <div className="page-wrapper">
      <header className="yrp-header">
        <div>
          <h1 className="yrp-header__title">Audit Trail</h1>
          <p className="yrp-header__sub">Complete log of logins, uploads, risk checks, and decisions.</p>
        </div>

        <div className="flex items-center flex-wrap gap-2">
          <div className="relative w-56 sm:w-64">
            <Search size={14} className="absolute left-3 top-2.5" style={{ color: 'var(--text-muted)' }} />
            <input
              type="text"
              placeholder="Search user or event…"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="dcare-input pl-8 py-1.5 text-[13px]"
            />
          </div>

          <select
            value={filterAction}
            onChange={(e) => setFilterAction(e.target.value)}
            className="dcare-select py-1.5 text-[13px] w-40"
          >
            <option value="ALL">All Actions</option>
            <option value="LOGIN">Login</option>
            <option value="LOGOUT">Logout</option>
            <option value="CLAIM_CREATED">Claim Created</option>
            <option value="DOCUMENT_UPLOADED">Document Uploaded</option>
            <option value="OCR_COMPLETED">OCR Completed</option>
            <option value="FIELD_CORRECTED">Field Corrected</option>
            <option value="RISK_CALCULATED">Risk Calculated</option>
            <option value="DECISION_MADE">Decision Made</option>
          </select>

          {hasFilters && (
            <button
              type="button"
              onClick={() => { setSearchTerm(''); setFilterAction('ALL'); }}
              className="dcare-btn-secondary py-1.5 px-2.5 text-[12px]"
              title="Clear filters"
            >
              <X size={13} />
            </button>
          )}

          <button type="button" onClick={loadLogs} className="dcare-btn-secondary py-1.5 px-2.5" title="Refresh">
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
          </button>
        </div>
      </header>

      <div className="dcare-card p-0 overflow-hidden">
        {loading ? (
          <SkeletonTable rows={7} />
        ) : filteredLogs.length === 0 ? (
          <div className="p-6">
            <div className="yrp-empty text-[13px]">
              <strong style={{ color: 'var(--text-primary)' }}>No events found</strong>
              <span>Try adjusting the search or action filter.</span>
            </div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="dcare-table">
              <thead>
                <tr>
                  <th>Time</th>
                  <th>User</th>
                  <th>Action</th>
                  <th>Entity</th>
                  <th>Details</th>
                </tr>
              </thead>
              <tbody>
                {filteredLogs.map((l) => (
                  <tr key={l.id}>
                    <td className="whitespace-nowrap tabular-nums" title={formatDateTime(l.createdAt, { seconds: true })}>
                      <div className="text-[12.5px] font-medium">{formatDateTime(l.createdAt)}</div>
                      <div className="text-[11px]" style={{ color: 'var(--text-muted)' }}>{prettyDate(l.createdAt)}</div>
                    </td>
                    <td className="text-[12.5px] font-medium">{l.userEmail}</td>
                    <td>
                      <span className="badge badge-info">{formatEnumLabel(l.action)}</span>
                    </td>
                    <td className="text-[12px]" style={{ color: 'var(--text-muted)' }}>
                      {formatEnumLabel(l.entityType)}
                    </td>
                    <td className="text-[12.5px]" style={{ color: 'var(--text-secondary)' }}>
                      {formatDatesInText(l.description)}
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
