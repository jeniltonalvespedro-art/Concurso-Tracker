import React, { useState } from 'react';
import { Subject, SubjectColor, Topic } from '../types';
import { Trash2, Plus, Tag, ChevronDown, ChevronUp, X } from 'lucide-react';

interface SubjectsProps {
  subjects: Subject[];
  setSubjects: React.Dispatch<React.SetStateAction<Subject[]>>;
}

export const Subjects: React.FC<SubjectsProps> = ({ subjects, setSubjects }) => {
  const [newName, setNewName] = useState('');
  const [newColor, setNewColor] = useState<SubjectColor>(SubjectColor.PURPLE);
  
  // State for managing topics input per subject
  const [topicInputs, setTopicInputs] = useState<{[key: string]: string}>({});
  const [expandedSubjects, setExpandedSubjects] = useState<{[key: string]: boolean}>({});

  const handleAddSubject = () => {
    if (!newName) return;
    const newSubject: Subject = {
      id: crypto.randomUUID(),
      name: newName,
      color: newColor,
      topics: []
    };
    setSubjects([...subjects, newSubject]);
    setNewName('');
  };

  const handleRemoveSubject = (id: string) => {
    setSubjects(subjects.filter(s => s.id !== id));
  };

  const toggleExpand = (id: string) => {
    setExpandedSubjects(prev => ({...prev, [id]: !prev[id]}));
  };

  const handleAddTopic = (subjectId: string) => {
    const topicName = topicInputs[subjectId];
    if (!topicName) return;

    setSubjects(subjects.map(subject => {
      if (subject.id === subjectId) {
        return {
          ...subject,
          topics: [...subject.topics, { id: crypto.randomUUID(), name: topicName }]
        };
      }
      return subject;
    }));

    setTopicInputs(prev => ({...prev, [subjectId]: ''}));
  };

  const handleRemoveTopic = (subjectId: string, topicId: string) => {
    setSubjects(subjects.map(subject => {
      if (subject.id === subjectId) {
        return {
          ...subject,
          topics: subject.topics.filter(t => t.id !== topicId)
        };
      }
      return subject;
    }));
  };

  const colorOptions = [
    { value: SubjectColor.PURPLE, label: 'Roxo' },
    { value: SubjectColor.TEAL, label: 'Verde Água' },
    { value: SubjectColor.BLUE, label: 'Azul' },
    { value: SubjectColor.INDIGO, label: 'Indigo' },
    { value: SubjectColor.PINK, label: 'Rosa' },
  ];

  return (
    <div className="p-4 lg:p-8 max-w-5xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-brand-dark">Gerenciar Conteúdos</h1>
        <p className="text-gray-500">Cadastre matérias e seus respectivos tópicos para um estudo detalhado.</p>
      </div>
      
      {/* Add Subject Card */}
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 mb-8">
        <h3 className="font-semibold text-gray-700 mb-4">Adicionar Nova Matéria</h3>
        <div className="flex flex-col md:flex-row gap-4">
          <input 
            type="text" 
            placeholder="Nome da matéria (ex: Direito Constitucional)" 
            className="flex-1 border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-brand-purple outline-none"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
          />
          <select 
            className="border border-gray-300 rounded-lg px-4 py-2 bg-white"
            value={newColor}
            onChange={(e) => setNewColor(e.target.value as SubjectColor)}
          >
            {colorOptions.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
          </select>
          <button 
            onClick={handleAddSubject}
            className="bg-brand-purple text-white px-6 py-2 rounded-lg font-medium hover:bg-purple-800 transition-colors flex items-center justify-center gap-2"
          >
            <Plus size={20} /> Adicionar
          </button>
        </div>
      </div>

      {/* Subjects Grid */}
      <div className="grid grid-cols-1 gap-4">
        {subjects.map(subject => {
          const isExpanded = expandedSubjects[subject.id];
          
          return (
            <div key={subject.id} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden transition-all duration-300">
              <div 
                className="p-4 flex items-center justify-between cursor-pointer hover:bg-gray-50"
                onClick={() => toggleExpand(subject.id)}
              >
                <div className="flex items-center gap-4">
                  <div className={`w-3 h-10 rounded-full ${subject.color}`}></div>
                  <div>
                     <h3 className="font-semibold text-gray-800 text-lg">{subject.name}</h3>
                     <p className="text-xs text-gray-500">{subject.topics.length} tópicos cadastrados</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-3">
                  <button 
                    onClick={(e) => { e.stopPropagation(); handleRemoveSubject(subject.id); }}
                    className="p-2 text-gray-400 hover:text-red-500 transition-colors"
                  >
                    <Trash2 size={18} />
                  </button>
                  {isExpanded ? <ChevronUp size={20} className="text-gray-400"/> : <ChevronDown size={20} className="text-gray-400"/>}
                </div>
              </div>

              {/* Topics Section (Expandable) */}
              {isExpanded && (
                <div className="bg-gray-50/50 p-4 border-t border-gray-100 animate-in slide-in-from-top-2 duration-200">
                  <div className="mb-4">
                    <label className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 block">Adicionar Tópico</label>
                    <div className="flex gap-2">
                       <input 
                         type="text"
                         placeholder={`Ex: Atos Administrativos em ${subject.name}`}
                         className="flex-1 bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm focus:ring-1 focus:ring-brand-purple outline-none"
                         value={topicInputs[subject.id] || ''}
                         onChange={(e) => setTopicInputs(prev => ({...prev, [subject.id]: e.target.value}))}
                         onKeyDown={(e) => e.key === 'Enter' && handleAddTopic(subject.id)}
                       />
                       <button 
                         onClick={() => handleAddTopic(subject.id)}
                         className="bg-white border border-gray-200 text-brand-purple hover:bg-brand-purple hover:text-white px-3 rounded-lg transition-colors"
                       >
                         <Plus size={18} />
                       </button>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {subject.topics.length > 0 ? subject.topics.map(topic => (
                      <div key={topic.id} className="bg-white border border-gray-200 text-gray-700 px-3 py-1.5 rounded-full text-sm flex items-center gap-2 group hover:border-brand-purple/30">
                        <Tag size={12} className="text-gray-400 group-hover:text-brand-purple" />
                        <span>{topic.name}</span>
                        <button 
                          onClick={() => handleRemoveTopic(subject.id, topic.id)}
                          className="hover:text-red-500 text-gray-400 ml-1"
                        >
                          <X size={14} />
                        </button>
                      </div>
                    )) : (
                      <span className="text-sm text-gray-400 italic">Nenhum tópico cadastrado ainda.</span>
                    )}
                  </div>
                </div>
              )}
            </div>
          );
        })}
        
        {subjects.length === 0 && (
          <div className="text-center py-12 text-gray-400 bg-gray-50 rounded-xl border-dashed border-2 border-gray-200">
            Nenhuma matéria cadastrada. Adicione acima.
          </div>
        )}
      </div>
    </div>
  );
};