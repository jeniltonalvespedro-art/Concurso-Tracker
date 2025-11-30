import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Legend, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar } from 'recharts';
import { Subject, StudySession, StudyType } from '../types';
import { Target, Trophy, TrendingUp, AlertCircle } from 'lucide-react';

interface DashboardProps {
  sessions: StudySession[];
  subjects: Subject[];
}

export const Dashboard: React.FC<DashboardProps> = ({ sessions, subjects }) => {
  // Calculations
  const totalSeconds = sessions.reduce((acc, s) => acc + s.durationSeconds, 0);
  const totalHours = (totalSeconds / 3600).toFixed(1);
  
  const totalQuestions = sessions.reduce((acc, s) => acc + s.questionsTotal, 0);
  const totalCorrect = sessions.reduce((acc, s) => acc + s.questionsCorrect, 0);
  const successRate = totalQuestions > 0 ? Math.round((totalCorrect / totalQuestions) * 100) : 0;

  // Data for Pie Chart (Distribution by Subject)
  const subjectDistribution = subjects.map(subject => {
    const subjectSeconds = sessions
      .filter(s => s.subjectId === subject.id)
      .reduce((acc, s) => acc + s.durationSeconds, 0);
    return {
      name: subject.name,
      value: Math.round(subjectSeconds / 60), // minutes
      color: subject.color.replace('bg-', '').replace('-600', '').replace('-500', '') 
    };
  }).filter(d => d.value > 0);

  // Data for Accuracy Bar Chart (Yield per Subject)
  const subjectAccuracy = subjects.map(subject => {
    const subjectSessions = sessions.filter(s => s.subjectId === subject.id && s.questionsTotal > 0);
    const total = subjectSessions.reduce((acc, s) => acc + s.questionsTotal, 0);
    const correct = subjectSessions.reduce((acc, s) => acc + s.questionsCorrect, 0);
    const percentage = total > 0 ? Math.round((correct / total) * 100) : 0;
    
    return {
      name: subject.name,
      percentage: percentage,
      total: total // keep for tooltip or filtering
    };
  }).filter(d => d.total > 0).sort((a, b) => b.percentage - a.percentage);

  const COLORS = ['#7e22ce', '#14b8a6', '#2563eb', '#db2777', '#ca8a04'];

  // Data for Bar Chart (Study Type)
  const typeDistribution = [StudyType.THEORY, StudyType.EXERCISE, StudyType.REVISION].map(type => {
     const count = sessions.filter(s => s.type === type).length;
     const hours = sessions.filter(s => s.type === type).reduce((acc, s) => acc + s.durationSeconds, 0) / 3600;
     return { name: type, horas: parseFloat(hours.toFixed(1)) };
  });

  return (
    <div className="p-4 lg:p-8 space-y-6 lg:space-y-8">
      <div className="mb-6">
           <h1 className="text-2xl font-bold text-brand-dark">Dashboard de Rendimento</h1>
           <p className="text-gray-500">Acompanhe sua evolução rumo à aprovação.</p>
      </div>

      {/* Top Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center justify-between">
          <div>
            <p className="text-gray-500 text-sm font-medium">Horas Estudadas</p>
            <h3 className="text-3xl font-bold text-brand-dark mt-1">{totalHours}h</h3>
          </div>
          <div className="bg-purple-100 p-3 rounded-full text-brand-purple">
            <ClockIcon size={24} />
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center justify-between">
          <div>
            <p className="text-gray-500 text-sm font-medium">Questões Feitas</p>
            <h3 className="text-3xl font-bold text-brand-dark mt-1">{totalQuestions}</h3>
          </div>
          <div className="bg-teal-100 p-3 rounded-full text-brand-teal">
            <Target size={24} />
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center justify-between">
          <div>
            <p className="text-gray-500 text-sm font-medium">Taxa de Acerto Global</p>
            <h3 className={`text-3xl font-bold mt-1 ${successRate >= 80 ? 'text-green-600' : successRate >= 60 ? 'text-yellow-600' : 'text-red-600'}`}>
              {successRate}%
            </h3>
          </div>
          <div className="bg-blue-100 p-3 rounded-full text-blue-600">
            <Trophy size={24} />
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center justify-between">
           <div>
            <p className="text-gray-500 text-sm font-medium">Meta Diária (3h)</p>
            <div className="flex items-end gap-1 mt-1">
                <h3 className="text-3xl font-bold text-brand-dark">
                  {Math.min(100, Math.round((parseFloat(totalHours)/3)*100))}%
                </h3>
            </div>
          </div>
          <div className="bg-pink-100 p-3 rounded-full text-pink-600">
            <TrendingUp size={24} />
          </div>
        </div>
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Pie Chart */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 h-[400px]">
          <h3 className="font-bold text-lg text-gray-800 mb-4">Tempo por Matéria</h3>
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={subjectDistribution}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={100}
                fill="#8884d8"
                paddingAngle={5}
                dataKey="value"
              >
                {subjectDistribution.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend verticalAlign="bottom" height={36}/>
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Accuracy Chart - NEW for yield tracking */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 h-[400px]">
          <h3 className="font-bold text-lg text-gray-800 mb-4">Rendimento por Matéria (% Acertos)</h3>
          {subjectAccuracy.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={subjectAccuracy} layout="vertical" margin={{ left: 20 }}>
                <XAxis type="number" domain={[0, 100]} hide />
                <YAxis dataKey="name" type="category" width={100} tick={{fontSize: 12}} />
                <Tooltip cursor={{fill: '#f3f4f6'}} />
                <Bar dataKey="percentage" fill="#2563eb" radius={[0, 4, 4, 0]} barSize={20}>
                    {subjectAccuracy.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.percentage >= 80 ? '#16a34a' : entry.percentage >= 60 ? '#ca8a04' : '#dc2626'} />
                    ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-full flex items-center justify-center text-gray-400 italic text-center px-4">
               Sem dados de questões. Adicione no menu "Desempenho".
            </div>
          )}
        </div>
      </div>
      
      {/* Charts Row 2 */}
       <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 h-[300px]">
          <h3 className="font-bold text-lg text-gray-800 mb-4">Horas por Tipo de Estudo</h3>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={typeDistribution}>
              <XAxis dataKey="name" axisLine={false} tickLine={false} />
              <YAxis axisLine={false} tickLine={false} />
              <Tooltip cursor={{fill: '#f3f4f6'}} contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}} />
              <Bar dataKey="horas" fill="#14b8a6" radius={[4, 4, 0, 0]} barSize={50} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      
      {/* Recent Activity Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-6 border-b border-gray-100">
           <h3 className="font-bold text-lg text-gray-800">Histórico Recente</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left text-gray-500">
            <thead className="text-xs text-gray-700 uppercase bg-gray-50">
              <tr>
                <th scope="col" className="px-6 py-3">Data</th>
                <th scope="col" className="px-6 py-3">Matéria</th>
                <th scope="col" className="px-6 py-3">Tipo</th>
                <th scope="col" className="px-6 py-3">Duração</th>
                <th scope="col" className="px-6 py-3">Desempenho</th>
              </tr>
            </thead>
            <tbody>
              {sessions.slice().reverse().slice(0, 5).map((session) => {
                 const subject = subjects.find(s => s.id === session.subjectId);
                 return (
                  <tr key={session.id} className="bg-white border-b hover:bg-gray-50">
                    <td className="px-6 py-4">{new Date(session.date).toLocaleDateString()}</td>
                    <td className="px-6 py-4 font-medium text-gray-900">{subject?.name}</td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-1 rounded text-xs font-semibold ${
                        session.type === StudyType.THEORY ? 'bg-purple-100 text-purple-600' :
                        session.type === StudyType.EXERCISE ? 'bg-teal-100 text-teal-600' : 'bg-blue-100 text-blue-600'
                      }`}>
                        {session.type}
                      </span>
                    </td>
                    <td className="px-6 py-4">{session.durationSeconds > 0 ? `${Math.round(session.durationSeconds / 60)} min` : '-'}</td>
                    <td className="px-6 py-4">
                      {session.questionsTotal > 0
                        ? `${session.questionsCorrect}/${session.questionsTotal} (${Math.round((session.questionsCorrect/session.questionsTotal)*100)}%)` 
                        : '-'}
                    </td>
                  </tr>
                 );
              })}
              {sessions.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-gray-400 italic">
                    Nenhuma sessão registrada. Comece a estudar!
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

// Helper for Dashboard
const ClockIcon = ({size}: {size: number}) => (
    <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
)