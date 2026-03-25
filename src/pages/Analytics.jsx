import React from 'react';
import { 
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  AreaChart, Area, PieChart, Pie, Cell 
} from 'recharts';
import { motion } from 'framer-motion';
import { TrendingUp, Users, Clock, Calendar } from 'lucide-react';
import { useRealTime } from '../hooks/useRealTime';

const Analytics = () => {
  const { labs, stats } = useRealTime();

  const weeklyData = [
    { name: 'Mon', sessions: 45 },
    { name: 'Tue', sessions: 52 },
    { name: 'Wed', sessions: 38 },
    { name: 'Thu', sessions: 65 },
    { name: 'Fri', sessions: 48 },
    { name: 'Sat', sessions: 24 },
    { name: 'Sun', sessions: 12 },
  ];

  const pieData = labs.map(lab => ({
    name: lab.name.toUpperCase(),
    value: lab.occupied || 1 // Show at least a small slice if 0 for visual
  }));

  const COLORS = ['#6366f1', '#8b5cf6', '#ec4899'];

  return (
    <div className="space-y-8 pb-12">
      <div>
        <h2 className="text-3xl font-bold text-slate-800 tracking-tight">System Analytics</h2>
        <p className="text-slate-500 font-medium mt-1">Deep insights into lab usage and trends</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm"
        >
          <div className="flex items-center justify-between mb-8">
            <h3 className="font-bold text-slate-800 text-lg flex items-center gap-2">
              <TrendingUp size={20} className="text-indigo-600" />
              Weekly Login Traffic
            </h3>
            <select className="bg-slate-50 border-0 text-sm font-bold text-slate-500 rounded-lg px-3 py-1 outline-none">
              <option>Last 7 Days</option>
              <option>Last 30 Days</option>
            </select>
          </div>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={weeklyData}>
                <defs>
                  <linearGradient id="colorSessions" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} />
                <Tooltip 
                  contentStyle={{backgroundColor: '#fff', borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)'}}
                  itemStyle={{color: '#6366f1', fontWeight: 'bold'}}
                />
                <Area type="monotone" dataKey="sessions" stroke="#6366f1" strokeWidth={3} fillOpacity={1} fill="url(#colorSessions)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1 }}
          className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm relative"
        >
          <div className="flex items-center justify-between mb-8">
            <h3 className="font-bold text-slate-800 text-lg flex items-center gap-2">
              <Users size={20} className="text-purple-600" />
              Lab Distribution
            </h3>
          </div>
          <div className="h-[300px] w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={80}
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute flex flex-col items-center justify-center">
              <span className="text-3xl font-black text-slate-800">{stats?.active_sessions || 0}</span>
              <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Active Now</span>
            </div>
          </div>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-indigo-600 p-6 rounded-3xl text-white shadow-lg shadow-indigo-200">
          <Clock className="mb-4 opacity-60" size={24} />
          <p className="text-indigo-100 text-sm font-semibold mb-1 uppercase tracking-wider">Avg. Session Time</p>
          <h3 className="text-3xl font-bold">42 Mins</h3>
        </div>
        <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
          <Calendar className="mb-4 text-purple-500" size={24} />
          <p className="text-slate-500 text-sm font-semibold mb-1 uppercase tracking-wider">Peak Usage Day</p>
          <h3 className="text-3xl font-bold text-slate-800">Thursday</h3>
        </div>
        <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
          <Users className="mb-4 text-emerald-500" size={24} />
          <p className="text-slate-500 text-sm font-semibold mb-1 uppercase tracking-wider">Return Rate</p>
          <h3 className="text-3xl font-bold text-slate-800">84%</h3>
        </div>
      </div>
    </div>
  );
};

export default Analytics;
