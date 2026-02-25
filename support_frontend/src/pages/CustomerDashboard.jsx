import React, { useState, useEffect } from 'react';
import axios from 'axios';
import RaiseTicket from './RaiseTicket';
import { 
    Ticket, LogOut, User, LayoutDashboard, 
    LifeBuoy, List, Clock, CheckCircle, Send, Calendar, Bot, Lock,
    Home, PlusCircle, MessageSquare, ShieldCheck, ChevronLeft
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const CustomerDashboard = () => {
    const [activeTab, setActiveTab] = useState('overview'); 
    const [tickets, setTickets] = useState([]);
    const [stats, setStats] = useState({ ongoing: 0, completed: 0 });
    const [selectedTicket, setSelectedTicket] = useState(null);
    const [messages, setMessages] = useState([]);
    const [replyText, setReplyText] = useState('');
    const [isSidebarOpen, setIsSidebarOpen] = useState(true); 
    const navigate = useNavigate();

    // --- DATA FETCHING ---
    const fetchMyTickets = async () => {
        try {
            const token = localStorage.getItem('token');
            if (!token) {
                navigate('/login');
                return;
            }
            const res = await axios.get('http://127.0.0.1:8000/api/tickets/my-tickets', {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            setTickets(res.data);
            const ongoing = res.data.filter(t => t.status.toLowerCase() !== 'completed').length;
            const completed = res.data.filter(t => t.status.toLowerCase() === 'completed').length;
            setStats({ ongoing, completed });
        } catch (err) { console.error("History fetch error:", err); }
    };

    const handleViewTicket = async (ticketId) => {
        try {
            const res = await axios.get(`http://127.0.0.1:8000/api/tickets/${ticketId}`);
            setSelectedTicket(res.data.ticket);
            setMessages(res.data.messages);
            setActiveTab('chat_details');
        } catch (err) { alert("Could not load details."); }
    };

    const handleSendReply = async () => {
        if (!replyText.trim()) return;
        const token = localStorage.getItem('token');
        const formData = new FormData();
        formData.append('text', replyText);

        try {
            await axios.post(`http://127.0.0.1:8000/api/tickets/${selectedTicket.id}/message`, formData, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            setReplyText('');
            handleViewTicket(selectedTicket.id); 
        } catch (err) { alert("Failed to send message. Ticket may be closed."); }
    };

    useEffect(() => { 
        fetchMyTickets(); 
    }, []);

    const handleLogout = () => {
        localStorage.clear();
        navigate('/');
    };

    // --- SHARED COMPONENTS ---
    const SidebarItem = ({ id, icon: Icon, label, onClickOverride }) => (
        <button 
            onClick={onClickOverride || (() => { setActiveTab(id); if(id === 'history' || id === 'overview') fetchMyTickets(); })} 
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
            
            {/* --- FLOATING SIDEBAR --- */}
            <aside className={`${isSidebarOpen ? 'w-72' : 'w-24'} bg-slate-900 text-white transition-all duration-300 flex flex-col p-4 fixed left-4 top-4 bottom-4 rounded-[2rem] shadow-2xl z-50 border border-white/10`}>
                <div className="flex items-center gap-3 mb-10 mt-4 px-2 cursor-pointer" onClick={() => navigate('/')}>
                    <div className="bg-indigo-600 p-2.5 rounded-xl shadow-lg shadow-indigo-600/20"><ShieldCheck size={24} /></div>
                    {isSidebarOpen && <div><h1 className="text-lg font-bold leading-tight">Support<span className="text-indigo-400">Hub</span></h1><p className="text-[10px] text-slate-400 font-medium tracking-wide">CUSTOMER PANEL</p></div>}
                </div>

                <nav className="space-y-2 flex-1">
                    <SidebarItem id="overview" icon={LayoutDashboard} label="Dashboard" />
                    <SidebarItem id="history" icon={List} label="My Tickets" />
                    <SidebarItem id="ticket" icon={PlusCircle} label="Raise Ticket" />
                </nav>

                <div className="mt-auto space-y-2">
                    <button 
                        onClick={() => navigate('/')} 
                        className="w-full flex items-center gap-4 p-4 rounded-xl text-slate-400 hover:bg-indigo-500/10 hover:text-indigo-300 transition-all font-medium"
                    >
                        <Home size={20} /> {isSidebarOpen && "Back to Home"}
                    </button>
                    <button 
                        onClick={handleLogout} 
                        className="w-full flex items-center gap-4 p-4 rounded-xl text-slate-400 hover:bg-red-500/10 hover:text-red-400 transition-all font-medium"
                    >
                        <LogOut size={20} /> {isSidebarOpen && "Logout"}
                    </button>
                </div>
            </aside>

            {/* --- MAIN CONTENT --- */}
            <main className={`flex-1 ${isSidebarOpen ? 'ml-80' : 'ml-32'} transition-all duration-300 p-8 lg:p-10 h-full overflow-y-auto`}>
                
                {/* HEADER */}
                <header className="flex justify-between items-center mb-10">
                    <div>
                        <h1 className="text-3xl font-black text-slate-800">
                            {activeTab === 'overview' ? 'My Dashboard' : activeTab === 'history' ? 'Ticket History' : activeTab === 'ticket' ? 'New Request' : 'Ticket Details'}
                        </h1>
                        <p className="text-slate-500 font-medium mt-1">Manage your support requests and view progress.</p>
                    </div>
                    <div className="flex items-center gap-4">
                        <div className="h-12 w-12 bg-gradient-to-br from-indigo-500 to-blue-600 rounded-full flex items-center justify-center text-white font-bold text-lg border-4 border-white shadow-lg">
                            <User size={20} />
                        </div>
                    </div>
                </header>

                {/* OVERVIEW TAB */}
                {activeTab === 'overview' && (
                    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                        {/* Stats Row */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            <StatCard icon={Ticket} title="Total Tickets" value={tickets.length} color="bg-indigo-500" />
                            <StatCard icon={Clock} title="Ongoing Issues" value={stats.ongoing} color="bg-amber-500" />
                            <StatCard icon={CheckCircle} title="Resolved" value={stats.completed} color="bg-emerald-500" />
                        </div>

                        {/* Welcome/Action Card */}
                        <div className="bg-white p-12 rounded-[2rem] shadow-sm border border-slate-100 text-center flex flex-col items-center justify-center min-h-[300px]">
                            <div className="bg-indigo-50 p-4 rounded-full mb-6">
                                <Bot size={48} className="text-indigo-600" />
                            </div>
                            <h2 className="text-3xl font-bold text-slate-800 mb-4">How can we help you today?</h2>
                            <p className="text-slate-500 max-w-lg mb-8 text-lg">You can track your existing requests or raise a new issue if you are facing any technical difficulties.</p>
                            <button 
                                onClick={() => setActiveTab('ticket')} 
                                className="bg-indigo-600 text-white px-10 py-4 rounded-2xl font-bold hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-600/20 hover:scale-105 flex items-center gap-3"
                            >
                                <PlusCircle size={20} /> Start New Ticket
                            </button>
                        </div>
                    </div>
                )}

                {/* RAISE TICKET TAB */}
                {activeTab === 'ticket' && (
                    <div className="max-w-3xl mx-auto animate-in fade-in slide-in-from-bottom-4">
                        <div className="bg-white p-8 rounded-[2.5rem] shadow-xl border border-slate-100">
                            <RaiseTicket onFinish={() => { setActiveTab('history'); fetchMyTickets(); }} />
                        </div>
                    </div>
                )}

                {/* TICKET HISTORY TAB */}
                {activeTab === 'history' && (
                    <div className="bg-white rounded-[2rem] shadow-sm border border-slate-100 overflow-hidden animate-in slide-in-from-bottom-4">
                        <div className="p-8 border-b border-slate-50"><h3 className="font-bold text-xl text-slate-800">Your Tickets</h3></div>
                        <table className="w-full text-left border-collapse">
                            <thead className="bg-slate-50 text-slate-400 text-xs uppercase font-bold">
                                <tr>
                                    <th className="p-6">ID</th>
                                    <th className="p-6">Subject</th>
                                    <th className="p-6">Date</th>
                                    <th className="p-6">Status</th>
                                    <th className="p-6 text-right">Action</th> {/* Aligned Right */}
                                </tr>
                            </thead>
                            <tbody>
                                {tickets.length > 0 ? tickets.map(t => (
                                    <tr key={t.id} className="border-b border-slate-50 hover:bg-slate-50/50 transition-all">
                                        <td className="p-6 text-slate-400 font-bold">#TK-{t.id}</td>
                                        <td className="p-6 font-bold text-slate-700">{t.subject}</td>
                                        <td className="p-6 text-slate-500 text-sm font-medium">{new Date(t.created_at).toLocaleDateString()}</td>
                                        <td className="p-6">
                                            <span className={`px-3 py-1 rounded-full text-xs font-bold ${t.status === 'Open' ? 'bg-amber-100 text-amber-600' : 'bg-green-100 text-green-600'}`}>
                                                {t.status}
                                            </span>
                                        </td>
                                        {/* Styled View Chat Button */}
                                        <td className="p-6 text-right">
                                            <button 
                                                onClick={() => handleViewTicket(t.id)} 
                                                className="bg-indigo-50 text-indigo-600 hover:bg-indigo-600 hover:text-white px-4 py-2 rounded-xl font-bold text-xs transition-all flex items-center gap-2 ml-auto shadow-sm hover:shadow-md"
                                            >
                                                <MessageSquare size={16}/> View Chat
                                            </button>
                                        </td>
                                    </tr>
                                )) : (
                                    <tr><td colSpan="5" className="p-20 text-center text-slate-400 italic">No tickets found.</td></tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                )}

                {/* CHAT DETAILS TAB */}
                {activeTab === 'chat_details' && selectedTicket && (
                    <div className="max-w-5xl mx-auto h-[80vh] flex flex-col animate-in fade-in slide-in-from-bottom-4">
                        <button onClick={() => setActiveTab('history')} className="mb-6 text-slate-400 font-bold flex items-center gap-2 hover:text-indigo-600 transition-colors w-fit">
                            <ChevronLeft size={20} /> Back to History
                        </button>
                        
                        <div className="flex-1 bg-white rounded-[2.5rem] shadow-2xl border border-slate-100 flex flex-col overflow-hidden">
                            {/* Chat Header */}
                            <div className="p-8 border-b border-slate-100 bg-slate-50/50 flex justify-between items-start">
                                <div>
                                    <h2 className="text-2xl font-black text-slate-800">{selectedTicket.subject}</h2>
                                    <div className="flex gap-4 mt-3">
                                        <span className="flex items-center gap-1 text-xs font-bold text-slate-400 uppercase tracking-wide bg-white px-3 py-1 rounded-lg border border-slate-200">
                                            <Calendar size={12}/> {new Date(selectedTicket.created_at).toLocaleDateString()}
                                        </span>
                                        <span className="flex items-center gap-1 text-xs font-bold text-slate-400 uppercase tracking-wide bg-white px-3 py-1 rounded-lg border border-slate-200">
                                            <Bot size={12}/> {selectedTicket.category}
                                        </span>
                                    </div>
                                </div>
                                {selectedTicket.status === 'Completed' && (
                                    <div className="flex items-center gap-2 px-4 py-2 bg-green-50 text-green-600 rounded-xl border border-green-100 font-bold text-xs uppercase shadow-sm">
                                        <CheckCircle size={16}/> Resolved
                                    </div>
                                )}
                            </div>

                            {/* Messages Area */}
                            <div className="flex-1 p-8 overflow-y-auto space-y-6 bg-slate-50/30">
                                {/* AI Summary Block */}
                                {selectedTicket.ai_summary && (
                                    <div className="bg-gradient-to-r from-indigo-50 to-blue-50 border border-indigo-100 p-6 rounded-3xl mb-8">
                                        <p className="text-[10px] font-black text-indigo-400 uppercase mb-2 tracking-widest flex items-center gap-2"><Bot size={12}/> AI Summary</p>
                                        <p className="text-indigo-900 text-sm leading-relaxed font-medium">{selectedTicket.ai_summary}</p>
                                    </div>
                                )}

                                {/* Initial Message */}
                                <div className="flex justify-end">
                                    <div className="bg-indigo-600 text-white p-6 rounded-3xl rounded-tr-sm max-w-[85%] shadow-xl shadow-indigo-200">
                                        <p className="text-[10px] font-black text-indigo-200 mb-2 uppercase tracking-wide">Original Request</p>
                                        <p className="text-sm leading-relaxed">{selectedTicket.message}</p>
                                    </div>
                                </div>

                                {/* Chat Thread */}
                                {messages.map(msg => (
                                    <div key={msg.id} className={`flex ${msg.sender_role === 'customer' ? 'justify-end' : 'justify-start'}`}>
                                        <div className={`p-6 rounded-3xl max-w-[80%] shadow-sm ${msg.sender_role === 'customer' ? 'bg-indigo-600 text-white rounded-tr-sm shadow-indigo-200' : 'bg-white border border-slate-100 text-slate-700 rounded-tl-sm'}`}>
                                            <p className={`text-[10px] font-black mb-2 uppercase tracking-wide ${msg.sender_role === 'customer' ? 'text-indigo-200' : 'text-indigo-500'}`}>
                                                {msg.sender_role === 'customer' ? 'You' : `Agent ${msg.sender_name}`}
                                            </p>
                                            <p className="text-sm font-medium leading-relaxed">{msg.text}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            {/* Input Area */}
                            <div className="p-6 bg-white border-t border-slate-100">
                                {selectedTicket.status !== 'Completed' ? (
                                    <div className="flex gap-3">
                                        <input 
                                            type="text"
                                            className="flex-1 p-4 bg-slate-50 rounded-2xl border-2 border-slate-100 outline-none focus:border-indigo-500 focus:bg-white transition-all font-medium placeholder:text-slate-400"
                                            placeholder="Type your reply here..."
                                            value={replyText} 
                                            onChange={(e) => setReplyText(e.target.value)}
                                            onKeyPress={(e) => e.key === 'Enter' && handleSendReply()}
                                        />
                                        <button onClick={handleSendReply} className="bg-slate-900 text-white p-4 rounded-2xl hover:bg-indigo-600 transition-all shadow-lg hover:scale-105 active:scale-95">
                                            <Send size={24}/>
                                        </button>
                                    </div>
                                ) : (
                                    <div className="bg-slate-50 p-4 rounded-2xl text-center border border-dashed border-slate-300">
                                        <p className="text-slate-400 font-bold text-sm flex items-center justify-center gap-2">
                                            <Lock size={16} /> This ticket is closed.
                                        </p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                )}

            </main>
        </div>
    );
};

export default CustomerDashboard;