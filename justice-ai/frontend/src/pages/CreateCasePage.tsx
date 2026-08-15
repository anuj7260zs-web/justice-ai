import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { FilePlus, Plus, Trash2, ArrowLeft } from 'lucide-react';

export const CreateCasePage: React.FC = () => {
  const [caseNumber, setCaseNumber] = useState('');
  const [title, setTitle] = useState('');
  const [caseType, setCaseType] = useState('Commercial');
  const [urgencyLevel, setUrgencyLevel] = useState('Normal');
  const [estimatedDuration, setEstimatedDuration] = useState(45);
  const [parties, setParties] = useState<{ name: string; party_type: string }[]>([
    { name: '', party_type: 'Petitioner' },
    { name: '', party_type: 'Respondent' }
  ]);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleAddParty = () => {
    setParties([...parties, { name: '', party_type: 'Respondent' }]);
  };

  const handleRemoveParty = (index: number) => {
    setParties(parties.filter((_, idx) => idx !== index));
  };

  const handlePartyChange = (index: number, field: string, value: string) => {
    const updated = [...parties];
    updated[index] = { ...updated[index], [field]: value };
    setParties(updated);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const created = await api.createCase({
        case_number: caseNumber,
        title,
        case_type: caseType as any,
        urgency_level: urgencyLevel as any,
        estimated_duration: Number(estimatedDuration),
        parties: parties.filter(p => p.name.trim() !== '')
      });
      navigate(`/cases/${created.id}`);
    } catch (err) {
      alert('Failed to create case: ' + (err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-in fade-in duration-300">
      <div className="flex items-center gap-3">
        <button onClick={() => navigate('/cases')} className="p-2 text-slate-400 hover:text-slate-700">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h2 className="text-xl font-bold text-slate-900">Register New Court Case</h2>
          <p className="text-xs text-slate-500">Add case details to trigger automatic priority score calculation</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-5 text-xs">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="font-semibold text-slate-700">Case Number *</label>
            <input
              type="text"
              value={caseNumber}
              onChange={(e) => setCaseNumber(e.target.value)}
              placeholder="e.g. COM-2024-5001"
              required
              className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2.5 font-mono focus:ring-2 focus:ring-indigo-500 focus:outline-none"
            />
          </div>

          <div className="space-y-1">
            <label className="font-semibold text-slate-700">Case Classification *</label>
            <select
              value={caseType}
              onChange={(e) => setCaseType(e.target.value)}
              className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2.5 focus:outline-none"
            >
              <option value="Commercial">Commercial Suit</option>
              <option value="Criminal">Criminal Matter</option>
              <option value="Writ">Writ Petition</option>
              <option value="Civil">Civil Dispute</option>
              <option value="Family">Family Court Matter</option>
            </select>
          </div>
        </div>

        <div className="space-y-1">
          <label className="font-semibold text-slate-700">Case Title / Cause Title *</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. M/s Apex Tech Solutions v. State of Delhi"
            required
            className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2.5 font-medium focus:ring-2 focus:ring-indigo-500 focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="font-semibold text-slate-700">Urgency Level</label>
            <select
              value={urgencyLevel}
              onChange={(e) => setUrgencyLevel(e.target.value)}
              className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2.5 focus:outline-none"
            >
              <option value="Low">Low</option>
              <option value="Normal">Normal</option>
              <option value="High">High</option>
              <option value="Critical">Critical (Immediate Stay/Injunction)</option>
            </select>
          </div>

          <div className="space-y-1">
            <label className="font-semibold text-slate-700">Est. Hearing Duration (Mins)</label>
            <input
              type="number"
              value={estimatedDuration}
              onChange={(e) => setEstimatedDuration(Number(e.target.value))}
              min={15}
              max={300}
              className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2.5 font-mono focus:outline-none"
            />
          </div>
        </div>

        {/* Litigant Parties */}
        <div className="space-y-3 pt-3 border-t border-slate-100">
          <div className="flex items-center justify-between">
            <span className="font-bold text-slate-900">Litigant Parties</span>
            <button
              type="button"
              onClick={handleAddParty}
              className="text-xs text-indigo-600 font-semibold flex items-center gap-1 hover:underline"
            >
              <Plus className="w-3.5 h-3.5" /> Add Party
            </button>
          </div>

          <div className="space-y-2">
            {parties.map((p, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <select
                  value={p.party_type}
                  onChange={(e) => handlePartyChange(idx, 'party_type', e.target.value)}
                  className="bg-slate-50 border border-slate-300 rounded-lg p-2 text-xs w-32"
                >
                  <option value="Petitioner">Petitioner</option>
                  <option value="Respondent">Respondent</option>
                  <option value="Appellant">Appellant</option>
                  <option value="Defendant">Defendant</option>
                </select>
                <input
                  type="text"
                  value={p.name}
                  onChange={(e) => handlePartyChange(idx, 'name', e.target.value)}
                  placeholder="Party Name..."
                  required
                  className="flex-1 bg-slate-50 border border-slate-300 rounded-lg p-2 text-xs"
                />
                {parties.length > 1 && (
                  <button
                    type="button"
                    onClick={() => handleRemoveParty(idx)}
                    className="p-2 text-slate-400 hover:text-red-600"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={() => navigate('/cases')}
            className="px-4 py-2 bg-slate-100 text-slate-700 rounded-lg text-xs font-semibold"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold shadow-md"
          >
            {loading ? 'Creating...' : 'Register Case & Calculate Priority'}
          </button>
        </div>
      </form>
    </div>
  );
};
