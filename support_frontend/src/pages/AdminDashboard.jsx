import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
    Upload, Users, BookOpen, UserPlus, Trash2, 
    FileText, X, CheckCircle, LayoutDashboard, LogOut,
    Database, ShieldCheck, Activity, Home, Menu
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { 
    AreaChart, Area, PieChart, Pie, Cell, 
    XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer 
} from 'recharts';

// --- HARDCODED DATA (For Beautiful Graphs) ---
const MOCK_TICKET_DATA = [
    { name: 'Mon', tickets: 12 }, { name: 'Tue', tickets: 19 },
    { name: 'Wed', tickets: 15 }, { name: 'Thu', tickets: 22 },
    { name: 'Fri', tickets: 30 }, { name: 'Sat', tickets: 10 },
    { name: 'Sun', tickets: 5 },
];

const MOCK_AGENT_PERFORMANCE = [
    { name: 'Active', value: 2, color: '#6366f1' }, // Indigo
    { name: 'Idle', value: 1, color: '#e2e8f0' },   // Gray
];

const AdminDashboard = () => {
    const [activeTab, setActiveTab] = useState('overview');
    const [agents, setAgents] = useState([]);
    const [customers, setCustomers] = useState([]);
    const [kbFiles, setKbFiles] = useState([]);
    const [faqFiles, setFaqFiles] = useState([]);
    const [isSidebarOpen, setIsSidebarOpen] = useState(true);
    
    // --- CHART STATES (Defaulting to Hardcoded Data) ---
    const [ticketData, setTicketData] = useState(MOCK_TICKET_DATA); 
    const [agentPerformance, setAgentPerformance] = useState(MOCK_AGENT_PERFORMANCE);
    
    const [showModal, setShowModal] = useState(false);
    const [newAgent, setNewAgent] = useState({ name: '', email: '', password: '' });
    const navigate = useNavigate();

    // --- DATA FETCHING (Only Real Data for Lists) ---
    const fetchAgents = async () => {
        try {
            const res = await axios.get('http://127.0.0.1:8000/api/auth/agents');
            setAgents(res.data);
        } catch (err) { console.error("Error fetching agents", err); }
    };

    const fetchCustomers = async () => {
        try {
            const res = await axios.get('http://127.0.0.1:8000/api/auth/users/customer');
            setCustomers(res.data);
        } catch (err) { console.error("Error fetching customers", err); }
    };

    const fetchFiles = async () => {
        try {
            const kbRes = await axios.get('http://127.0.0.1:8000/api/ai/files/kb');
            const faqRes = await axios.get('http://127.0.0.1:8000/api/ai/files/faq');
            setKbFiles(kbRes.data.files || []);
            setFaqFiles(faqRes.data.files || []);
        } catch (err) { console.error("Error fetching files", err); }
    };

    useEffect(() => {
        // Load Real Lists
        fetchAgents();
        fetchFiles();
        if (activeTab === 'customers') fetchCustomers();

        // Note: We are NOT calling the Analytics API anymore.
        // We stick to MOCK_TICKET_DATA for the "Good UI" look.
    }, [activeTab]);

    // --- HANDLERS ---
    const handleFileUpload = async (endpoint) => {
        const fileInput = document.createElement('input');
        fileInput.type = 'file';
        fileInput.onchange = async (e) => {
            const file = e.target.files[0];
            const formData = new FormData();
            formData.append('file', file);
            try {
                await axios.post(`http://127.0.0.1:8000/api/ai/admin/${endpoint}`, formData);
                fetchFiles();
            } catch (err) { alert("Upload Failed"); }
        };
        fileInput.click();
    };

    const handleDeleteFile = async (type, filename) => {
        if (window.confirm(`Delete ${filename}?`)) {
            try {
                await axios.delete(`http://127.0.0.1:8000/api/ai/files/${type}/${filename}`);
                fetchFiles();
            } catch (err) { alert("Delete failed"); }
        }
    };

    const handleAddAgent = async (e) => {
        e.preventDefault();
        const formData = new FormData();
        Object.keys(newAgent).forEach(key => formData.append(key, newAgent[key]));

        try {
            const res = await axios.post('http://127.0.0.1:8000/api/auth/register/agent', formData);
            if (res.data.status === "success") {
                setShowModal(false);
                setNewAgent({ name: '', email: '', password: '' });
                fetchAgents();
            }
        } catch (err) { alert("Registration failed."); }
    };

    const handleDeleteAgent = async (id) => {
        if (window.confirm("Delete this agent?")) {
            try {
                await axios.delete(`http://127.0.0.1:8000/api/auth/agent/${id}`);
                fetchAgents();
            } catch (err) { alert("Delete failed."); }
        }
    };

    const handleLogout = () => {
        localStorage.clear();
        navigate('/login');
    };

    // --- COMPONENTS ---
    const SidebarItem = ({ id, icon: Icon, label }) => (
        <button 
            onClick={() => setActiveTab(id)} 
            className={`w-full flex items-center gap-4 p-4 rounded-xl transition-all duration-300 font-medium relative overflow-hidden group ${
                activeTab === id 
                ? 'text-white bg-white/10 shadow-inner' 
                : 'text-slate-400 hover:text-white hover:bg-white/5'
            }`}
        >
            {activeTab === id && (
                <div className="absolute left-0 top-0 bottom-0 w-1 bg-indigo-500 rounded-r-full" />
            )}
            <Icon size={20} className={activeTab === id ? 'text-indigo-400' : 'group-hover:text-indigo-300'} />
            {isSidebarOpen && <span>{label}</span>}
        </button>
    );

    const StatCard = ({ icon: Icon, title, value, color }) => (
        <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm hover:shadow-md transition-all group hover:-translate-y-1">
            <div className="flex justify-between items-start mb-4">
                <div className={`p-3 rounded-2xl ${color} text-white shadow-lg group-hover:scale-110 transition-transform`}>
                    <Icon size={24} />
                </div>
            </div>
            <p className="text-slate-400 text-xs font-bold uppercase tracking-wider">{title}</p>
            <h3 className="text-3xl font-black text-slate-800 mt-1">{value}</h3>
        </div>
    );

    return (
        <div className="flex h-screen bg-slate-50 font-sans overflow-hidden">
            
            {/* FLOATING SIDEBAR */}
            <aside className={`${isSidebarOpen ? 'w-72' : 'w-24'} bg-slate-900 text-white transition-all duration-300 flex flex-col p-4 fixed left-4 top-4 bottom-4 rounded-[2rem] shadow-2xl z-50 border border-white/10`}>
                <div className="flex items-center gap-3 mb-10 mt-4 px-2 cursor-pointer" onClick={() => navigate('/')}>
                    <div className="bg-indigo-600 p-2.5 rounded-xl shadow-lg shadow-indigo-600/20"><ShieldCheck size={24} /></div>
                    {isSidebarOpen && <div><h1 className="text-lg font-bold leading-tight">Admin<span className="text-indigo-400">Console</span></h1><p className="text-[10px] text-slate-400 font-medium tracking-wide">PRO DASHBOARD</p></div>}
                </div>
                <nav className="space-y-2 flex-1">
                    <SidebarItem id="overview" icon={LayoutDashboard} label="Dashboard" />
                    <SidebarItem id="ai" icon={Database} label="Knowledge CMS" />
                    <SidebarItem id="agents" icon={Users} label="Agent Team" />
                    <SidebarItem id="customers" icon={UserPlus} label="User Base" />
                </nav>
                <div className="mt-auto space-y-2">
                    <button onClick={() => navigate('/')} className="w-full flex items-center gap-4 p-4 rounded-xl text-slate-400 hover:bg-indigo-500/10 hover:text-indigo-300 transition-all font-medium"><Home size={20} /> {isSidebarOpen && "Back to Home"}</button>
                    <button onClick={handleLogout} className="w-full flex items-center gap-4 p-4 rounded-xl text-slate-400 hover:bg-red-500/10 hover:text-red-400 transition-all font-medium"><LogOut size={20} /> {isSidebarOpen && "Logout"}</button>
                </div>
            </aside>

            {/* MAIN CONTENT */}
            <main className={`flex-1 ${isSidebarOpen ? 'ml-80' : 'ml-32'} transition-all duration-300 p-8 lg:p-10 h-full overflow-y-auto`}>
                
                {/* HEADER (Clean) */}
                <header className="flex justify-between items-center mb-10">
                    <div>
                        <h1 className="text-3xl font-black text-slate-800">Hello, Admin 👋</h1>
                        <p className="text-slate-500 font-medium mt-1">Here's the live status of your support desk.</p>
                    </div>
                    <div className="flex items-center gap-4">
                        <div className="h-12 w-12 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-full flex items-center justify-center text-white font-bold text-lg border-4 border-white shadow-lg">AD</div>
                    </div>
                </header>

                {/* OVERVIEW TAB */}
                {activeTab === 'overview' && (
                    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                        {/* Stats Cards (Real Data where available) */}
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                            <StatCard icon={Users} title="Total Agents" value={agents.length} color="bg-indigo-500" />
                            <StatCard icon={FileText} title="KB Documents" value={kbFiles.length} color="bg-blue-500" />
                            <StatCard icon={BookOpen} title="FAQ Articles" value={faqFiles.length} color="bg-emerald-500" />
                            <StatCard icon={Activity} title="System Status" value="Online" color="bg-purple-500" />
                        </div>

                        {/* Charts (Hardcoded for Visual Appeal) */}
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                            {/* Area Chart */}
                            <div className="lg:col-span-2 bg-white p-8 rounded-[2rem] shadow-sm border border-slate-100">
                                <div className="flex justify-between items-center mb-6">
                                    <h3 className="font-bold text-lg text-slate-800">Weekly Ticket Volume</h3>
                                    <span className="text-xs font-bold text-slate-400 bg-slate-50 px-3 py-1 rounded-full">Last 7 Days</span>
                                </div>
                                <div className="h-64 w-full">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <AreaChart data={ticketData}>
                                            <defs>
                                                <linearGradient id="colorTickets" x1="0" y1="0" x2="0" y2="1">
                                                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3}/>
                                                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                                                </linearGradient>
                                            </defs>
                                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                                            <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} />
                                            <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} />
                                            <Tooltip contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'}} />
                                            <Area type="monotone" dataKey="tickets" stroke="#6366f1" strokeWidth={3} fillOpacity={1} fill="url(#colorTickets)" />
                                        </AreaChart>
                                    </ResponsiveContainer>
                                </div>
                            </div>

                            {/* Donut Chart */}
                            <div className="bg-white p-8 rounded-[2rem] shadow-sm border border-slate-100 flex flex-col items-center justify-center">
                                <h3 className="font-bold text-lg text-slate-800 mb-2 self-start">Agent Status</h3>
                                <div className="h-56 w-full relative">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <PieChart>
                                            <Pie data={agentPerformance} innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
                                                {agentPerformance.map((entry, index) => (
                                                    <Cell key={`cell-${index}`} fill={entry.color} />
                                                ))}
                                            </Pie>
                                            <Tooltip />
                                        </PieChart>
                                    </ResponsiveContainer>
                                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-center">
                                        <p className="text-3xl font-black text-indigo-500">2</p>
                                        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Total</p>
                                    </div>
                                </div>
                                <div className="flex gap-4 mt-4 w-full justify-center">
                                    <div className="flex items-center gap-2 text-xs font-bold text-slate-600"><div className="w-3 h-3 bg-indigo-500 rounded-full"></div> Active</div>
                                    <div className="flex items-center gap-2 text-xs font-bold text-slate-600"><div className="w-3 h-3 bg-slate-200 rounded-full"></div> Idle</div>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* --- TAB CONTENT: FILES --- */}
                {activeTab === 'ai' && (
                    <div className="space-y-8 animate-in slide-in-from-bottom-4 duration-500">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            <div className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm hover:shadow-md transition-all">
                                <div className="flex justify-between items-start mb-6">
                                    <div><h3 className="text-xl font-bold text-slate-800">Knowledge Base</h3><p className="text-slate-500 text-sm mt-1">Manage technical manuals & PDFs.</p></div>
                                    <button onClick={() => handleFileUpload('upload-knowledge')} className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded-xl text-sm font-bold flex items-center gap-2 shadow-lg shadow-blue-600/20"><Upload size={16}/> Upload</button>
                                </div>
                                <div className="bg-slate-50 rounded-2xl p-4 space-y-3 min-h-[200px]">
                                    {kbFiles.length > 0 ? kbFiles.map(f => (
                                        <div key={f} className="flex justify-between items-center p-3 bg-white rounded-xl border border-slate-100 shadow-sm text-sm font-medium text-slate-700"><span className="truncate w-3/4 flex items-center gap-2"><FileText size={16} className="text-blue-500"/> {f}</span><button onClick={() => handleDeleteFile('kb', f)} className="text-slate-300 hover:text-red-500"><Trash2 size={16}/></button></div>
                                    )) : <p className="text-center text-slate-400 text-sm py-10">No files uploaded yet.</p>}
                                </div>
                            </div>
                            <div className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm hover:shadow-md transition-all">
                                <div className="flex justify-between items-start mb-6">
                                    <div><h3 className="text-xl font-bold text-slate-800">FAQ Content</h3><p className="text-slate-500 text-sm mt-1">Manage quick questions & answers.</p></div>
                                    <button onClick={() => handleFileUpload('upload-faq')} className="bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-2 rounded-xl text-sm font-bold flex items-center gap-2 shadow-lg shadow-emerald-600/20"><Upload size={16}/> Upload</button>
                                </div>
                                <div className="bg-slate-50 rounded-2xl p-4 space-y-3 min-h-[200px]">
                                    {faqFiles.length > 0 ? faqFiles.map(f => (
                                        <div key={f} className="flex justify-between items-center p-3 bg-white rounded-xl border border-slate-100 shadow-sm text-sm font-medium text-slate-700"><span className="truncate w-3/4 flex items-center gap-2"><BookOpen size={16} className="text-emerald-500"/> {f}</span><button onClick={() => handleDeleteFile('faq', f)} className="text-slate-300 hover:text-red-500"><Trash2 size={16}/></button></div>
                                    )) : <p className="text-center text-slate-400 text-sm py-10">No FAQs uploaded yet.</p>}
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* --- TAB CONTENT: AGENTS --- */}
                {activeTab === 'agents' && (
                    <div className="bg-white rounded-[2rem] shadow-sm border border-slate-100 overflow-hidden animate-in slide-in-from-bottom-4 duration-500">
                        <div className="p-8 border-b border-slate-50 flex justify-between items-center"><div><h3 className="font-bold text-xl text-slate-800">Support Team</h3><p className="text-sm text-slate-500">Manage access and roles</p></div><button onClick={() => setShowModal(true)} className="bg-indigo-600 text-white px-6 py-2.5 rounded-xl font-bold text-sm shadow-lg shadow-indigo-600/20 hover:scale-105 transition-all flex items-center gap-2"><UserPlus size={18}/> Add Agent</button></div>
                        <table className="w-full text-left border-collapse"><thead className="bg-slate-50 text-slate-400 text-xs uppercase font-bold"><tr><th className="p-6">Name</th><th className="p-6">Email</th><th className="p-6 text-left">Status</th><th className="p-6 text-right">Action</th></tr></thead><tbody>{agents.map(agent => (<tr key={agent.id} className="border-b border-slate-50 hover:bg-slate-50/50 transition-all"><td className="p-6 font-bold text-slate-700 flex items-center gap-3"><div className="w-8 h-8 bg-indigo-100 rounded-full flex items-center justify-center text-indigo-600 text-xs">{agent.name.charAt(0)}</div>{agent.name}</td><td className="p-6 text-sm text-slate-500">{agent.email}</td><td className="p-6 text-left"><span className="bg-green-100 text-green-600 py-1 px-3 rounded-full text-xs font-bold">Active</span></td><td className="p-6 text-right"><button onClick={() => handleDeleteAgent(agent.id)} className="text-slate-300 hover:text-red-500 bg-slate-100 p-2 rounded-lg"><Trash2 size={16}/></button></td></tr>))}</tbody></table>
                    </div>
                )}

                {/* --- TAB CONTENT: CUSTOMERS --- */}
                {activeTab === 'customers' && (
                    <div className="bg-white rounded-[2rem] shadow-sm border border-slate-100 overflow-hidden animate-in slide-in-from-bottom-4 duration-500">
                        <div className="p-8 border-b border-slate-50"><h3 className="font-bold text-xl text-slate-800">Customer Database</h3></div>
                        <table className="w-full text-left border-collapse"><thead className="bg-slate-50 text-slate-400 text-xs uppercase font-bold"><tr><th className="p-6">Name</th><th className="p-6">Email</th><th className="p-6 text-left">Role</th></tr></thead><tbody>{customers.map(user => (<tr key={user.id} className="border-b border-slate-50 hover:bg-slate-50/50 transition-all"><td className="p-6 font-bold text-slate-700">{user.name}</td><td className="p-6 text-sm text-slate-500">{user.email}</td><td className="p-6 text-left"><span className="bg-blue-50 text-blue-600 py-1 px-3 rounded-full text-xs font-bold border border-blue-100">Customer</span></td></tr>))}</tbody></table>
                    </div>
                )}
            </main>

            {/* MODAL */}
            {showModal && (
                <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-[100] animate-in fade-in">
                    <div className="bg-white rounded-[2rem] p-8 w-full max-w-md shadow-2xl relative">
                        <button onClick={() => setShowModal(false)} className="absolute top-6 right-6 text-slate-400 hover:text-slate-600"><X size={24}/></button>
                        <h2 className="text-2xl font-black text-slate-800 mb-1">New Agent</h2>
                        <form onSubmit={handleAddAgent} className="space-y-4 mt-6"><input type="text" placeholder="Full Name" required className="w-full p-4 bg-slate-50 rounded-xl font-medium outline-none focus:ring-2 focus:ring-indigo-500" value={newAgent.name} onChange={e => setNewAgent({...newAgent, name: e.target.value})} /><input type="email" placeholder="Email Address" required className="w-full p-4 bg-slate-50 rounded-xl font-medium outline-none focus:ring-2 focus:ring-indigo-500" value={newAgent.email} onChange={e => setNewAgent({...newAgent, email: e.target.value})} /><input type="password" placeholder="Password" required className="w-full p-4 bg-slate-50 rounded-xl font-medium outline-none focus:ring-2 focus:ring-indigo-500" value={newAgent.password} onChange={e => setNewAgent({...newAgent, password: e.target.value})} /><button className="w-full bg-indigo-600 text-white py-4 rounded-xl font-bold shadow-lg">Create Account</button></form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminDashboard;