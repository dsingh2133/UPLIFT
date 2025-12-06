import React, { useState, useRef } from 'react';
import { Camera, Mic, X, Loader2, Send, CheckCircle2, MapPin } from 'lucide-react';
import { analyzeGrievance } from '../services/geminiService';
import { Case, AnalysisResult, Urgency, Status } from '../types';

interface CitizenPortalProps {
  onSubmitCase: (newCase: Case) => void;
}

// Mock Data for Agra District
const AGRA_DATA: Record<string, string[]> = {
  "Akola": ["Akola", "Barara", "Gadsani", "Jarua Katra", "Mankenda", "Nainana Jat"],
  "Bichpuri": ["Bichpuri", "Baati", "Dehtora", "Laramada", "Sadara", "Angouthi"],
  "Etmadpur": ["Etmadpur", "Barhan", "Chhalesar", "Kuberpur", "Rahan Kalan", "Sawai"],
  "Fatehpur Sikri": ["Fatehpur Sikri", "Dabar", "Jaingara", "Mandi Mirza Khan", "Singarpur", "Vidyapur"],
  "Kheragarh": ["Kheragarh", "Aie", "Basai", "Dhanauli", "Sarendhi", "Unt Giri"],
  "Shamsabad": ["Shamsabad", "Barwar", "Chitapur", "Dheemar Pura", "Hirner", "Dhimishri"],
  "Barauli Ahir": ["Barauli Ahir", "Bamrauli Katara", "Kundol", "Samogar", "Tora"],
  "Jaitpur Kalan": ["Jaitpur", "Bah", "Holipura", "Kachhpura", "Vikrampur"],
  "Pinahat": ["Pinahat", "Arnota", "Vipravali", "Kiyori", "Reha"],
  "Saiyan": ["Saiyan", "Tehra", "Ladukheda", "Hirner", "Jajau"]
};

