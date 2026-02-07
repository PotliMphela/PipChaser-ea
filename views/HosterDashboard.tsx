
import React, { useState, useRef } from 'react';
import { User, Robot, LicenseKey, LicenseStatus } from '../types';
import { Bot, Key, Upload, FileDown, Plus, Trash2, Camera, Globe, Lock, Save, FileCode, CheckCircle2, X } from 'lucide-react';
import { auth } from '../firebase';
import { updatePassword } from 'firebase/auth';

interface HosterDashboardProps {
  user: User;
  db: any;
  updateDb: (data: any) => void;
}

const HosterDashboard: React.FC<HosterDashboardProps> = ({ user, db, updateDb }) => {
  const [activeTab, setActiveTab] = useState<'profile' | 'robots' | 'licenses'>('profile');
  const [uploadModal, setUploadModal] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [isChangingPass, setIsChangingPass] = useState(false);
  
  const [newRobot, setNewRobot] = useState<Partial<Robot>>({
    name: '',
    description: '',
    platform: 'BOTH',
    brokers: ['OctaFX', 'Exness', 'Deriv'],
    symbols: ['GOLD', 'NAS100', 'US30', 'XAUUSD'],
    lotSize: 0.01,
    fileName: ''
  });

  const fileInputRef = useRef<HTMLInputElement>(null);
  const eaFileInputRef = useRef<HTMLInputElement>(null);

  const myRobots = db.robots.filter((r: Robot) => r.hosterId === user.id);
  const myLicenses = db.licenses.filter((l: LicenseKey) => l.hosterId === user.id);

  // Helper to compress images before Firestore storage
  const compressImage = (base64Str: string): Promise<string> => {
    return new Promise((resolve) => {
      const img = new Image();
      img.src = base64Str;
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const MAX_WIDTH = 400;
        const MAX_HEIGHT = 400;
        let width = img.width;
        let height = img.height;

        if (width > height) {
          if (width > MAX_WIDTH) {
            height *= MAX_WIDTH / width;
            width = MAX_WIDTH;
          }
        } else {
          if (height > MAX_HEIGHT) {
            width *= MAX_HEIGHT / height;
            height = MAX_HEIGHT;
          }
        }
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx?.drawImage(img, 0, 0, width, height);
        // Compress quality to 0.7 to ensure it stays well under 1MB
        resolve(canvas.toDataURL('image/jpeg', 0.7));
      };
    });
  };

  const handleUploadRobot = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRobot.name || !newRobot.fileName) {
      alert("Please provide a robot name and upload an EA file.");
      return;
    }

    const robot: Robot = {
      id: `robot-${Date.now()}`,
      hosterId: user.id,
      name: newRobot.name!,
      description: newRobot.description || '',
      fileName: newRobot.fileName!,
      platform: newRobot.platform as any,
      brokers: newRobot.brokers!,
      symbols: newRobot.symbols!,
      lotSize: newRobot.lotSize!,
      isActive: true,
      profilePic: newRobot.profilePic || user.profilePic
    };

    updateDb({
      ...db,
      robots: [...db.robots, robot]
    });
    setUploadModal(false);
    setNewRobot({ name: '', description: '', platform: 'BOTH', lotSize: 0.01 });
  };

  const handleUpdatePassword = async () => {
    if (!newPassword || newPassword.length < 6) {
      alert("Password must be at least 6 characters.");
      return;
    }
    setIsChangingPass(true);
    try {
      if (auth.currentUser) {
        await updatePassword(auth.currentUser, newPassword);
        alert("Password updated successfully!");
        setNewPassword('');
      }
    } catch (err: any) {
      alert("Error updating password: " + err.message);
    } finally {
      setIsChangingPass(false);
    }
  };

  const assignRobotToLicense = (licenseId: string, robotId: string) => {
    const updatedLicenses = db.licenses.map((l: LicenseKey) => 
      l.id === licenseId ? { ...l, robotId: robotId } : l
    );
    updateDb({ ...db, licenses: updatedLicenses });
  };

  const downloadConnector = (platform: 'MT4' | 'MT5') => {
    const script = generateMQLScript(platform, user.id);
    const blob = new Blob([script], { type: 'text/plain' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `PIPCHASER_Connector_${platform}.mq${platform === 'MT4' ? '4' : '5'}`;
    a.click();
  };

  return (
    <div className="space-y-6">
      <div className="flex border-b border-slate-200">
        <button onClick={() => setActiveTab('profile')} className={`px-6 py-3 font-bold transition-all border-b-2 ${activeTab === 'profile' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-500'}`}>Hoster Profile</button>
        <button onClick={() => setActiveTab('robots')} className={`px-6 py-3 font-bold transition-all border-b-2 ${activeTab === 'robots' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-500'}`}>My Robots</button>
        <button onClick={() => setActiveTab('licenses')} className={`px-6 py-3 font-bold transition-all border-b-2 ${activeTab === 'licenses' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-500'}`}>Licenses</button>
      </div>

      {activeTab === 'profile' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="bg-white p-8 rounded-3xl border shadow-sm space-y-8">
            <div className="flex items-center gap-6">
              <div className="w-24 h-24 bg-indigo-50 rounded-2xl flex items-center justify-center border-2 border-dashed border-indigo-200 relative group overflow-hidden">
                {user.profilePic ? (
                  <img src={user.profilePic} className="w-full h-full object-cover" />
                ) : (
                  <Bot className="text-indigo-300" size={32} />
                )}
                <input type="file" className="absolute inset-0 opacity-0 cursor-pointer" onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    const reader = new FileReader();
                    reader.onload = async (ev) => {
                       const compressed = await compressImage(ev.target?.result as string);
                       const updatedUsers = db.users.map((u: User) => u.id === user.id ? { ...u, profilePic: compressed } : u);
                       updateDb({ ...db, users: updatedUsers });
                    };
                    reader.readAsDataURL(file);
                  }
                }} />
                <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                   <Camera className="text-white" size={24} />
                </div>
              </div>
              <div>
                <h3 className="text-xl font-bold text-slate-900">{user.name}</h3>
                <p className="text-slate-500 text-sm">Hoster Account</p>
                <span className="inline-block mt-2 px-2 py-0.5 bg-emerald-100 text-emerald-700 text-[10px] font-black rounded uppercase">Verified Hoster</span>
              </div>
            </div>

            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <ProfileField label="Hoster Name" value={user.name} />
                <ProfileField label="Email Address" value={user.email} />
                <ProfileField label="Phone Number" value={user.phone || 'Not provided'} />
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Account Status</label>
                  <p className="text-sm font-bold text-slate-700 capitalize">{user.status}</p>
                </div>
              </div>

              <div className="pt-6 border-t space-y-4">
                <h4 className="text-sm font-bold text-slate-800 flex items-center gap-2"><Lock size={16} /> Security Settings</h4>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-500">Change Password</label>
                  <div className="flex gap-2">
                    <input 
                      type="password" 
                      placeholder="Enter new password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      className="flex-1 px-4 py-2 bg-slate-50 border rounded-xl outline-none focus:ring-2 focus:ring-indigo-600"
                    />
                    <button 
                      onClick={handleUpdatePassword}
                      disabled={isChangingPass}
                      className="px-6 bg-slate-900 text-white font-bold rounded-xl hover:bg-slate-800 transition-all flex items-center gap-2"
                    >
                      <Save size={16} /> {isChangingPass ? 'Saving...' : 'Change'}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-6">
             <div className="bg-indigo-900 text-white p-8 rounded-3xl shadow-xl relative overflow-hidden">
                <Globe className="absolute -top-10 -right-10 text-white/5" size={250} />
                <div className="relative z-10 space-y-6">
                  <h3 className="text-2xl font-black">Connector Scripts</h3>
                  <p className="text-indigo-100 text-sm leading-relaxed">
                    Download and install the connector into your MT4/MT5. The mobile app verifies licenses using these endpoints.
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <button onClick={() => downloadConnector('MT4')} className="py-3 bg-white text-indigo-900 font-bold rounded-xl flex items-center justify-center gap-2 hover:bg-slate-50 transition-colors">
                      <FileDown size={18} /> MT4 CONNECTOR
                    </button>
                    <button onClick={() => downloadConnector('MT5')} className="py-3 bg-indigo-500 text-white font-bold rounded-xl flex items-center justify-center gap-2 hover:bg-indigo-400 transition-colors">
                      <FileDown size={18} /> MT5 CONNECTOR
                    </button>
                  </div>
                </div>
             </div>
             
             <div className="bg-emerald-50 border border-emerald-100 p-6 rounded-3xl">
                <div className="flex gap-4">
                  <div className="w-12 h-12 bg-emerald-100 text-emerald-600 rounded-2xl flex items-center justify-center flex-shrink-0">
                    <CheckCircle2 size={24} />
                  </div>
                  <div>
                    <h4 className="font-bold text-emerald-900">Dashboard Logic</h4>
                    <p className="text-xs text-emerald-700 mt-1 leading-relaxed">
                      Your robots and EA files are linked directly to license keys. When a user enters a key in the app, your robot name and picture will appear.
                    </p>
                  </div>
                </div>
             </div>
          </div>
        </div>
      )}

      {activeTab === 'robots' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-bold text-slate-800">Expert Advisors</h3>
            <button onClick={() => setUploadModal(true)} className="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 text-white font-bold rounded-xl hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100">
              <Plus size={20} /> Upload New Robot
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {myRobots.map((robot: Robot) => (
              <div key={robot.id} className="bg-white rounded-3xl border shadow-sm overflow-hidden flex flex-col group hover:shadow-md transition-shadow">
                <div className="h-44 bg-slate-100 relative">
                  <img src={robot.profilePic || 'https://picsum.photos/seed/ea/400/300'} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  <div className="absolute top-3 right-3 px-3 py-1 bg-white/95 backdrop-blur shadow-sm rounded-full text-[10px] font-black uppercase tracking-wider text-indigo-700 border border-indigo-50">
                    {robot.platform}
                  </div>
                </div>
                <div className="p-6 flex-1 space-y-4">
                  <div>
                    <h4 className="text-lg font-bold text-slate-900">{robot.name}</h4>
                    <div className="flex items-center gap-1.5 mt-1">
                       <FileCode size={14} className="text-indigo-400" />
                       <span className="text-[10px] font-bold text-slate-400 font-mono">{robot.fileName}</span>
                    </div>
                  </div>
                  <p className="text-slate-500 text-xs line-clamp-2">{robot.description || 'Secure MetaTrader robot.'}</p>
                </div>
                <div className="px-6 py-4 border-t flex items-center justify-between bg-slate-50/50">
                  <div className="text-xs font-bold text-slate-400">
                    Lots: <span className="text-slate-900">{robot.lotSize}</span>
                  </div>
                  <button className="text-slate-400 hover:text-red-600 transition-colors">
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
            ))}
            {myRobots.length === 0 && (
              <div className="col-span-full py-24 bg-slate-50 border-2 border-dashed rounded-3xl flex flex-col items-center justify-center text-slate-400">
                <Bot size={48} className="mb-4 opacity-10" />
                <p className="font-bold text-slate-500">No robots found</p>
                <button onClick={() => setUploadModal(true)} className="mt-6 px-6 py-2 bg-indigo-600 text-white font-bold rounded-xl">Add First Robot</button>
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'licenses' && (
        <div className="bg-white rounded-3xl border shadow-sm overflow-hidden">
          <div className="px-8 py-6 border-b flex items-center justify-between">
            <div>
              <h3 className="text-xl font-bold text-slate-900">License Keys</h3>
              <p className="text-sm text-slate-500 mt-1">Assign robots to keys to activate them for mobile clients.</p>
            </div>
            <div className="px-4 py-2 bg-indigo-50 rounded-2xl border border-indigo-100 text-center">
              <span className="text-[10px] font-black text-indigo-400 uppercase tracking-widest block">Count</span>
              <span className="text-xl font-black text-indigo-700">{myLicenses.length}</span>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-slate-50 text-[10px] font-black text-slate-500 uppercase tracking-widest border-b">
                <tr>
                  <th className="px-8 py-4">Key</th>
                  <th className="px-8 py-4">Status</th>
                  <th className="px-8 py-4">Assigned Robot</th>
                  <th className="px-8 py-4 text-center">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {myLicenses.map((license: LicenseKey) => {
                  const linkedRobot = myRobots.find((r: Robot) => r.id === license.robotId);
                  return (
                    <tr key={license.id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-8 py-4 font-mono font-black text-indigo-600">{license.key}</td>
                      <td className="px-8 py-4">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase ${license.status === LicenseStatus.ACTIVE ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-200 text-slate-500'}`}>
                          {license.status}
                        </span>
                      </td>
                      <td className="px-8 py-4">
                        {linkedRobot ? (
                          <div className="flex items-center gap-2">
                             <img src={linkedRobot.profilePic} className="w-6 h-6 rounded object-cover" />
                             <span className="text-sm font-bold text-slate-700">{linkedRobot.name}</span>
                          </div>
                        ) : (
                          <span className="text-xs text-slate-400 italic">Unassigned</span>
                        )}
                      </td>
                      <td className="px-8 py-4 text-center">
                        <select 
                          value={license.robotId || ''} 
                          onChange={(e) => assignRobotToLicense(license.id, e.target.value)}
                          className="px-3 py-1.5 bg-white border rounded-xl text-xs font-bold outline-none"
                        >
                          <option value="">-- Select Robot --</option>
                          {myRobots.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
                        </select>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {uploadModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <div className="bg-white rounded-[32px] shadow-2xl w-full max-w-xl overflow-hidden animate-in fade-in zoom-in duration-300">
            <div className="px-8 py-6 bg-slate-900 text-white flex items-center justify-between">
              <h3 className="text-xl font-bold flex items-center gap-3">
                <Upload size={22} /> New Robot Details
              </h3>
              <button onClick={() => setUploadModal(false)} className="hover:bg-white/10 p-2 rounded-lg transition-colors"><X size={20} /></button>
            </div>
            <form onSubmit={handleUploadRobot} className="p-8 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Robot Name</label>
                  <input type="text" required value={newRobot.name} onChange={e => setNewRobot({...newRobot, name: e.target.value})} className="w-full px-4 py-2.5 bg-slate-50 border rounded-xl" placeholder="EA Name" />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Platform</label>
                  <select value={newRobot.platform} onChange={e => setNewRobot({...newRobot, platform: e.target.value as any})} className="w-full px-4 py-2.5 bg-slate-50 border rounded-xl font-bold">
                    <option value="MT4">MT4</option>
                    <option value="MT5">MT5</option>
                    <option value="BOTH">MT4 & MT5</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Robot Picture</label>
                  <div 
                    onClick={() => fileInputRef.current?.click()}
                    className="h-24 bg-indigo-50 border-2 border-dashed border-indigo-200 rounded-2xl flex flex-col items-center justify-center cursor-pointer overflow-hidden relative"
                  >
                    {newRobot.profilePic ? (
                      <img src={newRobot.profilePic} className="w-full h-full object-cover" />
                    ) : (
                      <>
                        <Camera size={20} className="text-indigo-400 mb-1" />
                        <span className="text-[10px] font-bold text-indigo-600 uppercase">Upload Image</span>
                      </>
                    )}
                    <input ref={fileInputRef} type="file" className="hidden" accept="image/*" onChange={async (e) => {
                       const file = e.target.files?.[0];
                       if (file) {
                          const reader = new FileReader();
                          reader.onload = async (ev) => {
                             const compressed = await compressImage(ev.target?.result as string);
                             setNewRobot({...newRobot, profilePic: compressed});
                          };
                          reader.readAsDataURL(file);
                       }
                    }} />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">EA File</label>
                  <div 
                    onClick={() => eaFileInputRef.current?.click()}
                    className="h-24 bg-slate-50 border-2 border-dashed border-slate-200 rounded-2xl flex flex-col items-center justify-center cursor-pointer"
                  >
                    {newRobot.fileName ? (
                      <div className="text-center">
                        <FileCode size={20} className="text-indigo-600 mx-auto mb-1" />
                        <span className="text-[10px] font-bold text-slate-700 block px-2 truncate w-32">{newRobot.fileName}</span>
                      </div>
                    ) : (
                      <>
                        <Upload size={20} className="text-slate-400 mb-1" />
                        <span className="text-[10px] font-bold text-slate-400 uppercase">Pick .ex4 / .ex5</span>
                      </>
                    )}
                    <input ref={eaFileInputRef} type="file" className="hidden" onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) setNewRobot({...newRobot, fileName: file.name});
                    }} />
                  </div>
                </div>
              </div>
              
              <button type="submit" className="w-full py-4 bg-indigo-600 text-white font-black rounded-2xl hover:bg-indigo-700 transition-all shadow-xl">
                SAVE ROBOT
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

const ProfileField: React.FC<{ label: string; value: string }> = ({ label, value }) => (
  <div className="space-y-1">
    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{label}</label>
    <p className="text-sm font-bold text-slate-700">{value}</p>
  </div>
);

const generateMQLScript = (platform: 'MT4' | 'MT5', hosterId: string) => `
/**
 * PIPCHASER EA CONNECTOR ${platform}
 */
#property copyright "PIPCHASER EA"
#property link      "https://pipchaser-ea.com"
#property version   "1.00"
#property strict

input string   LicenseKey = ""; 
input string   WebUrl     = "https://pipchaser-api.example.com"; 

string G_HosterID = "${hosterId}";
int    G_Timer    = 1000;

int OnInit() {
   Print("PIPCHASER Connector Started...");
   EventSetMillisecondTimer(G_Timer);
   return(INIT_SUCCEEDED);
}

void OnDeinit(const int reason) {
   EventKillTimer();
}

void OnTimer() {
   // Fetch commands from WebUrl using LicenseKey and G_HosterID
}
`;

export default HosterDashboard;
