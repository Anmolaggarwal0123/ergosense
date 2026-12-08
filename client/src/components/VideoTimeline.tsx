import React, { useState } from 'react';
import { Activity, Upload, Cpu, Play, Clock } from 'lucide-react';
import { VideoAnalysisData } from '../types/ergo';

const ChevronRightIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
  </svg>
);

export const VideoTimeline: React.FC = () => {
  const [selectedVideo, setSelectedVideo] = useState<File | null>(null);
  const [videoName, setVideoName] = useState<string>('');
  const [videoLoading, setVideoLoading] = useState<boolean>(false);
  const [videoData, setVideoData] = useState<VideoAnalysisData | null>(null);

  const handleVideoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedVideo(file);
      setVideoName(file.name);
      setVideoData(null);
    }
  };

  const handleAnalyzeVideo = async () => {
    if (!selectedVideo) return;
    setVideoLoading(true);

    const formData = new FormData();
    formData.append('file', selectedVideo);

    try {
      const res = await fetch('/api/analyze-video', {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();
      if (res.ok) {
        setVideoData(data);
      } else {
        alert(data.detail || 'Video analysis failed.');
      }
    } catch (err) {
      console.error(err);
      alert('Network error during video analysis.');
    } finally {
      setVideoLoading(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      <div className="lg:col-span-4 space-y-6">
        <div className="bg-black-850 rounded-3xl p-6 shadow-black-glass border border-white/10 animate-slide-up">
          <div className="flex items-center gap-2 mb-6">
            <div className="w-8 h-8 rounded-xl bg-orange-500/20 text-orange-400 flex items-center justify-center font-black text-sm border border-orange-500/30">
              <Upload className="w-4 h-4" />
            </div>
            <h3 className="font-bold text-base text-white">Upload Workstation Video</h3>
          </div>

          <div
            onClick={() => document.getElementById('videoInput')?.click()}
            className="border-2 border-dashed border-white/10 rounded-2xl p-8 text-center cursor-pointer bg-black-900/50 transition-all group hover:border-orange-500/50 hover:bg-black-850/80"
          >
            <input id="videoInput" type="file" className="hidden" accept="video/*" onChange={handleVideoChange} />
            {!videoName ? (
              <div className="space-y-3">
                <div className="w-14 h-14 rounded-2xl bg-orange-500/10 text-orange-400 flex items-center justify-center mx-auto group-hover:scale-110 transition border border-orange-500/20">
                  <Upload className="w-7 h-7" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-white">Upload MP4 / MOV video</p>
                  <p className="text-[11px] text-white/60 mt-1">Multi-frame ergonomic audit</p>
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-center gap-2 text-orange-400">
                <Play className="w-5 h-5 text-orange-400" />
                <span className="text-sm font-semibold text-white truncate max-w-[200px]">{videoName}</span>
              </div>
            )}
          </div>

          <button
            onClick={handleAnalyzeVideo}
            disabled={videoLoading || !selectedVideo}
            className={`w-full py-4 px-6 rounded-2xl font-black transition-all flex items-center justify-center gap-3 ${
              videoLoading || !selectedVideo
                ? 'bg-white/5 text-white/40 cursor-not-allowed border border-white/10'
                : 'bg-orange-500 text-black-900 shadow-orange-glow hover:shadow-[0_0_60px_-10px_rgba(249,115,22,0.5)] hover:bg-orange-400'
            }`}
          >
            {videoLoading ? <Cpu className="w-5 h-5 animate-spin text-black-900" /> : <ChevronRightIcon />}
            <span>{videoLoading ? 'Processing Video Frames...' : 'Analyze Video Timeline'}</span>
          </button>
        </div>
      </div>

      <div className="lg:col-span-8 space-y-6">
        <div className="bg-black-850 rounded-3xl p-6 shadow-black-glass border border-white/10 animate-fade-in">
          <div className="flex items-center gap-2 mb-6">
            <Activity className="w-5 h-5 text-orange-400" />
            <h3 className="font-bold text-base text-white">Ergonomic Risk Timeline & Frame Metrics</h3>
          </div>

          {!videoData ? (
            <div className="bg-black-900 rounded-2xl border border-white/10 p-12 text-center text-white/60">
              <Clock className="w-12 h-12 text-white/60 mx-auto mb-4 opacity-50" />
              <p className="text-sm font-medium text-white">Upload a video clip and run analysis to generate timeline telemetry.</p>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="grid grid-cols-3 gap-4">
                <div className="bg-black-800/40 rounded-2xl p-4 text-center border border-white/10">
                  <div className="text-[10px] font-bold text-white/60 uppercase tracking-wider mb-1">Total Duration</div>
                  <div className="text-2xl font-black text-white font-mono">{videoData.total_duration}s</div>
                </div>
                <div className="bg-black-800/40 rounded-2xl p-4 text-center border border-white/10">
                  <div className="text-[10px] font-bold text-white/60 uppercase tracking-wider mb-1">Average REBA</div>
                  <div className="text-2xl font-black text-orange-400 font-mono">{videoData.average_reba}</div>
                </div>
                <div className="bg-black-800/40 rounded-2xl p-4 text-center border border-white/10">
                  <div className="text-[10px] font-bold text-white/60 uppercase tracking-wider mb-1">Peak REBA</div>
                  <div className="text-2xl font-black text-orange-500 font-mono">{videoData.peak_reba}</div>
                </div>
              </div>

              <div className="bg-black-900 rounded-2xl p-6 border border-white/10 space-y-3">
                <div className="flex justify-between items-center mb-3">
                  <h4 className="text-[10px] font-bold text-white/60 uppercase tracking-wider">Sampled Frame Telemetry</h4>
                  <span className="text-[10px] font-mono text-orange-400">{videoData.timeline.length} frames sampled</span>
                </div>
                <div className="space-y-2 max-h-[320px] overflow-y-auto pr-2">
                  {videoData.timeline.map((item, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between bg-black-800 px-4 py-3 rounded-xl border border-white/10 text-xs font-mono"
                    >
                      <span className="text-white/60">Timestamp: {item.timestamp}s</span>
                      <span className="text-[10px] text-white/60">Frame {item.frame}</span>
                      <div className="flex gap-4">
                        <span className="text-orange-400 font-bold">REBA: {item.reba}</span>
                        <span className="text-white/60">RULA: {item.rula}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
