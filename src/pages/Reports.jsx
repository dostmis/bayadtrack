import { useState, useEffect, useCallback } from 'react';
import api from '../api/client';
import { PHP, formatTime } from '../utils/format';
import ProgressBar from '../components/ProgressBar';
import {
  IconTrendingUp, IconDollar, IconUsers, IconChart,
  IconChevronLeft, IconChevronRight, IconReceipt, IconCalendar,
} from '../utils/icons';

// --- Helpers ---

function todayStr() {
  return toLocalDateStr(new Date());
}

function toLocalDateStr(d) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function monthLabel(year, month) {
  return new Date(year, month - 1, 1).toLocaleDateString('en-PH', { month: 'long', year: 'numeric' });
}

function formatDateLong(dateStr) {
  return new Date(dateStr + 'T00:00:00').toLocaleDateString('en-PH', {
    weekday: 'long', month: 'long', day: 'numeric', year: 'numeric',
  });
}

function formatDateShort(dateStr) {
  return new Date(dateStr + 'T00:00:00').toLocaleDateString('en-PH', {
    month: 'short', day: 'numeric', year: 'numeric',
  });
}

// --- Constants ---

const PERIODS = [
  { label: 'Day', value: 'day' },
  { label: 'Month', value: 'month' },
  { label: 'Year', value: 'year' },
];

const now = new Date();
const CURRENT_MONTH = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
const CURRENT_YEAR = now.getFullYear();

