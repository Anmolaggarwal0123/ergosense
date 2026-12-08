import React, { useState, useRef } from 'react';
import { Upload, Sliders, AlertTriangle, CheckCircle2, Cpu, ChevronRight } from 'lucide-react';
import { AssessmentScores } from '../types/ergo';

export const ImageScanner: React.FC = () => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [annotatedImage, setAnnotatedImage] = useState<string | null>(null);
  const [load, setLoad] = useState<number>(5);
  const [coupling, setCoupling] = useState<number>(0);
  const [horizDist, setHorizDist] = useState<number>(25);
  const [vertHeight, setVertHeight] = useState<number>(75);
  const [loading, setLoading] = useState<boolean>(false);
  const [results, setResults] = useState<AssessmentScores | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
      setAnnotatedImage(null);
      setResults(null);
    }
  };

  const handleAnalyze = async () => {
    if (!selectedFile) return;
    setLoading(true);

    const formData = new FormData();
    formData.append('file', selectedFile);
    formData.append('load', load.toString());
    formData.append('coupling', coupling.toString());
    formData.append('horizontal_distance', horizDist.toString());
    formData.append('vertical_height', vertHeight.toString());

    try {
      const res = await fetch('/api/analyze', {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();
      if (res.ok) {
        setAnnotatedImage(data.annotated_image);
        setResults(data.scores);
      } else {
        alert(data.detail || 'Analysis failed.');
      }
    } catch (err) {
      console.error(err);
      alert('Network error during analysis.');
    } finally {
      setLoading(false);
    }
  };

  const riskBadgeColor = (score: number, high: number, med: number) => {
    if (score >= high) return 'bg-red-500/10 text-red-400 border border-red-500/20';
    if (score >= med) return 'bg-orange-500/10 text-orange-400 border border-orange-500/20';
    return 'bg-orange-500/10 text-orange-400 border border-orange-500/20';
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      {/* Left Sidebar */}
      <div className="lg:col-span-4 space-y-6">
        <div className="bg-black-850 rounded-3xl p-6 shadow-black-glass border border-white/10 animate-slide-up">
          <div className="flex items-center gap-2 mb-6">
            <div className="w-8 h-8 rounded-xl bg-orange-500/20 text-orange-400 flex items-center justify-center font-black text-sm border border-orange-500/30">
              <Upload className="w-4 h-4" />
            </div>
            <h3 className="font-bold text-base text-white">Workstation Media Input</h3>
          </div>

          <div
            onClick={() => fileInputRef.current?.click()}
            className="border-2 border-dashed border-white/10 rounded-2xl p-8 text-center cursor-pointer bg-black-900/50 transition-all group hover:border-orange-500/50 hover:bg-black-850/80"
          >
            <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleFileChange} />
            {!previewUrl ? (
              <div className="space-y-3">
                <div className="w-14 h-14 rounded-2xl bg-orange-500/10 text-orange-400 flex items-center justify-center mx-auto group-hover:scale-110 transition border border-orange-500/20">
                  <Upload className="w-7 h-7" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-white">Upload workstation photo</p>
                  <p className="text-[11px] text-white/60 mt-1">PNG, JPG, WEBP</p>
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-center gap-2 text-orange-400">
                <CheckCircle2 className="w-5 h-5 text-orange-400" />
                <span className="text-sm font-semibold text-white truncate max-w-[200px]">{selectedFile?.name}</span>
              </div>
            )}
          </div>

          <div className="space-y-5 pt-6 border-t border-white/10">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-7 h-7 rounded-xl bg-orange-500/20 text-orange-400 flex items-center justify-center font-black text-xs border border-orange-500/30">
                <Sliders className="w-3 h-3" />
              </div>
              <h4 className="font-bold text-sm text-white">Task Force & Biomechanics</h4>
            </div>

            <div>
              <div className="flex justify-between text-[10px] font-bold text-white/60 mb-1 tracking-wide uppercase">
                <span>Load Weight</span>
                <span className="text-orange-400 font-mono">{load} kg</span>
              </div>
              <input
                type="range"
                min="0"
                max="3"
                value={load}
                onChange={(e) => setLoad(Number(e.target.value))}
                className="w-full accent-orange-500 bg-white/10 rounded-lg h-1.5"
              />
            </div>

            <div>
              <div className="flex justify-between text-[10px] font-bold text-white/60 mb-1 tracking-wide uppercase">
                <span>Grip Coupling</span>
                <span className="text-orange-400 font-mono">{coupling === 0 ? 'Good' : coupling === 1 ? 'Fair' : 'Poor'}</span>
              </div>
              <input
                type="range"
                min="0"
                max="2"
                value={coupling}
                onChange={(e) => setCoupling(Number(e.target.value))}
                className="w-full accent-orange-500 bg-white/10 rounded-lg h-1.5"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-bold text-white/60 mb-2 tracking-wide uppercase">Horiz. Dist (cm)</label>
                <input
                  type="number"
                  value={horizDist}
                  onChange={(e) => setHorizDist(Number(e.target.value))}
                  className="w-full bg-white/10 border border-white/10 rounded-xl px-3 py-2 text-[11px] text-white font-mono focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500 transition"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-white/60 mb-2 tracking-wide uppercase">Vert. Height (cm)</label>
                <input
                  type="number"
                  value={vertHeight}
                  onChange={(e) => setVertHeight(Number(e.target.value))}
                  className="w-full bg-white/10 border border-white/10 rounded-xl px-3 py-2 text-[11px] text-white font-mono focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500 transition"
                />
              </div>
            </div>
          </div>

          <button
            onClick={handleAnalyze}
            disabled={loading || !selectedFile}
            className={`w-full py-4 px-6 rounded-2xl font-black transition-all flex items-center justify-center gap-3 ${
              loading || !selectedFile
                ? 'bg-white/5 text-white/40 cursor-not-allowed border border-white/10'
                : 'bg-orange-500 text-black-900 shadow-orange-glow hover:shadow-[0_0_60px_-10px_rgba(249,115,22,0.5)] hover:bg-orange-400'
            }`}
          >
            {loading ? <Cpu className="w-5 h-5 animate-spin text-black-900" /> : <ChevronRight className="w-5 h-5 text-black-900" />}
            <span>{loading ? 'Analyzing Biomechanics...' : 'Run Posture Intelligence'}</span>
          </button>
        </div>
      </div>

      {/* Right Area */}
      <div className="lg:col-span-8 space-y-6">
        <div className="bg-black-850 rounded-3xl p-6 shadow-black-glass border border-white/10 animate-fade-in">
          <div className="flex justify-between items-center mb-6">
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-orange-500 shadow-orange-glow"></span>
              <h3 className="font-bold text-sm text-white">AI Biomechanical Skeleton Overlay & Joint Mapping</h3>
            </div>
            {results && (
              <span className="text-[10px] font-mono text-orange-400 bg-orange-500/10 border border-orange-500/20 px-2 py-1 rounded-md">Inference: 18ms</span>
            )}
          </div>

          <div className="bg-black-900 rounded-2xl overflow-hidden border border-white/10 flex items-center justify-center min-h-[460px] relative">
            {!annotatedImage && !previewUrl && (
              <div className="text-center p-12 text-white/60 space-y-4">
                <div className="relative w-20 h-20 rounded-3xl bg-black-800 border border-white/10 flex items-center justify-center mx-auto">
                  <Sliders className="w-8 h-8 text-orange-400" />
                  <div className="absolute inset-0 rounded-3xl border border-orange-500/20 animate-pulse-orange" />
                </div>
                <p className="text-sm font-medium text-white">Upload a photo and run analysis to render COCO-17 skeleton keypoints.</p>
              </div>
            )}
            {previewUrl && !annotatedImage && <img src={previewUrl} className="max-h-[480px] object-contain rounded-xl" alt="Preview" />}
            {annotatedImage && <img src={annotatedImage} className="max-h-[500px] object-contain rounded-xl shadow-[0_20px_50px_-10px_rgba(0,0,0,0.6)]" alt="Annotated" />}
          </div>
        </div>

        {results && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* REBA */}
              <div className="bg-black-850 rounded-3xl p-6 shadow-black-glass border border-white/10 border-l-4 border-l-orange-500">
                <div className="space-y-3">
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="font-bold text-xs text-white/60 uppercase tracking-wider mb-1">REBA Score</h4>
                      <div className="text-3xl font-black text-white font-mono mb-1">
                        {results.reba.final_score} <span className="text-xs font-medium text-white/60">/ 15</span>
                      </div>
                    </div>
                    <span className={`text-[9px] font-black uppercase px-2 py-1 rounded-lg border ${riskBadgeColor(results.reba.final_score, 8, 4)}`}>
                      {results.reba.risk_level}
                    </span>
                  </div>
                  <p className="text-[10px] text-white/60 leading-relaxed">{results.reba.recommended_action}</p>
                </div>
                <div className="mt-4 pt-4 border-t border-white/10 grid grid-cols-3 gap-2 text-xs">
                  <div className="flex flex-col items-center">
                    <span className="text-white/60">Trunk</span>
                    <span className="text-orange-400 font-mono font-bold">{results.reba.components.trunk_score}</span>
                  </div>
                  <div className="flex flex-col items-center">
                    <span className="text-white/60">Neck</span>
                    <span className="text-orange-400 font-mono font-bold">{results.reba.components.neck_score}</span>
                  </div>
                  <div className="flex flex-col items-center">
                    <span className="text-white/60">Upper Arm</span>
                    <span className="text-orange-400 font-mono font-bold">{results.reba.components.upper_arm_score}</span>
                  </div>
                </div>
              </div>

              {/* RULA */}
              <div className="bg-black-850 rounded-3xl p-6 shadow-black-glass border border-white/10 border-l-4 border-l-orange-500">
                <div className="space-y-3">
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="font-bold text-xs text-white/60 uppercase tracking-wider mb-1">RULA Score</h4>
                      <div className="text-3xl font-black text-white font-mono mb-1">
                        {results.rula.final_score} <span className="text-xs font-medium text-white/60">/ 7</span>
                      </div>
                    </div>
                    <span className={`text-[9px] font-black uppercase px-2 py-1 rounded-lg border ${riskBadgeColor(results.rula.final_score, 5, 3)}`}>
                      {results.rula.risk_level}
                    </span>
                  </div>
                  <p className="text-[10px] text-white/60 leading-relaxed">{results.rula.recommended_action}</p>
                </div>
                <div className="mt-4 pt-4 border-t border-white/10 grid grid-cols-2 gap-2 text-xs">
                  <div className="flex flex-col items-center">
                    <span className="text-white/60">Table A</span>
                    <span className="text-orange-400 font-mono font-bold">{results.rula.components.table_a}</span>
                  </div>
                  <div className="flex flex-col items-center">
                    <span className="text-white/60">Table B</span>
                    <span className="text-orange-400 font-mono font-bold">{results.rula.components.table_b}</span>
                  </div>
                </div>
              </div>

              {/* NIOSH */}
              <div className="bg-black-850 rounded-3xl p-6 shadow-black-glass border border-white/10 border-l-4 border-l-orange-500">
                <div className="space-y-3">
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="font-bold text-xs text-white/60 uppercase tracking-wider mb-1">NIOSH Index</h4>
                      <div className="text-3xl font-black text-white font-mono mb-1">{results.niosh.lifting_index}</div>
                    </div>
                    <span className={`text-[9px] font-black uppercase px-2 py-1 rounded-lg border ${results.niosh.lifting_index > 1 ? 'bg-orange-500/10 text-orange-400 border border-orange-500/20' : 'bg-orange-500/10 text-orange-400 border border-orange-500/20'}`}>
                      {results.niosh.risk_level}
                    </span>
                  </div>
                  <p className="text-[10px] text-white/60 leading-relaxed">Recommended Weight Limit: {results.niosh.rwl} kg</p>
                </div>
              </div>
            </div>

            <div className="bg-black-850 rounded-3xl p-6 shadow-black-glass border border-white/10">
              <div className="flex items-center gap-2 mb-5">
                <div className="w-7 h-7 rounded-xl bg-orange-500/20 text-orange-400 flex items-center justify-center font-bold text-xs border border-orange-500/30">
                  <AlertTriangle className="w-3 h-3" />
                </div>
                <h4 className="font-bold text-sm text-white">AI Workstation Remediation Actions</h4>
              </div>
              <div className="space-y-3">
                {results.recommendations.map((rec, idx) => (
                  <div key={idx} className="bg-black-900 border border-white/10 rounded-2xl p-4 text-xs sm:text-sm text-white flex items-start gap-3">
                    <span className="text-orange-400 font-bold">•</span>
                    <span>{rec}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
