import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';
import Tilt from 'react-parallax-tilt';
import { User, Mail, Lock, UserPlus, ArrowLeft, Sparkles, CheckCircle2 } from 'lucide-react';

const Register = () => {
    const [formData, setFormData] = useState({ name: '', email: '', password: '' });
    const [isLoading, setIsLoading] = useState(false);
    const [isSuccess, setIsSuccess] = useState(false);
    const navigate = useNavigate();

    const handleRegister = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        const data = new FormData();
        data.append('name', formData.name);
        data.append('email', formData.email);
        data.append('password', formData.password);

        try {
            await axios.post('http://127.0.0.1:8000/api/auth/register/customer', data);
            setIsSuccess(true);
            setTimeout(() => navigate('/login'), 2000);
        } catch (err) {
            alert(err.response?.data?.detail || "Registration failed");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="h-screen bg-[#030712] flex items-center justify-center p-4 relative overflow-hidden font-sans">
            
            {/* Background Decoration */}
            <div className="absolute inset-0 z-0">
                <div className="absolute top-[-10%] right-[-10%] w-[45rem] h-[45rem] bg-blue-600/20 rounded-full blur-[120px] animate-pulse"></div>
                <div className="absolute bottom-[-10%] left-[-10%] w-[35rem] h-[35rem] bg-indigo-500/10 rounded-full blur-[100px] animate-pulse delay-700"></div>
                <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 brightness-100 contrast-150"></div>
            </div>

            <Link to="/" className="absolute top-8 left-8 text-slate-400 hover:text-white flex items-center gap-2 text-sm font-bold transition-all z-20 group">
                <ArrowLeft size={18} className="group-hover:-translate-x-1 transition-transform" /> Back to Home
            </Link>

            {/* Balanced Size: max-w-[450px] for a professional "Island" look */}
            <Tilt tiltMaxAngleX={3} tiltMaxAngleY={3} perspective={1000} className="z-10 w-full max-w-[450px]">
                <div className="relative group">
                    <div className="absolute -inset-0.5 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-[2.8rem] blur opacity-25 group-hover:opacity-40 transition duration-1000"></div>
                    
                    <div className="relative bg-white/95 backdrop-blur-3xl rounded-[2.8rem] shadow-2xl p-8 md:p-10 border border-white/20 overflow-hidden">
                        
                        {!isSuccess ? (
                            <div className="animate-in fade-in slide-in-from-bottom-3 duration-700">
                                <header className="text-center mb-8">
                                    <div className="relative w-16 h-16 mx-auto mb-4">
                                        <div className="absolute inset-0 bg-blue-500 blur-xl opacity-20 animate-pulse"></div>
                                        <div className="relative bg-slate-900 w-full h-full rounded-2xl flex items-center justify-center shadow-xl text-white">
                                            <UserPlus size={28} />
                                        </div>
                                    </div>
                                    <h1 className="text-3xl font-black text-slate-900 tracking-tight mb-1">Join Us</h1>
                                    <p className="text-sm text-slate-500 font-medium flex items-center justify-center gap-1">
                                        <Sparkles size={14} className="text-blue-500" /> Create Support Account
                                    </p>
                                </header>

                                <form onSubmit={handleRegister} className="space-y-4">
                                    <div className="space-y-1.5 text-left">
                                        <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-4">Full Name</label>
                                        <div className="relative">
                                            <User className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                                            <input 
                                                type="text" placeholder="John Doe" required
                                                className="w-full pl-12 pr-5 py-4 bg-slate-100/50 border-2 border-transparent focus:border-blue-500 focus:bg-white rounded-2xl outline-none text-sm font-bold text-slate-800 transition-all shadow-sm"
                                                onChange={(e) => setFormData({...formData, name: e.target.value})}
                                            />
                                        </div>
                                    </div>

                                    <div className="space-y-1.5 text-left">
                                        <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-4">Email Address</label>
                                        <div className="relative">
                                            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                                            <input 
                                                type="email" placeholder="name@email.com" required
                                                className="w-full pl-12 pr-5 py-4 bg-slate-100/50 border-2 border-transparent focus:border-blue-500 focus:bg-white rounded-2xl outline-none text-sm font-bold text-slate-800 transition-all shadow-sm"
                                                onChange={(e) => setFormData({...formData, email: e.target.value})}
                                            />
                                        </div>
                                    </div>
                                    
                                    <div className="space-y-1.5 text-left">
                                        <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-4">Set Password</label>
                                        <div className="relative">
                                            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                                            <input 
                                                type="password" placeholder="••••••••" required
                                                className="w-full pl-12 pr-5 py-4 bg-slate-100/50 border-2 border-transparent focus:border-blue-500 focus:bg-white rounded-2xl outline-none text-sm font-bold text-slate-800 transition-all shadow-sm"
                                                onChange={(e) => setFormData({...formData, password: e.target.value})}
                                            />
                                        </div>
                                    </div>

                                    <button 
                                        disabled={isLoading}
                                        className="w-full bg-slate-950 hover:bg-blue-600 text-white font-black py-4.5 rounded-2xl shadow-xl transition-all transform hover:-translate-y-1 active:scale-95 flex justify-center items-center gap-2 uppercase tracking-widest text-xs mt-4 h-[56px]"
                                    >
                                        {isLoading ? <div className="h-5 w-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : "Create Account"}
                                    </button>
                                </form>

                                <div className="mt-8 text-center">
                                    <p className="text-slate-400 font-bold text-[10px] uppercase tracking-widest">
                                        Member already? 
                                        <Link to="/login" className="ml-2 text-blue-600 hover:text-blue-400 underline-offset-8 underline font-black">
                                            Sign In
                                        </Link>
                                    </p>
                                </div>
                            </div>
                        ) : (
                            <div className="animate-in zoom-in duration-500 text-center py-10">
                                <div className="bg-green-50 w-24 h-24 rounded-[2rem] flex items-center justify-center mx-auto mb-6 shadow-inner">
                                    <CheckCircle2 className="text-green-500" size={48} />
                                </div>
                                <h2 className="text-3xl font-black text-slate-900 mb-2 tracking-tight">Success!</h2>
                                <p className="text-sm text-slate-500 font-medium">Account created. Redirecting to login...</p>
                            </div>
                        )}
                    </div>
                </div>
            </Tilt>
        </div>
    );
};

export default Register;