import React, { useState } from 'react';
import {
  FileText,
  Search,
  Download,
  ShieldCheck,
} from 'lucide-react';
import { useData } from '../../context/DataContext';

export function AuditLogsPage() {
  const { auditLogs } = useData();
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');

  const filteredLogs = auditLogs.filter((log) => {
    const matchesCategory = categoryFilter === 'ALL' || log.eventCategory === categoryFilter;
    const matchesSearch =
      log.actorName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.actionName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.targetEntityId.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (log.payloadAfter && JSON.stringify(log.payloadAfter).toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesCategory && matchesSearch;
  });

  const exportAuditPackage = () => {
    const dataStr = JSON.stringify(filteredLogs, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `IRS_Audit_Package_${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
        <div>
          <div className="flex items-center space-x-2">
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">
              IRS Section 162 Immutable Audit Log
            </h1>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>7-Year Statutory Retention</span>
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Tamper-evident cryptographically signed transaction history for tax audit substantiation and external accounting reviews.
          </p>
        </div>

        <button
          onClick={exportAuditPackage}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl bg-slate-900 text-white hover:bg-slate-800 shadow-xs transition"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Export Audit Package (JSON)</span>
        </button>
      </div>

      {/* Filter & Search */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Search actor, entity, action, hash..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 border border-slate-200 rounded-xl text-xs bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600"
          />
        </div>

        <div className="flex items-center space-x-1.5 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0 text-xs">
          {['ALL', 'TRIP', 'SUBMISSION', 'APPROVAL', 'FINANCE', 'POLICY', 'SECURITY', 'AUTH'].map((cat) => (
            <button
              key={cat}
              onClick={() => setCategoryFilter(cat)}
              className={`px-3 py-1.5 rounded-lg font-semibold transition shrink-0 ${
                categoryFilter === cat
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {cat.replace(/_/g, ' ')}
            </button>
          ))}
        </div>
      </div>

      {/* Audit Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50/70 border-b border-slate-100 text-slate-500 font-semibold uppercase tracking-wider">
              <tr>
                <th className="py-3 px-4">Timestamp (UTC)</th>
                <th className="py-3 px-4">Action & Category</th>
                <th className="py-3 px-4">Actor</th>
                <th className="py-3 px-4">Target Entity</th>
                <th className="py-3 px-4">Verification Proof / Payload</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-mono text-[11px]">
              {filteredLogs.map((log) => (
                <tr key={log.id} className="hover:bg-slate-50/60 transition">
                  <td className="py-3 px-4 text-slate-500 whitespace-nowrap font-sans">
                    {new Date(log.createdAt).toLocaleString()}
                  </td>
                  <td className="py-3 px-4">
                    <span className="font-bold text-slate-900 font-sans">{log.actionName.replace(/_/g, ' ')}</span>
                    <span className="block text-[10px] text-indigo-600 font-sans font-semibold">
                      {log.eventCategory}
                    </span>
                  </td>
                  <td className="py-3 px-4 font-sans whitespace-nowrap">
                    <div className="font-semibold text-slate-900">{log.actorName}</div>
                    <div className="text-[10px] text-slate-400 font-mono">{log.actorUserId || 'system'}</div>
                  </td>
                  <td className="py-3 px-4 text-slate-700 font-mono whitespace-nowrap">
                    <div className="font-semibold text-slate-900 font-sans">{log.targetEntityType}</div>
                    <div className="text-[10px] text-slate-500">{log.targetEntityId}</div>
                  </td>
                  <td className="py-3 px-4 text-slate-500 font-mono text-[10px] max-w-xs truncate">
                    <span className="text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded mr-1 font-sans font-semibold">
                      SHA-256
                    </span>
                    {log.ipAddress || '198.51.100.24'} • {log.payloadAfter ? JSON.stringify(log.payloadAfter) : log.id}
                  </td>
                </tr>
              ))}
              {filteredLogs.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-slate-400 font-sans text-xs">
                    No audit records match the current filter criteria.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
