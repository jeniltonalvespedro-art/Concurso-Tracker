import React, { useState, useEffect } from 'react';
import { Sidebar } from './components/Sidebar';
import { Dashboard } from './components/Dashboard';
import { Planner } from './components/Planner';
import { Subjects } from './components/Subjects';
import { Timer } from './components/Timer';
import { Performance } from './components/Performance';
import { Subject, StudySession, PlannerItem, SubjectColor, StudyType } from './types';

// Mock initial data
const initialSubjects: Subject[] = [
  { 
    id: '1', 
    name: 'Direito Constitucional', 
    color: SubjectColor.BLUE,
    topics: [
      { id: 't1', name: 'Direitos Fundamentais' },
      { id: 't2', name: 'Organização do Estado' },
      { id: 't3', name: 'Poder Legislativo' }
    ]
  },
  { 
    id: '2', 
    name: 'Informática', 
    color: SubjectColor.TEAL,
    topics: [
      { id: 't4', name: 'Excel' },
      { id: 't5', name: 'Segurança da Informação' }
    ]
  },
  { 
    id: '3', 
    name: 'Português', 
    color: SubjectColor.PURPLE,
    topics: [
      { id: 't6', name: 'Crase' },
      { id: 't7', name: 'Sintaxe' },
      { id: 't8', name: 'Interpretação de Texto' }
    ]
  },
  { 
    id: '4', 
    name: 'Direito Administrativo', 
    color: SubjectColor.INDIGO,
    topics: [
      { id: 't9', name: 'Atos Administrativos' },
      { id: 't10', name: 'Licitações' }
    ]
  },
];

const initialPlannerItems: PlannerItem[] = [
  { 
    id: '101', dayIndex: 1, subjectId: '1', topic: 'Direitos Fundamentais - Art. 5º', 
    description: 'Leitura da lei seca e doutrina', type: StudyType.THEORY, durationMinutes: 60, completed: false 
  },
  { 
    id: '102', dayIndex: 1, subjectId: '3', topic: 'Crase e Acentuação', 
    description: 'Resolver 20 questões', type: StudyType.EXERCISE, durationMinutes: 45, completed: false 
  },
  { 
    id: '103', dayIndex: 2, subjectId: '2', topic: 'Excel Avançado', 
    description: 'Fórmulas lógicas', type: StudyType.THEORY, durationMinutes: 60, completed: false 
  },
  { 
    id: '104', dayIndex: 3, subjectId: '4', topic: 'Atos Administrativos', 
    description: 'Revisão flashcards', type: StudyType.REVISION, durationMinutes: 30, completed: false 
  },
];

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [subjects, setSubjects] = useState<Subject[]>(initialSubjects);
  const [sessions, setSessions] = useState<StudySession[]>([]);
  const [plannerItems, setPlannerItems] = useState<PlannerItem[]>(initialPlannerItems);

  // Load from local storage on mount (Mock implementation, in real app use useEffect)
  useEffect(() => {
    // Check if user has saved data, otherwise use mock
    const savedSessions = localStorage.getItem('study_sessions');
    if (savedSessions) setSessions(JSON.parse(savedSessions));
    
    const savedSubjects = localStorage.getItem('study_subjects');
    if (savedSubjects) setSubjects(JSON.parse(savedSubjects));
  }, []);

  // Save data whenever it changes
  useEffect(() => {
    localStorage.setItem('study_sessions', JSON.stringify(sessions));
  }, [sessions]);

  useEffect(() => {
    localStorage.setItem('study_subjects', JSON.stringify(subjects));
  }, [subjects]);

  const handleSaveSession = (session: StudySession) => {
    setSessions([...sessions, session]);
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard sessions={sessions} subjects={subjects} />;
      case 'planner':
        return <Planner subjects={subjects} plannerItems={plannerItems} setPlannerItems={setPlannerItems} />;
      case 'subjects':
        return <Subjects subjects={subjects} setSubjects={setSubjects} />;
      case 'performance':
        return <Performance sessions={sessions} subjects={subjects} onSaveSession={handleSaveSession} />;
      default:
        return <Dashboard sessions={sessions} subjects={subjects} />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex font-sans">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />
      
      <main className="flex-1 lg:ml-64 relative min-h-screen pb-24">
        {/* Top Header for Mobile */}
        <div className="lg:hidden bg-slate-900 text-white p-4 flex justify-between items-center sticky top-0 z-30">
           <span className="font-bold">ConcursoTracker</span>
        </div>

        {renderContent()}

        {/* Global Floating Timer */}
        <Timer subjects={subjects} onSaveSession={handleSaveSession} />
      </main>
    </div>
  );
};

export default App;