import React, { useState } from 'react';
import { Navbar } from './components/Navbar';
import { Home } from './components/Home';
import { ImageScanner } from './components/ImageScanner';
import { VideoTimeline } from './components/VideoTimeline';
import { AnalyticsDashboard } from './components/AnalyticsDashboard';

export default function App() {
  const [activeTab, setActiveTab] = useState<string>('home');

  return (
    <div className="min-h-screen bg-black-900 text-white flex flex-col font-sans selection:bg-orange-500/30 selection:text-black-900">
      <Navbar activeTab={activeTab} setActiveTab={setActiveTab} />

      <main className="max-w-7xl mx-auto px-6 py-10 flex-grow w-full">
        {activeTab === 'home' && <Home onAnalyzePhoto={() => setActiveTab('scanner')} onAnalyzeVideo={() => setActiveTab('video')} />}
        {activeTab === 'scanner' && <ImageScanner />}
        {activeTab === 'video' && <VideoTimeline />}
        {activeTab === 'analytics' && <AnalyticsDashboard />}
      </main>
    </div>
  );
}
