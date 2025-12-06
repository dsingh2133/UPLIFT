import React, { useState, useEffect } from 'react';
import CitizenPortal from './components/CitizenPortal';
import AdminDashboard from './components/AdminDashboard';
import ChatAssistant from './components/ChatAssistant';
import { Case, Urgency, Status } from './types';
import { LayoutGrid, UserCircle } from 'lucide-react';

const App: React.FC = () => {
  const [view, setView] = useState<'citizen' | 'admin'>('citizen');
  const [cases, setCases] = useState<Case[]>([]);

  // Seed data
  useEffect(() => {
    // Initial mock data to populate dashboard for demonstration
    const seedData: Case[] = [
      {
        id: 'UP-AGRA-839201',
        date: new Date(Date.now() - 86400000).toISOString(),
        type: 'image',
        originalInput: 'https://picsum.photos/400/300',
        status: Status.IN_PROGRESS,
        location: {
           level: 'Village',
           block: 'Etmadpur',
           name: 'Barhan'
        },
        analysis: {
          title: 'Road Pothole in Barhan',
          summary: 'Large pothole causing traffic slowdown and safety risk near the school zone.',
          department: 'Public Works (PWD)',
          urgency: Urgency.HIGH,
          sdg_mapping: [9, 11],
          suggested_action: 'Dispatch repair crew immediately.',
          sentiment_score: 20
        }
      },
      {
        id: 'UP-AGRA-839205',
        date: new Date(Date.now() - 172800000).toISOString(),
        type: 'text',
        originalInput: 'Water supply is contaminated in Akola block, village Gadsani.',
        status: Status.PENDING,
        location: {
          level: 'Village',
          block: 'Akola',
          name: 'Gadsani'
        },
        analysis: {
          title: 'Contaminated Water Supply',
          summary: 'Resident reports yellowish water with foul smell affecting multiple households.',
          department: 'Jal Nigam / Health',
          urgency: Urgency.CRITICAL,
          sdg_mapping: [6, 3],
          suggested_action: 'Collect water samples and issue advisory.',
          sentiment_score: 10
        }
      }
    ];
    setCases(seedData);
  }, []);

  const handleCaseSubmit = (newCase: Case) => {
    setCases(prev => [newCase, ...prev]);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans">
      {/* Navigation */}
      <nav className="bg-white border-b border-slate-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-lg flex items-center justify-center text-white font-bold">
                U
              </div>
              <span className="font-bold text-xl tracking-tight text-slate-800">UPLIFT <span className="text-xs font-normal text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full ml-1">Agra District</span></span>
            </div>
            
            <div className="flex items-center space-x-2">
              <button 
                onClick={() => setView('citizen')}
                className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-colors ${view === 'citizen' ? 'bg-blue-50 text-blue-700' : 'text-slate-500 hover:text-slate-800'}`}
              >
                <UserCircle className="w-4 h-4" />
                Citizen
              </button>
              <button 
                onClick={() => setView('admin')}
                className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-colors ${view === 'admin' ? 'bg-blue-50 text-blue-700' : 'text-slate-500 hover:text-slate-800'}`}
              >
                <LayoutGrid className="w-4 h-4" />
                Admin
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main>
        {view === 'citizen' ? (
          <CitizenPortal onSubmitCase={handleCaseSubmit} />
        ) : (
          <AdminDashboard cases={cases} />
        )}
      </main>

      <ChatAssistant />
    </div>
  );
};

export default App;