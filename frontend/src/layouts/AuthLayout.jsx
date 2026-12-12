import React from 'react';
import { Activity, ShieldCheck, HeartPulse, Sparkles } from 'lucide-react';

const AuthLayout = ({ children }) => {
  return (
    <div className="min-h-screen w-full flex flex-col lg:flex-row bg-slate-50 overflow-x-hidden">
      {/* Left Side - Healthcare Blue Gradient */}
      <div className="lg:w-1/2 auth-gradient text-white p-8 lg:p-16 flex flex-col justify-between relative overflow-hidden min-h-[400px] lg:min-h-screen">
        {/* Decorative Ambient Glowing Orbs */}
        <div className="absolute -top-24 -left-24 w-96 h-96 bg-blue-400/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -right-24 w-96 h-96 bg-emerald-400/10 rounded-full blur-3xl pointer-events-none" />

        {/* Top Header / Branding */}
        <div className="relative z-10">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center shadow-glow">
              <HeartPulse className="w-7 h-7 text-sky-300 animate-pulse" />
            </div>
            <div>
              <span className="text-2xl font-bold tracking-tight text-white flex items-center gap-1.5">
                DiaCare <span className="text-sky-300 font-extrabold">AI</span>
              </span>
              <span className="block text-xs text-sky-200 tracking-wider font-medium uppercase">
                Precision Diabetes Care
              </span>
            </div>
          </div>
        </div>

        {/* Hero Section Banner */}
        <div className="relative z-10 my-12 lg:my-auto max-w-xl">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/15 text-sky-200 text-xs font-semibold mb-6">
            <Sparkles className="w-4 h-4 text-amber-300" />
            <span>Next-Gen AI Healthcare Platform</span>
          </div>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold leading-tight text-white tracking-tight mb-6">
            Track sugar, meds, meals and mood in one calm dashboard.
          </h1>

          <p className="text-sky-100/90 text-base sm:text-lg leading-relaxed font-light mb-8">
            Empowering your daily routine with intelligent glucose monitoring, personalized nutrition insights, and real-time medical tracking tailored specifically to your body.
          </p>

          {/* Healthcare Feature Badges */}
          <div className="grid grid-cols-2 gap-4 pt-4 border-t border-white/10">
            <div className="flex items-center gap-3 bg-white/5 backdrop-blur-sm p-3.5 rounded-xl border border-white/10">
              <div className="p-2 rounded-lg bg-sky-500/20 text-sky-300">
                <Activity className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs text-sky-200 font-medium">Glucose Precision</p>
                <p className="text-sm font-bold text-white">99.4% Accuracy</p>
              </div>
            </div>

            <div className="flex items-center gap-3 bg-white/5 backdrop-blur-sm p-3.5 rounded-xl border border-white/10">
              <div className="p-2 rounded-lg bg-emerald-500/20 text-emerald-300">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs text-sky-200 font-medium">Data Privacy</p>
                <p className="text-sm font-bold text-white">HIPAA Compliant</p>
              </div>
            </div>
          </div>
        </div>

        {/* Footer info */}
        <div className="relative z-10 text-xs text-sky-200/70 pt-6">
          © 2026 DiaCare AI Platform Inc. All rights reserved.
        </div>
      </div>

      {/* Right Side - Form Card Container */}
      <div className="lg:w-1/2 flex items-center justify-center p-6 sm:p-12 lg:p-16 bg-slate-50">
        <div className="w-full max-w-md">
          {children}
        </div>
      </div>
    </div>
  );
};

export default AuthLayout;
