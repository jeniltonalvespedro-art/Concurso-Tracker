import React, { useState } from 'react';
import { Subject, PlannerItem, StudyType } from '../types';
import { Sparkles, Trash2, Plus, GripVertical } from 'lucide-react';
import { generateStudyPlan } from '../services/geminiService';

interface PlannerProps {
  subjects: Subject[];
  plannerItems: PlannerItem[];
  setPlannerItems: React.Dispatch<React.SetStateAction<PlannerItem[]>>;
}

const DAYS = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];

export const Planner: React.FC<PlannerProps> = ({ subjects, plannerItems, setPlannerItems }) => {
  const [isGenerating, setIsGenerating] = useState(false);
  const [focusArea, setFocusArea] = useState('Conhecimentos Gerais');

  const handleGeneratePlan = async () => {
    setIsGenerating(true);
    try {
      const newItems = await generateStudyPlan(subjects, 3, focusArea);
      // Clear existing items or merge? Let's replace for simplicity in this demo
      setPlannerItems(newItems);
    } catch (e) {
      alert("Erro ao gerar plano. Verifique sua chave API.");
    } finally {
      setIsGenerating(false);
    }
  };

  const getItemsForDay = (dayIndex: number) => {
    return plannerItems.filter(item => item.dayIndex === dayIndex);
  };

  const removeItem = (id: string) => {
    setPlannerItems(prev => prev.filter(i => i.id !== id));
  };

  return (
    <div className="p-4 lg:p-8 h-full flex flex-col">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
        <div>
           <h1 className="text-2xl font-bold text-brand-dark">Cronograma Semanal</h1>
           <p className="text-gray-500">Planeje seu sucesso, dia após dia.</p>
        </div>
        
        <div className="flex gap-2 bg-white p-2 rounded-xl shadow-sm border border-gray-100">
           <input 
             type="text" 
             placeholder="Foco (ex: Direito Adm)" 
             className="border-none bg-gray-50 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-brand-purple w-48"
             value={focusArea}
             onChange={(e) => setFocusArea(e.target.value)}
           />
           <button 
             onClick={handleGeneratePlan}
             disabled={isGenerating}
             className="bg-gradient-to-r from-brand-purple to-pink-600 text-white px-4 py-2 rounded-lg font-medium flex items-center gap-2 hover:opacity-90 transition-opacity disabled:opacity-50"
           >
             <Sparkles size={18} />
             {isGenerating ? 'Gerando...' : 'Gerar com IA'}
           </button>
        </div>
      </div>

      <div className="flex-1 overflow-x-auto planner-scroll pb-4">
        <div className="min-w-[1200px] grid grid-cols-7 gap-3 h-full">
          {DAYS.map((day, index) => (
            <div key={day} className="flex flex-col h-full">
              <div className="bg-brand-dark text-white p-3 rounded-t-xl text-center font-semibold text-sm uppercase tracking-wider">
                {day}
              </div>
              <div className="bg-white border-x border-b border-gray-200 flex-1 p-2 rounded-b-xl space-y-2 min-h-[400px]">
                {getItemsForDay(index).length === 0 && (
                    <div className="h-full flex items-center justify-center text-gray-300 text-sm italic">
                        Livre
                    </div>
                )}
                {getItemsForDay(index).map(item => {
                  const subject = subjects.find(s => s.id === item.subjectId);
                  const colorClass = subject?.color || 'bg-gray-500';
                  
                  return (
                    <div key={item.id} className={`${colorClass} text-white p-3 rounded-lg shadow-md hover:shadow-lg transition-shadow relative group`}>
                      <button 
                        onClick={() => removeItem(item.id)}
                        className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 text-white/80 hover:text-white transition-opacity"
                      >
                         <Trash2 size={14} />
                      </button>
                      
                      <div className="font-bold text-sm mb-1 leading-tight">{subject?.name}</div>
                      <div className="text-xs text-white/90 mb-2 line-clamp-3">{item.topic}</div>
                      
                      <div className="flex items-center justify-between mt-2">
                        <span className="text-[10px] font-bold bg-black/20 px-1.5 py-0.5 rounded uppercase">
                          {item.type}
                        </span>
                        <span className="text-[10px] font-medium bg-white/20 px-1.5 py-0.5 rounded flex items-center gap-1">
                          {item.durationMinutes} min
                        </span>
                      </div>
                    </div>
                  );
                })}
                
                <button className="w-full py-2 border-2 border-dashed border-gray-200 rounded-lg text-gray-400 hover:border-brand-purple hover:text-brand-purple transition-colors flex justify-center">
                    <Plus size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
