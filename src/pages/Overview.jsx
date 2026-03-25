import React from 'react';
import { motion } from 'framer-motion';
import { 
  Users, 
  Monitor, 
  Activity, 
  Clock,
  ArrowUpRight,
  ShieldCheck,
  Server,
  AlertCircle
} from 'lucide-react';
import { useRealTime } from '../hooks/useRealTime';
import EventLog from '../components/EventLog';

const StatCard = ({ title, value, icon, color, delay }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay }}
    className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 hover:shadow-md transition-shadow"
  >
    <div className="flex items-start justify-between">
      <div>
        <p className="text-slate-500 text-sm font-semibold mb-1 uppercase tracking-wider">{title}</p>
        <h3 className="text-3xl font-bold text-slate-800 tracking-tight">{value}</h3>
      </div>
      <div className={`p-3 rounded-xl bg-${color}-50 text-${color}-600`}>
        {icon}
      </div>
    </div>
    <div className="mt-4 flex items-center text-xs font-medium text-green-600">
      <ArrowUpRight size={14} className="mr-1" />
      <span>System Active</span>
    </div>
  </motion.div>
);

const LabOverviewCard = ({ lab, delay }) => (
  <motion.div
    initial={{ opacity: 0, scale: 0.95 }}
    animate={{ opacity: 1, scale: 1 }}
    transition={{ delay }}
    className="bg-white p-6 rounded-2xl border border-slate-100 flex items-center justify-between"
  >
    <div className="flex items-center gap-4">
      <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-xl flex items-center justify-center">
        <Server size={24} />
      </div>
      <div>
        <h4 className="font-bold text-slate-800 text-lg">{lab.full_name}</h4>
        <p className="text-slate-500 text-sm font-medium">{lab.floor}</p>
      </div>
    </div>
    <div className="text-right">
      <div className="flex items-center gap-2 mb-1 justify-end">
        <span className="text-2xl font-bold text-slate-800">{lab.occupied}</span>
        <span className="text-slate-400 font-medium">/ {lab.total_seats}</span>
      </div>
      <div className="w-32 h-2 bg-slate-100 rounded-full overflow-hidden">
        <motion.div 
          initial={{ width: 0 }}
          animate={{ width: `${lab.utilization_pct}%` }}
          className="h-full bg-indigo-500" 
        />
      </div>
    </div>
  </motion.div>
);

const Overview = () => {
  const { labs, stats, events, error } = useRealTime();

  if (error) return (
    <div className="flex flex-col items-center justify-center h-full text-slate-500 gap-4">
      <AlertCircle size={48} className="text-red-500 opacity-50" />
      <div className="text-center">
        <h3 className="text-xl font-bold text-slate-800">Connection Error</h3>
        <p className="font-medium">{error}. Please check if the Flask server is running.</p>
      </div>
      <button 
        onClick={() => window.location.reload()}
        className="px-6 py-2 bg-indigo-600 text-white font-bold rounded-xl shadow-lg shadow-indigo-100 hover:bg-indigo-700 transition-all"
      >
        Retry Connection
      </button>
    </div>
  );

  if (!stats) return (
    <div className="flex items-center justify-center h-full">
      <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
    </div>
  );

  return (
    <div className="space-y-8 pb-12">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-3xl font-bold text-slate-800 tracking-tight">System Dashboard</h2>
          <p className="text-slate-500 font-medium mt-1">Real-time monitoring across all labs</p>
        </div>
        <div className="flex items-center gap-3 bg-white px-4 py-2 rounded-xl border border-slate-100 shadow-sm">
          <ShieldCheck size={18} className="text-green-500" />
          <span className="text-sm font-semibold text-slate-600">Admin Secure Access</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          title="Active Sessions" 
          value={stats?.active_sessions || 0} 
          icon={<Users size={24} />} 
          color="indigo" 
          delay={0.1}
        />
        <StatCard 
          title="Total Machines" 
          value={stats?.total_machines || 0} 
          icon={<Monitor size={24} />} 
          color="blue" 
          delay={0.2}
        />
        <StatCard 
          title="Total Labs" 
          value={stats?.total_labs || 0} 
          icon={<Activity size={24} />} 
          color="purple" 
          delay={0.3}
        />
        <StatCard 
          title="Uptime" 
          value="99.9%" 
          icon={<Clock size={24} />} 
          color="emerald" 
          delay={0.4}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <h3 className="text-xl font-bold text-slate-800">Lab Utilization</h3>
          <div className="space-y-4">
            {labs.map((lab, i) => (
              <LabOverviewCard key={lab.id} lab={lab} delay={0.5 + (i * 0.1)} />
            ))}
          </div>
        </div>
        
        <div className="space-y-6">
          <h3 className="text-xl font-bold text-slate-800">Recent Activity</h3>
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden h-[400px]">
            <EventLog events={events} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Overview;
