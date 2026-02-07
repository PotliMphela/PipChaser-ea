
import React, { useState, useEffect } from 'react';
import { HashRouter, Routes, Route, Navigate, Link } from 'react-router-dom';
import { User, UserRole, HosterStatus } from './types';
import { auth, db } from './firebase';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { doc, getDoc, onSnapshot, collection, setDoc } from 'firebase/firestore';
import LandingPage from './views/LandingPage';
import Login from './views/Login';
import Register from './views/Register';
import AdminDashboard from './views/AdminDashboard';
import HosterDashboard from './views/HosterDashboard';
import { LogOut, LayoutDashboard, Users, UserCheck, Bot, Key, Settings, UserCircle, FileCode, AlertTriangle, RefreshCw, ShieldCheck, Home, ExternalLink } from 'lucide-react';

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<{ message: string; code?: string } | null>(null);
  const [dbData, setDbData] = useState<{users: any[], robots: any[], licenses: any[]}>({users: [], robots: [], licenses: []});

  useEffect(() => {
    const unsubAuth = onAuthStateChanged(auth, async (fbUser) => {
      setError(null);
      if (fbUser) {
        try {
          const userDoc = await getDoc(doc(db, 'users', fbUser.uid));
          if (userDoc.exists()) {
            setUser({ id: fbUser.uid, ...userDoc.data() } as User);
          } else {
            if (fbUser.email === 'potlakomphela160@gmail.com') {
              const adminData = {
                id: fbUser.uid,
                name: 'Super Admin',
                email: fbUser.email,
                role: UserRole.ADMIN,
                status: HosterStatus.APPROVED
              };
              await setDoc(doc(db, 'users', fbUser.uid), adminData);
              setUser(adminData as User);
            }
          }
        } catch (err: any) {
          console.error("Auth user fetch error:", err);
          if (err.code === 'permission-denied') {
            setError({ 
              code: 'permission-denied', 
              message: "Firestore Security Rules are blocking access. Please update your rules in the Firebase Console." 
            });
          }
        }
      } else {
        setUser(null);
      }
      setLoading(false);
    });

    return () => unsubAuth();
  }, []);

  useEffect(() => {
    if (!user) {
      setDbData({ users: [], robots: [], licenses: [] });
      return;
    }

    const unsubUsers = onSnapshot(collection(db, 'users'), 
      (s) => {
        setDbData(prev => ({ ...prev, users: s.docs.map(d => ({id: d.id, ...d.data()})) }));
      },
      (err) => {
        console.error("Firestore users error:", err);
      }
    );

    const unsubRobots = onSnapshot(collection(db, 'robots'), 
      (s) => {
        setDbData(prev => ({ ...prev, robots: s.docs.map(d => ({id: d.id, ...d.data()})) }));
      },
      (err) => console.error("Firestore robots error:", err)
    );

    const unsubLicenses = onSnapshot(collection(db, 'licenses'), 
      (s) => {
        setDbData(prev => ({ ...prev, licenses: s.docs.map(d => ({id: d.id, ...d.data()})) }));
      },
      (err) => console.error("Firestore licenses error:", err)
    );

    return () => {
      unsubUsers();
      unsubRobots();
      unsubLicenses();
    };
  }, [user]);

  const handleLogout = async () => {
    await signOut(auth);
    setUser(null);
    setError(null);
  };

  const handleUpdateDb = async (newData: {users: any[], robots: any[], licenses: any[]}) => {
    try {
      for (const u of newData.users) {
        await setDoc(doc(db, 'users', u.id), u, { merge: true });
      }
      for (const r of newData.robots) {
        await setDoc(doc(db, 'robots', r.id), r, { merge: true });
      }
      for (const l of newData.licenses) {
        await setDoc(doc(db, 'licenses', l.id), l, { merge: true });
      }
    } catch (err: any) {
      console.error("Error updating firestore:", err);
      alert("Database error: " + err.message);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 gap-4">
        <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-slate-600 font-medium">Connecting to PIPCHASER...</p>
      </div>
    );
  }

  if (error && error.code === 'permission-denied') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 p-6">
        <div className="max-w-2xl w-full bg-white rounded-3xl shadow-xl p-8 border border-amber-100">
          <div className="flex items-center gap-4 mb-6">
            <div className="w-16 h-16 bg-amber-50 text-amber-500 rounded-2xl flex items-center justify-center">
              <ShieldCheck size={32} />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-slate-900">Configure Security Rules</h1>
              <p className="text-slate-500">Firestore is blocking the request due to missing permissions.</p>
            </div>
          </div>
          
          <div className="bg-slate-900 rounded-xl p-6 mb-8 overflow-hidden">
            <p className="text-indigo-400 font-mono text-sm mb-4">// Copy this to Firebase Console > Firestore > Rules</p>
            <pre className="text-slate-300 font-mono text-xs leading-relaxed overflow-x-auto">
{`rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if request.auth != null;
    }
  }
}`}
            </pre>
          </div>

          <div className="space-y-4">
            <button 
              onClick={() => window.open('https://console.firebase.google.com/project/_/firestore/rules', '_blank')}
              className="w-full py-4 bg-indigo-600 text-white font-bold rounded-xl flex items-center justify-center gap-2 hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100"
            >
              Open Firebase Console <ExternalLink size={18} />
            </button>
            <button 
              onClick={handleLogout}
              className="w-full py-4 bg-white border-2 border-slate-200 text-slate-600 font-bold rounded-xl hover:bg-slate-50 transition-all"
            >
              Back to Login
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <HashRouter>
      <div className="min-h-screen">
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={user ? <Navigate to={user.role === UserRole.ADMIN ? "/admin" : "/hoster"} /> : <Login />} />
          <Route path="/register" element={user ? <Navigate to="/hoster" /> : <Register db={dbData} updateDb={handleUpdateDb} onRegister={(u) => setUser(u)} />} />
          
          <Route 
            path="/admin/*" 
            element={
              user?.role === UserRole.ADMIN ? (
                <AdminLayout user={user} onLogout={handleLogout}>
                  <AdminDashboard db={dbData} updateDb={handleUpdateDb} />
                </AdminLayout>
              ) : <Navigate to="/login" />
            } 
          />

          <Route 
            path="/hoster/*" 
            element={
              user?.role === UserRole.HOSTER ? (
                user.status === HosterStatus.APPROVED ? (
                  <HosterLayout user={user} onLogout={handleLogout}>
                    <HosterDashboard user={user} db={dbData} updateDb={handleUpdateDb} />
                  </HosterLayout>
                ) : (
                  <div className="flex items-center justify-center min-h-screen flex-col p-4 text-center">
                    <h1 className="text-3xl font-bold text-slate-800 mb-4">Awaiting Approval</h1>
                    <p className="text-slate-600 max-w-md">Your account is pending review by the administrator. Once approved, you will gain access to your dashboard and your 10 initial license keys.</p>
                    <button onClick={handleLogout} className="mt-6 px-6 py-2 bg-indigo-600 text-white rounded-lg">Logout</button>
                  </div>
                )
              ) : <Navigate to="/login" />
            } 
          />
        </Routes>
      </div>
    </HashRouter>
  );
};

