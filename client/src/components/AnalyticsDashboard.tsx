import React from 'react';
import { Shield, CheckCircle, AlertTriangle, TrendingUp, Users, Award, BarChart3 } from 'lucide-react';

export const AnalyticsDashboard: React.FC = () => {
  const stats = [
    {
      label: 'Total Audits',
      value: '1,482',
      icon: Users,
      color: 'text-orange-400',
      bg: 'bg-orange-500/10',
      border: 'border-orange-500/20',
      trend: '+14% this month',
      trendColor: 'text-orange-400',
    },
    {
      label: 'High Risk Alerts',
      value: '38',
      icon: AlertTriangle,
      color: 'text-orange-400',
      bg: 'bg-orange-500/10',
      border: 'border-orange-500/20',
      trend: '-5 resolved this week',
      trendColor: 'text-orange-400',
    },
    {
      label: 'Compliance Score',
      value: '94.2%',
      icon: Shield,
      color: 'text-orange-400',
      bg: 'bg-orange-500/10',
      border: 'border-orange-500/20',
      trend: 'ISO 11228-3 Certified',
      trendColor: 'text-orange-400',
    },
    {
      label: 'Avg REBA Index',
      value: '3.4',
      icon: BarChart3,
      color: 'text-orange-400',
      bg: 'bg-orange-500/10',
      border: 'border-orange-500/20',
      trend: 'Low Risk Threshold',
      trendColor: 'text-orange-400',
    },
  ];

  const logs = [
    { id: '1', ws: 'WS-A12-Assembly', op: 'Operator #402', method: 'REBA + NIOSH', score: '3', level: 'Low', levelColor: 'text-orange-400', badge: 'Passed', badgeColor: 'bg-orange-500/10 text-orange-400 border border-orange-500/20', time: '2026-12-08 14:22' },
    { id: '2', ws: 'WS-B04-Logistics', op: 'Operator #118', method: 'RULA + REBA', score: '9', level: 'High', levelColor: 'text-red-400', badge: 'Action Required', badgeColor: 'bg-red-500/10 text-red-400 border border-red-500/20', time: '2026-12-08 13:05' },
    { id: '3', ws: 'WS-C09-Packaging', op: 'Operator #882', method: 'NIOSH Lifting', score: '1.1', level: 'Safe', levelColor: 'text-orange-400', badge: 'Passed', badgeColor: 'bg-orange-500/10 text-orange-400 border border-orange-500/20', time: '2026-12-08 11:40' },
    { id: '4', ws: 'WS-D01-Welding', op: 'Operator #205', method: 'REBA + RULA', score: '11', level: 'Critical', levelColor: 'text-red-400', badge: 'Immediate Action', badgeColor: 'bg-red-500/10 text-red-400 border border-red-500/20', time: '2026-12-08 10:15' },
  ];

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, idx) => (
          <div key={idx} className="bg-black-850 rounded-3xl p-6 shadow-black-glass border border-white/10 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-white/60">
                <span className="text-[10px] font-black uppercase tracking-wider">{stat.label}</span>
                <stat.icon className="w-5 h-5" />
              </div>
              <div className={`w-8 h-8 rounded-xl flex items-center justify-center ${stat.bg} ${stat.border} ${stat.color}`}>
                <stat.icon className="w-5 h-5" />
              </div>
            </div>
            <div className="text-3xl font-black text-white font-mono">{stat.value}</div>
            <p className={`text-[10px] font-bold ${stat.trendColor}`}>{stat.trend}</p>
          </div>
        ))}
      </div>

      <div className="bg-black-850 rounded-3xl p-6 shadow-black-glass border border-white/10 space-y-4">
        <div className="flex justify-between items-center">
          <h3 className="font-bold text-base text-white flex items-center gap-2">
            <Award className="w-5 h-5 text-orange-400" />
            Enterprise Workstation Compliance Logs
          </h3>
          <span className="text-[10px] font-mono text-white/60 flex items-center gap-1">
            <div className="w-2 h-2 rounded-full bg-orange-400 animate-pulse-orange"></div>
            Live Sync Active
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-[11px] text-white font-mono">
            <thead className="bg-black-800 border-b border-white/10 text-white/60 uppercase tracking-wider font-black">
              <tr>
                <th className="px-4 py-3">Workstation ID</th>
                <th className="px-4 py-3">Operator</th>
                <th className="px-4 py-3">Method</th>
                <th className="px-4 py-3">Risk Score</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {logs.map((log) => (
                <tr key={log.id} className="hover:bg-black-900/50 transition group">
                  <td className="px-4 py-3 font-bold text-white">{log.ws}</td>
                  <td className="px-4 py-3">{log.op}</td>
                  <td className="px-4 py-3 text-white/60">{log.method}</td>
                  <td className={`px-4 py-3 font-bold ${log.levelColor}`}>{log.score} ({log.level})</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-0.5 rounded-md text-[9px] font-bold border ${log.badgeColor}`}>{log.badge}</span>
                  </td>
                  <td className="px-4 py-3 text-white/60">{log.time}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
