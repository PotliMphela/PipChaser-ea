
import React from 'react';
import { Link } from 'react-router-dom';
import { Bot, ShieldCheck, Zap, ArrowRight, TrendingUp, Globe, BarChart3, Lock } from 'lucide-react';

const LandingPage: React.FC = () => {
  return (
    <div className="bg-white min-h-screen flex flex-col">
      <nav className="border-b px-8 py-4 flex items-center justify-between sticky top-0 bg-white/80 backdrop-blur-md z-50">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 bg-indigo-600 rounded-lg flex items-center justify-center text-white shadow-lg shadow-indigo-200">
            <TrendingUp size={24} />
          </div>
          <span className="text-2xl font-black tracking-tight text-slate-900 italic">PIPCHASER<span className="text-indigo-600">EA</span></span>
        </div>
        <div className="flex items-center gap-4">
          <Link to="/login" className="px-5 py-2 text-slate-600 font-semibold hover:text-indigo-600 transition-colors">Login</Link>
          <Link to="/register" className="px-5 py-2 bg-indigo-600 text-white font-bold rounded-lg hover:bg-indigo-700 shadow-md shadow-indigo-200 transition-all">Become a Hoster</Link>
        </div>
      </nav>

      <main className="flex-1">
        {/* Hero Section */}
        <section className="px-8 py-24 bg-slate-50 border-b overflow-hidden relative">
          <div className="max-w-7xl mx-auto flex flex-col lg:flex-row items-center gap-16">
            <div className="flex-1 space-y-8 z-10 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-indigo-100 text-indigo-700 rounded-full text-sm font-bold tracking-wide uppercase">
                <Zap size={14} /> Automate Your Success
              </div>
              <h1 className="text-5xl md:text-7xl font-extrabold text-slate-900 leading-tight tracking-tight">
                Master the Markets with <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-blue-500">Pro-Level</span> EAs
              </h1>
              <p className="text-xl text-slate-600 max-w-2xl leading-relaxed mx-auto lg:mx-0">
                Connect your MetaTrader 4 & 5 accounts to our powerful cloud infrastructure. Manage licenses, robots, and execution commands from one centralized web command center.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 pt-4 justify-center lg:justify-start">
                <Link to="/register" className="px-8 py-4 bg-slate-900 text-white text-lg font-bold rounded-xl flex items-center justify-center gap-3 hover:bg-slate-800 transition-all group shadow-xl shadow-slate-200">
                  Start Hosting Now <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
                </Link>
                <Link to="/login" className="px-8 py-4 bg-white border-2 border-slate-200 text-slate-700 text-lg font-bold rounded-xl hover:bg-slate-50 hover:border-slate-300 transition-all flex items-center justify-center">
                  Login to Console
                </Link>
              </div>
              
              <div className="flex items-center gap-8 pt-8 justify-center lg:justify-start border-t border-slate-200">
                <div className="flex flex-col">
                  <span className="text-2xl font-bold text-slate-900">99.9%</span>
                  <span className="text-sm text-slate-500 font-medium">Uptime</span>
                </div>
                <div className="w-px h-8 bg-slate-200"></div>
                <div className="flex flex-col">
                  <span className="text-2xl font-bold text-slate-900">MT4/MT5</span>
                  <span className="text-sm text-slate-500 font-medium">Ready</span>
                </div>
                <div className="w-px h-8 bg-slate-200"></div>
                <div className="flex flex-col">
                  <span className="text-2xl font-bold text-slate-900">Secure</span>
                  <span className="text-sm text-slate-500 font-medium">License API</span>
                </div>
              </div>
            </div>
            
            <div className="flex-1 relative w-full">
              <div className="bg-indigo-600/10 absolute -inset-10 rounded-full blur-3xl opacity-50"></div>
              <div className="relative group">
                {/* Professional Market Visual */}
                <div className="absolute -inset-1 bg-gradient-to-r from-indigo-600 to-blue-500 rounded-3xl blur opacity-20 group-hover:opacity-40 transition duration-1000"></div>
                <img 
                  src="https://images.unsplash.com/photo-1611974717482-482297c03c80?q=80&w=2070&auto=format&fit=crop" 
                  alt="High Tech Trading Market Analysis" 
                  className="rounded-3xl shadow-2xl relative border-4 border-white object-cover w-full h-[450px] md:h-[550px]"
                />
                
                {/* Floating Elements for "Tech" feel */}
                <div className="absolute top-8 -right-8 bg-white p-4 rounded-2xl shadow-xl border border-slate-100 hidden md:block animate-bounce-slow">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center">
                      <BarChart3 size={20} />
                    </div>
                    <div>
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Live NAS100</p>
                      <p className="text-sm font-bold text-slate-900">+1.24% Profits</p>
                    </div>
                  </div>
                </div>
                
                <div className="absolute -bottom-8 -left-8 bg-indigo-900 p-5 rounded-2xl shadow-2xl border border-indigo-800 hidden md:block animate-float">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-indigo-500/20 text-indigo-300 rounded-xl flex items-center justify-center">
                      <Lock size={24} />
                    </div>
                    <div>
                      <p className="text-[10px] font-bold text-indigo-300 uppercase tracking-widest">Security System</p>
                      <p className="text-sm font-bold text-white">License Protected</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section className="px-8 py-32 bg-white">
          <div className="max-w-7xl mx-auto">
            <div className="text-center max-w-3xl mx-auto mb-20 space-y-4">
              <h2 className="text-4xl font-bold text-slate-900">Everything you need to scale your EA business</h2>
              <p className="text-lg text-slate-600">Powerful tools designed for expert advisors, from secure license generation to real-time MetaTrader connectors.</p>
            </div>
            <div className="grid md:grid-cols-3 gap-12">
              <FeatureCard 
                icon={<ShieldCheck className="text-indigo-600" size={32} />}
                title="Secure Licensing"
                description="Protect your Intellectual Property. Our encrypted license keys ensure only authorized clients can use your scripts."
              />
              <FeatureCard 
                icon={<Bot className="text-indigo-600" size={32} />}
                title="Robot Marketplace"
                description="Upload and manage multiple robots. Monitor NAS100, US30, and Gold trading bots from a single profile."
              />
              <FeatureCard 
                icon={<Zap className="text-indigo-600" size={32} />}
                title="Direct Connector"
                description="Real-time communication between our web dashboard and your MT4/MT5 terminals with millisecond latency."
              />
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-slate-900 text-slate-400 py-16 px-8 border-t border-slate-800">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row justify-between items-start gap-12 mb-12">
            <div className="space-y-6">
              <div className="flex items-center gap-2">
                <TrendingUp size={28} className="text-white" />
                <span className="text-2xl font-bold text-white tracking-tight">PIPCHASER EA</span>
              </div>
              <p className="max-w-xs text-sm leading-relaxed text-slate-500">
                The world's leading management platform for algorithmic traders and EA hosters. Built for security, speed, and scale.
              </p>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-12">
              <div className="space-y-4">
                <h4 className="text-white font-bold uppercase text-xs tracking-widest">Platform</h4>
                <ul className="space-y-2 text-sm">
                  <li><a href="#" className="hover:text-white transition-colors">How it works</a></li>
                  <li><a href="#" className="hover:text-white transition-colors">Pricing</a></li>
                  <li><a href="#" className="hover:text-white transition-colors">Connectors</a></li>
                </ul>
              </div>
              <div className="space-y-4">
                <h4 className="text-white font-bold uppercase text-xs tracking-widest">Support</h4>
                <ul className="space-y-2 text-sm">
                  <li><a href="#" className="hover:text-white transition-colors">Documentation</a></li>
                  <li><a href="#" className="hover:text-white transition-colors">API Reference</a></li>
                  <li><a href="#" className="hover:text-white transition-colors">Contact Us</a></li>
                </ul>
              </div>
              <div className="space-y-4">
                <h4 className="text-white font-bold uppercase text-xs tracking-widest">Legal</h4>
                <ul className="space-y-2 text-sm">
                  <li><a href="#" className="hover:text-white transition-colors">Terms of Service</a></li>
                  <li><a href="#" className="hover:text-white transition-colors">Privacy Policy</a></li>
                </ul>
              </div>
            </div>
          </div>
          <div className="pt-8 border-t border-slate-800 flex flex-col md:flex-row justify-between items-center gap-4 text-xs text-slate-600">
            <p>© 2024 PIPCHASER EA LTD. All rights reserved.</p>
            <div className="flex gap-6">
              <Globe size={16} />
              <span>International Support</span>
            </div>
          </div>
        </div>
      </footer>
      
      <style>{`
        @keyframes float {
          0% { transform: translateY(0px); }
          50% { transform: translateY(-10px); }
          100% { transform: translateY(0px); }
        }
        @keyframes bounce-slow {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-5px); }
        }
        .animate-float { animation: float 6s ease-in-out infinite; }
        .animate-bounce-slow { animation: bounce-slow 4s ease-in-out infinite; }
      `}</style>
    </div>
  );
};

const FeatureCard: React.FC<{ icon: React.ReactNode; title: string; description: string }> = ({ icon, title, description }) => (
  <div className="p-10 rounded-3xl bg-white border border-slate-100 hover:border-indigo-100 hover:shadow-2xl hover:shadow-indigo-50/50 transition-all group relative overflow-hidden">
    <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-50 rounded-bl-full -mr-12 -mt-12 group-hover:scale-150 transition-transform duration-500 opacity-50"></div>
    <div className="w-16 h-16 bg-slate-50 rounded-2xl flex items-center justify-center mb-8 group-hover:scale-110 group-hover:bg-indigo-600 group-hover:text-white transition-all duration-300">
      {icon}
    </div>
    <h3 className="text-2xl font-bold text-slate-900 mb-4">{title}</h3>
    <p className="text-slate-600 leading-relaxed">{description}</p>
  </div>
);

export default LandingPage;
