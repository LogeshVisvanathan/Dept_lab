import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Search, Filter, Download, Calendar, Monitor, Clock } from 'lucide-react';
import { useRealTime } from '../hooks/useRealTime';

const Sessions = () => {
  const { events } = useRealTime();
  const [searchTerm, setSearchTerm] = useState('');

  const filteredSessions = events.filter(s => 
    s.username?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.lab_id?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (!events || events.length === 0) return (
    <div className="flex flex-col items-center justify-center h-full py-20 text-slate-400">
      <Clock size={48} className="mb-4 opacity-20" />
      <p className="text-lg font-medium">No activity logs found</p>
    </div>
  );

  return (
    <div className="space-y-8 pb-12">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-3xl font-bold text-slate-800 tracking-tight">Session History</h2>
          <p className="text-slate-500 font-medium mt-1">Monitor and track user activity logs</p>
        </div>
        <button className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-100 rounded-xl text-slate-600 font-semibold shadow-sm hover:bg-slate-50 transition-all">
          <Download size={18} />
          <span>Export CSV</span>
        </button>
      </div>

      <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
          <input
            type="text"
            placeholder="Search by username or lab..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-medium text-slate-800"
          />
        </div>
        <div className="flex gap-2">
          <button className="flex items-center gap-2 px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl text-slate-600 font-semibold hover:bg-slate-100 transition-all">
            <Filter size={18} />
            <span>Filters</span>
          </button>
          <button className="flex items-center gap-2 px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl text-slate-600 font-semibold hover:bg-slate-100 transition-all">
            <Calendar size={18} />
            <span>Date Range</span>
          </button>
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-100">
              <th className="px-6 py-4 text-xs font-black text-slate-400 uppercase tracking-widest">User</th>
              <th className="px-6 py-4 text-xs font-black text-slate-400 uppercase tracking-widest">Lab</th>
              <th className="px-6 py-4 text-xs font-black text-slate-400 uppercase tracking-widest">Machine</th>
              <th className="px-6 py-4 text-xs font-black text-slate-400 uppercase tracking-widest">Type</th>
              <th className="px-6 py-4 text-xs font-black text-slate-400 uppercase tracking-widest">Timestamp</th>
              <th className="px-6 py-4 text-xs font-black text-slate-400 uppercase tracking-widest">IP Address</th>
            </tr>
          </thead>
          <tbody>
            {filteredSessions.map((session, i) => (
              <motion.tr
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: i * 0.05 }}
                key={session.id}
                className="border-b border-slate-50 last:border-0 hover:bg-slate-50/50 transition-colors group"
              >
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-indigo-50 text-indigo-600 rounded-lg flex items-center justify-center font-bold text-xs">
                      {session.username?.charAt(0).toUpperCase()}
                    </div>
                    <span className="font-bold text-slate-700">{session.username}</span>
                  </div>
                </td>
                <td className="px-6 py-4 font-semibold text-slate-600 uppercase text-xs">
                  {session.lab_id}
                </td>
                <td className="px-6 py-4">
                  <div className="flex items-center gap-2 text-slate-500 font-medium text-sm">
                    <Monitor size={14} />
                    <span>M-{session.machine_id}</span>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <span className={`
                    px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-tighter
                    ${session.event_type === 'LOGIN' ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'}
                  `}>
                    {session.event_type}
                  </span>
                </td>
                <td className="px-6 py-4">
                  <div className="flex items-center gap-2 text-slate-500 font-medium text-sm">
                    <Clock size={14} />
                    <span>{session.timestamp}</span>
                  </div>
                </td>
                <td className="px-6 py-4 font-mono text-xs text-slate-400">
                  {session.ip_address}
                </td>
              </motion.tr>
            ))}
          </tbody>
        </table>
        
        {filteredSessions.length === 0 && (
          <div className="py-20 text-center">
            <p className="text-slate-400 font-medium">No sessions found matching your search</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Sessions;
