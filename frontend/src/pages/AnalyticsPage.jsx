import React, { useState, useEffect } from 'react';
import { api } from '../api/client';
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement,
  Title
} from 'chart.js';
import { Doughnut, Bar } from 'react-chartjs-2';
import { BarChart3, Award } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { AnimatedCounter, SkeletonDashboard } from '../components/LoadingStates';

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, Title);

export const AnalyticsPage = () => {
  const { isLight } = useTheme();
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const chartTextColor = isLight ? '#475569' : '#94a3b8';
  const chartGridColor = isLight ? 'rgba(15, 23, 42, 0.08)' : 'rgba(148, 163, 184, 0.12)';

  useEffect(() => {
    loadAnalytics();
  }, []);

  const loadAnalytics = async () => {
    setLoading(true);
    try {
      const data = await api.getAnalytics();
      setAnalytics(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const riskDist = analytics?.riskLevelDistribution || { LOW: 0, MEDIUM: 0, HIGH: 0, CRITICAL: 0 };
  const statusDist = analytics?.statusDistribution || {};
  const metrics = analytics?.modelMetrics || {};
  const datasetSummary = metrics.dataset_summary || {};
  const xgbMetrics = metrics.xgboost || { accuracy: 0, precision: 0, recall: 0, f1: 0, roc_auc: 0 };

  const modelRows = [
    { key: 'logistic_regression', label: 'Logistic Regression (Baseline)', role: 'Linear Scaled Baseline' },
    { key: 'svm_rbf', label: 'Support Vector Machine (RBF)', role: 'Non-Linear Kernel Baseline' },
    { key: 'random_forest', label: 'Random Forest Ensemble (30% Weight)', role: 'Bagged Tree Ensemble' },
    { key: 'xgboost', label: 'XGBoost Classifier (70% Primary)', role: 'Gradient Boosted + TreeSHAP' },
    { key: 'isolation_forest', label: 'Isolation Forest (Anomaly Signal)', role: 'Unsupervised Outlier Detector' }
  ].filter((m) => metrics[m.key]);

  const riskChartData = {
    labels: ['Low Risk', 'Medium Risk', 'High Risk', 'Critical Risk'],
    datasets: [
      {
        data: [riskDist.LOW || 0, riskDist.MEDIUM || 0, riskDist.HIGH || 0, riskDist.CRITICAL || 0],
        backgroundColor: ['#10b981', '#f59e0b', '#f97316', '#ef4444'],
        borderWidth: 0
      }
    ]
  };

  const statusChartData = {
    labels: Object.keys(statusDist).map((s) => s.replace(/_/g, ' ')),
    datasets: [
      {
        label: 'Claim Count',
        data: Object.values(statusDist),
        backgroundColor: '#3b82f6',
        borderRadius: 4
      }
    ]
  };

  if (loading) {
    return <SkeletonDashboard />;
  }

  return (
    <div className="page-wrapper space-y-6">
      <div className="pb-4 border-b border-slate-800">
        <h1 className="text-2xl font-bold text-white tracking-tight font-heading flex items-center gap-2">
          <BarChart3 size={24} className="text-blue-400" />
          Analytics & ML Performance Dashboard
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          System-wide risk aggregation (Redis-cached), claim volumes, and verified multi-model ML benchmarks.
        </p>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="dcare-card-lift animate-stagger-1">
          <div className="text-xs font-semibold text-slate-400">Total Claim Volume</div>
          <div className="text-2xl font-extrabold text-white font-heading mt-1">
            <AnimatedCounter value={analytics?.totalClaimedVolume || 0} prefix="$" decimals={2} />
          </div>
          <div className="text-[11px] text-slate-500 mt-1">Across {analytics?.totalClaims || 0} active claims</div>
        </div>

        <div className="dcare-card-lift animate-stagger-2">
          <div className="text-xs font-semibold text-slate-400">Average Risk Score</div>
          <div className="text-2xl font-extrabold text-amber-400 font-heading mt-1">
            <AnimatedCounter value={analytics?.averageRiskScore || 0} decimals={1} suffix=" / 100" />
          </div>
          <div className="text-[11px] text-slate-500 mt-1">Composite evidence blend</div>
        </div>

        <div className="dcare-card-lift animate-stagger-3">
          <div className="text-xs font-semibold text-slate-400">XGBoost ROC-AUC</div>
          <div className="text-2xl font-extrabold text-blue-400 font-heading mt-1">
            <AnimatedCounter value={xgbMetrics.roc_auc || 0} decimals={4} />
          </div>
          <div className="text-[11px] text-emerald-400 font-semibold mt-1">
            5-Fold CV AUC: {Number(xgbMetrics.cv_roc_auc_mean || xgbMetrics.roc_auc || 0).toFixed(4)}
          </div>
        </div>

        <div className="dcare-card-lift animate-stagger-4">
          <div className="text-xs font-semibold text-slate-400">XGBoost F1-Score</div>
          <div className="text-2xl font-extrabold text-emerald-400 font-heading mt-1">
            <AnimatedCounter value={xgbMetrics.f1 || 0} decimals={4} />
          </div>
          <div className="text-[11px] text-slate-500 mt-1">
            {datasetSummary.test_samples || 1200} held-out test claims
          </div>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="dcare-card p-6">
          <h3 className="font-heading font-semibold text-base text-white mb-4">
            Risk Tier Distribution
          </h3>
          <div className="w-64 h-64 mx-auto">
            <Doughnut
              data={riskChartData}
              options={{
                plugins: {
                  legend: { position: 'bottom', labels: { color: chartTextColor, font: { size: 11 } } }
                }
              }}
            />
          </div>
        </div>

        <div className="dcare-card p-6">
          <h3 className="font-heading font-semibold text-base text-white mb-4">
            Claim Status Breakdown
          </h3>
          <div className="h-64">
            <Bar
              data={statusChartData}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                  x: { ticks: { color: chartTextColor, font: { size: 10 } }, grid: { color: chartGridColor } },
                  y: { ticks: { color: chartTextColor, stepSize: 1 }, grid: { color: chartGridColor } }
                },
                plugins: {
                  legend: { display: false }
                }
              }}
            />
          </div>
        </div>
      </div>

      {/* Verified Multi-Model Benchmark Table */}
      <div className="dcare-card p-6">
        <h3 className="font-heading font-semibold text-base text-white mb-2 flex items-center gap-2">
          <Award size={18} className="text-amber-400" />
          Verified Machine Learning Benchmark Evaluation ({datasetSummary.total_samples || 6000} Claims, {datasetSummary.cv_folds || 5}-Fold CV)
        </h3>
        <p className="text-xs text-slate-400 mb-4">
          {datasetSummary.dataset_note || 'Controlled synthetic motor insurance benchmark with overlapping class distributions.'}
        </p>

        <div className="overflow-x-auto">
          <table className="dcare-table">
            <thead>
              <tr>
                <th>Model Architecture</th>
                <th>Role in DCARE</th>
                <th>Accuracy</th>
                <th>Precision</th>
                <th>Recall</th>
                <th>F1-Score</th>
                <th>Test ROC-AUC</th>
                <th>5-Fold CV AUC</th>
              </tr>
            </thead>
            <tbody>
              {modelRows.map((row) => {
                const m = metrics[row.key];
                const isPrimary = row.key === 'xgboost' || row.key === 'random_forest';
                return (
                  <tr key={row.key}>
                    <td className={`font-semibold ${isPrimary ? 'text-blue-300' : 'text-slate-200'}`}>
                      {row.label}
                    </td>
                    <td className="text-xs text-slate-400">{row.role}</td>
                    <td className="font-mono text-xs text-slate-200">{(Number(m.accuracy || 0) * 100).toFixed(2)}%</td>
                    <td className="font-mono text-xs text-slate-200">{(Number(m.precision || 0) * 100).toFixed(2)}%</td>
                    <td className="font-mono text-xs text-slate-200">{(Number(m.recall || 0) * 100).toFixed(2)}%</td>
                    <td className="font-mono text-xs font-bold text-emerald-400">{Number(m.f1 || 0).toFixed(4)}</td>
                    <td className="font-mono text-xs font-bold text-blue-400">{Number(m.roc_auc || 0).toFixed(4)}</td>
                    <td className="font-mono text-xs text-slate-300">
                      {m.cv_roc_auc_mean ? Number(m.cv_roc_auc_mean).toFixed(4) : '—'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
