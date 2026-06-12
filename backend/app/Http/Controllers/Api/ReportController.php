<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Payment;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class ReportController extends Controller
{
    /**
     * Daily collection report.
     * Query: ?date=YYYY-MM-DD (defaults to today)
     */
    public function daily(Request $request)
    {
        $userId = $request->user()->id;
        $date = $request->query('date', today()->format('Y-m-d'));
        $debtorId = $request->query('debtor_id');

        $paymentQuery = Payment::where('user_id', $userId)
            ->whereDate('payment_date', $date);

        if ($debtorId) {
            $paymentQuery->where('debtor_id', $debtorId);
        }

        $totalCollected = (float) $paymentQuery->clone()->sum('amount');
        $paymentCount = $paymentQuery->clone()->count();

        // List of payments for the day
        $payments = $paymentQuery->clone()
            ->with('debtor:id,first_name,last_name')
            ->orderBy('payment_time')
            ->get()
            ->map(function ($p) {
                return [
                    'id' => $p->id,
                    'debtor_id' => $p->debtor_id,
                    'debtor_name' => $p->debtor->first_name . ' ' . $p->debtor->last_name,
                    'amount' => (float) $p->amount,
                    'time' => $p->payment_time ? substr($p->payment_time, 0, 5) : null,
                    'notes' => $p->notes,
                ];
            });

        // Per-debtor breakdown
        $perDebtor = $this->perDebtorBreakdown($paymentQuery);

        // Available dates (any date with payments, for navigation)
        $availableDates = Payment::where('user_id', $userId)
            ->selectRaw("DISTINCT DATE(payment_date) as d")
            ->orderByDesc('d')
            ->pluck('d')
            ->toArray();

        if (empty($availableDates)) {
            $availableDates = [today()->format('Y-m-d')];
        }

        return response()->json([
            'period' => 'day',
            'date' => $date,
            'day_name' => \Carbon\Carbon::parse($date)->format('l, F j, Y'),
            'total_collected' => $totalCollected,
            'payment_count' => $paymentCount,
            'payments' => $payments,
            'per_debtor' => $perDebtor,
            'available_dates' => $availableDates,
        ]);
    }

    /**
     * Monthly collection report.
     * Query: ?month=YYYY-MM (defaults to current month)
     */
    public function monthly(Request $request)
    {
        $userId = $request->user()->id;
        $month = $request->query('month', now()->format('Y-m'));
        $debtorId = $request->query('debtor_id');

        [$year, $monthNum] = explode('-', $month);
        $year = (int) $year;
        $monthNum = (int) $monthNum;

        $paymentQuery = Payment::where('user_id', $userId)
            ->whereMonth('payment_date', $monthNum)
            ->whereYear('payment_date', $year);

        if ($debtorId) {
            $paymentQuery->where('debtor_id', $debtorId);
        }

        $totalCollected = (float) $paymentQuery->clone()->sum('amount');
        $paymentCount = $paymentQuery->clone()->count();

        // Daily breakdown for the whole month
        $daysInMonth = cal_days_in_month(CAL_GREGORIAN, $monthNum, $year);
        $dailyBreakdown = [];
        $maxDayTotal = 0;

        $dailyTotals = $paymentQuery->clone()
            ->selectRaw('DATE(payment_date) as date, SUM(amount) as total, COUNT(*) as count')
            ->groupBy(DB::raw('DATE(payment_date)'))
            ->orderBy('date')
            ->get()
            ->keyBy('date');

        for ($d = 1; $d <= $daysInMonth; $d++) {
            $dateStr = sprintf('%04d-%02d-%02d', $year, $monthNum, $d);
            $dayData = $dailyTotals->get($dateStr);
            $total = $dayData ? (float) $dayData->total : 0;
            $count = $dayData ? (int) $dayData->count : 0;

            if ($total > $maxDayTotal) {
                $maxDayTotal = $total;
            }

            $dailyBreakdown[] = [
                'date' => $dateStr,
                'day' => $d,
                'label' => substr(\Carbon\Carbon::parse($dateStr)->format('D'), 0, 1),
                'total' => $total,
                'count' => $count,
            ];
        }

        $perDebtor = $this->perDebtorBreakdown($paymentQuery);

        // All months from first payment to now
        $availableMonths = $this->availableMonths($userId);

        return response()->json([
            'period' => 'month',
            'month' => $month,
            'year' => $year,
            'month_num' => $monthNum,
            'month_name' => \Carbon\Carbon::createFromDate($year, $monthNum, 1)->format('F'),
            'total_collected' => $totalCollected,
            'payment_count' => $paymentCount,
            'daily_breakdown' => $dailyBreakdown,
            'max_day_total' => $maxDayTotal,
            'per_debtor' => $perDebtor,
            'available_months' => $availableMonths,
        ]);
    }

    /**
     * Yearly collection report.
     * Query: ?year=YYYY (defaults to current year)
     */
    public function yearly(Request $request)
    {
        $userId = $request->user()->id;
        $year = (int) $request->query('year', now()->year);
        $debtorId = $request->query('debtor_id');

        $paymentQuery = Payment::where('user_id', $userId)
            ->whereYear('payment_date', $year);

        if ($debtorId) {
            $paymentQuery->where('debtor_id', $debtorId);
        }

        $totalCollected = (float) $paymentQuery->clone()->sum('amount');
        $paymentCount = $paymentQuery->clone()->count();

        // Monthly breakdown for the year
        $monthlyBreakdown = [];
        $maxMonthTotal = 0;

        $monthlyTotals = $paymentQuery->clone()
            ->selectRaw('EXTRACT(MONTH FROM payment_date) as m, SUM(amount) as total, COUNT(*) as count')
            ->groupBy(DB::raw('EXTRACT(MONTH FROM payment_date)'))
            ->orderBy('m')
            ->get()
            ->keyBy('m');

        for ($m = 1; $m <= 12; $m++) {
            $monthData = $monthlyTotals->get($m);
            $total = $monthData ? (float) $monthData->total : 0;
            $count = $monthData ? (int) $monthData->count : 0;

            if ($total > $maxMonthTotal) {
                $maxMonthTotal = $total;
            }

            $monthlyBreakdown[] = [
                'month' => $m,
                'label' => \Carbon\Carbon::createFromDate($year, $m, 1)->format('M'),
                'total' => $total,
                'count' => $count,
            ];
        }

        $perDebtor = $this->perDebtorBreakdown($paymentQuery);

        // Available years
        $availableYears = Payment::where('user_id', $userId)
            ->selectRaw('DISTINCT EXTRACT(YEAR FROM payment_date) as y')
            ->orderByDesc('y')
            ->pluck('y')
            ->map(fn($y) => (int) $y)
            ->toArray();

        if (empty($availableYears)) {
            $availableYears = [now()->year];
        }

        return response()->json([
            'period' => 'year',
            'year' => $year,
            'total_collected' => $totalCollected,
            'payment_count' => $paymentCount,
            'monthly_breakdown' => $monthlyBreakdown,
            'max_month_total' => $maxMonthTotal,
            'per_debtor' => $perDebtor,
            'available_years' => $availableYears,
        ]);
    }

    // --- Helpers ---

    private function perDebtorBreakdown($paymentQuery)
    {
        return $paymentQuery->clone()
            ->select('debtor_id', DB::raw('SUM(amount) as total_paid'), DB::raw('COUNT(*) as payment_count'))
            ->with(['debtor' => function ($q) {
                $q->select('id', 'first_name', 'last_name', 'total_debt', 'daily_payment', 'status');
            }])
            ->groupBy('debtor_id')
            ->orderByDesc('total_paid')
            ->get()
            ->map(function ($row) {
                $debtor = $row->debtor;
                $paid = (float) $row->total_paid;
                return [
                    'debtor_id' => $row->debtor_id,
                    'first_name' => $debtor->first_name ?? 'Unknown',
                    'last_name' => $debtor->last_name ?? '',
                    'total_debt' => (float) ($debtor->total_debt ?? 0),
                    'daily_payment' => (float) ($debtor->daily_payment ?? 0),
                    'status' => $debtor->status ?? 'active',
                    'total_paid' => $paid,
                    'payment_count' => (int) $row->payment_count,
                ];
            })
            ->values();
    }

    private function availableMonths($userId)
    {
        $earliest = Payment::where('user_id', $userId)
            ->orderBy('payment_date')
            ->first();

        $start = $earliest
            ? \Carbon\Carbon::parse($earliest->payment_date)->startOfMonth()
            : now()->startOfMonth();
        $end = now()->startOfMonth();

        $months = [];
        $cursor = $start->copy();
        while ($cursor->lte($end)) {
            $months[] = $cursor->format('Y-m');
            $cursor->addMonth();
        }

        return array_reverse($months);
    }
}
