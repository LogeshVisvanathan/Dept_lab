import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Monitor, User, ShieldAlert, Edit2, X } from 'lucide-react';
import axios from 'axios';

const MachineCard = ({ machine, index }) => {
  const isOccupied = machine.status === 'occupied';
  const isMaintenance = machine.status === 'maintenance';
  const isAssigned = !!machine.assigned_user;
  const [showAssign, setShowAssign] = useState(false);
  const [assignUser, setAssignUser] = useState(machine.assigned_user || '');

  const handleAssign = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('mca_token');
      await axios.post(`http://localhost:5000/api/machines/${machine.id}/assign`, 
        { username: assignUser },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setShowAssign(false);
    } catch (err) {
      alert("Assignment failed: " + (err.response?.data?.error || "Unknown error"));
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: index * 0.01 }}
      className={`
        relative p-4 rounded-2xl border transition-all duration-300 group
        ${isOccupied 
          ? 'bg-indigo-50 border-indigo-100 shadow-sm' 
          : isMaintenance 
            ? 'bg-amber-50 border-amber-100 shadow-sm'
            : isAssigned
              ? 'bg-emerald-50 border-emerald-100 shadow-sm'
              : 'bg-white border-slate-100 hover:border-slate-200'}
      `}
    >
      <div className="flex items-start justify-between mb-3">
        <div className={`
          p-2 rounded-lg
          ${isOccupied ? 'bg-indigo-100 text-indigo-600' : isAssigned ? 'bg-emerald-100 text-emerald-600' : 'bg-slate-50 text-slate-400 group-hover:text-slate-600'}
        `}>
          <Monitor size={18} />
        </div>
        <button 
          onClick={() => setShowAssign(!showAssign)}
          className="p-1.5 rounded-lg bg-white/50 text-slate-400 hover:text-indigo-600 hover:bg-white transition-all"
        >
          <Edit2 size={12} />
        </button>
      </div>

      <div className="space-y-1">
        <h4 className={`font-bold text-sm ${isOccupied ? 'text-indigo-900' : 'text-slate-700'}`}>
          {machine.label}
        </h4>
        
        <div className="flex flex-col gap-0.5">
          {isOccupied ? (
            <div className="flex items-center gap-1.5">
              <User size={12} className="text-indigo-500" />
              <span className="text-[11px] font-semibold text-indigo-700 truncate">
                {machine.username}
              </span>
            </div>
          ) : isAssigned ? (
            <div className="flex items-center gap-1.5">
              <ShieldAlert size={12} className="text-emerald-500" />
              <span className="text-[11px] font-semibold text-emerald-700 truncate">
                Res: {machine.assigned_user}
              </span>
            </div>
          ) : (
            <span className="text-[11px] font-medium text-slate-400">Available</span>
          )}
          
          {machine.ip_address && (
            <span className="text-[9px] font-mono text-slate-400">
              IP: {machine.ip_address}
            </span>
          )}
        </div>
      </div>

      <AnimatePresence>
        {showAssign && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="absolute inset-0 bg-white/95 backdrop-blur-sm p-3 flex flex-col items-center justify-center rounded-2xl z-20 border border-indigo-100 shadow-xl"
          >
            <button onClick={() => setShowAssign(false)} className="absolute top-2 right-2 text-slate-400 hover:text-slate-600">
              <X size={14} />
            </button>
            <span className="text-[10px] font-bold text-slate-500 mb-2">ASSIGN TO USER</span>
            <form onSubmit={handleAssign} className="w-full space-y-2">
              <input 
                value={assignUser}
                onChange={(e) => setAssignUser(e.target.value)}
                placeholder="User ID/Roll No"
                className="w-full px-2 py-1.5 text-xs border border-slate-200 rounded-lg focus:ring-1 focus:ring-indigo-500 outline-none"
              />
              <button className="w-full py-1.5 bg-indigo-600 text-white text-[10px] font-bold rounded-lg">
                Confirm
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isOccupied && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute -top-1 -right-1"
          >
            <div className="relative">
              <div className="absolute inset-0 bg-green-400 rounded-full animate-ping opacity-75"></div>
              <div className="relative w-2.5 h-2.5 bg-green-500 rounded-full border-2 border-white"></div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

const MachineGrid = ({ machines }) => {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8 gap-4">
      {machines.map((machine, i) => (
        <MachineCard key={machine.id} machine={machine} index={i} />
      ))}
    </div>
  );
};

export default MachineGrid;
