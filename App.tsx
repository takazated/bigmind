
import React, { useState, useEffect, useCallback } from 'react';
import { 
  User, 
  UserRole, 
  Application, 
  Course, 
  Level, 
  ChatMessage 
} from './types';
import { 
  Layout, 
  LogOut, 
  Moon, 
  Sun, 
  ClipboardList, 
  MessageSquare, 
  Map as MapIcon, 
  ShieldCheck, 
  PlusCircle, 
  ChevronRight,
  FileText,
  Send,
  Loader2,
  Menu,
  X,
  MapPin,
  Users,
  CheckCircle,
  XCircle,
  TrendingUp,
  BarChart3,
  ExternalLink,
  Navigation,
  Activity,
  Award,
  BookOpen
} from 'lucide-react';
import { 
  analyzeApplications, 
  chatWithAdmin 
} from './services/geminiService';

// --- Sub-components ---

const GlassCard: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className = "" }) => (
  <div className={`glass-bg rounded-3xl p-6 shadow-2xl transition-all duration-500 hover:shadow-purple-500/10 ${className}`}>
    {children}
  </div>
);

const Button: React.FC<{ 
  children: React.ReactNode; 
  onClick?: () => void; 
  variant?: 'primary' | 'secondary' | 'danger' | 'success'; 
  className?: string;
  disabled?: boolean;
  type?: "button" | "submit" | "reset";
}> = ({ children, onClick, variant = 'primary', className = "", disabled = false, type = "button" }) => {
  const variants = {
    primary: "bg-purple-700 hover:bg-purple-800 text-white shadow-purple-500/20",
    secondary: "bg-white/10 hover:bg-white/20 text-gray-800 dark:text-white border border-white/20",
    danger: "bg-red-500 hover:bg-red-600 text-white shadow-red-500/20",
    success: "bg-emerald-500 hover:bg-emerald-600 text-white shadow-emerald-500/20"
  };
  return (
    <button 
      type={type}
      disabled={disabled}
      onClick={onClick} 
      className={`px-4 py-2 rounded-2xl font-semibold transition-all duration-300 active:scale-95 disabled:opacity-50 flex items-center justify-center gap-2 ${variants[variant]} ${className}`}
    >
      {children}
    </button>
  );
};

const Input: React.FC<{
  label: string;
  type?: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => void;
  placeholder?: string;
  options?: string[];
  textarea?: boolean;
}> = ({ label, type = "text", value, onChange, placeholder, options, textarea }) => (
  <div className="flex flex-col gap-1.5 w-full mb-4">
    <label className="text-sm font-bold text-gray-600 dark:text-gray-400 ml-1">{label}</label>
    {textarea ? (
      <textarea
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className="w-full bg-white/10 border border-white/20 rounded-2xl px-4 py-3 focus:ring-2 focus:ring-amber-500 outline-none dark:text-white transition-all h-32 placeholder-gray-400"
      />
    ) : options ? (
      <select
        value={value}
        onChange={onChange}
        className="w-full bg-white/10 border border-white/20 rounded-2xl px-4 py-3 focus:ring-2 focus:ring-amber-500 outline-none dark:text-white transition-all appearance-none cursor-pointer"
      >
        {options.map(opt => <option key={opt} value={opt} className="bg-slate-800">{opt}</option>)}
      </select>
    ) : (
      <input
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className="w-full bg-white/10 border border-white/20 rounded-2xl px-4 py-3 focus:ring-2 focus:ring-amber-500 outline-none dark:text-white transition-all placeholder-gray-400"
      />
    )}
  </div>
);

// --- Main App Component ---