const AdminLayout: React.FC<{ children: React.ReactNode; user: User; onLogout: () => void }> = ({ children, user, onLogout }) => (
  <div className="flex min-h-screen bg-slate-50">
    <aside className="w-64 bg-slate-900 text-white flex flex-col hidden md:flex">
      <div className="p-6 border-b border-slate-800 flex items-center gap-3">
        <div className="w-8 h-8 bg-indigo-500 rounded-full flex items-center justify-center"><Bot size={18} /></div>
        <span className="font-bold text-lg tracking-tight">PIPCHASER ADMIN</span>
      </div>
      <nav className="flex-1 p-4 space-y-2">
        <SidebarItem icon={<LayoutDashboard size={20} />} label="Dashboard" to="/admin" active />
        <SidebarItem icon={<Home size={20} />} label="View Public Site" to="/" />
      </nav>
      <div className="p-4 border-t border-slate-800">
        <button onClick={onLogout} className="flex items-center gap-3 text-slate-400 hover:text-white w-full px-4 py-2 transition-colors"><LogOut size={20} /><span>Logout</span></button>
      </div>
    </aside>
    <main className="flex-1 overflow-auto">
      <header className="h-16 bg-white border-b flex items-center justify-between px-8 sticky top-0 z-10">
        <h2 className="font-semibold text-slate-700">Administrator Portal</h2>
        <div className="flex items-center gap-3 text-slate-600">
          <span className="text-sm font-medium">{user.email}</span>
          <div className="w-8 h-8 bg-slate-200 rounded-full flex items-center justify-center"><UserCircle size={20} /></div>
        </div>
      </header>
      <div className="p-8">{children}</div>
    </main>
  </div>
);

const HosterLayout: React.FC<{ children: React.ReactNode; user: User; onLogout: () => void }> = ({ children, user, onLogout }) => (
  <div className="flex min-h-screen bg-slate-50">
    <aside className="w-64 bg-white border-r flex flex-col hidden md:flex">
      <div className="p-6 border-b flex items-center gap-3">
        <div className="w-8 h-8 bg-indigo-600 rounded-full flex items-center justify-center text-white"><Bot size={18} /></div>
        <span className="font-bold text-lg tracking-tight text-slate-900">PIPCHASER</span>
      </div>
      <nav className="flex-1 p-4 space-y-2">
        <SidebarItem icon={<UserCircle size={20} />} label="Profile" to="/hoster" active />
        <SidebarItem icon={<Bot size={20} />} label="My Robots" to="/hoster" />
        <SidebarItem icon={<Key size={20} />} label="Licenses" to="/hoster" />
        <SidebarItem icon={<Home size={20} />} label="Public Site" to="/" />
      </nav>
      <div className="p-4 border-t">
        <button onClick={onLogout} className="flex items-center gap-3 text-slate-500 hover:text-slate-900 w-full px-4 py-2 transition-colors"><LogOut size={20} /><span>Logout</span></button>
      </div>
    </aside>
    <main className="flex-1 overflow-auto">
      <header className="h-16 bg-white border-b flex items-center justify-between px-8 sticky top-0 z-10">
        <h2 className="font-semibold text-slate-700">Hoster Dashboard</h2>
        <div className="flex items-center gap-3 text-slate-600">
          <span className="text-sm font-medium">{user.name}</span>
          <div className="w-8 h-8 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center">{user.name.charAt(0)}</div>
        </div>
      </header>
      <div className="p-8">{children}</div>
    </main>
  </div>
);

const SidebarItem: React.FC<{ icon: React.ReactNode; label: string; to: string; active?: boolean }> = ({ icon, label, to, active }) => (
  <Link to={to} className={`flex items-center gap-3 px-4 py-2 rounded-lg transition-all ${active ? 'bg-indigo-600 text-white' : 'text-slate-500 hover:bg-slate-100 hover:text-slate-900'}`}>{icon}<span className="font-medium">{label}</span></Link>
);

export default App;
