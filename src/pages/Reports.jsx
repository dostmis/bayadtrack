import { useMemo } from 'react';
import { sampleDebtors, samplePayments } from '../data/sampleData';
import { PHP, percent } from '../utils/format';
import ProgressBar from '../components/ProgressBar';
import { IconTrendingUp, IconDollar, IconUsers, IconChart } from '../utils/icons';

export default function Reports() {
  const today = new Date().toISOString().split('T')[0];
  const currentMonth = new Date().getMonth();
  const currentYear = new Date().getFullYear();

  const stats = useMemo(() => {
    // Today's collection
    const todayPayments = samplePayments.filter((p) => p.date === today);
    const todayTotal = todayPayments.reduce((s, p) => s + p.amount, 0);

    // Monthly collection
    const monthPayments = samplePayments.filter((p) => {
      const d = new Date(p.date);
      return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
    });
    const monthTotal = monthPayments.reduce((s, p) => s + p.amount, 0);

    // Last 7 days
    const last7Days = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      const dayPayments = samplePayments.filter((p) => p.date === dateStr);
      last7Days.push({
        date: dateStr,
        label: d.toLocaleDateString('en-PH', { weekday: 'short' }),
        total: dayPayments.reduce((s, p) => s + p.amount, 0),
        count: dayPayments.length,
      });
    }

    // Per-debtor summary
    const debtorSummaries = sampleDebtors
      .filter((d) => d.status !== 'fully_paid')
      .map((d) => {
        const paid = samplePayments
          .filter((p) => p.debtorId === d.id)
          .reduce((s, p) => s + p.amount, 0);
        return {
          ...d,
          paidAmount: paid,
          remaining: d.totalDebt - paid,
          progress: percent(paid, d.totalDebt),
        };
      })
      .sort((a, b) => b.remaining - a.remaining);

    // Total stats
    const totalReceivable = sampleDebtors.reduce((s, d) => s + d.totalDebt, 0);
    const totalCollected = samplePayments.reduce((s, p) => s + p.amount, 0);
    const activeCount = sampleDebtors.filter(
      (d) => d.status === 'active' || d.status === 'overdue'
    ).length;

    // Top collector day
    const dayTotals = {};
    samplePayments.forEach((p) => {
      dayTotals[p.date] = (dayTotals[p.date] || 0) + p.amount;
    });
    const bestDay = Object.entries(dayTotals).sort((a, b) => b[1] - a[1])[0];

    return {
      todayTotal,
      monthTotal,
      last7Days,
      debtorSummaries,
      totalReceivable,
      totalCollected,
      activeCount,
      bestDay,
      overallProgress: percent(totalCollected, totalReceivable),
    };
  }, [today]);

  const maxDayTotal = Math.max(...stats.last7Days.map((d) => d.total), 1);

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      <div>
        <h2 className="text-xl font-heading font-bold text-slate-800 md:text-2xl">
          Reports
        </h2>
        <p className="text-sm text-slate-500">Collection insights and summaries</p>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="card p-4">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-8 h-8 rounded-lg bg-brand-50 flex items-center justify-center">
              <IconTrendingUp className="w-4 h-4 text-brand-600" />
            </div>
            <span className="text-xs text-slate-500 font-medium">Today</span>
          </div>
          <p className="text-xl font-heading font-bold text-slate-800">
            {PHP.format(stats.todayTotal)}
          </p>
        </div>

        <div className="card p-4">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-8 h-8 rounded-lg bg-accent-50 flex items-center justify-center">
              <IconDollar className="w-4 h-4 text-accent-600" />
            </div>
            <span className="text-xs text-slate-500 font-medium">This Month</span>
          </div>
          <p className="text-xl font-heading font-bold text-slate-800">
            {PHP.format(stats.monthTotal)}
          </p>
        </div>

        <div className="card p-4">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-8 h-8 rounded-lg bg-purple-50 flex items-center justify-center">
              <IconUsers className="w-4 h-4 text-purple-600" />
            </div>
            <span className="text-xs text-slate-500 font-medium">Active</span>
          </div>
          <p className="text-xl font-heading font-bold text-slate-800">
            {stats.activeCount} debtors
          </p>
        </div>

        <div className="card p-4">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-8 h-8 rounded-lg bg-amber-50 flex items-center justify-center">
              <IconChart className="w-4 h-4 text-amber-600" />
            </div>
            <span className="text-xs text-slate-500 font-medium">Overall</span>
          </div>
          <p className="text-xl font-heading font-bold text-slate-800">
            {stats.overallProgress}%
          </p>
        </div>
      </div>

      {/* 7-Day Collection Chart (bar chart) */}
      <div className="card p-5">
        <h3 className="text-base font-heading font-semibold text-slate-800 mb-4">
          Last 7 Days Collection
        </h3>

        <div className="flex items-end gap-2 h-36">
          {stats.last7Days.map((day) => {
            const heightPct = maxDayTotal > 0 ? (day.total / maxDayTotal) * 100 : 0;
            const isToday = day.date === today;
            return (
              <div key={day.date} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end">
                <span className="text-[10px] font-heading font-semibold text-slate-600">
                  {day.total > 0 ? PHP.format(day.total) : ''}
                </span>
                <div
                  className={`w-full rounded-t-lg transition-all duration-500 ${isToday ? 'bg-brand-500' : 'bg-brand-200'}`}
                  style={{ height: `${Math.max(4, heightPct)}%`, minHeight: day.total > 0 ? '8px' : '3px' }}
                />
                <span className={`text-[10px] font-medium ${isToday ? 'text-brand-600 font-bold' : 'text-slate-400'}`}>
                  {day.label}
                </span>
              </div>
            );
          })}
        </div>

        {stats.bestDay && (
          <p className="text-xs text-slate-400 text-center mt-4">
            Best day: {PHP.format(stats.bestDay[1])} on {new Date(stats.bestDay[0]).toLocaleDateString('en-PH', { month: 'short', day: 'numeric' })}
          </p>
        )}
      </div>

      {/* Per-Debtor Summary */}
      <div className="card p-0 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-50">
          <h3 className="text-base font-heading font-semibold text-slate-800">
            Per Debtor Summary
          </h3>
        </div>
        <div className="divide-y divide-slate-50">
          {stats.debtorSummaries.map((debtor) => (
            <div key={debtor.id} className="px-5 py-3 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm font-heading font-medium text-slate-800">
                  {debtor.firstName} {debtor.lastName}
                </span>
                <span className="text-sm font-heading font-semibold text-slate-800">
                  {PHP.format(debtor.remaining)}
                </span>
              </div>
              <div className="flex items-center gap-3">
                <div className="flex-1">
                  <ProgressBar
                    value={debtor.paidAmount}
                    max={debtor.totalDebt}
                    size="sm"
                    showLabel={false}
                  />
                </div>
                <span className="text-xs text-slate-400 w-10 text-right">
                  {debtor.progress}%
                </span>
              </div>
              <div className="flex justify-between text-xs text-slate-400">
                <span>Paid: {PHP.format(debtor.paidAmount)}</span>
                <span>Daily: {PHP.format(debtor.dailyPayment)}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Summary Card */}
      <div className="card p-5 bg-gradient-to-br from-slate-800 to-slate-900 text-white border-0 shadow-card-lg">
        <h3 className="text-base font-heading font-semibold text-white mb-3">
          Portfolio Summary
        </h3>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="text-xs text-slate-400">Total Receivable</p>
            <p className="text-lg font-heading font-bold">{PHP.format(stats.totalReceivable)}</p>
          </div>
          <div>
            <p className="text-xs text-slate-400">Total Collected</p>
            <p className="text-lg font-heading font-bold text-accent-400">{PHP.format(stats.totalCollected)}</p>
          </div>
          <div>
            <p className="text-xs text-slate-400">Active Debtors</p>
            <p className="text-lg font-heading font-bold">{stats.activeCount}</p>
          </div>
          <div>
            <p className="text-xs text-slate-400">Recovery Rate</p>
            <p className="text-lg font-heading font-bold">{stats.overallProgress}%</p>
          </div>
        </div>
      </div>
    </div>
  );
}
