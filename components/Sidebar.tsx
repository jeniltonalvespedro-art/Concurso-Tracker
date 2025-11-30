import React from 'react';
import { LayoutDashboard, Calendar, PieChart, BookOpen, Clock, Settings } from 'lucide-react';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab }) => {
  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'planner', label: 'Cronograma', icon: Calendar },
    { id: 'performance', label: 'Desempenho', icon: PieChart },
    { id: 'subjects', label: 'Conteúdos', icon: BookOpen },
  ];

  return (
    <div className="w-20 lg:w-64 bg-slate-900 text-white flex flex-col h-screen fixed left-0 top-0 shadow-xl z-50 transition-all duration-300">
      <div className="p-4 lg:p-6 flex items-center justify-center lg:justify-start gap-3 border-b border-slate-700">
        <div className="bg-brand-teal p-2 rounded-lg">
           <BookOpen size={24} className="text-white" />
        </div>
        <span className="text-xl font-bold hidden lg:block tracking-tight">Concurso<span className="text-teal-400">Tracker</span></span>
      </div>

      <nav className="flex-1 mt-6 px-2 lg:px-4 space-y-2">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center justify-center lg:justify-start gap-3 p-3 rounded-xl transition-all duration-200 group
                ${isActive 
                  ? 'bg-brand-purple text-white shadow-lg shadow-purple-900/50' 
                  : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                }`}
            >
              <Icon size={22} className={isActive ? 'animate-pulse' : ''} />
              <span className="hidden lg:block font-medium">{item.label}</span>
              {isActive && <div className="ml-auto w-1.5 h-1.5 rounded-full bg-white hidden lg:block"></div>}
            </button>
          );
        })}
      </nav>

      <div className="p-4 border-t border-slate-700">
        <div className="flex items-center gap-3 text-slate-400 p-2">
           <Settings size={20} />
           <span className="hidden lg:block text-sm">Configurações</span>
        </div>
      </div>
    </div>
  );
};
