import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Monitor, 
  History, 
  BarChart3, 
  Users, 
  LogOut,
  ChevronRight
} from 'lucide-react';
import { motion } from 'framer-motion';

const Sidebar = () => {
  const location = useLocation();

  const menuItems = [
    { name: 'Overview', path: '/', icon: <LayoutDashboard size={20} /> },
    { name: 'CC1 Lab', path: '/lab/cc1', icon: <Monitor size={20} /> },
    { name: 'CTS Lab', path: '/lab/cts', icon: <Monitor size={20} /> },
    { name: 'CC2 Lab', path: '/lab/cc2', icon: <Monitor size={20} /> },
    { name: 'Sessions', path: '/sessions', icon: <History size={20} /> },
    { name: 'Analytics', path: '/analytics', icon: <BarChart3 size={20} /> },
  ];

  const handleLogout = () => {
    localStorage.removeItem('mca_token');
    window.location.href = '/login';
  };

  return (
    <aside className="w-72 bg-white border-r border-slate-200 h-screen flex flex-col sticky top-0">
      <div className="p-8">
        <div className="flex items-center gap-3 mb-12">
          <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white font-bold text-xl shadow-lg shadow-indigo-200">
            M
          </div>
          <div>
            <h1 className="font-bold text-xl tracking-tight text-slate-800">Lab Tracker</h1>
            <p className="text-xs text-slate-400 font-medium uppercase tracking-wider">MCA Management</p>
          </div>
        </div>

        <nav className="space-y-2">
          {menuItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) => `
                flex items-center justify-between px-4 py-3 rounded-xl transition-all duration-200 group
                ${isActive 
                  ? 'bg-indigo-50 text-indigo-700 shadow-sm' 
                  : 'text-slate-500 hover:bg-slate-50 hover:text-slate-700'}
              `}
            >
              <div className="flex items-center gap-3">
                <span className={`transition-transform duration-200 ${location.pathname === item.path ? 'scale-110' : 'group-hover:scale-110'}`}>
                  {item.icon}
                </span>
                <span className="font-semibold">{item.name}</span>
              </div>
              {location.pathname === item.path && (
                <motion.div layoutId="sidebar-active" className="w-1.5 h-1.5 rounded-full bg-indigo-600" />
              )}
            </NavLink>
          ))}
        </nav>
      </div>

      <div className="mt-auto p-8 border-t border-slate-100">
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 w-full px-4 py-3 text-slate-500 font-semibold hover:text-red-600 hover:bg-red-50 transition-all rounded-xl"
        >
          <LogOut size={20} />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
