import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Eye, EyeOff, Check, X, Cpu, ArrowRight, Mail, Lock, User, UserCircle, ShieldCheck, Laptop, Camera, Headphones } from 'lucide-react';
import { GoogleLogin } from '@react-oauth/google';
import toast, { Toaster } from 'react-hot-toast';
import axios from 'axios';

const Auth = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [isError, setIsError] = useState(false);
  
  const [showForgotModal, setShowForgotModal] = useState(false);
  const [resetStep, setResetStep] = useState(1);
  const [resetData, setResetData] = useState({ email: '', otp: '', newPassword: '' });

  const [formData, setFormData] = useState({
    full_name: '', email: '', password: '', role: 'customer'
  });

  const [passwordCriteria, setPasswordCriteria] = useState({
    length: false, upper: false, special: false
  });

  useEffect(() => {
    const { password } = formData;
    setPasswordCriteria({
      length: password.length >= 8 && password.length <= 20,
      upper: /[A-Z]/.test(password),
      special: /[!@#$%^&*]/.test(password)
    });
  }, [formData.password]);

  const toastStyle = {
    style: { background: 'rgba(255, 255, 255, 0.9)', color: '#1e293b', backdropFilter: 'blur(10px)', borderRadius: '1rem', border: '1px solid rgba(0,0,0,0.05)' }
  };

  const handleGoogleSuccess = async (credentialResponse) => {
    try {
      const { data } = await axios.post('http://localhost:5000/api/auth/google-login', {
        idToken: credentialResponse.credential,
        role: formData.role
      });
      localStorage.setItem('token', data.token);
      toast.success("Welcome back to Rentify!", toastStyle);
    } catch (err) {
      toast.error("Google authentication failed", toastStyle);
    }
  };

  const handleRequestOTP = async () => {
    try {
      await axios.post('http://localhost:5000/api/auth/forgot-password', { email: resetData.email });
      toast.success("Verification code sent!", toastStyle);
      setResetStep(2);
    } catch (err) {
      toast.error(err.response?.data?.message || "User not found", toastStyle);
    }
  };

  const handleResetPassword = async () => {
    try {
      await axios.post('http://localhost:5000/api/auth/reset-password', resetData);
      toast.success("Success! Please log in.", toastStyle);
      setShowForgotModal(false);
      setResetStep(1);
    } catch (err) {
      toast.error("Invalid code or password", toastStyle);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsError(false);
    setLoading(true);
    const endpoint = isLogin ? '/api/auth/login' : '/api/auth/register';
    try {
      const { data } = await axios.post(`http://localhost:5000${endpoint}`, formData);
      toast.success(data.message, { ...toastStyle, icon: '🛡️' });
      if (isLogin) localStorage.setItem('token', data.token);
      else setIsLogin(true);
    } catch (err) {
      setIsError(true);
      toast.error(err.response?.data?.message || "Check your details", toastStyle);
    } finally { setLoading(false); }
  };

  return (
    <div className="relative min-h-screen w-full flex items-center justify-center bg-[#f0f2f5] overflow-hidden font-sans p-4">
      <Toaster position="top-center" />

      {/* --- PREMIUM SHADED BACKGROUND ORBS --- */}
      <div className="absolute inset-0 z-0 overflow-hidden">
        <div className="absolute top-[-10%] left-[-5%] w-[40%] h-[40%] bg-indigo-200/50 blur-[120px] rounded-full" />
        <div className="absolute bottom-[-10%] right-[-5%] w-[40%] h-[40%] bg-blue-200/50 blur-[120px] rounded-full" />
        <div className="absolute top-[20%] right-[10%] w-[30%] h-[30%] bg-purple-100/40 blur-[100px] rounded-full" />
      </div>

      {/* --- MAIN CENTERED FLOATING CARD --- */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative z-10 w-full max-w-[1000px] bg-white rounded-[2.5rem] shadow-[0_32px_64px_-16px_rgba(0,0,0,0.1)] flex flex-col md:flex-row overflow-hidden border border-white"
      >
        
        {/* LEFT SIDE: Visual Content & Branding */}
        <div className="w-full md:w-[45%] bg-indigo-600 relative flex flex-col items-center justify-center p-10 text-white overflow-hidden">
          {/* Internal Orbs for Left side depth */}
          <div className="absolute top-[-20%] left-[-20%] w-64 h-64 bg-white/10 rounded-full blur-3xl" />
          
          <div className="relative z-10 text-center">
            <motion.div 
                whileHover={{ scale: 1.05 }}
                className="inline-flex p-4 bg-white/20 rounded-[2rem] backdrop-blur-xl mb-6 border border-white/30"
            >
                <Cpu size={40} strokeWidth={1.5} />
            </motion.div>
            <h1 className="text-4xl font-extrabold tracking-tight mb-3">Rentify.</h1>
            <p className="text-indigo-100 text-sm font-medium opacity-80 leading-relaxed mb-10 max-w-[240px] mx-auto">
                Elite digital assets for professionals. Join the logistics ecosystem.
            </p>

            {/* Feature Icons */}
            <div className="flex justify-around gap-4 opacity-70">
                <div className="flex flex-col items-center gap-1"><Laptop size={20}/><span className="text-[10px] uppercase font-bold tracking-widest">Tech</span></div>
                <div className="flex flex-col items-center gap-1"><Camera size={20}/><span className="text-[10px] uppercase font-bold tracking-widest">Video</span></div>
                <div className="flex flex-col items-center gap-1"><Headphones size={20}/><span className="text-[10px] uppercase font-bold tracking-widest">Audio</span></div>
            </div>
          </div>
        </div>

        {/* RIGHT SIDE: The Form */}
        <div className="w-full md:w-[55%] p-10 md:p-14 bg-white">
          <motion.div 
              animate={isError ? { x: [-8, 8, -8, 8, 0] } : {}}
              transition={{ duration: 0.4 }}
          >
            <div className="mb-8">
              <h2 className="text-3xl font-bold text-slate-900">{isLogin ? 'Sign In' : 'Sign Up'}</h2>
              <p className="text-slate-400 mt-2 text-sm font-medium">{isLogin ? 'Welcome back, professional.' : 'Fill in the details below.'}</p>
            </div>

            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              {!isLogin && (
                <div className="flex bg-slate-100 p-1 rounded-xl mb-4">
                  {['customer', 'vendor'].map((role) => (
                    <button
                      key={role}
                      type="button"
                      onClick={() => setFormData({...formData, role})}
                      className={`flex-1 py-2 rounded-lg text-[10px] font-bold transition-all uppercase tracking-widest ${formData.role === role ? 'bg-white shadow-sm text-indigo-600' : 'text-slate-400'}`}
                    >
                      {role === 'customer' ? 'Renter' : 'Vendor'}
                    </button>
                  ))}
                </div>
              )}

              <div className="space-y-3">
                {!isLogin && (
                  <div className="relative group">
                      <User className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-600" size={18} />
                      <input name="full_name" placeholder="Full Name" onChange={(e) => setFormData({...formData, full_name: e.target.value})} className="w-full bg-slate-50 border border-slate-100 p-3.5 pl-11 rounded-xl outline-none focus:border-indigo-500/30 focus:bg-white transition-all shadow-sm text-sm" />
                  </div>
                )}

                <div className="relative group">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-600" size={18} />
                  <input name="email" type="email" placeholder="Email Address" onChange={(e) => setFormData({...formData, email: e.target.value})} className="w-full bg-slate-50 border border-slate-100 p-3.5 pl-11 rounded-xl outline-none focus:border-indigo-500/30 focus:bg-white transition-all shadow-sm text-sm" />
                </div>

                <div className="relative group">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-600" size={18} />
                  <input name="password" type={showPassword ? "text" : "password"} placeholder="Password" onChange={(e) => setFormData({...formData, password: e.target.value})} className="w-full bg-slate-50 border border-slate-100 p-3.5 pl-11 rounded-xl outline-none focus:border-indigo-500/30 focus:bg-white transition-all shadow-sm text-sm" />
                  <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400">{showPassword ? <EyeOff size={16} /> : <Eye size={16} />}</button>
                </div>
              </div>

              {isLogin && (
                <div className="text-right">
                  <button type="button" onClick={() => setShowForgotModal(true)} className="text-[11px] font-bold text-indigo-600 hover:underline">Forgot Password?</button>
                </div>
              )}

              <button disabled={loading} className="w-full py-3.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl transition-all shadow-lg shadow-indigo-100 flex items-center justify-center gap-2 active:scale-[0.98] mt-6 text-sm">
                {loading ? "Processing..." : (isLogin ? "LOG IN" : "CREATE ACCOUNT")} <ArrowRight size={16} />
              </button>
            </form>

            <div className="flex items-center my-6">
              <div className="flex-1 h-[1px] bg-slate-100"></div>
              <span className="px-4 text-[9px] text-slate-400 font-bold uppercase tracking-[0.2em]">Social login</span>
              <div className="flex-1 h-[1px] bg-slate-100"></div>
            </div>

            <div className="flex justify-center mb-6">
              <GoogleLogin onSuccess={handleGoogleSuccess} onError={() => toast.error("Failed")} theme="outline" shape="pill" />
            </div>

            <footer className="text-center text-xs">
              <span className="text-slate-400 font-medium">{isLogin ? "New here?" : "Joined already?"}</span>
              <button onClick={() => setIsLogin(!isLogin)} className="ml-2 text-indigo-600 font-bold hover:underline">{isLogin ? "Sign Up" : "Log In"}</button>
            </footer>
          </motion.div>
        </div>
      </motion.div>

      {/* --- PASSWORD RESET MODAL --- */}
      <AnimatePresence>
        {showForgotModal && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xl">
            <motion.div initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} className="bg-white p-10 rounded-[2.5rem] max-w-sm w-full shadow-2xl border border-slate-100">
              <h2 className="text-2xl font-bold text-slate-900 mb-2">Recovery</h2>
              <p className="text-sm text-slate-500 mb-8">Enter your email for the OTP code.</p>
              <div className="space-y-4">
                {resetStep === 1 ? (
                  <input placeholder="Email" onChange={(e) => setResetData({...resetData, email: e.target.value})} className="w-full bg-slate-50 border border-slate-200 p-4 rounded-2xl outline-none" />
                ) : (
                  <>
                    <input placeholder="OTP Code" maxLength={6} onChange={(e) => setResetData({...resetData, otp: e.target.value})} className="w-full bg-slate-50 border border-slate-200 p-4 rounded-2xl outline-none text-center font-bold tracking-widest" />
                    <input type="password" placeholder="New Password" onChange={(e) => setResetData({...resetData, newPassword: e.target.value})} className="w-full bg-slate-50 border border-slate-200 p-4 rounded-2xl outline-none" />
                  </>
                )}
              </div>
              <div className="flex flex-col gap-4 mt-8">
                <button onClick={resetStep === 1 ? handleRequestOTP : handleResetPassword} className="w-full bg-indigo-600 py-4 rounded-2xl text-white font-bold">
                  {resetStep === 1 ? "Get OTP" : "Update"}
                </button>
                <button onClick={() => { setShowForgotModal(false); setResetStep(1); }} className="text-sm font-bold text-slate-400">Cancel</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Auth;