
import React, { useState } from 'react';
import { UserProfile } from '../types';
import { User, Phone, Briefcase, MapPin, Edit2, Check, X } from 'lucide-react';

interface ProfileCardProps {
  profile: UserProfile;
  onSave: (profile: UserProfile) => void;
}

const ProfileCard: React.FC<ProfileCardProps> = ({ profile, onSave }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [edited, setEdited] = useState(profile);

  const handleSave = () => {
    onSave(edited);
    setIsEditing(false);
  };

  const handleCancel = () => {
    setEdited(profile);
    setIsEditing(false);
  };

  if (isEditing) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Name</label>
            <input
              type="text"
              className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none"
              value={edited.name}
              onChange={(e) => setEdited({ ...edited, name: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Mobile Number</label>
            <input
              type="text"
              className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none"
              value={edited.mobile}
              onChange={(e) => setEdited({ ...edited, mobile: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Designation</label>
            <input
              type="text"
              className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none"
              value={edited.designation}
              onChange={(e) => setEdited({ ...edited, designation: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Range or Section</label>
            <input
              type="text"
              className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none"
              value={edited.range}
              onChange={(e) => setEdited({ ...edited, range: e.target.value })}
            />
          </div>
        </div>
        <div className="mt-4 flex justify-end gap-2">
          <button onClick={handleCancel} className="p-2 hover:bg-slate-100 rounded-lg text-slate-600">
            <X size={20} />
          </button>
          <button onClick={handleSave} className="bg-emerald-600 text-white px-4 py-2 rounded-lg hover:bg-emerald-700 transition flex items-center gap-2">
            <Check size={18} /> Save Profile
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 relative group">
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6 flex-1 w-full">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg"><User size={20} /></div>
          <div>
            <p className="text-xs font-medium text-slate-500">Name</p>
            <p className="font-semibold text-slate-900">{profile.name || 'Not Set'}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="p-2 bg-blue-50 text-blue-600 rounded-lg"><Phone size={20} /></div>
          <div>
            <p className="text-xs font-medium text-slate-500">Mobile</p>
            <p className="font-semibold text-slate-900">{profile.mobile || 'Not Set'}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="p-2 bg-purple-50 text-purple-600 rounded-lg"><Briefcase size={20} /></div>
          <div>
            <p className="text-xs font-medium text-slate-500">Designation</p>
            <p className="font-semibold text-slate-900">{profile.designation || 'Not Set'}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="p-2 bg-orange-50 text-orange-600 rounded-lg"><MapPin size={20} /></div>
          <div>
            <p className="text-xs font-medium text-slate-500">Range or Section</p>
            <p className="font-semibold text-slate-900">{profile.range || 'Not Set'}</p>
          </div>
        </div>
      </div>
      <button 
        onClick={() => setIsEditing(true)}
        className="md:absolute md:top-4 md:right-4 p-2 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition"
      >
        <Edit2 size={18} />
      </button>
    </div>
  );
};

export default ProfileCard;
