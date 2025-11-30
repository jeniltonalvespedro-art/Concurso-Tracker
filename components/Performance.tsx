import React, { useState } from 'react';
import { Subject, StudySession, StudyType, Topic } from '../types';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend, CartesianGrid } from 'recharts';
import { CheckCircle2, Plus, TrendingUp, AlertTriangle, Layers } from 'lucide-react';

interface PerformanceProps {
  sessions: StudySession[];
  subjects: Subject[];
  onSaveSession: (session: StudySession) => void;
}

export const Performance: React.FC<PerformanceProps> = ({ sessions, subjects, onSaveSession }) => {
  const [subjectId, setSubjectId] = useState('');
  const [topicId, setTopicId] = useState('');
  const [totalQuestions, setTotalQuestions] = useState('');
  const [correctQuestions, setCorrectQuestions] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);

  // Handle Manual Log Submission
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subjectId || !totalQuestions || !correctQuestions) return;

    const total = parseInt(totalQuestions);
    const correct = parseInt(correctQuestions);

    if (correct > total) {
      alert("O número de acertos não pode ser maior que o total.");
      return;
    }

    const newSession: StudySession = {
      id: crypto.randomUUID(),
      subjectId,
      topicId: topicId || undefined, // Save topic if selected
      date: new Date(date).toISOString(),
      durationSeconds: 0, 
      type: StudyType.EXERCISE,
      questionsTotal: total,
      questionsCorrect: correct
    };

    onSaveSession(newSession);
    
    // Reset form, but keep subject/date for ease of use
    setTotalQuestions('');
    setCorrectQuestions('');
  };

  const selectedSubject = subjects.find(s => s.id === subjectId);

  // --- Analytics Logic ---

  // Filter only exercise sessions
  const exerciseSessions = sessions.filter(s => s.type === StudyType.EXERCISE && s.questionsTotal > 0);

  // Group by Subject
  const performanceBySubject = subjects.map(subject => {
    const subjectSessions = exerciseSessions.filter(s => s.subjectId === subject.id);
    const total = subjectSessions.reduce((acc, s) => acc + s.questionsTotal, 0);
    const correct = subjectSessions.reduce((acc, s) => acc + s.questionsCorrect, 0);
    const incorrect = total - correct;
    const percentage = total > 0 ? Math.round((correct / total) * 100) : 0;

    return {
      name: subject.name,
      total,
      correct,
      incorrect,
      percentage,
      color: subject.color
    };
  }).filter(d => d.total > 0).sort((a, b) => b.percentage - a.percentage);

  // Group by Topic (Flat list of all topics with data)
  const performanceByTopic = exerciseSessions.reduce((acc, session) => {
     if (!session.topicId) return acc;
     
     const subject = subjects.find(s => s.id === session.subjectId);
     const topic = subject?.topics.find(t => t.id === session.topicId);
     
     if (!topic || !subject) return acc;

     const key = session.topicId;
     if (!acc[key]) {
         acc[key] = {
             id: key,
             name: topic.name,
             subjectName: subject.name,
             total: 0,
             correct: 0
         };
     }
     acc[key].total += session.questionsTotal;
     acc[key].correct += session.questionsCorrect;
     return acc;
  }, {} as Record<string, {id: string, name: string, subjectName: string, total: number, correct: number}>);

  const topicList = Object.values(performanceByTopic)
    .map(t => ({
        ...t,
        percentage: Math.round((t.correct / t.total) * 100)
    }))
    .sort((a, b) => a.percentage - b.percentage); // Sort ascending (worst first) to show "Where to improve"

  const weakestTopics = topicList.filter(t => t.percentage < 70).slice(0, 5);

  return (
    <div className="p-4 lg:p-8 space-y-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-brand-dark">Desempenho & Questões</h1>
        <p className="text-gray-500">Registre suas questões por matéria e tópico para identificar lacunas.</p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        
        {/* Left Column: Input Form */}
        <div className="xl:col-span-1">
          <div className="bg-white p-6 rounded-2xl shadow-lg border border-purple-100 sticky top-8">
            <div className="flex items-center gap-3 mb-6 pb-4 border-b border-gray-100">
               <div className="bg-brand-purple/10 p-2 rounded-lg text-brand-purple">
                 <Plus size={24} />
               </div>
               <div>
                 <h3 className="font-bold text-gray-800">Registrar Exercícios</h3>
                 <p className="text-xs text-gray-500">Adicione questões manualmente</p>
               </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Matéria</label>
                <select 
                  className="w-full bg-gray-50 border border-gray-300 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-brand-purple outline-none"
                  value={subjectId}
                  onChange={(e) => {
                      setSubjectId(e.target.value);
                      setTopicId(''); // Reset topic when subject changes
                  }}
                  required
                >
                  <option value="">Selecione a Matéria...</option>
                  {subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              </div>

              {selectedSubject && (
                <div className="animate-in fade-in slide-in-from-top-1 duration-300">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Tópico (Opcional)</label>
                  <select 
                    className="w-full bg-gray-50 border border-gray-300 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-brand-purple outline-none"
                    value={topicId}
                    onChange={(e) => setTopicId(e.target.value)}
                  >
                    <option value="">Geral / Sem tópico específico</option>
                    {selectedSubject.topics.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                  </select>
                  {selectedSubject.topics.length === 0 && (
                      <p className="text-xs text-orange-500 mt-1">Essa matéria não tem tópicos cadastrados.</p>
                  )}
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Data</label>
                <input 
                  type="date" 
                  className="w-full bg-gray-50 border border-gray-300 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-brand-purple outline-none"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Total</label>
                  <input 
                    type="number" 
                    min="1"
                    className="w-full bg-gray-50 border border-gray-300 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-brand-purple outline-none"
                    value={totalQuestions}
                    onChange={(e) => setTotalQuestions(e.target.value)}
                    placeholder="0"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Acertos</label>
                  <input 
                    type="number" 
                    min="0"
                    className="w-full bg-gray-50 border border-gray-300 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-brand-purple outline-none"
                    value={correctQuestions}
                    onChange={(e) => setCorrectQuestions(e.target.value)}
                    placeholder="0"
                    required
                  />
                </div>
              </div>

              {totalQuestions && correctQuestions && (
                 <div className="p-3 bg-gray-50 rounded-lg text-center">
                    <span className="text-sm text-gray-500">Aproveitamento Previsto:</span>
                    <div className={`text-xl font-bold ${
                        (parseInt(correctQuestions)/parseInt(totalQuestions)) >= 0.8 ? 'text-green-600' : 
                        (parseInt(correctQuestions)/parseInt(totalQuestions)) >= 0.6 ? 'text-yellow-600' : 'text-red-600'
                    }`}>
                       {Math.round((parseInt(correctQuestions) / parseInt(totalQuestions)) * 100) || 0}%
                    </div>
                 </div>
              )}

              <button 
                type="submit"
                className="w-full bg-brand-purple text-white py-3 rounded-xl font-bold hover:bg-purple-800 transition-all shadow-md hover:shadow-lg flex items-center justify-center gap-2 mt-4"
              >
                <Plus size={18} /> Registrar
              </button>
            </form>
          </div>
        </div>

        {/* Right Column: Analytics */}
        <div className="xl:col-span-2 space-y-6">
           
           {/* Weakness Alert - Topic Level */}
           {weakestTopics.length > 0 && (
             <div className="bg-orange-50 border border-orange-100 p-5 rounded-2xl">
                 <div className="flex items-center gap-3 mb-3">
                     <AlertTriangle className="text-orange-600" size={20} />
                     <h3 className="font-bold text-orange-800">Pontos de Atenção (Tópicos &lt; 70%)</h3>
                 </div>
                 <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {weakestTopics.map(t => (
                        <div key={t.id} className="bg-white p-3 rounded-lg border border-orange-100 flex justify-between items-center shadow-sm">
                            <div>
                                <p className="text-sm font-bold text-gray-700">{t.name}</p>
                                <p className="text-xs text-gray-500">{t.subjectName}</p>
                            </div>
                            <span className="text-red-600 font-bold bg-red-50 px-2 py-1 rounded text-sm">{t.percentage}%</span>
                        </div>
                    ))}
                 </div>
             </div>
           )}

           {/* Detailed Subject Chart */}
           <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 h-[400px]">
              <h3 className="font-bold text-lg text-gray-800 mb-6 flex items-center gap-2">
                <CheckCircle2 size={20} className="text-brand-teal"/> 
                Precisão por Disciplina
              </h3>
              
              {performanceBySubject.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={performanceBySubject}
                      layout="vertical"
                      margin={{ top: 5, right: 30, left: 40, bottom: 30 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="#f0f0f0"/>
                      <XAxis type="number" hide />
                      <YAxis dataKey="name" type="category" width={120} tick={{fontSize: 12}} />
                      <Tooltip 
                        cursor={{fill: '#f9fafb'}}
                        contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}}
                      />
                      <Legend />
                      <Bar dataKey="correct" name="Acertos" stackId="a" fill="#14b8a6" radius={[0, 4, 4, 0]} />
                      <Bar dataKey="incorrect" name="Erros" stackId="a" fill="#ef4444" radius={[0, 4, 4, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
              ) : (
                  <div className="h-full flex flex-col items-center justify-center text-gray-400">
                      <p>Nenhum dado de exercícios registrado.</p>
                  </div>
              )}
           </div>
           
           {/* Detailed Topic List Table */}
           <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
             <div className="p-4 bg-gray-50 border-b border-gray-100 flex items-center gap-2">
                <Layers size={18} className="text-gray-500"/>
                <h4 className="font-semibold text-gray-700">Rendimento Detalhado por Tópico</h4>
             </div>
             <div className="max-h-80 overflow-y-auto">
                {topicList.length > 0 ? (
                <table className="w-full text-sm text-left">
                    <thead className="text-xs text-gray-500 uppercase bg-white sticky top-0 z-10 shadow-sm">
                        <tr>
                            <th className="px-6 py-3">Matéria</th>
                            <th className="px-6 py-3">Tópico</th>
                            <th className="px-6 py-3 text-center">Desempenho</th>
                            <th className="px-6 py-3 text-center">Status</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                        {topicList.map(t => (
                            <tr key={t.id} className="hover:bg-gray-50">
                                <td className="px-6 py-3 text-gray-500 text-xs font-bold uppercase">{t.subjectName}</td>
                                <td className="px-6 py-3 font-medium text-gray-800">{t.name}</td>
                                <td className="px-6 py-3 text-center">
                                    <span className="font-semibold">{t.correct}/{t.total}</span>
                                    <span className="text-gray-400 text-xs ml-1">({t.percentage}%)</span>
                                </td>
                                <td className="px-6 py-3 text-center">
                                    <div className="flex justify-center">
                                        <span className={`w-3 h-3 rounded-full ${
                                            t.percentage >= 80 ? 'bg-green-500' :
                                            t.percentage >= 60 ? 'bg-yellow-500' : 'bg-red-500'
                                        }`} title={t.percentage + '%'}></span>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                ) : (
                    <div className="p-8 text-center text-gray-400 italic">
                        Não há dados de tópicos. Cadastre tópicos em "Conteúdos" e lance seus exercícios.
                    </div>
                )}
             </div>
           </div>

        </div>
      </div>
    </div>
  );
};