import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
    LayoutDashboard, ListOrdered, LogOut, Ticket, CheckCircle, Clock, 
    Filter, Search, User, MessageSquare, Send, X, Save, FileText, Eye, Lock,
    ShieldCheck, Home, ArrowLeft, ChevronLeft, AlertCircle
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const AgentDashboard = () => {
    const [activeTab, setActiveTab] = useState('overview'); 
    const [tickets, setTickets] = useState([]);
    const [filter, setFilter] = useState('All');
    const [selectedTicket, setSelectedTicket] = useState(null);
    const [chatHistory, setChatHistory] = useState([]);
    const [response, setResponse] = useState('');
    const [editMode, setEditMode] = useState(false);
    const [editData, setEditData] = useState({});
    const [stats, setStats] = useState({ open: 0, closed: 0, total: 0 });
    const [isSidebarOpen, setIsSidebarOpen] = useState(true);
    const navigate = useNavigate();

    // --- DATA FETCHING ---
    const fetchQueue = async () => {
        try {
            const token = localStorage.getItem('token');
            const res = await axios.get('http://127.0.0.1:8000/api/tickets/all', {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            setTickets(res.data);
            const open = res.data.filter(t => t.status === 'Open').length;
            const closed = res.data.filter(t => t.status === 'Completed').length;
            setStats({ open, closed, total: res.data.length });
        } catch (err) { console.error("Error fetching queue", err); }
    };

    const fetchMessages = async (ticketId) => {
        try {
            const token = localStorage.getItem('token');
            const res = await axios.get(`http://127.0.0.1:8000/api/tickets/${ticketId}/messages`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            setChatHistory(res.data || []); 
        } catch (err) { console.error(err); }
    };

    useEffect(() => { fetchQueue(); }, []);

    useEffect(() => {
        if (selectedTicket) {
            fetchMessages(selectedTicket.id);
            setEditData({ category: selectedTicket.category, priority: selectedTicket.priority, status: selectedTicket.status });
        }
    }, [selectedTicket]);

    // --- HANDLERS ---
    const handleSendResponse = async () => {
        if (!response.trim()) return;
        const token = localStorage.getItem('token');
        const formData = new FormData();
        formData.append('text', response);

        try {
            await axios.post(`http://127.0.0.1:8000/api/tickets/${selectedTicket.id}/message`, formData, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            setResponse('');
            fetchMessages(selectedTicket.id);
        } catch (err) { alert("Failed to send."); }
    };

    const handleUpdateTicket = async () => {
        const token = localStorage.getItem('token');
        const formData = new FormData();
        formData.append('category', editData.category);
        formData.append('priority', editData.priority);
        formData.append('status', editData.status);

        try {
            await axios.put(`http://127.0.0.1:8000/api/tickets/update/${selectedTicket.id}`, formData, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            setEditMode(false);
            fetchQueue(); 
            setSelectedTicket({ ...selectedTicket, ...editData }); 
        } catch (err) { alert("Update failed."); }
    };

    const handleLogout = () => {
        localStorage.clear();
        navigate('/');
    };

    const filteredTickets = filter === 'All' ? tickets : tickets.filter(t => t.category === filter);

    // --- COMPONENTS ---
    const SidebarItem = ({ id, icon: Icon, label }) => (
        <button 
            onClick={() => { setActiveTab(id); setSelectedTicket(null); }} 
            className={`w-full flex items-center gap-4 p-4 rounded-xl transition-all duration-300 font-medium relative overflow-hidden group ${
                activeTab === id ? 'text-white bg-white/10 shadow-inner' : 'text-slate-400 hover:text-white hover:bg-white/5'
            }`}
        >
            {activeTab === id && <div className="absolute left-0 top-0 bottom-0 w-1 bg-blue-500 rounded-r-full" />}
            <Icon size={20} className={activeTab === id ? 'text-blue-400' : 'group-hover:text-blue-300'} />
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
                    <div className="bg-blue-600 p-2.5 rounded-xl shadow-lg shadow-blue-600/20"><ShieldCheck size={24} /></div>
                    {isSidebarOpen && <div><h1 className="text-lg font-bold leading-tight">Agent<span className="text-blue-400">Portal</span></h1><p className="text-[10px] text-slate-400 font-medium tracking-wide">SUPPORT DESK</p></div>}
                </div>
                <nav className="space-y-2 flex-1">
                    <SidebarItem id="overview" icon={LayoutDashboard} label="Dashboard" />
                    <SidebarItem id="queue" icon={ListOrdered} label="Ticket Queue" />
                </nav>
                <div className="mt-auto space-y-2">
                    <button onClick={() => navigate('/')} className="w-full flex items-center gap-4 p-4 rounded-xl text-slate-400 hover:bg-blue-500/10 hover:text-blue-300 transition-all font-medium"><Home size={20} /> {isSidebarOpen && "Back to Home"}</button>
                    <button onClick={handleLogout} className="w-full flex items-center gap-4 p-4 rounded-xl text-slate-400 hover:bg-red-500/10 hover:text-red-400 transition-all font-medium"><LogOut size={20} /> {isSidebarOpen && "Logout"}</button>
                </div>
            </aside>

            {/* MAIN CONTENT */}
            <main className={`flex-1 ${isSidebarOpen ? 'ml-80' : 'ml-32'} transition-all duration-300 p-8 lg:p-10 h-full overflow-y-auto`}>
                
                {/* HEADER */}
                <header className="flex justify-between items-center mb-10">
                    <div>
                        <h1 className="text-3xl font-black text-slate-800">Agent Workspace</h1>
                        <p className="text-slate-500 font-medium mt-1">Manage and resolve customer inquiries.</p>
                    </div>
                    <div className="flex items-center gap-4"><div className="h-12 w-12 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full flex items-center justify-center text-white font-bold text-lg border-4 border-white shadow-lg">AG</div></div>
                </header>

                {/* OVERVIEW TAB */}
                {activeTab === 'overview' && (
                    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            <StatCard icon={Clock} title="Open Tickets" value={stats.open} color="bg-amber-500" />
                            <StatCard icon={CheckCircle} title="Closed Tickets" value={stats.closed} color="bg-emerald-500" />
                            <StatCard icon={Ticket} title="Total Volume" value={stats.total} color="bg-blue-500" />
                        </div>
                        <div className="bg-white p-12 rounded-[2rem] shadow-sm border border-slate-100 text-center flex flex-col items-center justify-center min-h-[300px]">
                            <div className="bg-blue-50 p-4 rounded-full mb-6"><ListOrdered size={48} className="text-blue-600" /></div>
                            <h2 className="text-3xl font-bold text-slate-800 mb-4">Ready to start working?</h2>
                            <p className="text-slate-500 max-w-lg mb-8 text-lg">Jump into the queue to start resolving customer tickets efficiently.</p>
                            <button onClick={() => setActiveTab('queue')} className="bg-blue-600 text-white px-10 py-4 rounded-2xl font-bold hover:bg-blue-700 transition-all shadow-xl shadow-blue-600/20 hover:scale-105 flex items-center gap-3">View Ticket Queue</button>
                        </div>
                    </div>
                )}

                {/* QUEUE TAB */}
                {activeTab === 'queue' && (
                    <div className="flex h-[calc(100vh-200px)] gap-6 overflow-hidden relative">
                        
                        {/* LIST SECTION - IMPROVED STYLES */}
                        <div className={`${
                            selectedTicket 
                                ? 'w-full lg:w-[400px]' 
                                : 'w-full'
                            } 
                            bg-white rounded-[2rem] shadow-sm border border-slate-100 flex flex-col overflow-hidden transition-all duration-500 ease-in-out z-10
                            ${selectedTicket ? 'hidden lg:flex' : 'flex'}
                        `}>
                            <div className="p-6 border-b flex justify-between items-center bg-white z-10">
                                <h3 className="font-bold text-lg text-slate-800">Active Queue</h3>
                                <div className="flex gap-1">
                                    {['All', 'IT', 'HR', 'Facilities'].map(cat => (
                                        <button key={cat} onClick={() => setFilter(cat)} className={`px-3 py-1 rounded-lg text-[10px] font-bold ${filter === cat ? 'bg-slate-800 text-white' : 'bg-slate-100 text-slate-500'}`}>{cat}</button>
                                    ))}
                                </div>
                            </div>
                            <div className="flex-1 overflow-y-auto p-4 space-y-3">
                                {filteredTickets.map(t => (
                                    <div 
                                        key={t.id} 
                                        onClick={() => setSelectedTicket(t)}
                                        className={`p-5 rounded-2xl cursor-pointer border transition-all duration-300 group hover:-translate-y-1 hover:shadow-md
                                        ${selectedTicket?.id === t.id 
                                            ? 'bg-blue-50/50 border-blue-200 border-l-4 border-l-blue-500' 
                                            : 'bg-white border-slate-100 hover:border-blue-100'
                                        }`}
                                    >
                                        <div className="flex justify-between items-start mb-2">
                                            <span className="text-[10px] font-black text-slate-400 tracking-widest uppercase">TK-{t.id}</span>
                                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-black tracking-wide uppercase ${
                                                t.priority === 'High' ? 'bg-red-50 text-red-600' : 
                                                t.priority === 'Medium' ? 'bg-amber-50 text-amber-600' : 
                                                'bg-blue-50 text-blue-600'
                                            }`}>
                                                {t.priority}
                                            </span>
                                        </div>
                                        <h4 className="font-bold text-slate-800 text-sm mb-1 truncate">{t.subject}</h4>
                                        <div className="flex justify-between items-center mt-3">
                                            <span className="text-[10px] font-bold text-slate-500 bg-slate-100 px-2 py-1 rounded-md">{t.category}</span>
                                            <span className="text-[10px] font-medium text-slate-400 flex items-center gap-1">
                                                <Clock size={10}/> {new Date(t.created_at).toLocaleDateString()}
                                            </span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* DETAIL SECTION */}
                        {selectedTicket && (
                            <div className="flex-1 bg-white rounded-[2rem] shadow-2xl border border-slate-200 flex flex-col overflow-hidden relative animate-in slide-in-from-right-10 fade-in duration-500">
                                
                                {/* Detail Header */}
                                <div className="p-6 border-b bg-slate-50/50 flex justify-between items-center">
                                    <div className="flex items-center gap-4">
                                        <button 
                                            onClick={() => setSelectedTicket(null)} 
                                            className="bg-white border border-slate-200 text-slate-500 hover:text-blue-600 p-2 rounded-xl transition-all hover:shadow-sm"
                                            title="Close Ticket"
                                        >
                                            <ChevronLeft size={20}/>
                                        </button>
                                        <div>
                                            <h2 className="text-xl font-black text-slate-800 mb-1">{selectedTicket.subject}</h2>
                                            <div className="flex items-center gap-3 text-xs font-bold text-slate-500">
                                                <span className="flex items-center gap-1 bg-white px-2 py-1 rounded border"><User size={12}/> {selectedTicket.customer_name || 'Customer'}</span>
                                                <span className="flex items-center gap-1 bg-white px-2 py-1 rounded border"><Clock size={12}/> {new Date(selectedTicket.created_at).toLocaleString()}</span>
                                            </div>
                                        </div>
                                    </div>
                                    <button onClick={() => setEditMode(!editMode)} className="text-blue-600 font-bold text-xs bg-blue-50 px-3 py-1.5 rounded-lg hover:bg-blue-100 transition-colors">
                                        {editMode ? 'Cancel Edit' : 'Edit Ticket'}
                                    </button>
                                </div>

                                {/* EDIT MODE PANEL */}
                                {editMode && (
                                    <div className="p-4 bg-blue-50 border-b border-blue-100 grid grid-cols-3 gap-4 animate-in slide-in-from-top-2">
                                        <select className="p-2 rounded-xl text-sm border-none outline-none" value={editData.status} onChange={e => setEditData({...editData, status: e.target.value})}>
                                            <option>Open</option><option>In Progress</option><option>Completed</option>
                                        </select>
                                        <select className="p-2 rounded-xl text-sm border-none outline-none" value={editData.priority} onChange={e => setEditData({...editData, priority: e.target.value})}>
                                            <option>Low</option><option>Medium</option><option>High</option>
                                        </select>
                                        <button onClick={handleUpdateTicket} className="bg-blue-600 text-white rounded-xl font-bold text-sm hover:bg-blue-700 shadow-md flex items-center justify-center gap-2"><Save size={16}/> Save</button>
                                    </div>
                                )}

                                {/* Chat Area */}
                                <div className="flex-1 p-6 overflow-y-auto space-y-4 bg-slate-50/30">
                                    {/* AI Summary */}
                                    <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-4 rounded-2xl border border-blue-100 text-xs text-blue-900 leading-relaxed font-medium">
                                        <strong className="block text-blue-500 uppercase tracking-widest text-[10px] mb-1">AI Triage Summary</strong>
                                        {selectedTicket.ai_summary}
                                    </div>

                                    {/* Messages */}
                                    <div className="flex justify-start">
                                        <div className="bg-white border border-slate-200 p-4 rounded-2xl rounded-tl-none max-w-[85%] text-sm text-slate-700 shadow-sm">
                                            <p className="text-[10px] font-bold text-slate-400 mb-1 uppercase">Customer Request</p>
                                            {selectedTicket.message}
                                        </div>
                                    </div>

                                    {chatHistory.map(msg => (
                                        <div key={msg.id} className={`flex ${msg.sender_role === 'agent' ? 'justify-end' : 'justify-start'}`}>
                                            <div className={`p-4 rounded-2xl max-w-[85%] text-sm shadow-sm ${msg.sender_role === 'agent' ? 'bg-blue-600 text-white rounded-tr-none' : 'bg-white border border-slate-200 text-slate-700 rounded-tl-none'}`}>
                                                <p className="mb-1 text-[10px] font-black uppercase opacity-70">{msg.sender_role === 'agent' ? 'You' : 'Customer'}</p>
                                                {msg.text}
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                {/* Reply Box */}
                                <div className="p-4 bg-white border-t">
                                    {selectedTicket.status !== 'Completed' ? (
                                        <div className="flex gap-2">
                                            <input type="text" className="flex-1 p-3 bg-slate-50 rounded-xl border border-slate-200 outline-none focus:border-blue-500 text-sm" placeholder="Reply to customer..." value={response} onChange={e => setResponse(e.target.value)} />
                                            <button onClick={handleSendResponse} className="bg-slate-900 text-white p-3 rounded-xl hover:bg-blue-600 transition-colors"><Send size={20}/></button>
                                        </div>
                                    ) : (
                                        <div className="text-center text-slate-400 text-xs font-bold uppercase tracking-widest bg-slate-50 p-3 rounded-xl border border-dashed border-slate-200 flex justify-center items-center gap-2"><Lock size={14}/> Ticket Closed</div>
                                    )}
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </main>
        </div>
    );
};

export default AgentDashboard;