const CitizenPortal: React.FC<CitizenPortalProps> = ({ onSubmitCase }) => {
  const [text, setText] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [submissionSuccess, setSubmissionSuccess] = useState(false);
  const [recording, setRecording] = useState(false);
  
  // Location State
  const [level, setLevel] = useState<'Block' | 'Panchayat' | 'Village'>('Village');
  const [selectedBlock, setSelectedBlock] = useState<string>('');
  const [selectedLocationName, setSelectedLocationName] = useState<string>('');

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0];
      setFile(selectedFile);
      setPreviewUrl(URL.createObjectURL(selectedFile));
    }
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        audioChunksRef.current.push(event.data);
      };

      mediaRecorder.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/wav' });
        const audioFile = new File([audioBlob], "voice_complaint.wav", { type: 'audio/wav' });
        setFile(audioFile);
        setPreviewUrl(URL.createObjectURL(audioBlob));
      };

      mediaRecorder.start();
      setRecording(true);
    } catch (err) {
      console.error("Error accessing microphone:", err);
      alert("Microphone access needed for voice notes.");
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && recording) {
      mediaRecorderRef.current.stop();
      setRecording(false);
    }
  };

  const clearFile = () => {
    setFile(null);
    setPreviewUrl(null);
  };

  const handleSubmit = async () => {
    if ((!text && !file) || !selectedBlock || (level !== 'Block' && !selectedLocationName)) {
      alert("Please fill in all details including location.");
      return;
    }

    setIsAnalyzing(true);
    try {
      // Pass location context in text if only media is provided to help analysis, 
      // but analysis function primarily uses prompt.
      // We will rely on analysis for categorization.
      const analysis: AnalysisResult = await analyzeGrievance(text, file);
      
      const newCase: Case = {
        id: `UP-AGRA-${Date.now().toString().slice(-6)}`,
        date: new Date().toISOString(),
        type: file ? (file.type.startsWith('video') ? 'video' : file.type.startsWith('audio') ? 'audio' : 'image') : 'text',
        originalInput: previewUrl || text,
        analysis,
        status: Status.PENDING,
        location: {
          level,
          block: selectedBlock,
          name: level === 'Block' ? selectedBlock : selectedLocationName
        }
      };

      onSubmitCase(newCase);
      setSubmissionSuccess(true);
      setTimeout(() => {
        setSubmissionSuccess(false);
        setText('');
        clearFile();
        setSelectedBlock('');
        setSelectedLocationName('');
      }, 3000);

    } catch (error) {
      console.error("Submission failed", error);
      alert("Failed to submit. Please check your connection.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  if (submissionSuccess) {
    return (
      <div className="flex flex-col items-center justify-center h-full p-8 text-center animate-in fade-in duration-300">
        <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mb-6">
          <CheckCircle2 className="w-10 h-10 text-green-600" />
        </div>
        <h2 className="text-2xl font-bold text-gray-800 mb-2">Grievance Submitted</h2>
        <p className="text-gray-600">
          Your report for {level === 'Block' ? selectedBlock : selectedLocationName} has been registered.
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-xl mx-auto p-4 sm:p-6 pb-24 sm:pb-6">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-slate-800 tracking-tight">Agra Citizen Portal</h1>
        <p className="text-slate-500 mt-2">Report issues for your Village, Panchayat, or Block</p>
      </div>

      <div className="space-y-6 bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
        
        {/* Location Selection */}
        <div className="space-y-4 bg-slate-50 p-4 rounded-xl border border-slate-100">
          <div className="flex items-center gap-2 mb-2">
            <MapPin className="w-4 h-4 text-blue-600" />
            <h3 className="text-sm font-semibold text-slate-700">Location Details</h3>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
             <div>
              <label className="block text-xs font-medium text-slate-500 mb-1">Administrative Level</label>
              <select 
                value={level} 
                onChange={(e) => {
                  setLevel(e.target.value as any);
                  setSelectedLocationName('');
                }}
                className="w-full p-2.5 rounded-lg border border-slate-200 bg-white text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
              >
                <option value="Village">Village Level</option>
                <option value="Panchayat">Panchayat Level</option>
                <option value="Block">Block Level</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1">Select Block</label>
              <select 
                value={selectedBlock}
                onChange={(e) => {
                  setSelectedBlock(e.target.value);
                  setSelectedLocationName('');
                }}
                className="w-full p-2.5 rounded-lg border border-slate-200 bg-white text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
              >
                <option value="">-- Select Block --</option>
                {Object.keys(AGRA_DATA).map(block => (
                  <option key={block} value={block}>{block}</option>
                ))}
              </select>
            </div>
          </div>

          {(level === 'Village' || level === 'Panchayat') && selectedBlock && (
            <div className="animate-in fade-in slide-in-from-top-2 duration-200">
              <label className="block text-xs font-medium text-slate-500 mb-1">
                Select {level} in {selectedBlock}
              </label>
              <select 
                value={selectedLocationName}
                onChange={(e) => setSelectedLocationName(e.target.value)}
                className="w-full p-2.5 rounded-lg border border-slate-200 bg-white text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
              >
                <option value="">-- Select {level} --</option>
                {AGRA_DATA[selectedBlock]?.map(loc => (
                  <option key={loc} value={loc}>{loc}</option>
                ))}
              </select>
            </div>
          )}
        </div>

        {/* Text Input */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">Describe the issue</label>
          <textarea
            className="w-full p-4 rounded-xl bg-slate-50 border border-slate-200 focus:ring-2 focus:ring-blue-500 focus:outline-none transition-all resize-none"
            rows={4}
            placeholder="Describe the problem in detail..."
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
        </div>

        {/* Media Preview or Input */}
        {file ? (
          <div className="relative rounded-xl overflow-hidden bg-slate-100 border border-slate-200">
            {file.type.startsWith('image') ? (
              <img src={previewUrl!} alt="Preview" className="w-full h-48 object-cover" />
            ) : file.type.startsWith('video') ? (
               <video src={previewUrl!} className="w-full h-48 object-cover" controls />
            ) : (
              <div className="w-full h-24 flex items-center justify-center text-slate-500 gap-2">
                <Mic className="w-6 h-6" />
                <span>Voice Note Recorded</span>
              </div>
            )}
            <button 
              onClick={clearFile}
              className="absolute top-2 right-2 p-1 bg-black/50 text-white rounded-full hover:bg-black/70 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4">
             {/* File Upload Button */}
            <label className="cursor-pointer group">
              <input type="file" className="hidden" accept="image/*,video/*" onChange={handleFileChange} />
              <div className="h-24 rounded-xl border-2 border-dashed border-slate-300 flex flex-col items-center justify-center gap-2 group-hover:border-blue-400 group-hover:bg-blue-50 transition-all">
                <Camera className="w-6 h-6 text-slate-400 group-hover:text-blue-500" />
                <span className="text-xs text-slate-500 font-medium">Photo/Video</span>
              </div>
            </label>
            
            {/* Record Audio Button */}
            <button 
              onClick={recording ? stopRecording : startRecording}
              className={`h-24 rounded-xl border-2 border-dashed flex flex-col items-center justify-center gap-2 transition-all ${recording ? 'border-red-400 bg-red-50 animate-pulse' : 'border-slate-300 hover:border-blue-400 hover:bg-blue-50'}`}
            >
              <Mic className={`w-6 h-6 ${recording ? 'text-red-500' : 'text-slate-400'}`} />
              <span className={`text-xs font-medium ${recording ? 'text-red-500' : 'text-slate-500'}`}>
                {recording ? 'Stop Recording' : 'Record Audio'}
              </span>
            </button>
          </div>
        )}

        <button
          onClick={handleSubmit}
          disabled={((!text && !file) || !selectedBlock || (level !== 'Block' && !selectedLocationName)) || isAnalyzing}
          className="w-full py-4 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-xl font-semibold shadow-lg shadow-blue-500/30 disabled:opacity-50 disabled:shadow-none transition-all flex items-center justify-center gap-2"
        >
          {isAnalyzing ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              Processing with Gemini...
            </>
          ) : (
            <>
              <Send className="w-5 h-5" />
              Submit Report
            </>
          )}
        </button>
      </div>
      
      <p className="text-center text-xs text-slate-400 mt-6">
        Powered by Gemini 3 Pro • Agra District Governance
      </p>
    </div>
  );
};

export default CitizenPortal;