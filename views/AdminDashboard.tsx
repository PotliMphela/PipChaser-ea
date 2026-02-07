
import React, { useState } from 'react';
import { User, UserRole, HosterStatus, Robot, LicenseKey, LicenseStatus } from '../types';
import { 
  Check, X, ShieldAlert, Bot, Key, Users, Activity, 
  Search, Power, Trash2, ShieldCheck, UserMinus, UserCheck, 
  Settings, Globe, Smartphone, BarChart3, Clock, ChevronLeft, Plus, Copy, Filter, Send
} from 'lucide-react';
import { doc, setDoc } from 'firebase/firestore';
import { db as firebaseDb } from '../firebase';

interface AdminDashboardProps {
  db: {
    users: User[];
    robots: Robot[];
    licenses: LicenseKey[];
  };
  updateDb: (data: any) => void;
}

type AdminTab = 'dashboard' | 'approvals' | 'hosters' | 'clients' | 'robots' | 'licenses' | 'settings';

const AdminDashboard: React.FC<AdminDashboardProps> = ({ db, updateDb }) => {
  const [activeTab, setActiveTab] = useState<AdminTab>('dashboard');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedHosterId, setSelectedHosterId] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [manualKeyInput, setManualKeyInput] = useState('');
  const [licenseFilterHoster, setLicenseFilterHoster] = useState('all');

  const hosters = db.users.filter(u => u.role === UserRole.HOSTER);
  const clients = db.users.filter(u => u.role === UserRole.CLIENT);
  const pendingHosters = hosters.filter(u => u.status === HosterStatus.PENDING);
  const robots = db.robots;
  const licenses = db.licenses;

  const handleStatusChange = (userId: string, status: HosterStatus) => {
    const updatedUsers = db.users.map((u: User) => 
      u.id === userId ? { ...u, status } : u
    );
    updateDb({ ...db, users: updatedUsers });
  };

  const toggleLicense = (keyId: string) => {
    const updatedLicenses = db.licenses.map((l: LicenseKey) => 
      l.id === keyId ? { ...l, status: l.status === LicenseStatus.ACTIVE ? LicenseStatus.INACTIVE : LicenseStatus.ACTIVE } : l
    );
    updateDb({ ...db, licenses: updatedLicenses });
  };

  const toggleRobot = (robotId: string) => {
    const updatedRobots = db.robots.map((r: Robot) => 
      r.id === robotId ? { ...r, isActive: !r.isActive } : r
    );
    updateDb({ ...db, robots: updatedRobots });
  };

  const deleteUser = (userId: string) => {
    if (window.confirm("Are you sure you want to remove this user? This cannot be undone.")) {
      const updatedUsers = db.users.filter(u => u.id !== userId);
      updateDb({ ...db, users: updatedUsers });
    }
  };

  const handleGenerateKeys = async (hosterId: string) => {
    setIsGenerating(true);
    try {
      const newKeys: LicenseKey[] = Array.from({ length: 10 }).map((_, i) => ({
        id: `key-${hosterId}-${Date.now()}-${i}`,
        key: Math.random().toString(36).substring(2, 12).toUpperCase(),
        hosterId: hosterId,
        robotId: '',
        status: LicenseStatus.INACTIVE,
        expiryDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString(),
        isPaid: false
      }));

      for (const key of newKeys) {
        await setDoc(doc(firebaseDb, 'licenses', key.id), key);
      }
      alert(`Successfully generated 10 new random keys for this hoster.`);
    } catch (error) {
      console.error("Error generating keys:", error);
      alert("Failed to generate keys.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleAddManualKey = async (hosterId: string) => {
    if (!manualKeyInput.trim()) return;
    
    // Check if key already exists
    if (licenses.some(l => l.key === manualKeyInput.trim().toUpperCase())) {
      alert("This license key already exists in the system.");
      return;
    }

    setIsGenerating(true);
    try {
      const newKey: LicenseKey = {
        id: `key-man-${hosterId}-${Date.now()}`,
        key: manualKeyInput.trim().toUpperCase(),
        hosterId: hosterId,
        robotId: '',
        status: LicenseStatus.INACTIVE,
        expiryDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString(),
        isPaid: false
      };

      await setDoc(doc(firebaseDb, 'licenses', newKey.id), newKey);
      setManualKeyInput('');
      alert("Manual key added and assigned successfully.");
    } catch (error) {
      console.error("Error adding manual key:", error);
      alert("Failed to add key.");
    } finally {
      setIsGenerating(false);
    }
  };

  const selectedHoster = selectedHosterId ? hosters.find(h => h.id === selectedHosterId) : null;
  const hosterLicenses = selectedHosterId ? licenses.filter(l => l.hosterId === selectedHosterId) : [];

  const filteredMasterLicenses = licenses.filter(l => {
    if (licenseFilterHoster !== 'all' && l.hosterId !== licenseFilterHoster) return false;
    if (searchTerm && !l.key.toLowerCase().includes(searchTerm.toLowerCase())) return false;
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Navigation */}
      <div className="flex flex-wrap items-center gap-2 bg-white p-2 rounded-2xl border shadow-sm sticky top-20 z-10">
        <TabButton active={activeTab === 'dashboard'} onClick={() => { setActiveTab('dashboard'); setSelectedHosterId(null); }} icon={<BarChart3 size={18} />} label="Overview" />
        <TabButton active={activeTab === 'approvals'} onClick={() => { setActiveTab('approvals'); setSelectedHosterId(null); }} icon={<ShieldAlert size={18} />} label="Approvals" badge={pendingHosters.length} />
        <TabButton active={activeTab === 'hosters'} onClick={() => { setActiveTab('hosters'); setSelectedHosterId(null); }} icon={<Users size={18} />} label="Hosters" />
        <TabButton active={activeTab === 'clients'} onClick={() => { setActiveTab('clients'); setSelectedHosterId(null); }} icon={<Smartphone size={18} />} label="Clients" />
        <TabButton active={activeTab === 'robots'} onClick={() => { setActiveTab('robots'); setSelectedHosterId(null); }} icon={<Bot size={18} />} label="Robots" />
        <TabButton active={activeTab === 'licenses'} onClick={() => { setActiveTab('licenses'); setSelectedHosterId(null); }} icon={<Key size={18} />} label="All Licenses" />
      </div>

      {activeTab === 'dashboard' && (
        <div className="space-y-8 animate-in fade-in duration-500">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <StatCard icon={<Users className="text-blue-600" />} label="Total Hosters" value={hosters.length} color="blue" />
            <StatCard icon={<ShieldAlert className="text-amber-600" />} label="Pending" value={pendingHosters.length} color="amber" />
            <StatCard icon={<Bot className="text-indigo-600" />} label="Total Robots" value={robots.length} color="indigo" />
            <StatCard icon={<Key className="text-emerald-600" />} label="Total Licenses" value={licenses.length} color="emerald" />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <RecentActivityCard title="Recent License Activity" items={licenses.slice(0, 5)} />
            <RecentActivityCard title="Newly Registered Hosters" items={hosters.slice(0, 5)} />
          </div>
        </div>
      )}

      {activeTab === 'hosters' && selectedHosterId && selectedHoster ? (
        <div className="space-y-6 animate-in slide-in-from-right-4 duration-300">
          <div className="flex items-center justify-between">
            <button onClick={() => setSelectedHosterId(null)} className="flex items-center gap-2 text-slate-500 hover:text-indigo-600 font-bold transition-colors">
              <ChevronLeft size={20} /> Back to Hoster List
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Hoster Info Card */}
            <div className="bg-white rounded-2xl border shadow-sm p-6 flex flex-col justify-between h-full">
              <div className="space-y-4">
                <div className="w-16 h-16 bg-indigo-100 text-indigo-700 rounded-2xl flex items-center justify-center text-2xl font-black">{selectedHoster.name.charAt(0)}</div>
                <div>
                  <h3 className="text-2xl font-bold text-slate-900">{selectedHoster.name}</h3>
                  <p className="text-slate-500 text-sm">{selectedHoster.email}</p>
                  <p className="text-slate-500 text-sm">{selectedHoster.phone}</p>
                </div>
              </div>
              <div className="pt-6 mt-6 border-t">
                 <span className="text-xs font-black text-slate-400 uppercase tracking-widest block mb-1">Total Assigned Keys</span>
                 <span className="text-3xl font-black text-indigo-600">{hosterLicenses.length}</span>
              </div>
            </div>

            {/* Quick Actions Card */}
            <div className="lg:col-span-2 bg-white rounded-2xl border shadow-sm p-6 space-y-6">
              <h4 className="font-bold text-slate-800 flex items-center gap-2">
                <Settings size={18} className="text-indigo-600" /> Manage Key Inventory
              </h4>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-3 p-4 bg-slate-50 rounded-xl border border-slate-100">
                  <p className="text-sm font-bold text-slate-700">Auto-Generate</p>
                  <p className="text-xs text-slate-500">Instantly generate 10 unique random keys and assign them to this hoster.</p>
                  <button 
                    disabled={isGenerating}
                    onClick={() => handleGenerateKeys(selectedHosterId)}
                    className="w-full py-2.5 bg-indigo-600 text-white font-bold rounded-xl flex items-center justify-center gap-2 hover:bg-indigo-700 transition-all disabled:opacity-50"
                  >
                    <Plus size={18} /> {isGenerating ? 'Processing...' : 'Generate 10 Keys'}
                  </button>
                </div>

                <div className="space-y-3 p-4 bg-slate-50 rounded-xl border border-slate-100">
                  <p className="text-sm font-bold text-slate-700">Manual Key Entry</p>
                  <div className="relative">
                    <input 
                      type="text" 
                      placeholder="ENTER-KEY-STRING" 
                      value={manualKeyInput}
                      onChange={e => setManualKeyInput(e.target.value)}
                      className="w-full pl-3 pr-10 py-2.5 bg-white border rounded-xl text-sm font-mono uppercase focus:ring-2 focus:ring-indigo-600 outline-none"
                    />
                    <button 
                      onClick={() => handleAddManualKey(selectedHosterId)}
                      disabled={!manualKeyInput || isGenerating}
                      className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 bg-indigo-600 text-white rounded-lg disabled:bg-slate-300"
                    >
                      <Send size={14} />
                    </button>
                  </div>
                  <p className="text-[10px] text-slate-400 italic">Enter a specific string to create a custom license key.</p>
                </div>
              </div>
            </div>
          </div>

          {/* Licenses Table for Hoster */}
          <div className="bg-white rounded-2xl shadow-sm border overflow-hidden">
            <div className="px-6 py-4 border-b bg-slate-50/50 flex items-center justify-between">
              <h4 className="font-bold text-slate-800 flex items-center gap-2">
                <Key className="text-indigo-600" size={18} /> Hoster Key Registry
              </h4>
              <div className="relative w-48">
                <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
                <input type="text" placeholder="Search keys..." className="w-full pl-8 pr-3 py-1.5 bg-white border rounded-lg text-xs outline-none" />
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-slate-50 text-slate-500 text-[10px] uppercase font-bold tracking-wider">
                  <tr>
                    <th className="px-6 py-4">License Key</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4">Expiry Date</th>
                    <th className="px-6 py-4 text-center">Toggle</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {hosterLicenses.length > 0 ? hosterLicenses.map(license => (
                    <tr key={license.id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-6 py-4 font-mono font-bold text-indigo-600 tracking-wider flex items-center gap-2">
                        {license.key}
                        <button onClick={() => navigator.clipboard.writeText(license.key)} className="text-slate-300 hover:text-indigo-500"><Copy size={12} /></button>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-tight ${license.status === LicenseStatus.ACTIVE ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>
                          {license.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-xs text-slate-500">{new Date(license.expiryDate).toLocaleDateString()}</td>
                      <td className="px-6 py-4 text-center">
                        <button 
                          onClick={() => toggleLicense(license.id)}
                          className={`p-1.5 rounded-lg transition-all ${license.status === LicenseStatus.ACTIVE ? 'bg-amber-50 text-amber-600 hover:bg-amber-600 hover:text-white' : 'bg-emerald-50 text-emerald-600 hover:bg-emerald-600 hover:text-white'}`}
                        >
                          <Power size={14} />
                        </button>
                      </td>
                    </tr>
                  )) : (
                    <tr><td colSpan={4} className="px-6 py-12 text-center text-slate-400 italic">No keys assigned yet. Use the actions above to add keys.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : activeTab === 'hosters' ? (
        <div className="bg-white rounded-2xl shadow-sm border overflow-hidden animate-in slide-in-from-bottom-4 duration-300">
          <div className="px-6 py-4 border-b flex items-center justify-between gap-4">
            <h3 className="font-bold text-slate-800 flex items-center gap-2">
              <Users className="text-indigo-600" size={20} />
              Registered Hosters
            </h3>
            <div className="relative flex-1 max-w-xs">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
              <input 
                type="text" 
                placeholder="Search hosters..." 
                className="w-full pl-9 pr-4 py-2 bg-slate-50 border rounded-xl text-sm outline-none focus:ring-2 focus:ring-indigo-600"
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
              />
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-slate-50 text-slate-500 text-xs uppercase font-bold tracking-wider">
                <tr>
                  <th className="px-6 py-4">Hoster</th>
                  <th className="px-6 py-4">Approval Status</th>
                  <th className="px-6 py-4">License Inventory</th>
                  <th className="px-6 py-4 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {hosters
                  .filter(u => u.name.toLowerCase().includes(searchTerm.toLowerCase()) || u.email.toLowerCase().includes(searchTerm.toLowerCase()))
                  .map(u => (
                  <tr key={u.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="font-semibold text-slate-900">{u.name}</div>
                      <div className="text-xs text-slate-500">{u.email}</div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-1 rounded-full text-[10px] font-bold uppercase ${u.status === HosterStatus.APPROVED ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>
                        {u.status}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="px-3 py-1 bg-indigo-50 text-indigo-700 text-xs font-black rounded-lg border border-indigo-100">
                          {licenses.filter(l => l.hosterId === u.id).length} Keys
                        </div>
                        <button 
                          onClick={() => setSelectedHosterId(u.id)}
                          className="px-3 py-1 bg-white border border-slate-200 text-[10px] font-black uppercase text-slate-600 rounded-lg hover:bg-slate-900 hover:text-white transition-all shadow-sm"
                        >
                          Manage Keys
                        </button>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <div className="flex items-center justify-center gap-2">
                        <button 
                          onClick={() => handleStatusChange(u.id, u.status === HosterStatus.APPROVED ? HosterStatus.REJECTED : HosterStatus.APPROVED)}
                          className={`p-2 rounded-lg transition-all ${u.status === HosterStatus.APPROVED ? 'bg-amber-50 text-amber-600 hover:bg-amber-600 hover:text-white' : 'bg-emerald-50 text-emerald-600 hover:bg-emerald-600 hover:text-white'}`}
                          title={u.status === HosterStatus.APPROVED ? "Disable Account" : "Approve Account"}
                        >
                          {u.status === HosterStatus.APPROVED ? <UserMinus size={16} /> : <UserCheck size={16} />}
                        </button>
                        <button onClick={() => deleteUser(u.id)} className="p-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-600 hover:text-white transition-all">
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : activeTab === 'licenses' && (
        <div className="bg-white rounded-2xl shadow-sm border overflow-hidden animate-in slide-in-from-bottom-4 duration-300">
          <div className="px-6 py-4 border-b flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2">
               <Key className="text-indigo-600" size={20} />
               <h3 className="font-bold text-slate-800">Master License Registry</h3>
            </div>
            
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-500">
                <Filter size={14} /> Filter:
              </div>
              <select 
                value={licenseFilterHoster} 
                onChange={e => setLicenseFilterHoster(e.target.value)}
                className="px-3 py-2 bg-slate-50 border rounded-xl text-xs font-bold outline-none focus:ring-2 focus:ring-indigo-600"
              >
                <option value="all">All Hosters</option>
                {hosters.map(h => <option key={h.id} value={h.id}>{h.name}</option>)}
              </select>
              <div className="relative w-48">
                <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
                <input 
                  type="text" 
                  placeholder="Find key..." 
                  className="w-full pl-8 pr-3 py-2 bg-slate-50 border rounded-xl text-xs outline-none"
                  value={searchTerm}
                  onChange={e => setSearchTerm(e.target.value)}
                />
              </div>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-slate-50 text-slate-500 text-xs uppercase font-bold tracking-wider">
                <tr>
                  <th className="px-6 py-4">License Key</th>
                  <th className="px-6 py-4">Assigned Hoster</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Expiry</th>
                  <th className="px-6 py-4 text-center">Toggle</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredMasterLicenses.length > 0 ? filteredMasterLicenses.map(license => {
                  const hoster = db.users.find(u => u.id === license.hosterId);
                  return (
                    <tr key={license.id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-6 py-4 font-mono font-bold text-indigo-600 tracking-wider">{license.key}</td>
                      <td className="px-6 py-4 text-xs text-slate-600">
                        <div className="font-bold">{hoster?.name || 'Unknown'}</div>
                        <div className="text-[10px] text-slate-400">{license.hosterId.slice(0, 8)}...</div>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-2 py-1 rounded-full text-[10px] font-bold uppercase ${license.status === LicenseStatus.ACTIVE ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>
                          {license.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-xs text-slate-500 flex items-center gap-1.5"><Clock size={12}/> {new Date(license.expiryDate).toLocaleDateString()}</td>
                      <td className="px-6 py-4 text-center">
                        <button 
                          onClick={() => toggleLicense(license.id)}
                          className={`p-2 rounded-lg transition-all ${license.status === LicenseStatus.ACTIVE ? 'bg-amber-50 text-amber-600 hover:bg-amber-600 hover:text-white' : 'bg-emerald-50 text-emerald-600 hover:bg-emerald-600 hover:text-white'}`}
                        >
                          <Power size={18} />
                        </button>
                      </td>
                    </tr>
                  );
                }) : (
                  <tr><td colSpan={5} className="px-6 py-12 text-center text-slate-400">No licenses found matching your filters.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : activeTab === 'approvals' && (
        <div className="bg-white rounded-2xl shadow-sm border overflow-hidden animate-in slide-in-from-bottom-4 duration-300">
          <div className="px-6 py-4 border-b bg-slate-50/50 flex items-center justify-between">
            <h3 className="font-bold text-slate-800 flex items-center gap-2">
              <ShieldCheck className="text-indigo-600" size={20} />
              Pending Hoster Verifications
            </h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-slate-50 text-slate-500 text-xs uppercase font-bold tracking-wider">
                <tr>
                  <th className="px-6 py-4">Hoster</th>
                  <th className="px-6 py-4">Contact</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {pendingHosters.length > 0 ? pendingHosters.map(hoster => (
                  <tr key={hoster.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-indigo-100 text-indigo-700 rounded-full flex items-center justify-center font-bold text-xs">{hoster.name.charAt(0)}</div>
                        <span className="font-semibold text-slate-900">{hoster.name}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm text-slate-600">{hoster.email}</div>
                      <div className="text-xs text-slate-400">{hoster.phone}</div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="px-2 py-1 bg-amber-100 text-amber-700 rounded-full text-[10px] font-bold uppercase">Pending</span>
                    </td>
                    <td className="px-6 py-4 flex justify-center gap-2">
                      <button onClick={() => handleStatusChange(hoster.id, HosterStatus.APPROVED)} className="p-2 bg-emerald-50 text-emerald-600 rounded-lg hover:bg-emerald-600 hover:text-white transition-all"><Check size={16} /></button>
                      <button onClick={() => handleStatusChange(hoster.id, HosterStatus.REJECTED)} className="p-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-600 hover:text-white transition-all"><X size={16} /></button>
                    </td>
                  </tr>
                )) : (
                  <tr><td colSpan={4} className="px-6 py-12 text-center text-slate-400">All caught up! No pending approvals.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : activeTab === 'clients' && (
        <div className="bg-white rounded-2xl shadow-sm border overflow-hidden animate-in slide-in-from-bottom-4 duration-300">
          <div className="px-6 py-4 border-b flex items-center justify-between gap-4">
            <h3 className="font-bold text-slate-800 flex items-center gap-2">
              <Smartphone className="text-indigo-600" size={20} />
              Mobile App Users
            </h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-slate-50 text-slate-500 text-xs uppercase font-bold tracking-wider">
                <tr>
                  <th className="px-6 py-4">User</th>
                  <th className="px-6 py-4">Email</th>
                  <th className="px-6 py-4 text-center">Manage</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {clients.map(u => (
                  <tr key={u.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="font-semibold text-slate-900">{u.name}</div>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-500">{u.email}</td>
                    <td className="px-6 py-4 text-center">
                       <button onClick={() => deleteUser(u.id)} className="p-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-600 hover:text-white transition-all">
                          <Trash2 size={16} />
                        </button>
                    </td>
                  </tr>
                ))}
                {clients.length === 0 && <tr><td colSpan={3} className="px-6 py-12 text-center text-slate-400 italic">No mobile app clients registered yet.</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
      ) : activeTab === 'robots' && (
        <div className="bg-white rounded-2xl shadow-sm border overflow-hidden animate-in slide-in-from-bottom-4 duration-300">
          <div className="px-6 py-4 border-b bg-slate-50/50">
            <h3 className="font-bold text-slate-800 flex items-center gap-2"><Bot className="text-indigo-600" size={20} /> Global Robot Inventory</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-slate-50 text-slate-500 text-xs uppercase font-bold tracking-wider">
                <tr>
                  <th className="px-6 py-4">Robot Info</th>
                  <th className="px-6 py-4">Hoster</th>
                  <th className="px-6 py-4">Platform</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-center">Control</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {robots.length > 0 ? robots.map(r => (
                  <tr key={r.id}>
                    <td className="px-6 py-4">
                      <div className="font-bold text-slate-900">{r.name}</div>
                      <div className="text-[10px] text-slate-400">{r.id}</div>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-600">{db.users.find(u => u.id === r.hosterId)?.name || 'Unknown'}</td>
                    <td className="px-6 py-4"><span className="px-2 py-0.5 bg-indigo-50 text-indigo-600 text-[10px] font-black rounded border border-indigo-100">{r.platform}</span></td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <div className={`w-2 h-2 rounded-full ${r.isActive ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]' : 'bg-slate-300'}`}></div>
                        <span className="text-xs font-bold text-slate-700">{r.isActive ? 'Live' : 'Disabled'}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <button onClick={() => toggleRobot(r.id)} className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${r.isActive ? 'bg-amber-50 text-amber-600 hover:bg-amber-600 hover:text-white' : 'bg-emerald-50 text-emerald-600 hover:bg-emerald-600 hover:text-white'}`}>
                        {r.isActive ? 'Suspend' : 'Resume'}
                      </button>
                    </td>
                  </tr>
                )) : (
                  <tr><td colSpan={5} className="px-6 py-12 text-center text-slate-400">No robots have been uploaded yet.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

const TabButton: React.FC<{ active: boolean; onClick: () => void; icon: React.ReactNode; label: string; badge?: number }> = ({ active, onClick, icon, label, badge }) => (
  <button 
    onClick={onClick} 
    className={`px-4 py-2.5 rounded-xl text-sm font-bold flex items-center gap-2.5 transition-all whitespace-nowrap ${active ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-100' : 'text-slate-500 hover:bg-slate-100 hover:text-slate-900'}`}
  >
    {icon}
    {label}
    {badge !== undefined && badge > 0 && (
      <span className={`px-1.5 py-0.5 rounded-full text-[10px] ${active ? 'bg-white text-indigo-600' : 'bg-amber-100 text-amber-700'}`}>{badge}</span>
    )}
  </button>
);

const StatCard: React.FC<{ icon: React.ReactNode; label: string; value: number; color: string }> = ({ icon, label, value, color }) => (
  <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 hover:shadow-md transition-shadow">
    <div className="flex items-start justify-between">
      <div className={`p-3 bg-${color}-50 rounded-xl`}>{icon}</div>
      <div className="text-right">
        <p className="text-slate-500 text-sm font-medium">{label}</p>
        <h4 className="text-3xl font-extrabold text-slate-900 mt-1">{value}</h4>
      </div>
    </div>
  </div>
);

const RecentActivityCard: React.FC<{ title: string; items: any[] }> = ({ title, items }) => (
  <div className="bg-white rounded-2xl shadow-sm border p-6">
    <h3 className="font-bold text-slate-800 mb-6 flex items-center gap-2"><Clock size={18} className="text-indigo-600" /> {title}</h3>
    <div className="space-y-4">
      {items.map((item, idx) => (
        <div key={idx} className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-2 h-2 bg-indigo-500 rounded-full"></div>
            <div className="text-sm font-semibold text-slate-700 truncate max-w-[150px]">{item.name || item.key || 'New Activity'}</div>
          </div>
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{new Date(item.expiryDate || Date.now()).toLocaleDateString()}</span>
        </div>
      ))}
      {items.length === 0 && <p className="text-center py-4 text-slate-400 text-sm">No recent activity recorded.</p>}
    </div>
  </div>
);

export default AdminDashboard;
