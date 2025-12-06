import React from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend
} from 'recharts';
import { LayoutDashboard, AlertCircle, CheckCircle, Clock, FileText, BrainCircuit, MapPin } from 'lucide-react';
import { Case, Urgency, Status } from '../types';

interface AdminDashboardProps {
  cases: Case[];
}

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444'];
const SDG_COLORS = {
  1: '#E5243B', 2: '#DDA63A', 3: '#4C9F38', 4: '#C5192D', 5: '#FF3A21', 
  6: '#26BDE2', 9: '#FD6925', 11: '#FD9D24', 16: '#00689D'
};

const AdminDashboard: React.FC<AdminDashboardProps> = ({ cases }) => {
  // Compute Stats
  const totalCases = cases.length;
  const criticalCases = cases.filter(c => c.analysis.urgency === Urgency.CRITICAL || c.analysis.urgency === Urgency.HIGH).length;
  const resolvedCases = cases.filter(c => c.status === Status.RESOLVED).length;

  // Prepare Chart Data
  const statusData = [
    { name: 'Pending', value: cases.filter(c => c.status === Status.PENDING).length },
    { name: 'In Progress', value: cases.filter(c => c.status === Status.IN_PROGRESS).length },
    { name: 'Resolved', value: cases.filter(c => c.status === Status.RESOLVED).length },
  ];

  const sdgCounts: Record<number, number> = {};
  cases.forEach(c => {
    c.analysis.sdg_mapping.forEach(sdgId => {
      sdgCounts[sdgId] = (sdgCounts[sdgId] || 0) + 1;
    });
  });
  const sdgData = Object.entries(sdgCounts).map(([key, value]) => ({
    name: `SDG ${key}`,
    value,
    color: (SDG_COLORS as any)[key] || '#888888'
  }));

  return (
    <div className="p-4 sm:p-8 space-y-8 bg-slate-50 min-h-screen">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Agra Governance Dashboard</h1>
          <p className="text-slate-500">Real-time insights for Agra District powered by Gemini 3 Pro</p>
        </div>
        <div className="flex gap-2">
           <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-medium border border-blue-200">
             District: Agra
           </span>
           <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs font-medium border border-green-200">
             System Status: Online
           </span>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard 
          title="Total Reports" 
          value={totalCases} 
          icon={<FileText className="w-5 h-5 text-blue-600" />} 
          trend="+12% this week" 
        />
        <StatCard 
          title="Critical Issues" 
          value={criticalCases} 
          icon={<AlertCircle className="w-5 h-5 text-red-600" />} 
          alert 
        />
        <StatCard 
          title="Resolved" 
          value={resolvedCases} 
          icon={<CheckCircle className="w-5 h-5 text-green-600" />} 
        />
        <StatCard 
          title="Avg. Response Time" 
          value="4.2 hrs" 
          icon={<Clock className="w-5 h-5 text-purple-600" />} 
        />
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <h3 className="text-lg font-semibold text-slate-800 mb-6">Case Status Overview</h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={statusData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" axisLine={false} tickLine={false} />
                <YAxis axisLine={false} tickLine={false} />
                <Tooltip 
                  contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  cursor={{ fill: '#f1f5f9' }}
                />
                <Bar dataKey="value" fill="#3b82f6" radius={[4, 4, 0, 0]} barSize={40} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <h3 className="text-lg font-semibold text-slate-800 mb-6">SDG Alignment</h3>
          <div className="h-64 w-full">
             <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={sdgData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {sdgData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend iconType="circle" />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Recent Cases List */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="p-6 border-b border-slate-100">
          <h3 className="text-lg font-semibold text-slate-800">Recent Citizen Reports</h3>
        </div>
        <div className="overflow-x-auto custom-scrollbar">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-slate-500 font-medium">
              <tr>
                <th className="px-6 py-4">ID & Location</th>
                <th className="px-6 py-4">Category</th>
                <th className="px-6 py-4">AI Analysis Summary</th>
                <th className="px-6 py-4">Priority</th>
                <th className="px-6 py-4">SDG</th>
                <th className="px-6 py-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {cases.length === 0 ? (
                <tr>
                   <td colSpan={6} className="px-6 py-12 text-center text-slate-400">
                     No cases submitted yet. Submit a grievance from the Citizen Portal.
                   </td>
                </tr>
              ) : (
                cases.slice().reverse().map((c) => (
                  <tr key={c.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="font-medium text-slate-900">{c.id}</div>
                      <div className="flex items-center gap-1 text-xs text-slate-500 mt-0.5">
                        <MapPin className="w-3 h-3" />
                        {c.location.level}: {c.location.name}
                      </div>
                      <div className="text-[10px] text-slate-400 pl-4">({c.location.block})</div>
                    </td>
                    <td className="px-6 py-4">
                       <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-slate-100 text-slate-600 text-xs font-medium border border-slate-200">
                          {c.type === 'video' && <BrainCircuit className="w-3 h-3" />}
                          {c.analysis.department}
                       </span>
                    </td>
                    <td className="px-6 py-4 max-w-xs">
                      <p className="truncate text-slate-700 font-medium" title={c.analysis.summary}>
                        {c.analysis.title}
                      </p>
                      <p className="truncate text-slate-500 text-xs mt-1">
                        {c.analysis.suggested_action}
                      </p>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium border
                        ${c.analysis.urgency === Urgency.CRITICAL || c.analysis.urgency === Urgency.HIGH ? 'bg-red-50 text-red-600 border-red-200' : 
                          c.analysis.urgency === Urgency.MEDIUM ? 'bg-orange-50 text-orange-600 border-orange-200' : 
                          'bg-green-50 text-green-600 border-green-200'}`}>
                        {c.analysis.urgency}
                      </span>
                    </td>
                     <td className="px-6 py-4">
                       <div className="flex -space-x-1">
                          {c.analysis.sdg_mapping.map(sdg => (
                            <div key={sdg} className="w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold text-white ring-2 ring-white" style={{ backgroundColor: (SDG_COLORS as any)[sdg] || '#888' }}>
                              {sdg}
                            </div>
                          ))}
                       </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-slate-600 font-medium">{c.status}</span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

const StatCard: React.FC<{ title: string; value: string | number; icon: React.ReactNode; trend?: string; alert?: boolean }> = ({ title, value, icon, trend, alert }) => (
  <div className={`bg-white p-6 rounded-2xl shadow-sm border ${alert ? 'border-red-100 bg-red-50/30' : 'border-slate-100'}`}>
    <div className="flex items-center justify-between mb-4">
      <div className={`p-2 rounded-lg ${alert ? 'bg-red-100' : 'bg-slate-50'}`}>{icon}</div>
      {trend && <span className="text-xs font-medium text-green-600 bg-green-50 px-2 py-1 rounded-full">{trend}</span>}
    </div>
    <div className="text-3xl font-bold text-slate-800">{value}</div>
    <div className="text-sm text-slate-500 mt-1">{title}</div>
  </div>
);

export default AdminDashboard;