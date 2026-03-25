import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  LogIn, 
  LogOut, 
  Activity, 
  User,
  Monitor
} from 'lucide-react';

const EventItem = ({ event, index }) => {
  const isLogin = event.event_type === 'LOGIN';
  
  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.05 }}
      className="flex items-center gap-4 p-4 hover:bg-slate-50 transition-colors border-b border-slate-50 last:border-0"
    >
      <div className={`
        p-2 rounded-lg
        ${isLogin ? 'bg-green-50 text-green-600' : 'bg-orange-50 text-orange-600'}
      `}>
        {isLogin ? <LogIn size={16} /> : <LogOut size={16} />}
      </div>
      
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="font-bold text-slate-700 text-sm truncate">{event.username}</span>
          <span className="text-[10px] font-black uppercase tracking-tighter text-slate-300">
            {event.event_type}
          </span>
        </div>
        <div className="flex items-center gap-2 text-slate-400 text-[11px] font-medium">
          <Monitor size={10} />
          <span>{event.lab_id?.toUpperCase() || 'LAB'} • Machine {event.machine_id}</span>
        </div>
      </div>
      
      <div className="text-right">
        <span className="text-[11px] font-bold text-slate-400">{event.timestamp}</span>
      </div>
    </motion.div>
  );
};

const EventLog = ({ events }) => {
  if (!events || events.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full p-8 text-slate-400">
        <Activity size={32} className="mb-2 opacity-20" />
        <p className="text-sm font-medium">No recent activity</p>
      </div>
    );
  }

  return (
    <div className="h-full overflow-y-auto scrollbar-thin scrollbar-thumb-slate-200">
      <AnimatePresence initial={false}>
        {events.map((event, i) => (
          <EventItem key={event.id || i} event={event} index={i} />
        ))}
      </AnimatePresence>
    </div>
  );
};

export default EventLog;