const App: React.FC = () => {
  const [isDark, setIsDark] = useState(true);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [view, setView] = useState<'LOGIN' | 'REGISTER' | 'DASHBOARD' | 'APPLY' | 'CHAT' | 'MAP' | 'ADMIN_MANAGE'>('LOGIN');
  
  const [applications, setApplications] = useState<Application[]>([
    {
      id: 'demo-1',
      studentId: 'stud_101',
      studentName: 'Farai Moyo',
      email: 'farai@example.com',
      course: Course.IT,
      level: Level.HND,
      experience: '5 years software development, lead engineer at a local startup.',
      qualifications: 'BSc Hons Computer Science with 3.8 GPA.',
      documents: [{ name: 'Transcript.pdf', type: 'pdf', size: 1024 }],
      status: 'PENDING',
      suitabilityScore: 85,
      aiFeedback: "Strong technical background and consistent academic record. Highly suitable for HND level.",
      timestamp: Date.now() - 172800000
    },
    {
      id: 'demo-2',
      studentId: 'stud_102',
      studentName: 'Chipo Tsvangirai',
      email: 'chipo@example.com',
      course: Course.CLOTHING,
      level: Level.ND,
      experience: 'Self-employed tailor for 2 years, specializing in traditional wear.',
      qualifications: 'High school graduate with distinctions in Fashion & Fabrics.',
      documents: [{ name: 'Portfolio.pdf', type: 'pdf', size: 2048 }],
      status: 'PENDING',
      suitabilityScore: 68,
      aiFeedback: "Good practical experience but lacks formal certifications. Candidate has high potential.",
      timestamp: Date.now() - 86400000
    }
  ]);

  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const FIXED_ADDRESS = "123 Mutare Road, Msasa, Harare";
  const MAP_EMBED_URL = `https://www.google.com/maps?q=${encodeURIComponent(FIXED_ADDRESS)}&output=embed`;

  // Auth States
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [regRole, setRegRole] = useState<UserRole>(UserRole.STUDENT);

  // Application Form States
  const [selectedCourse, setSelectedCourse] = useState<Course>(Course.IT);
  const [selectedLevel, setSelectedLevel] = useState<Level>(Level.NFC);
  const [experience, setExperience] = useState('');
  const [qualifications, setQualifications] = useState('');

  useEffect(() => {
    if (isDark) document.documentElement.classList.add('dark');
    else document.documentElement.classList.remove('dark');
  }, [isDark]);

  const handleAuth = (e: React.FormEvent) => {
    e.preventDefault();
    const lowerEmail = email.toLowerCase();
    
    const isStaff = view === 'REGISTER' 
      ? regRole === UserRole.ADMIN 
      : (lowerEmail.includes('admin') || lowerEmail.includes('admissions'));

    if (isStaff) {
      setCurrentUser({ 
        id: 'admin_' + Math.random().toString(36).substr(2, 5), 
        name: name || 'Admissions Officer', 
        email, 
        role: UserRole.ADMIN 
      });
      setView('DASHBOARD');
    } else {
      setCurrentUser({ 
        id: 'stud_' + Math.random().toString(36).substr(2, 5), 
        name: name || 'Student Portal', 
        email, 
        role: UserRole.STUDENT 
      });
      setView('DASHBOARD');
    }
  };

  const handleApply = (e: React.FormEvent) => {
    e.preventDefault();
    const newApp: Application = {
      id: Math.random().toString(36).substr(2, 9),
      studentId: currentUser?.id || 'anon',
      studentName: currentUser?.name || 'Anonymous',
      email: currentUser?.email || '',
      course: selectedCourse,
      level: selectedLevel,
      experience,
      qualifications,
      documents: [{ name: 'Package.pdf', type: 'application/pdf', size: 2048 }],
      status: 'PENDING',
      timestamp: Date.now()
    };
    setApplications(prev => [newApp, ...prev]);
    setView('DASHBOARD');
    alert("Application submitted successfully for review!");
  };

  const handleUpdateStatus = (id: string, status: Application['status']) => {
    setApplications(prev => prev.map(app => app.id === id ? { ...app, status } : app));
  };

  const handleAnalyze = async () => {
    setIsAnalyzing(true);
    const sorted = await analyzeApplications(applications);
    setApplications(sorted);
    setIsAnalyzing(false);
  };

  const handleChat = async (text: string) => {
    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      senderId: currentUser?.id || 'anon',
      senderName: currentUser?.name || 'User',
      text,
      timestamp: Date.now(),
      role: currentUser?.role || UserRole.STUDENT
    };
    setChatMessages(prev => [...prev, userMsg]);
    
    const aiResponse = await chatWithAdmin(text, chatMessages);
    const adminMsg: ChatMessage = {
      id: (Date.now() + 1).toString(),
      senderId: 'admin-ai',
      senderName: 'Big Mind Support',
      text: aiResponse || "Our team will get back to you shortly.",
      timestamp: Date.now(),
      role: UserRole.ADMIN
    };
    setChatMessages(prev => [...prev, adminMsg]);
  };

  const NavItem: React.FC<{ icon: any; label: string; active: boolean; onClick: () => void }> = ({ icon: Icon, label, active, onClick }) => (
    <button 
      onClick={() => { onClick(); setIsSidebarOpen(false); }}
      className={`flex items-center gap-3 px-5 py-4 rounded-2xl transition-all duration-300 w-full group ${active ? 'bg-purple-700 text-white shadow-xl shadow-purple-600/20 translate-x-1' : 'text-gray-500 dark:text-gray-400 hover:bg-white/5 hover:translate-x-1'}`}
    >
      <Icon size={20} className={active ? 'text-white' : 'group-hover:text-amber-500 transition-colors'} />
      <span className="font-semibold tracking-wide">{label}</span>
    </button>
  );

  const renderView = () => {
    if (!currentUser) {
      return (
        <div className="flex items-center justify-center min-h-screen p-4">
          <GlassCard className="w-full max-w-lg border-white/5">
            <div className="text-center mb-8">
              <div className="w-16 h-16 bg-purple-700 rounded-3xl mx-auto flex items-center justify-center text-amber-500 shadow-2xl shadow-purple-600/40 mb-4">
                <TrendingUp size={32} strokeWidth={2.5} />
              </div>
              <h1 className="text-4xl font-black tracking-tight text-gray-900 dark:text-white">Big Mind Edu</h1>
              <p className="text-gray-500 dark:text-gray-400 font-medium mt-1">Institutional Excellence Portal</p>
            </div>
            
            <div className="flex gap-2 mb-8 p-1 bg-white/5 rounded-2xl">
                <button 
                  onClick={() => setView('LOGIN')}
                  className={`flex-1 py-2 rounded-xl text-sm font-bold transition-all ${view === 'LOGIN' ? 'bg-purple-700 text-white shadow-lg' : 'text-gray-400 hover:text-white'}`}
                >
                  Sign In
                </button>
                <button 
                  onClick={() => setView('REGISTER')}
                  className={`flex-1 py-2 rounded-xl text-sm font-bold transition-all ${view === 'REGISTER' ? 'bg-purple-700 text-white shadow-lg' : 'text-gray-400 hover:text-white'}`}
                >
                  Register
                </button>
            </div>

            <form onSubmit={handleAuth} className="space-y-4">
              {view === 'REGISTER' && (
                <>
                  <div className="grid grid-cols-2 gap-4 mb-4">
                    <button 
                      type="button"
                      onClick={() => setRegRole(UserRole.STUDENT)}
                      className={`py-3 rounded-2xl border-2 transition-all flex flex-col items-center gap-1 ${regRole === UserRole.STUDENT ? 'border-amber-500 bg-amber-500/10' : 'border-white/10 grayscale opacity-50'}`}
                    >
                      <Users size={20} className="text-amber-500" />
                      <span className="text-xs font-bold dark:text-white">Student</span>
                    </button>
                    <button 
                      type="button"
                      onClick={() => setRegRole(UserRole.ADMIN)}
                      className={`py-3 rounded-2xl border-2 transition-all flex flex-col items-center gap-1 ${regRole === UserRole.ADMIN ? 'border-purple-500 bg-purple-500/10' : 'border-white/10 grayscale opacity-50'}`}
                    >
                      <ShieldCheck size={20} className="text-purple-500" />
                      <span className="text-xs font-bold dark:text-white">Admissions Staff</span>
                    </button>
                  </div>
                  <Input label="Full Name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Full Name" />
                </>
              )}
              <Input label="Email Address" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@domain.edu" />
              <Input label="Secure Password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" />
              
              <Button type="submit" className="w-full py-4 text-lg">
                {view === 'LOGIN' ? 'Enter Dashboard' : 'Create Identity'}
              </Button>
            </form>

            <div className="mt-8 text-center border-t border-white/5 pt-6">
              <p className="text-xs text-gray-500 italic">
                {view === 'LOGIN' ? "Admissions officers should use their staff email identity." : "Join thousands of students on their technical journey."}
              </p>
            </div>
          </GlassCard>
        </div>
      );
    }

    const isAdmin = currentUser.role === UserRole.ADMIN;

    return (
      <div className="flex h-screen overflow-hidden bg-slate-50 dark:bg-transparent">
        {/* Sidebar */}
        <div className={`fixed inset-0 z-50 lg:relative lg:block ${isSidebarOpen ? 'block' : 'hidden'} lg:w-72 glass-bg border-r border-white/10 h-full`}>
          <div className="flex flex-col h-full p-8">
            <div className="flex items-center gap-4 mb-14">
              <div className="w-12 h-12 bg-purple-700 rounded-2xl flex items-center justify-center text-amber-500 shadow-xl shadow-purple-500/30">
                <BarChart3 size={24} />
              </div>
              <div>
                <span className="text-2xl font-black dark:text-white block leading-none uppercase">Big Mind</span>
                <span className="text-[10px] font-bold text-amber-500 tracking-widest uppercase">System v2.5</span>
              </div>
            </div>

            <nav className="flex-1 space-y-3">
              <NavItem icon={ClipboardList} label="Admissions Hub" active={view === 'DASHBOARD'} onClick={() => setView('DASHBOARD')} />
              {!isAdmin ? (
                <NavItem icon={PlusCircle} label="New Enrollment" active={view === 'APPLY'} onClick={() => setView('APPLY')} />
              ) : (
                <NavItem icon={ShieldCheck} label="Ranking Engine" active={view === 'ADMIN_MANAGE'} onClick={() => setView('ADMIN_MANAGE')} />
              )}
              <NavItem icon={MessageSquare} label="Support Inbox" active={view === 'CHAT'} onClick={() => setView('CHAT')} />
              <NavItem icon={MapIcon} label="Campus Map" active={view === 'MAP'} onClick={() => setView('MAP')} />
            </nav>

            <div className="mt-auto pt-8 border-t border-white/10 space-y-6">
              <div className="flex items-center gap-4 px-2">
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center font-bold text-white shadow-lg ${isAdmin ? 'bg-gradient-to-br from-purple-700 to-purple-900' : 'bg-gradient-to-br from-amber-400 to-amber-600'}`}>
                  {currentUser.name.charAt(0)}
                </div>
                <div className="overflow-hidden">
                  <p className="text-sm font-black truncate dark:text-white">{currentUser.name}</p>
                  <p className="text-[10px] font-bold text-amber-500 uppercase tracking-tight">{isAdmin ? 'Staff Authority' : 'Technical Student'}</p>
                </div>
              </div>
              <Button variant="secondary" onClick={() => { setCurrentUser(null); setView('LOGIN'); }} className="w-full border-none bg-red-500/10 hover:bg-red-500/20 text-red-500 font-bold">
                <LogOut size={18} /> Sign Out
              </Button>
            </div>
          </div>
          <button onClick={() => setIsSidebarOpen(false)} className="lg:hidden absolute top-8 right-8 text-gray-500">
            <X size={24} />
          </button>
        </div>

        {/* Main Content Area */}
        <main className="flex-1 overflow-y-auto p-6 lg:p-12">
          <header className="flex justify-between items-center mb-12">
            <div className="flex items-center gap-4">
              <button onClick={() => setIsSidebarOpen(true)} className="lg:hidden p-3 glass-bg rounded-2xl dark:text-white">
                <Menu size={24} />
              </button>
              <div>
                <h2 className="text-3xl font-black dark:text-white tracking-tight">
                  {view === 'DASHBOARD' ? `Welcome, ${currentUser.name.split(' ')[0]}` : 
                   view === 'ADMIN_MANAGE' ? 'Admissions Ranking Engine' :
                   view.charAt(0) + view.slice(1).toLowerCase().replace('_', ' ')}
                </h2>
                <p className="text-sm font-medium text-gray-500 mt-1">
                  {isAdmin ? 'System-wide analytics and enrollment control panel' : 'Monitor your technical enrollment and academic updates'}
                </p>
              </div>
            </div>
            <button onClick={() => setIsDark(!isDark)} className="p-4 glass-bg rounded-2xl dark:text-amber-400 text-purple-700 shadow-xl border-white/10 hover:scale-105 transition-transform">
              {isDark ? <Sun size={24} /> : <Moon size={24} />}
            </button>
          </header>

          {view === 'DASHBOARD' && (
            <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-700">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {isAdmin ? (
                  <>
                    <GlassCard className="bg-purple-800 border-none">
                      <div className="flex justify-between items-start text-white">
                        <div>
                          <p className="text-xs font-bold uppercase tracking-wider opacity-70">Total Applicants</p>
                          <p className="text-4xl font-black mt-1">{applications.length}</p>
                        </div>
                        <Users size={24} className="text-amber-500" />
                      </div>
                    </GlassCard>
                    <GlassCard>
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Unranked</p>
                          <p className="text-4xl font-black mt-1 dark:text-white">{applications.filter(a => !a.suitabilityScore).length}</p>
                        </div>
                        <Activity className="text-amber-500" size={24} />
                      </div>
                    </GlassCard>
                    <GlassCard>
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Admitted</p>
                          <p className="text-4xl font-black mt-1 text-emerald-500">{applications.filter(a => a.status === 'ACCEPTED').length}</p>
                        </div>
                        <CheckCircle className="text-emerald-500" size={24} />
                      </div>
                    </GlassCard>
                    <GlassCard>
                      <div className="flex justify-between items-start text-amber-500">
                        <div>
                          <p className="text-xs font-bold opacity-60 uppercase tracking-wider">Messages</p>
                          <p className="text-4xl font-black mt-1">{chatMessages.length}</p>
                        </div>
                        <MessageSquare size={24} />
                      </div>
                    </GlassCard>
                  </>
                ) : (
                  <>
                    <GlassCard className="bg-purple-800 border-none md:col-span-2">
                      <div className="flex items-center gap-6 text-white h-full">
                        <div className="p-4 bg-white/20 rounded-3xl">
                          <Award size={40} className="text-amber-500" />
                        </div>
                        <div>
                          <p className="text-sm font-bold opacity-80 uppercase">Scholarship Potential</p>
                          <h4 className="text-2xl font-black">AI Assessment Ready</h4>
                          <p className="text-xs opacity-60 mt-1">Your profile is currently being indexed by our admissions engine.</p>
                        </div>
                      </div>
                    </GlassCard>
                    <GlassCard>
                      <div>
                        <p className="text-xs font-bold text-gray-400 uppercase">Applications</p>
                        <p className="text-4xl font-black mt-1 dark:text-white">{applications.filter(a => a.studentId === currentUser.id).length}</p>
                      </div>
                    </GlassCard>
                    <GlassCard>
                      <div>
                        <p className="text-xs font-bold text-gray-400 uppercase">Course Credits</p>
                        <p className="text-4xl font-black mt-1 text-amber-500">0.0</p>
                      </div>
                    </GlassCard>
                  </>
                )}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 space-y-6">
                  <div className="flex justify-between items-end">
                    <h3 className="text-2xl font-black dark:text-white tracking-tight">Active Enrollment Queue</h3>
                    {isAdmin && (
                      <Button variant="secondary" onClick={() => setView('ADMIN_MANAGE')}>Deep Rank</Button>
                    )}
                  </div>
                  
                  {applications.filter(a => isAdmin || a.studentId === currentUser.id).length === 0 ? (
                    <GlassCard className="text-center py-20 border-dashed border-2 border-white/5">
                      <ClipboardList size={48} className="mx-auto mb-4 text-gray-600 opacity-20" />
                      <p className="text-gray-500 font-bold text-lg mb-6">No enrollment records discovered.</p>
                      {!isAdmin && (
                        <Button onClick={() => setView('APPLY')} className="mx-auto">Start New Enrollment</Button>
                      )}
                    </GlassCard>
                  ) : (
                    <div className="grid grid-cols-1 gap-4">
                      {applications.filter(a => isAdmin || a.studentId === currentUser.id).slice(0, 5).map(app => (
                        <GlassCard key={app.id} className="group hover:bg-white/5 border-white/5">
                          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                            <div className="flex items-center gap-5">
                              <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-white shadow-lg ${
                                app.course.includes('IT') ? 'bg-purple-600' : 
                                app.course.includes('Wood') ? 'bg-orange-500' :
                                app.course.includes('Clothing') ? 'bg-pink-500' : 'bg-green-500'
                              }`}>
                                <BookOpen size={24} className="text-amber-400" />
                              </div>
                              <div>
                                <p className="font-black text-lg dark:text-white group-hover:text-amber-500 transition-colors leading-tight">{app.course}</p>
                                <div className="flex items-center gap-2 mt-1">
                                  <span className="text-xs font-bold text-gray-500 uppercase tracking-widest">{app.level}</span>
                                  <span className="text-xs text-gray-600">•</span>
                                  <span className="text-xs font-medium text-gray-500">{new Date(app.timestamp).toLocaleDateString()}</span>
                                  {isAdmin && (
                                    <>
                                      <span className="text-xs text-gray-600">•</span>
                                      <span className="text-xs font-bold text-amber-500">{app.studentName}</span>
                                    </>
                                  )}
                                </div>
                              </div>
                            </div>
                            <div className="flex items-center gap-8">
                              {app.suitabilityScore !== undefined && (
                                <div className="text-right">
                                  <p className="text-[10px] font-bold text-amber-500 uppercase tracking-widest mb-1">Match</p>
                                  <span className="text-2xl font-black dark:text-white">{app.suitabilityScore}%</span>
                                </div>
                              )}
                              <div className={`px-5 py-2 rounded-2xl text-xs font-black tracking-widest uppercase ${
                                app.status === 'ACCEPTED' ? 'bg-emerald-500/10 text-emerald-500' : 
                                app.status === 'REJECTED' ? 'bg-red-500/10 text-red-500' : 
                                'bg-amber-500/10 text-amber-500'
                              }`}>
                                {app.status}
                              </div>
                            </div>
                          </div>
                        </GlassCard>
                      ))}
                    </div>
                  )}
                </div>

                <div className="space-y-6">
                   <h3 className="text-2xl font-black dark:text-white tracking-tight">Intelligence Feed</h3>
                   {isAdmin ? (
                     <GlassCard className="h-full">
                        <div className="space-y-6">
                           <div className="flex items-center gap-4">
                              <div className="w-10 h-10 rounded-full bg-amber-500/20 flex items-center justify-center text-amber-500">
                                 <Activity size={18} />
                              </div>
                              <div className="flex-1">
                                 <p className="text-sm font-bold dark:text-white">AI Engine Status</p>
                                 <p className="text-xs text-gray-500">V2.1 Optimized and Ready</p>
                              </div>
                           </div>
                           <div className="pt-6 border-t border-white/5">
                              <p className="text-xs font-black text-gray-500 uppercase mb-4 tracking-widest">Recommended Actions</p>
                              <div className="space-y-3">
                                 <button onClick={() => setView('ADMIN_MANAGE')} className="w-full text-left p-3 rounded-xl bg-white/5 hover:bg-white/10 transition-all border border-white/5 group">
                                    <p className="text-sm font-bold dark:text-white group-hover:text-amber-500 transition-colors">Rank 2 New Applicants</p>
                                    <p className="text-[10px] text-gray-500">Farai and Chipo are pending analysis.</p>
                                 </button>
                                 <button onClick={() => setView('CHAT')} className="w-full text-left p-3 rounded-xl bg-white/5 hover:bg-white/10 transition-all border border-white/5 group">
                                    <p className="text-sm font-bold dark:text-white group-hover:text-purple-500 transition-colors">Resolve Chat Queries</p>
                                    <p className="text-[10px] text-gray-500">Admissions support line is active.</p>
                                 </button>
                              </div>
                           </div>
                        </div>
                     </GlassCard>
                   ) : (
                     <GlassCard className="h-full">
                        <div className="text-center py-4">
                           <div className="w-16 h-16 bg-amber-500/10 rounded-full flex items-center justify-center mx-auto mb-4">
                              <Navigation size={24} className="text-amber-500" />
                           </div>
                           <p className="font-bold dark:text-white">Next Step</p>
                           <p className="text-sm text-gray-500 mb-6 px-4">Visit our Msasa campus for your technical induction once admitted.</p>
                           <Button onClick={() => setView('MAP')} variant="secondary" className="w-full">
                              Find Campus
                           </Button>
                        </div>
                     </GlassCard>
                   )}
                </div>
              </div>
            </div>
          )}

          {view === 'APPLY' && (
            <GlassCard className="max-w-3xl mx-auto border-white/10 p-10 animate-in zoom-in-95 duration-500">
              <div className="mb-10 text-center">
                <h3 className="text-3xl font-black dark:text-white tracking-tight mb-2">Technical Program Enrollment</h3>
                <p className="text-gray-500 font-medium">Provide your technical background for AI analysis.</p>
              </div>
              <form onSubmit={handleApply} className="space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <Input 
                    label="Program Area" 
                    value={selectedCourse} 
                    onChange={(e) => setSelectedCourse(e.target.value as Course)} 
                    options={Object.values(Course)} 
                  />
                  <Input 
                    label="Credential Level" 
                    value={selectedLevel} 
                    onChange={(e) => setSelectedLevel(e.target.value as Level)} 
                    options={Object.values(Level)} 
                  />
                </div>
                <Input 
                  label="Work Portfolio & Experience" 
                  textarea 
                  value={experience} 
                  onChange={(e) => setExperience(e.target.value)} 
                  placeholder="Summarize your hands-on experience in this technical field..." 
                />
                <Input 
                  label="Prior Qualifications" 
                  textarea 
                  value={qualifications} 
                  onChange={(e) => setQualifications(e.target.value)} 
                  placeholder="List any certifications or previous schooling..." 
                />
                
                <div className="p-10 border-2 border-dashed border-white/10 rounded-3xl text-center bg-white/5 hover:bg-white/10 transition-colors cursor-pointer group">
                  <FileText className="mx-auto mb-4 text-gray-500 group-hover:text-amber-500 transition-colors" size={48} />
                  <p className="text-lg font-bold dark:text-white mb-1">Evidence & Certification</p>
                  <p className="text-sm text-gray-500 mb-6">Attach scans of your national certificates or IDs.</p>
                  <input type="file" multiple className="hidden" id="file-upload" />
                  <label htmlFor="file-upload" className="inline-block px-8 py-3 bg-white/10 hover:bg-white/20 rounded-2xl text-sm font-bold transition-all cursor-pointer">
                    Upload Documents
                  </label>
                </div>

                <div className="flex gap-6 pt-4">
                  <Button variant="secondary" className="flex-1 py-4" onClick={() => setView('DASHBOARD')}>Cancel</Button>
                  <Button type="submit" className="flex-1 py-4">Submit Application</Button>
                </div>
              </form>
            </GlassCard>
          )}

          {view === 'ADMIN_MANAGE' && (
            <div className="space-y-10 animate-in fade-in duration-500">
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 bg-purple-700 p-8 rounded-[2.5rem] text-white shadow-2xl shadow-purple-600/20">
                <div className="flex items-center gap-6">
                  <div className="p-4 bg-white/20 rounded-3xl text-amber-500">
                    <ShieldCheck size={40} />
                  </div>
                  <div>
                    <h3 className="text-2xl font-black tracking-tight">AI Suitability Engine</h3>
                    <p className="opacity-80 font-medium">Automatically rank applicants from most suitable to least qualified.</p>
                  </div>
                </div>
                <Button 
                  onClick={handleAnalyze} 
                  disabled={isAnalyzing || applications.length === 0}
                  className="bg-amber-500 text-purple-900 hover:bg-amber-400 px-8 py-4 text-lg border-none shadow-xl"
                >
                  {isAnalyzing ? <Loader2 className="animate-spin" /> : <TrendingUp size={24} />}
                  {isAnalyzing ? 'Analyzing Candidates...' : 'Run Suitability Analysis'}
                </Button>
              </div>

              <div className="space-y-6">
                <div className="flex justify-between items-center px-2">
                  <h4 className="text-xl font-black dark:text-white">Enrollment Queue</h4>
                  <div className="flex gap-2 text-xs font-bold text-gray-500">
                    <span>Ranked: {applications.filter(a => !!a.suitabilityScore).length}</span>
                    <span className="mx-2">|</span>
                    <span>Pending: {applications.filter(a => !a.suitabilityScore).length}</span>
                  </div>
                </div>

                {applications.map((app, index) => (
                  <GlassCard key={app.id} className={`border-l-8 transition-all ${
                    app.status === 'ACCEPTED' ? 'border-emerald-500' : 
                    app.status === 'REJECTED' ? 'border-red-500' : 'border-purple-500'
                  }`}>
                    <div className="flex flex-col lg:flex-row justify-between gap-10">
                      <div className="flex-1 space-y-6">
                        <div className="flex items-start gap-4">
                          <span className="bg-slate-800 text-white w-8 h-8 rounded-xl flex items-center justify-center text-sm font-black mt-1">
                            {index + 1}
                          </span>
                          <div>
                            <h4 className="font-black text-2xl dark:text-white">{app.studentName}</h4>
                            <p className="text-sm font-bold text-amber-500 uppercase tracking-widest leading-none mt-1">{app.course} — {app.level}</p>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="bg-white/5 p-5 rounded-2xl border border-white/5">
                            <p className="text-[10px] font-black text-gray-500 uppercase mb-2 tracking-widest">Qualifications</p>
                            <p className="text-sm dark:text-gray-300 line-clamp-3 leading-relaxed">{app.qualifications}</p>
                          </div>
                          <div className="bg-purple-500/5 p-5 rounded-2xl border border-purple-500/10">
                            <p className="text-[10px] font-black text-amber-500 uppercase mb-2 tracking-widest">AI Assessment Feedback</p>
                            <p className="text-sm dark:text-purple-100 italic font-medium leading-relaxed">
                              "{app.aiFeedback || "Analysis pending. Execute engine to generate scores."}"
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className="lg:w-72 flex flex-col justify-between items-end gap-6 lg:border-l border-white/5 lg:pl-10">
                        <div className="text-right">
                          <p className="text-xs font-black text-gray-400 uppercase tracking-widest mb-1">Suitability Score</p>
                          <div className="flex items-center gap-3 justify-end">
                            <span className={`text-5xl font-black ${
                              app.suitabilityScore && app.suitabilityScore >= 75 ? 'text-emerald-500' : 
                              app.suitabilityScore && app.suitabilityScore >= 50 ? 'text-amber-500' : 'text-gray-400'
                            }`}>
                              {app.suitabilityScore || '00'}<span className="text-2xl">%</span>
                            </span>
                          </div>
                        </div>
                        
                        <div className="w-full space-y-3">
                          {app.status === 'PENDING' ? (
                            <div className="grid grid-cols-2 gap-3">
                              <Button variant="danger" className="w-full py-3" onClick={() => handleUpdateStatus(app.id, 'REJECTED')}>
                                Decline
                              </Button>
                              <Button variant="success" className="w-full py-3" onClick={() => handleUpdateStatus(app.id, 'ACCEPTED')}>
                                Admit
                              </Button>
                            </div>
                          ) : (
                            <Button variant="secondary" className="w-full py-3" onClick={() => handleUpdateStatus(app.id, 'PENDING')}>
                              Reconsider
                            </Button>
                          )}
                          <Button variant="secondary" className="w-full py-3 border-none bg-white/5">
                            <FileText size={18} /> Review Assets
                          </Button>
                        </div>
                      </div>
                    </div>
                  </GlassCard>
                ))}
              </div>
            </div>
          )}

          {view === 'CHAT' && (
            <GlassCard className="h-[calc(100vh-14rem)] flex flex-col p-0 overflow-hidden border-white/5 animate-in slide-in-from-right-4 duration-500">
              <div className="p-6 border-b border-white/10 bg-white/5 flex items-center justify-between">
                <div>
                  <h3 className="font-black text-xl dark:text-white">{isAdmin ? 'Applicant Support Interface' : 'Admissions Support Channel'}</h3>
                  <p className="text-xs font-bold text-gray-500 flex items-center gap-1 uppercase tracking-widest mt-1">
                    <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" /> Channel Active
                  </p>
                </div>
              </div>
              
              <div className="flex-1 overflow-y-auto p-8 space-y-6 bg-transparent scrollbar-hide">
                {chatMessages.length === 0 && (
                  <div className="text-center py-20 text-gray-500">
                    <div className="w-24 h-24 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-6">
                      <MessageSquare size={48} className="opacity-20 text-amber-500" />
                    </div>
                    <p className="font-bold text-xl mb-2">Technical Academic Inquiry</p>
                    <p className="max-w-xs mx-auto text-sm">Send a message to the Admissions Office regarding your program status.</p>
                  </div>
                )}
                {chatMessages.map(msg => (
                  <div key={msg.id} className={`flex ${msg.senderId === currentUser.id ? 'justify-end' : 'justify-start'} animate-in slide-in-from-bottom-2`}>
                    <div className={`max-w-[75%] rounded-[2rem] px-6 py-4 shadow-xl ${
                      msg.senderId === currentUser.id 
                      ? 'bg-purple-700 text-white rounded-br-none' 
                      : 'glass-bg dark:text-white rounded-bl-none border-white/10'
                    }`}>
                      <p className="text-[10px] font-black mb-1 opacity-60 uppercase tracking-widest text-amber-400">{msg.senderName}</p>
                      <p className="text-sm font-medium leading-relaxed">{msg.text}</p>
                      <p className="text-[10px] mt-2 text-right opacity-40 font-bold">
                        {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="p-6 bg-white/5 border-t border-white/10">
                <div className="flex gap-4">
                  <input 
                    type="text" 
                    placeholder="Describe your inquiry here..." 
                    className="flex-1 bg-white/10 border border-white/20 rounded-[2rem] px-8 py-4 outline-none dark:text-white focus:ring-2 focus:ring-amber-500 transition-all font-medium"
                    onKeyPress={(e) => {
                      if (e.key === 'Enter') {
                        const target = e.target as HTMLInputElement;
                        if (target.value.trim()) {
                          handleChat(target.value);
                          target.value = '';
                        }
                      }
                    }}
                  />
                  <Button onClick={() => {
                    const input = document.querySelector('input[type="text"]') as HTMLInputElement;
                    if (input.value.trim()) {
                      handleChat(input.value);
                      input.value = '';
                    }
                  }} className="w-14 h-14 rounded-full p-0">
                    <Send size={24} className="text-amber-400" />
                  </Button>
                </div>
              </div>
            </GlassCard>
          )}

          {view === 'MAP' && (
            <div className="space-y-8 animate-in fade-in duration-500">
              <div className="flex flex-col xl:flex-row gap-8">
                {/* Main Interactive Google Map */}
                <GlassCard className="flex-1 h-[40rem] p-0 overflow-hidden relative border-white/10 shadow-purple-500/10 bg-slate-900 group">
                  <iframe
                    title="Big Mind Edu Campus Map"
                    width="100%"
                    height="100%"
                    frameBorder="0"
                    style={{ border: 0, filter: isDark ? 'invert(90%) hue-rotate(180deg) brightness(95%) contrast(90%)' : 'none' }}
                    src={MAP_EMBED_URL}
                    allowFullScreen
                  />
                  <div className="absolute inset-0 pointer-events-none border-[12px] border-transparent shadow-[inset_0_0_80px_rgba(0,0,0,0.3)] transition-all" />
                </GlassCard>

                {/* Side Information Panel */}
                <div className="xl:w-96 space-y-6">
                  <GlassCard className="border-white/5 flex flex-col h-full">
                    <div className="mb-8">
                      <div className="inline-flex items-center gap-2 px-3 py-1 bg-amber-500/10 text-amber-500 rounded-full text-[10px] font-black uppercase tracking-widest mb-3">
                        <Navigation size={12} /> Institutional HQ
                      </div>
                      <h4 className="font-black text-3xl text-gray-800 dark:text-white leading-tight">Msasa Campus Hub</h4>
                    </div>

                    <div className="space-y-4 flex-1">
                      <div className="p-5 bg-white/5 rounded-2xl border border-white/10 hover:border-amber-500/50 transition-all">
                        <p className="text-[10px] font-black text-gray-500 uppercase mb-2 tracking-widest">Physical Address</p>
                        <p className="text-base font-bold dark:text-gray-200 leading-snug">{FIXED_ADDRESS}</p>
                      </div>
                      
                      <div className="p-5 bg-white/5 rounded-2xl border border-white/10">
                        <p className="text-[10px] font-black text-gray-500 uppercase mb-2 tracking-widest">Industrial Zone</p>
                        <p className="text-base font-bold dark:text-gray-300">Msasa Industrial Hub</p>
                        <p className="text-sm text-gray-500 mt-1 font-medium text-amber-500">Harare, Zimbabwe</p>
                      </div>

                      <div className="p-5 bg-purple-600/5 rounded-2xl border border-purple-600/10">
                        <p className="text-[10px] font-black text-purple-500 uppercase mb-2 tracking-widest">Accessibility</p>
                        <div className="flex items-center gap-3 text-sm font-bold dark:text-gray-300">
                          <CheckCircle size={16} className="text-emerald-500" /> Public Transit Access
                        </div>
                        <div className="flex items-center gap-3 text-sm font-bold dark:text-gray-300 mt-2">
                          <CheckCircle size={16} className="text-emerald-500" /> Student Parking Available
                        </div>
                      </div>
                    </div>

                    <div className="pt-8 mt-6 border-t border-white/5 space-y-3">
                      <a 
                        href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(FIXED_ADDRESS)}`} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="w-full"
                      >
                        <Button className="w-full py-4 text-base shadow-xl">
                          <Navigation size={18} /> Get Directions
                        </Button>
                      </a>
                    </div>
                  </GlassCard>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    );
  };

  return (
    <div className="min-h-screen text-slate-900 dark:text-slate-100 selection:bg-amber-500 selection:text-purple-900">
      {renderView()}
    </div>
  );
};

export default App;