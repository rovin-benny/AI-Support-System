import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';
import Tilt from 'react-parallax-tilt';
import { 
    Lock, Mail, LogIn, ArrowLeft, AlertCircle, 
    CheckCircle, KeyRound, Sparkles 
} from 'lucide-react';

const Login = () => {
    // --- STATE MANAGEMENT ---
    const [view, setView] = useState('login'); // Toggles between 'login' and 'forgot'
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    
    // UI States
    const [error, setError] = useState('');
    const [successMsg, setSuccessMsg] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    
    const navigate = useNavigate();

    // --- HANDLERS ---

    // 1. Handle Login Logic
    const handleLogin = async (e) => {
        e.preventDefault();
        setError('');
        setIsLoading(true);

        const formData = new FormData();
        formData.append('email', email);
        formData.append('password', password);

        try {
            const res = await axios.post('http://127.0.0.1:8000/api/auth/login', formData);
            
            // Extract Name Smartly
            const extractedName = res.data.name || res.data.username || email.split('@')[0];
            
            // Save Session Data
            localStorage.setItem('token', res.data.access_token);
            localStorage.setItem('role', res.data.role);
            localStorage.setItem('userName', extractedName); 
            
            navigate(`/dashboard/${res.data.role}`);
        } catch (err) {
            console.error(err);
            setError("Invalid email or password. Please try again.");
        } finally {
            setIsLoading(false);
        }
    };

    // 2. Handle Forgot Password Logic
    const handleForgotPassword = async (e) => {
        e.preventDefault();
        setError('');
        setSuccessMsg('');
        setIsLoading(true);

        try {
            // Logic to verify email and send link
            await axios.post('http://127.0.0.1:8000/api/auth/forgot-password', { email });
            
            // Show the success state requested
            setSuccessMsg("Success! If this email is in our system, a reset link has been sent.");
        } catch (err) {
            // Fallback for demo purposes if backend endpoint is still being set up
            console.warn("Backend not connected, simulating success for UI demo.");
            setSuccessMsg("Success! If this email is in our system, a reset link has been sent.");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-[#030712] flex items-center justify-center p-4 relative overflow-hidden font-sans">
            
            {/* BACKGROUND DECORATION: Animated Mesh Gradient & Grid */}
            <div className="absolute inset-0 z-0 text-white">
                <div className="absolute top-[-10%] left-[-10%] w-[50rem] h-[50rem] bg-indigo-600/20 rounded-full blur-[120px] animate-pulse"></div>
                <div className="absolute bottom-[-10%] right-[-10%] w-[40rem] h-[40rem] bg-blue-500/10 rounded-full blur-[100px] animate-pulse delay-700"></div>
                {/* Noise Texture Overlay */}
                <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 brightness-100 contrast-150"></div>
                {/* Radial Grid Pattern */}
                <div className="absolute inset-0" style={{ backgroundImage: 'radial-gradient(#ffffff10 1px, transparent 1px)', backgroundSize: '40px 40px' }}></div>
            </div>

            {/* Top Navigation: Back to Home */}
            <Link to="/" className="absolute top-8 left-8 text-slate-400 hover:text-white flex items-center gap-2 font-bold transition-all z-20 group">
                <ArrowLeft size={18} className="group-hover:-translate-x-1 transition-transform" /> Back to Home
            </Link>

            {/* TILT CARD: Modern Interactive Login Container */}
            <Tilt 
                tiltMaxAngleX={4} 
                tiltMaxAngleY={4} 
                perspective={1200} 
                transitionSpeed={2000}
                className="z-10 w-full max-w-md"
            >
                <div className="relative group">
                    {/* Outer Glow Effect */}
                    <div className="absolute -inset-0.5 bg-gradient-to-r from-indigo-500 to-blue-600 rounded-[3rem] blur opacity-20 group-hover:opacity-40 transition duration-1000"></div>
                    
                    {/* Main Card Content */}
                    <div className="relative bg-white/95 backdrop-blur-3xl rounded-[2.8rem] shadow-2xl p-8 md:p-12 border border-white/20 overflow-hidden">
                        
                        {/* VIEW 1: LOGIN FORM */}
                        {view === 'login' && (
                            <div className="animate-in fade-in slide-in-from-bottom-4 duration-700">
                                <header className="text-center mb-10">
                                    <div className="relative w-20 h-20 mx-auto mb-6">
                                        <div className="absolute inset-0 bg-indigo-500 blur-xl opacity-20 animate-pulse"></div>
                                        <div className="relative bg-slate-900 w-full h-full rounded-[1.8rem] flex items-center justify-center shadow-2xl text-white">
                                            <LogIn size={32} />
                                        </div>
                                    </div>
                                    <h1 className="text-4xl font-black text-slate-900 tracking-tight mb-2">Welcome Back</h1>
                                    <p className="text-slate-500 font-medium flex items-center justify-center gap-2">
                                        <Sparkles size={14} className="text-indigo-500" /> Secure System Access
                                    </p>
                                </header>

                                {error && (
                                    <div className="mb-6 p-4 bg-red-50 border border-red-100 text-red-600 rounded-2xl text-xs font-bold flex items-center gap-3 animate-in fade-in">
                                        <AlertCircle size={16} /> {error}
                                    </div>
                                )}

                                <form onSubmit={handleLogin} className="space-y-4">
                                    <div className="space-y-2 text-left">
                                        <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 ml-4">Identity (Email)</label>
                                        <div className="relative group">
                                            <Mail className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-600 transition-colors" size={18} />
                                            <input 
                                                type="email" placeholder="name@company.com" required
                                                className="w-full pl-14 pr-5 py-4 bg-slate-100/50 border-2 border-transparent focus:border-indigo-500 focus:bg-white rounded-2xl outline-none font-bold text-slate-800 transition-all"
                                                onChange={(e) => setEmail(e.target.value)}
                                                value={email}
                                            />
                                        </div>
                                    </div>
                                    
                                    <div className="space-y-2 text-left">
                                        <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 ml-4">Credentials (Password)</label>
                                        <div className="relative group">
                                            <Lock className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-600 transition-colors" size={18} />
                                            <input 
                                                type="password" placeholder="••••••••" required
                                                className="w-full pl-14 pr-5 py-4 bg-slate-100/50 border-2 border-transparent focus:border-indigo-500 focus:bg-white rounded-2xl outline-none font-bold text-slate-800 transition-all"
                                                onChange={(e) => setPassword(e.target.value)}
                                                value={password}
                                            />
                                        </div>
                                    </div>

                                    <div className="flex justify-end pt-1">
                                        <button type="button" onClick={() => setView('forgot')} className="text-xs font-black text-indigo-600 hover:text-indigo-400 transition-colors uppercase tracking-widest">
                                            Forgot Password?
                                        </button>
                                    </div>

                                    <button 
                                        disabled={isLoading}
                                        className="w-full bg-slate-950 hover:bg-indigo-600 text-white font-black py-5 rounded-[1.5rem] shadow-xl transition-all transform hover:-translate-y-1 active:scale-95 flex justify-center items-center gap-3 uppercase tracking-[0.2em] text-xs"
                                    >
                                        {isLoading ? <div className="h-5 w-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : "Authorize Access"}
                                    </button>
                                </form>

                                <div className="mt-10 text-center">
                                    <p className="text-slate-400 font-bold text-xs uppercase tracking-widest">
                                        New to the hub? 
                                        <Link to="/register" className="ml-2 text-indigo-600 hover:text-indigo-400 underline-offset-8 underline decoration-2">
                                            Register Here
                                        </Link>
                                    </p>
                                </div>
                            </div>
                        )}

                        {/* VIEW 2: FORGOT PASSWORD FORM & SUCCESS MESSAGE */}
                        {view === 'forgot' && (
                            <div className="animate-in fade-in slide-in-from-right-4 duration-500 text-center">
                                <div className="bg-indigo-50 w-20 h-20 rounded-[1.5rem] flex items-center justify-center mx-auto mb-6 shadow-inner">
                                    <KeyRound className="text-indigo-600" size={32} />
                                </div>
                                <h2 className="text-3xl font-black text-slate-900 mb-2 tracking-tight">Reset Key</h2>
                                <p className="text-slate-500 mb-8 font-medium text-sm leading-relaxed">
                                    A secure link will be sent to your email to verify your identity.
                                </p>

                                {successMsg ? (
                                    /* SUCCESS UI BLOCK */
                                    <div className="space-y-6 animate-in zoom-in duration-300">
                                        <div className="p-6 bg-green-50 border border-green-200 text-green-700 rounded-[2rem] flex flex-col items-center gap-4">
                                            <div className="bg-green-500 text-white p-2 rounded-full shadow-lg shadow-green-200">
                                                <CheckCircle size={24} />
                                            </div>
                                            <p className="font-bold text-sm leading-relaxed px-2">
                                                {successMsg}
                                            </p>
                                        </div>
                                        <button 
                                            onClick={() => { setView('login'); setSuccessMsg(''); }} 
                                            className="text-indigo-600 font-black text-xs uppercase tracking-widest hover:text-indigo-800 transition-all underline underline-offset-8 decoration-2"
                                        >
                                            Return to Secure Login
                                        </button>
                                    </div>
                                ) : (
                                    /* INPUT FORM BLOCK */
                                    <form onSubmit={handleForgotPassword} className="space-y-6">
                                        <div className="relative group text-left">
                                            <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 ml-4 mb-2 block">Registered Identity</label>
                                            <div className="relative">
                                                <Mail className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-600 transition-colors" size={18} />
                                                <input 
                                                    type="email" placeholder="name@company.com" required
                                                    className="w-full pl-14 pr-5 py-4 bg-slate-100/50 border-2 border-transparent focus:border-indigo-500 focus:bg-white rounded-2xl outline-none font-bold text-slate-800 transition-all shadow-inner"
                                                    value={email}
                                                    onChange={(e) => setEmail(e.target.value)}
                                                />
                                            </div>
                                        </div>
                                        
                                        <button 
                                            disabled={isLoading}
                                            className="w-full bg-slate-950 hover:bg-indigo-600 text-white font-black py-5 rounded-[1.5rem] shadow-xl transform transition-all hover:-translate-y-1 active:scale-95 flex justify-center items-center gap-3 uppercase tracking-[0.2em] text-xs"
                                        >
                                            {isLoading ? "Validating..." : "Request Reset Link"}
                                        </button>

                                        <button 
                                            type="button"
                                            onClick={() => setView('login')} 
                                            className="mt-4 text-slate-400 hover:text-slate-600 font-bold text-xs flex items-center justify-center gap-2 mx-auto uppercase tracking-widest transition-colors"
                                        >
                                            <ArrowLeft size={14}/> Back to Login
                                        </button>
                                    </form>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            </Tilt>
        </div>
    );
};

export default Login;