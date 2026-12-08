import React from 'react';
import { Clock, Award, Shield } from 'lucide-react';

interface HomeProps {
  onAnalyzePhoto: () => void;
  onAnalyzeVideo: () => void;
}

export const Home: React.FC<HomeProps> = ({ onAnalyzePhoto, onAnalyzeVideo }) => {
  return (
    <div className="relative min-h-[90vh] flex flex-col overflow-hidden">
      {/* Background gradient glow */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none z-0">
        <div className="absolute top-[-10%] left-[-10%] w-[600px] h-[600px] bg-orange-500/10 rounded-full blur-[120px]"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[600px] h-[600px] bg-orange-500/5 rounded-full blur-[120px]"></div>
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-6 py-20 flex flex-col items-center text-center gap-16">

        {/* Badge */}
        <div className="inline-flex items-center gap-2 bg-white/5 border border-white/10 px-4 py-1.5 rounded-full text-white text-[10px] font-extrabold uppercase tracking-widest">
          <span className="h-2 w-2 rounded-full bg-orange-500 animate-pulse-orange"></span>
          AI POWERED · RESEARCH GRADE

        </div>

        {/* Hero Headline */}
        <h1 className="text-5xl md:text-7xl font-extrabold text-white leading-tight max-w-[600px]">
          Posture risk, scored <br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-400 via-orange-500 to-orange-600">in seconds.</span>
        </h1>

        {/* Subtext */}
        <p className="text-lg text-white/70 max-w-[520px] leading-relaxed mt-6">
          Upload a photo. Our AI reads 133 body keypoints and delivers <br className="hidden md:block" />
          RULA and REBA scores with a professional report.<br className="hidden md:block" />
          <span className="text-white/50">Free, private, no sign-up.</span>
        </p>

        {/* CTA Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 mt-10 justify-center">
          <button onClick={onAnalyzePhoto} className="bg-orange-500 hover:bg-orange-400 text-black-900 font-black px-8 py-4 rounded-xl shadow-orange-glow transition-all flex items-center gap-2 text-base cursor-pointer">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>
            Analyze a photo
          </button>
          <button onClick={onAnalyzeVideo} className="bg-white/5 hover:bg-white/10 text-white font-black px-8 py-4 rounded-xl border border-white/10 transition-all flex items-center gap-2 text-base cursor-pointer">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
            Analyze a video
          </button>
        </div>

        {/* Trust indicators */}
        <div className="flex items-center justify-center gap-6 mt-12 text-white/50 text-xs font-mono">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-orange-400" />
            <span>RULA & REBA</span>
          </div>
          <div className="flex items-center gap-2">
            <Award className="w-4 h-4 text-orange-400" />
            <span>NIOSH Lifting Eq.</span>
          </div>
          <div className="flex items-center gap-2">
            <Shield className="w-4 h-4 text-orange-400" />
            <span>Photos never stored</span>
          </div>
        </div>
      </div>

      {/* Biomechanical Visualization Section */}
      <section className="relative z-10 mt-24 bg-black-800/50 border-y border-white/10 py-32 overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-orange-500/30 to-transparent"></div>

        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">

            {/* Left: Hero image / skeleton visualization */}
            <div className="lg:col-span-7 relative group">
              <div className="relative rounded-3xl overflow-hidden bg-black-900 border border-white/10 shadow-black-glass animate-fade-in">
                <div className="absolute inset-0 bg-gradient-to-b from-black-900/0 to-black-900/80"></div>

                {/* Clean, human-readable skeleton visualization */}
                <div className="w-full h-[600px] flex items-center justify-center relative">
                  <svg
                    className="w-full h-full max-w-[700px] max-h-[600px]"
                    viewBox="0 0 700 650"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <defs>
                      <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
                        <feGaussianBlur stdDeviation="3" result="blur" />
                        <feMerge>
                          <feMergeNode in="blur" />
                          <feMergeNode in="SourceGraphic" />
                        </feMerge>
                      </filter>
                      <marker id="arrowhead" markerWidth="10" markerHeight="7" refX="9" refY="3.5" orient="auto">
                        <polygon fill="#f97316" points="0 0, 10 3.5, 0 7" />
                      </marker>
                    </defs>

                    {/* Reference circle */}
                    <circle cx="350" cy="320" r="230" fill="none" stroke="#1e293b" stroke-width="1" stroke-dasharray="4,4" />

                    {/* Skeleton lines (clean, anatomical, contained) */}
                    <g stroke="#f97316" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" filter="url(#glow)">
                      {/* Spine */}
                      <line x1="350" y1="200" x2="350" y2="330" />
                      {/* Neck */}
                      <line x1="350" y1="165" x2="350" y2="200" />
                      {/* Left upper arm */}
                      <line x1="325" y1="210" x2="290" y2="250" />
                      {/* Left lower arm */}
                      <line x1="290" y1="250" x2="270" y2="340" />
                      {/* Right upper arm */}
                      <line x1="375" y1="210" x2="410" y2="250" />
                      {/* Right lower arm */}
                      <line x1="410" y1="250" x2="430" y2="340" />
                      {/* Left thigh */}
                      <line x1="330" y1="330" x2="320" y2="420" />
                      {/* Left calf */}
                      <line x1="320" y1="420" x2="310" y2="510" />
                      {/* Right thigh */}
                      <line x1="370" y1="330" x2="380" y2="420" />
                      {/* Right calf */}
                      <line x1="380" y1="420" x2="390" y2="510" />
                    </g>

                    {/* Joint dots */}
                    <g fill="#f97316">
                      <circle cx="350" cy="135" r="7" />
                      <circle cx="350" cy="200" r="6" />
                      <circle cx="325" cy="210" r="6" />
                      <circle cx="375" cy="210" r="6" />
                      <circle cx="290" cy="250" r="6" />
                      <circle cx="410" cy="250" r="6" />
                      <circle cx="270" cy="340" r="6" />
                      <circle cx="430" cy="340" r="6" />
                      <circle cx="330" cy="330" r="6" />
                      <circle cx="370" cy="330" r="6" />
                      <circle cx="320" cy="420" r="6" />
                      <circle cx="380" cy="420" r="6" />
                      <circle cx="310" cy="510" r="6" />
                      <circle cx="390" cy="510" r="6" />
                    </g>

                    {/* Angle: Neck Flexion (18°) */}
                    <line x1="350" y1="185" x2="410" y2="185" stroke="#f97316" stroke-width="1" stroke-dasharray="3,3" marker-end="url(#arrowhead)" />
                    <text x="420" y="190" fill="#f97316" font-family="monospace" font-weight="800" font-size="16">18°</text>
                    <text x="420" y="208" fill="#cbd5e1" font-size="12" font-weight="600">NECK FLEXION</text>

                    {/* Angle: Upper Arm Flexion (35°) */}
                    <line x1="410" y1="225" x2="480" y2="210" stroke="#f97316" stroke-width="1" stroke-dasharray="3,3" marker-end="url(#arrowhead)" />
                    <text x="490" y="205" fill="#f97316" font-family="monospace" font-weight="800" font-size="16">35°</text>
                    <text x="490" y="223" fill="#cbd5e1" font-size="12" font-weight="600">UPPER ARM FLEXION</text>

                    {/* Angle: Knee Flexion (32°) */}
                    <line x1="390" y1="400" x2="460" y2="395" stroke="#f97316" stroke-width="1" stroke-dasharray="3,3" marker-end="url(#arrowhead)" />
                    <text x="470" y="400" fill="#f97316" font-family="monospace" font-weight="800" font-size="16">32°</text>
                    <text x="470" y="418" fill="#cbd5e1" font-size="12" font-weight="600">KNEE FLEXION</text>

                    {/* Angle: Ankle Dorsiflexion (6°) */}
                    <line x1="390" y1="495" x2="430" y2="495" stroke="#f97316" stroke-width="1" stroke-dasharray="3,3" marker-end="url(#arrowhead)" />
                    <text x="440" y="500" fill="#f97316" font-family="monospace" font-weight="800" font-size="16">6°</text>
                    <text x="440" y="518" fill="#cbd5e1" font-size="12" font-weight="600">ANKLE DORSIFLEXION</text>
                  </svg>

                  {/* Box object being lifted */}
                  <div className="absolute bottom-[120px] left-[80px] w-48 h-36 bg-white/25 border border-white/30 rounded-lg shadow-2xl rotate-[-10deg] backdrop-blur-sm group-hover:bg-white/35 transition-colors">
                    <div className="w-full h-full bg-white/10 border-t border-white/40 rounded-t-lg" />
                    <div className="absolute bottom-0 left-0 right-0 h-3 bg-white/40 rounded-b-lg" />
                  </div>
                </div>
              </div>
            </div>

            {/* Right: Feature stats */}
            <div className="lg:col-span-5 space-y-6">
              <div className="space-y-6 animate-slide-up delay-100">
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-black-800/40 p-5 rounded-2xl border border-white/10">
                    <div className="w-10 h-10 rounded-xl bg-orange-500/10 text-orange-400 flex items-center justify-center mb-3">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"></path></svg>
                    </div>
                    <h5 className="font-bold text-white text-sm">133</h5>
                    <p className="text-[11px] text-white/60 mt-1">Body keypoints detected</p>
                  </div>
                  <div className="bg-black-800/40 p-5 rounded-2xl border border-white/10">
                    <div className="w-10 h-10 rounded-xl bg-orange-500/10 text-orange-400 flex items-center justify-center mb-3">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg>
                    </div>
                    <h5 className="font-bold text-white text-sm">&lt; 3s</h5>
                    <p className="text-[11px] text-white/60 mt-1">Instant biomechanical score</p>
                  </div>
                </div>
                <div className="bg-black-800/40 p-5 rounded-2xl border border-white/10 mt-6">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-8 h-8 rounded-xl bg-orange-500/20 text-orange-400 flex items-center justify-center font-bold text-sm border border-orange-500/30">
                      <Shield className="w-4 h-4" />
                    </div>
                    <div>
                      <h5 className="font-bold text-white text-sm">Privacy First</h5>
                      <p className="text-[11px] text-white/60">Images are processed locally and never stored on our servers.</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-4 pt-6 border-t border-white/10 animate-slide-up delay-200">
                <h6 className="text-[10px] font-black uppercase tracking-wider text-orange-400">How It Works</h6>
                <div className="space-y-3">
                  {[
                    { num: '01', title: 'Upload', desc: 'A single photo or a short video of the workstation.' },
                    { num: '02', title: 'Detect', desc: 'AI finds the person and 133 body keypoints.' },
                    { num: '03', title: 'Measure', desc: 'Joint angles are calculated in 2D biomechanics.' },
                    { num: '04', title: 'Score', desc: 'RULA & REBA scores delivered in seconds.' },
                    { num: '05', title: 'Report', desc: 'A professional PDF, ready to share.' },
                  ].map((step, idx) => (
                    <div key={idx} className="flex items-center gap-4 text-left">
                      <div className="w-8 h-8 rounded-full bg-orange-500 text-black-900 font-black text-xs flex items-center justify-center shrink-0">
                        {step.num}
                      </div>
                      <div className="flex flex-col">
                        <div className="font-bold text-white text-sm">{step.title}</div>
                        <div className="text-[11px] text-white/60">{step.desc}</div>
                      </div>
                      {idx < 4 && <div className="w-1 h-full bg-white/10 mx-2"></div>}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
