import React, { useState, useEffect } from 'react';
import { Play, Pause, Square, Clock, Save, X } from 'lucide-react';
import { Subject, StudyType, StudySession } from '../types';

interface TimerProps {
  subjects: Subject[];
  onSaveSession: (session: StudySession) => void;
}

export const Timer: React.FC<TimerProps> = ({ subjects, onSaveSession }) => {
  const [isActive, setIsActive] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [isExpanded, setIsExpanded] = useState(false);
  
  // Session Configuration
  const [selectedSubjectId, setSelectedSubjectId] = useState<string>('');
  const [selectedTopicId, setSelectedTopicId] = useState<string>('');
  const [selectedType, setSelectedType] = useState<StudyType>(StudyType.THEORY);
  const [questionsCorrect, setQuestionsCorrect] = useState(0);
  const [questionsTotal, setQuestionsTotal] = useState(0);
  const [showSaveModal, setShowSaveModal] = useState(false);

  useEffect(() => {
    let interval: any = null;
    if (isActive) {
      interval = setInterval(() => {
        setSeconds(s => s + 1);
      }, 1000);
    } else if (!isActive && seconds !== 0) {
      clearInterval(interval);
    }
    return () => clearInterval(interval);
  }, [isActive, seconds]);

  const formatTime = (totalSeconds: number) => {
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const secs = totalSeconds % 60;
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleStop = () => {
    setIsActive(false);
    setShowSaveModal(true);
  };

  const handleSave = () => {
    if (!selectedSubjectId) {
      alert("Selecione uma matéria.");
      return;
    }

    const newSession: StudySession = {
      id: crypto.randomUUID(),
      subjectId: selectedSubjectId,
      topicId: selectedTopicId || undefined,
      date: new Date().toISOString(),
      durationSeconds: seconds,
      type: selectedType,
      questionsCorrect: selectedType === StudyType.EXERCISE ? questionsCorrect : 0,
      questionsTotal: selectedType === StudyType.EXERCISE ? questionsTotal : 0
    };

    onSaveSession(newSession);
    
    // Reset
    setSeconds(0);
    setShowSaveModal(false);
    setQuestionsCorrect(0);
    setQuestionsTotal(0);
    setIsExpanded(false);
  };

  const selectedSubject = subjects.find(s => s.id === selectedSubjectId);

  if (!isExpanded && !isActive && seconds === 0) {
    return (
      <button 
        onClick={() => setIsExpanded(true)}
        className="fixed bottom-6 right-6 bg-brand-purple text-white p-4 rounded-full shadow-2xl hover:scale-110 transition-transform z-50 flex items-center gap-2"
      >
        <Clock size={24} />
        <span className="font-bold">Iniciar Estudo</span>
      </button>
    );
  }

  return (
    <>
      {/* Mini Bar or Expanded Modal */}
      <div className={`fixed bottom-0 right-0 left-0 lg:left-64 bg-white border-t border-gray-200 shadow-[0_-5px_20px_rgba(0,0,0,0.1)] p-4 z-40 transition-all duration-300 ${isExpanded ? 'translate-y-0' : 'translate-y-full'}`}>
        <div className="max-w-4xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          
          <div className="flex items-center gap-4 flex-1">
            <div className="bg-gray-100 p-3 rounded-xl min-w-[120px] text-center">
              <span className="text-3xl font-mono font-bold text-slate-800">{formatTime(seconds)}</span>
            </div>
            
            <div className="flex flex-col gap-2 flex-1">
               <div className="flex gap-2">
                 <select 
                   className="flex-1 bg-white border border-gray-300 rounded-lg px-3 py-1 text-sm focus:ring-2 focus:ring-brand-purple"
                   value={selectedSubjectId}
                   onChange={(e) => {
                       setSelectedSubjectId(e.target.value);
                       setSelectedTopicId('');
                   }}
                   disabled={isActive}
                 >
                   <option value="">Selecione a Matéria</option>
                   {subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                 </select>
                 <select 
                   className="bg-white border border-gray-300 rounded-lg px-3 py-1 text-sm focus:ring-2 focus:ring-brand-purple w-32"
                   value={selectedType}
                   onChange={(e) => setSelectedType(e.target.value as StudyType)}
                   disabled={isActive}
                 >
                   {Object.values(StudyType).map(t => <option key={t} value={t}>{t}</option>)}
                 </select>
               </div>

               {selectedSubject && (
                 <select 
                    className="bg-white border border-gray-300 rounded-lg px-3 py-1 text-sm focus:ring-2 focus:ring-brand-purple w-full"
                    value={selectedTopicId}
                    onChange={(e) => setSelectedTopicId(e.target.value)}
                    disabled={isActive}
                 >
                    <option value="">Tópico (Opcional)</option>
                    {selectedSubject.topics.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                 </select>
               )}
            </div>
          </div>

          <div className="flex items-center gap-3">
            {!isActive ? (
              <button 
                onClick={() => {
                   if (!selectedSubjectId) return alert('Selecione uma matéria primeiro');
                   setIsActive(true);
                }}
                className="bg-brand-teal text-white px-6 py-2 rounded-lg font-semibold hover:bg-teal-600 flex items-center gap-2"
              >
                <Play size={20} /> Iniciar
              </button>
            ) : (
              <button 
                onClick={() => setIsActive(false)}
                className="bg-yellow-500 text-white px-6 py-2 rounded-lg font-semibold hover:bg-yellow-600 flex items-center gap-2"
              >
                <Pause size={20} /> Pausar
              </button>
            )}

            {(seconds > 0 || isActive) && (
               <button 
                 onClick={handleStop}
                 className="bg-red-500 text-white px-6 py-2 rounded-lg font-semibold hover:bg-red-600 flex items-center gap-2"
               >
                 <Square size={20} /> Finalizar
               </button>
            )}
             
            {!isActive && seconds === 0 && (
                <button onClick={() => setIsExpanded(false)} className="p-2 text-gray-400 hover:text-gray-600">
                    <X size={20}/>
                </button>
            )}
          </div>
        </div>
      </div>

      {/* Save Modal */}
      {showSaveModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-2xl">
            <h3 className="text-xl font-bold text-gray-800 mb-4">Resumo da Sessão</h3>
            <div className="bg-gray-50 p-4 rounded-xl mb-4 space-y-2">
                <p className="text-gray-600 flex justify-between">Tempo: <span className="font-bold text-brand-purple">{formatTime(seconds)}</span></p>
                <p className="text-gray-600 flex justify-between">Matéria: <span className="font-medium">{subjects.find(s => s.id === selectedSubjectId)?.name}</span></p>
                {selectedTopicId && (
                     <p className="text-gray-600 flex justify-between">Tópico: <span className="font-medium">{subjects.find(s => s.id === selectedSubjectId)?.topics.find(t => t.id === selectedTopicId)?.name}</span></p>
                )}
            </div>

            {selectedType === StudyType.EXERCISE && (
              <div className="space-y-4 mb-6">
                 <h4 className="font-semibold text-gray-700">Desempenho nos Exercícios</h4>
                 <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Questões Feitas</label>
                        <input 
                          type="number" 
                          className="w-full border border-gray-300 rounded-lg p-2"
                          value={questionsTotal}
                          onChange={(e) => setQuestionsTotal(Number(e.target.value))}
                        />
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Acertos</label>
                        <input 
                          type="number" 
                          className="w-full border border-gray-300 rounded-lg p-2"
                          value={questionsCorrect}
                          onChange={(e) => setQuestionsCorrect(Number(e.target.value))}
                        />
                    </div>
                 </div>
              </div>
            )}

            <div className="flex gap-3 justify-end">
              <button 
                onClick={() => {
                    setShowSaveModal(false);
                    setSeconds(0);
                    setIsExpanded(false);
                }}
                className="text-gray-500 hover:text-gray-700 font-medium px-4 py-2"
              >
                Descartar
              </button>
              <button 
                onClick={handleSave}
                className="bg-brand-purple text-white px-6 py-2 rounded-lg font-bold hover:bg-purple-800 flex items-center gap-2"
              >
                <Save size={18} /> Salvar Sessão
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};