export default function Reports() {
  const [stats, setStats] = useState(null);
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [reportLoading, setReportLoading] = useState(true);

  // Filter mode
  const [period, setPeriod] = useState('month');

  // Debtor filter
  const [debtors, setDebtors] = useState([]);
  const [selectedDebtor, setSelectedDebtor] = useState('');

  // Selected values per mode
  const [selectedDate, setSelectedDate] = useState(todayStr());
  const [selectedMonth, setSelectedMonth] = useState(CURRENT_MONTH);
  const [selectedYear, setSelectedYear] = useState(CURRENT_YEAR);

  const today = todayStr();

  // --- Fetch debtors list for filter ---
  useEffect(() => {
    (async () => {
      try {
        const data = await api.get('/debtors');
        setDebtors(data);
      } catch (err) {
        console.error('Failed to fetch debtors:', err);
      }
    })();
  }, []);

  // --- Overall dashboard stats ---
  useEffect(() => {
    (async () => {
      try {
        const data = await api.get('/dashboard/stats');
        setStats(data);
      } catch (err) {
        console.error('Failed to fetch stats:', err);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  // --- Fetch report based on period ---
  const fetchReport = useCallback(async () => {
    setReportLoading(true);
    try {
      const debtorParam = selectedDebtor ? `&debtor_id=${selectedDebtor}` : '';
      let data;
      if (period === 'day') {
        data = await api.get(`/reports/daily?date=${selectedDate}${debtorParam}`);
      } else if (period === 'month') {
        data = await api.get(`/reports/monthly?month=${selectedMonth}${debtorParam}`);
      } else {
        data = await api.get(`/reports/yearly?year=${selectedYear}${debtorParam}`);
      }
      setReport(data);
    } catch (err) {
      console.error('Failed to fetch report:', err);
    } finally {
      setReportLoading(false);
    }
  }, [period, selectedDate, selectedMonth, selectedYear, selectedDebtor]);

  useEffect(() => {
    fetchReport();
  }, [fetchReport]);

  // --- Navigation helpers ---
  const goPrevDay = () => {
    const d = new Date(selectedDate + 'T00:00:00');
    d.setDate(d.getDate() - 1);
    setSelectedDate(toLocalDateStr(d));
  };
  const goNextDay = () => {
    const d = new Date(selectedDate + 'T00:00:00');
    d.setDate(d.getDate() + 1);
    const next = toLocalDateStr(d);
    if (next <= today) setSelectedDate(next);
  };

  const [mYear, mMonth] = selectedMonth.split('-').map(Number);
  const goPrevMonth = () => {
    const d = new Date(mYear, mMonth - 2, 1);
    setSelectedMonth(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`);
  };
  const goNextMonth = () => {
    const d = new Date(mYear, mMonth, 1);
    const next = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    if (next <= CURRENT_MONTH) setSelectedMonth(next);
  };

  const goPrevYear = () => setSelectedYear((y) => y - 1);
  const goNextYear = () => { if (selectedYear < CURRENT_YEAR) setSelectedYear((y) => y + 1); };

  // --- Derived from report ---
  const maxBar = period === 'year'
    ? (report?.max_month_total || 1)
    : (report?.max_day_total || 1);

  // --- Loading skeleton ---
  if (loading) {
    return (
      <div className="max-w-4xl mx-auto space-y-5 animate-pulse">
        <div className="h-8 w-32 bg-slate-200 dark:bg-slate-800 rounded" />
        <div className="grid grid-cols-4 gap-3">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-24 bg-slate-200 dark:bg-slate-800 rounded-2xl" />
          ))}
        </div>
      </div>
    );
  }

  if (!stats) return null;

  // --- Render ---
  return (
    <div className="max-w-4xl mx-auto space-y-5">
      {/* Header */}
      <div>
        <h2 className="text-xl font-heading font-bold text-slate-800 dark:text-slate-100 md:text-2xl">Reports</h2>
        <p className="text-sm text-slate-500 dark:text-slate-400">Collection insights and summaries</p>
      </div>

      {/* Period Tabs + Picker */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        {/* Tabs + Debtor Filter */}
        <div className="flex items-center gap-3 flex-wrap">
        <div className="flex gap-1.5">
          {PERIODS.map((p) => (
            <button
              key={p.value}
              onClick={() => setPeriod(p.value)}
              className={`px-4 py-2 rounded-lg text-sm font-heading font-medium transition-colors duration-150 cursor-pointer min-h-[36px] focus:outline-none focus:ring-2 focus:ring-brand-500
                ${period === p.value
                  ? 'bg-brand-600 text-white'
                  : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 dark:bg-slate-900 dark:border-slate-700 dark:text-slate-400 dark:hover:bg-slate-800'
                }`}
            >
              {p.label}
            </button>
          ))}
        </div>

          {/* Debtor Filter */}
          <div className="relative">
            <select
              value={selectedDebtor}
              onChange={(e) => setSelectedDebtor(e.target.value)}
              className="appearance-none bg-white border border-slate-200 text-slate-800 font-heading font-medium text-sm rounded-lg px-3 py-2 pr-8 cursor-pointer hover:border-slate-300 dark:bg-slate-900 dark:border-slate-700 dark:text-slate-200 dark:hover:border-slate-600 focus:outline-none focus:ring-2 focus:ring-brand-500 min-h-[36px]"
            >
              <option value="">All Debtors</option>
              {debtors.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.first_name} {d.last_name}
                </option>
              ))}
            </select>
            <span className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </span>
          </div>
        </div>

        {/* Picker per mode */}
        <div className="flex items-center gap-1.5">
          {/* --- DAY picker --- */}
          {period === 'day' && (
            <>
              <button onClick={goPrevDay} className="picker-arrow" aria-label="Previous day">
                <IconChevronLeft className="w-4 h-4" />
              </button>
              <input
                type="date"
                value={selectedDate}
                max={today}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="input-field text-sm py-1.5 w-[170px]"
              />
              <button
                onClick={goNextDay}
                disabled={selectedDate >= today}
                className="picker-arrow"
                aria-label="Next day"
              >
                <IconChevronRight className="w-4 h-4" />
              </button>
            </>
          )}

          {/* --- MONTH picker --- */}
          {period === 'month' && (
            <>
              <button onClick={goPrevMonth} className="picker-arrow" aria-label="Previous month">
                <IconChevronLeft className="w-4 h-4" />
              </button>
              <div className="relative">
                <select
                  value={selectedMonth}
                  onChange={(e) => setSelectedMonth(e.target.value)}
                  className="appearance-none bg-white border border-slate-200 text-slate-800 font-heading font-semibold text-sm rounded-lg px-3 py-1.5 pr-8 cursor-pointer hover:border-slate-300 dark:bg-slate-900 dark:border-slate-700 dark:text-slate-200 dark:hover:border-slate-600 focus:outline-none focus:ring-2 focus:ring-brand-500"
                >
                  {(() => {
                    const months = report?.available_months || [];
                    if (!months.includes(selectedMonth)) {
                      months.push(selectedMonth);
                      months.sort().reverse();
                    }
                    return months.map((m) => (
                      <option key={m} value={m}>{monthLabel(...m.split('-').map(Number))}</option>
                    ));
                  })()}
                </select>
                <span className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </span>
              </div>
              <button
                onClick={goNextMonth}
                disabled={selectedMonth >= CURRENT_MONTH}
                className="picker-arrow"
                aria-label="Next month"
              >
                <IconChevronRight className="w-4 h-4" />
              </button>
            </>
          )}

          {/* --- YEAR picker --- */}
          {period === 'year' && (
            <>
              <button onClick={goPrevYear} className="picker-arrow" aria-label="Previous year">
                <IconChevronLeft className="w-4 h-4" />
              </button>
              <div className="relative">
                <select
                  value={selectedYear}
                  onChange={(e) => setSelectedYear(Number(e.target.value))}
                  className="appearance-none bg-white border border-slate-200 text-slate-800 font-heading font-semibold text-sm rounded-lg px-3 py-1.5 pr-8 cursor-pointer hover:border-slate-300 dark:bg-slate-900 dark:border-slate-700 dark:text-slate-200 dark:hover:border-slate-600 focus:outline-none focus:ring-2 focus:ring-brand-500"
                >
                  {(() => {
                    const years = report?.available_years || [];
                    if (!years.includes(selectedYear)) {
                      years.push(selectedYear);
                      years.sort((a, b) => b - a);
                    }
                    return years.map((y) => (
                      <option key={y} value={y}>{y}</option>
                    ));
                  })()}
                </select>
                <span className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </span>
              </div>
              <button
                onClick={goNextYear}
                disabled={selectedYear >= CURRENT_YEAR}
                className="picker-arrow"
                aria-label="Next year"
              >
                <IconChevronRight className="w-4 h-4" />
              </button>
            </>
          )}
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <StatCardSkeleton loading={reportLoading} icon={<IconDollar className="w-4 h-4 text-accent-600 dark:text-accent-400" />} iconBg="bg-accent-50 dark:bg-accent-500/10" label="Collected">
          <p className="text-xl font-heading font-bold text-slate-800 dark:text-slate-100">
            {PHP.format(report?.total_collected || 0)}
          </p>
        </StatCardSkeleton>

        <StatCardSkeleton loading={reportLoading} icon={<IconReceipt className="w-4 h-4 text-brand-600 dark:text-brand-400" />} iconBg="bg-brand-50 dark:bg-brand-500/10" label="Payments">
          <p className="text-xl font-heading font-bold text-slate-800 dark:text-slate-100">
            {report?.payment_count || 0}
          </p>
        </StatCardSkeleton>

        <StatCardSkeleton loading={reportLoading} icon={<IconChart className="w-4 h-4 text-purple-600 dark:text-purple-400" />} iconBg="bg-purple-50 dark:bg-purple-500/10" label={period === 'day' ? 'Debtors' : 'Avg'}>
          <p className="text-xl font-heading font-bold text-slate-800 dark:text-slate-100">
            {period === 'day'
              ? (report?.per_debtor?.length || 0)
              : period === 'month'
                ? PHP.format(report?.payment_count > 0 ? (report.total_collected / new Date(mYear, mMonth, 0).getDate()) : 0)
                : PHP.format(report?.payment_count > 0 ? (report.total_collected / 12) : 0)
            }
          </p>
        </StatCardSkeleton>

        <StatCardSkeleton loading={reportLoading} icon={<IconUsers className="w-4 h-4 text-amber-600 dark:text-amber-400" />} iconBg="bg-amber-50 dark:bg-amber-500/10" label="Debtors">
          <p className="text-xl font-heading font-bold text-slate-800 dark:text-slate-100">
            {report?.per_debtor?.length || 0}
          </p>
        </StatCardSkeleton>
      </div>

      {/* Chart: Day = payment list, Month = daily bars, Year = monthly bars */}
      <div className="card p-5">
        <h3 className="text-base font-heading font-semibold text-slate-800 dark:text-slate-100 mb-1">
          {period === 'day'
            ? `Payments — ${report ? formatDateLong(selectedDate) : '...'}`
            : period === 'month'
              ? `Daily Breakdown — ${report ? monthLabel(mYear, mMonth) : '...'}`
              : `Monthly Breakdown — ${selectedYear}`
          }
          {selectedDebtor && (() => {
            const d = debtors.find(x => String(x.id) === selectedDebtor);
            return d ? ` (${d.first_name} ${d.last_name})` : '';
          })()}
        </h3>
        <p className="text-xs text-slate-400 dark:text-slate-500 mb-4">
          {period === 'day' ? 'All payments recorded on this date' : `Collection per ${period === 'month' ? 'day' : 'month'}`}
        </p>

        {reportLoading ? (
          <div className="h-36 bg-slate-200 dark:bg-slate-800 rounded animate-pulse" />
        ) : period === 'day' ? (
          /* --- Day: payment list --- */
          report?.payments?.length > 0 ? (
            <div className="divide-y divide-slate-50 dark:divide-slate-800 -mx-2">
              {report.payments.map((p) => (
                <div key={p.id} className="flex items-center justify-between px-2 py-2.5">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-8 h-8 rounded-full bg-brand-50 dark:bg-brand-500/10 flex items-center justify-center flex-shrink-0">
                      <IconDollar className="w-3.5 h-3.5 text-brand-600 dark:text-brand-400" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-slate-800 dark:text-slate-200 truncate">{p.debtor_name}</p>
                      {p.time && <p className="text-xs text-slate-400 dark:text-slate-500">{formatTime(p.time)}</p>}
                    </div>
                  </div>
                  <span className="text-sm font-heading font-semibold text-accent-600 dark:text-accent-400 flex-shrink-0 ml-3">
                    {PHP.format(p.amount)}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-400 dark:text-slate-500 text-center py-8">No payments recorded for this date.</p>
          )
        ) : (
          /* --- Month / Year: bar chart --- */
          <div className="overflow-x-auto pb-2 -mx-1">
            <div className={`flex items-end gap-1 min-w-[${period === 'year' ? '500' : '600'}px] h-36 px-1`}
                 style={{ minWidth: period === 'year' ? '500px' : '600px' }}>
              {(period === 'month'
                ? (report?.daily_breakdown || [])
                : (report?.monthly_breakdown || [])
              ).map((item) => {
                const isMonthMode = period === 'month';
                const dateStr = isMonthMode ? item.date : `${selectedYear}-${String(item.month).padStart(2, '0')}`;
                const value = item.total;
                const heightPct = maxBar > 0 ? (value / maxBar) * 100 : 0;
                const clickableDate = isMonthMode ? dateStr : null;

                // Highlight today for month mode
                const isToday = isMonthMode && dateStr === today;
                const currentM = now.getMonth() + 1;
                const currentD = now.getDate();
                const isFuture = isMonthMode
                  ? (selectedMonth === CURRENT_MONTH && item.day > currentD)
                  : (selectedYear === CURRENT_YEAR && item.month > currentM);

                const label = isMonthMode ? item.day : item.label;

                return (
                  <div key={dateStr} className="flex-1 flex flex-col items-center gap-1 h-full justify-end min-w-[18px]">
                    <span className="text-[9px] font-heading font-semibold text-slate-500 dark:text-slate-400 leading-none">
                      {value > 0 ? value.toLocaleString('en-PH', { maximumFractionDigits: 0 }) : ''}
                    </span>
                    <div
                      className={`w-full rounded-t transition-all duration-300 ${
                        isFuture
                          ? 'bg-slate-100 dark:bg-slate-800'
                          : isToday
                            ? 'bg-brand-500 dark:bg-brand-400'
                            : value > 0
                              ? 'bg-accent-400 dark:bg-accent-500/60'
                              : 'bg-slate-200 dark:bg-slate-700'
                      }`}
                      style={{
                        height: `${Math.max(isFuture ? 2 : 4, heightPct)}%`,
                        minHeight: value > 0 ? '8px' : isFuture ? '2px' : '3px',
                      }}
                      title={`${dateStr}: ${PHP.format(value)}`}
                    />
                    <span className={`text-[9px] font-medium ${
                      isToday ? 'text-brand-600 dark:text-brand-400 font-bold' : 'text-slate-400 dark:text-slate-500'
                    }`}>
                      {label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Per-Debtor Breakdown */}
      <div className="card p-0 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-50 dark:border-slate-800">
          <h3 className="text-base font-heading font-semibold text-slate-800 dark:text-slate-100">
            {selectedDebtor
              ? `Payment History — ${debtors.find(d => String(d.id) === selectedDebtor)?.first_name || ''} ${debtors.find(d => String(d.id) === selectedDebtor)?.last_name || ''}`
              : `Collections by Debtor`
            } — {period === 'day' ? formatDateShort(selectedDate) : period === 'month' ? monthLabel(mYear, mMonth) : selectedYear}
          </h3>
        </div>
        <div className="divide-y divide-slate-50 dark:divide-slate-800">
          {reportLoading ? (
            <div className="px-5 py-8 space-y-3">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="h-12 bg-slate-200 dark:bg-slate-800 rounded animate-pulse" />
              ))}
            </div>
          ) : report?.per_debtor?.length > 0 ? (
            report.per_debtor.map((item) => {
              const rem = Math.max(0, item.total_debt - item.total_paid);
              const prog = item.total_debt > 0 ? Math.round((item.total_paid / item.total_debt) * 100) : 0;
              return (
                <div key={item.debtor_id} className="px-5 py-3 space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="text-sm font-heading font-medium text-slate-800 dark:text-slate-200 truncate">
                        {item.first_name} {item.last_name}
                      </span>
                      <span className="text-[10px] text-slate-400 dark:text-slate-500 bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded">
                        {item.payment_count} payment{item.payment_count !== 1 ? 's' : ''}
                      </span>
                    </div>
                    <span className="text-sm font-heading font-semibold text-accent-600 dark:text-accent-400 flex-shrink-0">
                      {PHP.format(item.total_paid)}
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="flex-1">
                      <ProgressBar value={item.total_paid} max={item.total_debt} size="sm" showLabel={false} />
                    </div>
                    <span className="text-xs text-slate-400 dark:text-slate-500 w-9 text-right">{prog}%</span>
                  </div>
                  <div className="flex justify-between text-xs text-slate-400 dark:text-slate-500">
                    <span>Remaining: {PHP.format(rem)}</span>
                    <span>Daily: {PHP.format(item.daily_payment)}</span>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="px-5 py-8 text-center">
              <p className="text-sm text-slate-400 dark:text-slate-500">No payments recorded for this {period}.</p>
            </div>
          )}
        </div>
      </div>

      {/* Portfolio Summary (always overall) */}
      <div className="card p-5 bg-gradient-to-br from-slate-800 to-slate-900 dark:from-slate-800 dark:to-slate-950 text-white border-0 shadow-card-lg">
        <h3 className="text-base font-heading font-semibold text-white mb-3">Portfolio Summary</h3>
        <div className="grid grid-cols-2 gap-4">
          <div><p className="text-xs text-slate-400">Total Receivable</p><p className="text-lg font-heading font-bold">{PHP.format(stats.total_receivable)}</p></div>
          <div><p className="text-xs text-slate-400">Total Collected</p><p className="text-lg font-heading font-bold text-accent-400">{PHP.format(stats.total_collected)}</p></div>
          <div><p className="text-xs text-slate-400">Active Debtors</p><p className="text-lg font-heading font-bold">{stats.active_count}</p></div>
          <div><p className="text-xs text-slate-400">Recovery Rate</p><p className="text-lg font-heading font-bold">{stats.overall_progress}%</p></div>
        </div>
      </div>
    </div>
  );
}

/**
 * Tiny stat card with built-in loading skeleton.
 */
function StatCardSkeleton({ loading, icon, iconBg, label, children }) {
  return (
    <div className="card p-4">
      <div className="flex items-center gap-2 mb-2">
        <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${iconBg}`}>
          {icon}
        </div>
        <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">{label}</span>
      </div>
      {loading ? (
        <div className="h-7 w-20 bg-slate-200 dark:bg-slate-800 rounded animate-pulse" />
      ) : (
        children
      )}
    </div>
  );
}
