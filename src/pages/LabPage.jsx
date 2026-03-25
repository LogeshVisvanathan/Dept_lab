import React, { useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Monitor } from 'lucide-react';
import MachineGrid from '../components/MachineGrid';
import { useRealTime } from '../hooks/useRealTime';

const LabPage = () => {
  const { labId } = useParams();
  const { labs, machines, fetchLabMachines } = useRealTime();

  useEffect(() => {
    if (labId) {
      fetchLabMachines(labId);
    }
  }, [labId, fetchLabMachines]);

  const lab = labs.find(l => l.id === labId);
  const currentMachines = machines[labId] || [];

  if (!lab) return (
    <div className="flex items-center justify-center h-full">
      <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
    </div>
  );

  return (
    <div className="space-y-8 pb-12">
      <div className="flex justify-between items-start">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <h2 className="text-3xl font-bold text-slate-800 tracking-tight">{lab?.full_name}</h2>
            <span className="px-3 py-1 bg-indigo-50 text-indigo-700 text-xs font-bold rounded-full uppercase tracking-widest border border-indigo-100">
              {lab?.id}
            </span>
          </div>
          <p className="text-slate-500 font-medium flex items-center gap-2">
            <Monitor size={18} />
            {lab?.floor} • {lab?.total_seats} Total Workstations
          </p>
        </div>
        
        <div className="flex gap-4">
          <div className="bg-white px-4 py-2 rounded-xl border border-slate-100 shadow-sm flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-green-500"></div>
            <span className="text-sm font-semibold text-slate-600">Free</span>
          </div>
          <div className="bg-white px-4 py-2 rounded-xl border border-slate-100 shadow-sm flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-indigo-500"></div>
            <span className="text-sm font-semibold text-slate-600">Occupied</span>
          </div>
        </div>
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm"
      >
        <MachineGrid machines={currentMachines} />
      </motion.div>
    </div>
  );
};

export default LabPage;
