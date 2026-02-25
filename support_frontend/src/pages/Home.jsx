import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { 
    Search, HelpCircle, MessageCircle, ArrowRight, 
    Youtube, ExternalLink, Bot, Sparkles, X, RotateCcw, 
    LifeBuoy, LogIn, LogOut, User, Zap
} from 'lucide-react';
import axios from 'axios';
import ReactMarkdown from 'react-markdown';

const Home = () => {
    const [faqQuery, setFaqQuery] = useState('');
    const [faqResults, setFaqResults] = useState([]);
    const [kbQuery, setKbQuery] = useState('');
    const [kbResult, setKbResult] = useState(null);
    const [isSearching, setIsSearching] = useState(false);
    const [isLoggedIn, setIsLoggedIn] = useState(false);
    const [userRole, setUserRole] = useState(null);
    const [userName, setUserName] = useState('');
    const [activeCard, setActiveCard] = useState(null);

    const navigate = useNavigate();

    useEffect(() => {
        const token = localStorage.getItem('token');
        const role = localStorage.getItem('role');
        const name = localStorage.getItem('userName');
        setIsLoggedIn(!!token);
        setUserRole(role);
        setUserName(name); 
    }, []);

    const handleLogout = () => {
        localStorage.clear();
        setIsLoggedIn(false);
        setUserRole(null);
        setUserName('');
        navigate('/'); 
    };

    const handleFaqSearch = async (q) => {
        setFaqQuery(q);
        if (q.length > 2) {
            try {
                const res = await axios.get(`http://127.0.0.1:8000/api/ai/faq/search?q=${q}`);
                setFaqResults(res.data.slice(0, 5));
            } catch (err) { console.error(err); }
        } else {
            setFaqResults([]);
        }
    };

    const handleKbSearch = async () => {
        if (!kbQuery.trim()) return;
        setIsSearching(true);
        setKbResult(null); 
        const formData = new FormData();
        formData.append('question', kbQuery);
        try {
            const res = await axios.post('http://127.0.0.1:8000/api/ai/ask', formData);
            setKbResult(res.data);
        } catch (err) { console.error("Search Error:", err); } 
        finally { setIsSearching(false); }
    };

    const resetKbSearch = () => {
        setKbQuery('');
        setKbResult(null);
    };

    const handleContactAgent = () => {
        if (!isLoggedIn) {
            navigate('/login');
        } else {
            navigate(`/dashboard/${userRole}`);
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 flex flex-col relative font-sans selection:bg-indigo-100 overflow-x-hidden">
            
            {/* NAVIGATION BAR - Glassmorphism Style */}
            <nav className="absolute top-0 w-full p-6 flex justify-between items-center z-50 text-white">
                <div className="flex items-center gap-2 backdrop-blur-md bg-white/5 px-4 py-2 rounded-2xl border border-white/10 hover:bg-white/10 transition-all cursor-pointer shadow-sm group">
                    <LifeBuoy size={24} className="group-hover:rotate-90 transition-transform duration-500 text-indigo-400" />
                    <span className="text-lg font-bold tracking-tight text-white">SupportHub</span>
                </div>
                
                <div className="flex items-center gap-4">
                    {isLoggedIn ? (
                        <div className="flex items-center gap-3">
                            <div className="hidden md:flex items-center gap-2 bg-white/5 px-4 py-2 rounded-2xl border border-white/10 backdrop-blur-md">
                                <User size={16} className="text-indigo-400"/>
                                <span className="text-sm font-bold capitalize tracking-wide text-white">
                                    {userName && userName !== 'User' ? userName : userRole}
                                </span>
                            </div>
                            <button onClick={handleLogout} className="bg-white text-slate-900 px-5 py-2 rounded-xl font-black text-xs uppercase tracking-widest hover:bg-indigo-50 transition-all active:scale-95 shadow-lg">
                                Logout
                            </button>
                        </div>
                    ) : (
                        <button onClick={() => navigate('/login')} className="bg-white/10 hover:bg-white text-white hover:text-slate-900 px-6 py-2.5 rounded-xl font-black text-xs uppercase tracking-widest transition-all border border-white/20 backdrop-blur-md active:scale-95 shadow-xl">
                            Login
                        </button>
                    )}
                </div>
            </nav>

            {/* HERO SECTION - Matching Login Page Theme */}
            <div className="relative bg-[#030712] pt-52 pb-40 px-6 text-center text-white overflow-hidden">
                {/* Animated Background Mesh Gradients */}
                <div className="absolute inset-0 z-0">
                    <div className="absolute top-[-10%] left-[-10%] w-[50rem] h-[50rem] bg-indigo-600/20 rounded-full blur-[120px] animate-pulse"></div>
                    <div className="absolute bottom-[-10%] right-[-10%] w-[40rem] h-[40rem] bg-blue-500/10 rounded-full blur-[100px] animate-pulse delay-700"></div>
                    <div className="absolute inset-0" style={{ backgroundImage: 'radial-gradient(#ffffff05 1px, transparent 1px)', backgroundSize: '40px 40px' }}></div>
                </div>

                <div className="relative z-10 animate-in fade-in slide-in-from-bottom-4 duration-1000">
                    <div className="inline-flex items-center gap-2 bg-indigo-500/10 border border-indigo-500/20 px-4 py-1.5 rounded-full mb-8 backdrop-blur-md">
                        <Sparkles size={14} className="text-indigo-400" />
                        <span className="text-[10px] font-black uppercase tracking-[0.3em] text-indigo-300">Next-Gen Support System</span>
                    </div>
                    <h1 className="text-6xl md:text-8xl font-black mb-8 tracking-tighter text-white max-w-5xl mx-auto leading-[0.9]">
                        How can we <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-blue-400">help?</span>
                    </h1>
                    <p className="text-slate-400 text-xl font-medium max-w-2xl mx-auto leading-relaxed">
                        Access our unified AI knowledge base or connect with experts to resolve your issues in real-time.
                    </p>
                </div>
            </div>

            {/* MAIN CONTENT AREA */}
            <div className="max-w-4xl mx-auto -mt-20 px-6 pb-32 w-full space-y-8 z-10 relative">
                
                {/* AI Knowledge Base Card */}
                <div 
                    onClick={() => setActiveCard('kb')}
                    className={`group bg-white/95 backdrop-blur-xl p-10 rounded-[3rem] shadow-2xl border transition-all duration-500 relative overflow-hidden
                    ${activeCard === 'kb' ? 'ring-4 ring-indigo-500/10 border-indigo-500' : 'border-white/20 hover:border-indigo-300'}`}
                >
                    <div className="flex flex-col md:flex-row md:items-center gap-6 mb-10 relative">
                        <div className="bg-slate-950 p-5 rounded-[1.8rem] w-fit shadow-2xl text-white group-hover:scale-110 transition-transform duration-500 group-hover:bg-indigo-600">
                            <Bot size={32} className="animate-pulse" />
                        </div>
                        <div>
                            <h2 className="text-3xl font-black text-slate-900 tracking-tight">AI Knowledge Base</h2>
                            <p className="text-slate-500 font-bold text-sm uppercase tracking-widest mt-1 opacity-70">Instant AI Powered Answers</p>
                        </div>
                    </div>

                    <div className="flex gap-3 mb-8 relative z-10">
                        <div className="flex-1 relative">
                            <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-600 transition-colors" size={20} />
                            <input 
                                type="text" placeholder="Ask a question (e.g., VPN setup, Payroll policies)..."
                                className="w-full pl-14 pr-5 py-5 bg-slate-50 border-2 border-transparent focus:bg-white focus:border-indigo-600 rounded-2xl outline-none font-bold text-slate-800 transition-all shadow-inner"
                                value={kbQuery}
                                onChange={(e) => setKbQuery(e.target.value)}
                                onKeyPress={(e) => e.key === 'Enter' && handleKbSearch()}
                                onFocus={() => setActiveCard('kb')}
                            />
                        </div>
                        <button 
                            onClick={handleKbSearch} 
                            disabled={isSearching}
                            className="bg-slate-950 text-white px-8 rounded-2xl hover:bg-indigo-600 transition-all disabled:opacity-70 shadow-xl active:scale-95 flex items-center justify-center group/btn"
                        >
                            {isSearching ? <div className="h-6 w-6 border-2 border-white/30 border-t-white rounded-full animate-spin"></div> : <ArrowRight size={24} className="group-hover/btn:translate-x-1 transition-transform"/>}
                        </button>
                    </div>

                    {/* AI Results */}
                    {kbResult && (
                        <div className="animate-in fade-in slide-in-from-top-4 duration-500 pt-6 border-t border-slate-100">
                            <div className="flex justify-between items-center mb-6">
                                <span className="bg-indigo-50 text-indigo-600 px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest border border-indigo-100 flex items-center gap-2">
                                    <Zap size={12}/> AI Verified Response
                                </span>
                                <button onClick={resetKbSearch} className="text-xs font-black text-slate-400 hover:text-red-500 uppercase tracking-widest flex items-center gap-2 transition-colors">
                                    <RotateCcw size={14} /> Clear
                                </button>
                            </div>

                            <div className="p-8 bg-slate-50/50 rounded-[2rem] border border-slate-100 shadow-inner">
                                <div className="text-slate-700 leading-relaxed font-medium prose prose-slate max-w-none prose-strong:text-indigo-600">
                                    <ReactMarkdown>{kbResult.answer}</ReactMarkdown>
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {/* Quick FAQs Card */}
                <div 
                    onClick={() => setActiveCard('faq')}
                    className={`group bg-white/95 backdrop-blur-xl p-10 rounded-[3rem] shadow-2xl border transition-all duration-500 relative overflow-hidden
                    ${activeCard === 'faq' ? 'ring-4 ring-indigo-500/10 border-indigo-500' : 'border-white/20 hover:border-indigo-300'}`}
                >
                    <div className="flex items-center gap-6 mb-10 relative">
                        <div className="bg-slate-900 p-5 rounded-[1.8rem] shadow-2xl text-white group-hover:bg-indigo-600 transition-colors duration-500">
                            <HelpCircle size={32} />
                        </div>
                        <div>
                            <h2 className="text-3xl font-black text-slate-900 tracking-tight">Quick FAQs</h2>
                            <p className="text-slate-500 font-bold text-sm uppercase tracking-widest mt-1 opacity-70">Commonly asked questions</p>
                        </div>
                    </div>
                    
                    <div className="relative mb-10 z-10 group/input">
                        <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within/input:text-indigo-600 transition-colors" size={20} />
                        <input 
                            type="text" placeholder="Search keywords..."
                            className="w-full pl-16 pr-6 py-5 bg-slate-50 border-2 border-transparent focus:bg-white focus:border-indigo-600 rounded-2xl outline-none font-bold text-slate-800 transition-all shadow-inner"
                            onChange={(e) => handleFaqSearch(e.target.value)}
                            onFocus={() => setActiveCard('faq')}
                        />
                    </div>
                    
                    {faqResults.length > 0 && (
                        <div className="grid gap-4 relative z-10 animate-in fade-in slide-in-from-bottom-2">
                            {faqResults.map((item, i) => (
                                <div key={i} className="p-6 bg-slate-50/50 rounded-2xl border border-slate-100 hover:border-indigo-300 hover:bg-white transition-all duration-300 group/item">
                                    <p className="font-black text-slate-900 mb-2 flex items-start gap-3">
                                        <span className="bg-indigo-600 text-white px-2 py-0.5 rounded text-[10px] font-black uppercase mt-1">Q</span> 
                                        {item.question}
                                    </p>
                                    <p className="text-slate-600 text-sm font-medium leading-relaxed pl-10 border-l-2 border-slate-200">{item.answer}</p>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {/* FLOATING ACTION BUTTON - Styled to match new theme */}
            <div className="fixed bottom-10 right-10 z-50">
                <button 
                    onClick={handleContactAgent}
                    className="bg-slate-950 text-white p-6 rounded-full shadow-[0_20px_50px_rgba(0,0,0,0.3)] hover:bg-indigo-600 hover:scale-110 active:scale-95 transition-all flex items-center justify-center group relative border border-white/10"
                >
                    <MessageCircle size={32} className="group-hover:rotate-12 transition-transform" />
                    <span className="absolute right-full mr-6 bg-slate-900 text-white text-[10px] font-black uppercase tracking-widest px-5 py-3 rounded-2xl opacity-0 group-hover:opacity-100 transition-all whitespace-nowrap pointer-events-none translate-x-4 group-hover:translate-x-0 shadow-2xl border border-white/5">
                        Connect with Agent
                    </span>
                </button>
            </div>
        </div>
    );
};

export default Home;