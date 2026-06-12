<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Debtor;
use App\Models\Payment;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class DashboardController extends Controller
{
    public function stats(Request $request)
    {
        $userId = $request->user()->id;

        // Base queries
        $debtorQuery = Debtor::where('user_id', $userId);
        $paymentQuery = Payment::where('user_id', $userId);

        // Aggregate stats
        $totalReceivable = (float) $debtorQuery->sum('total_debt');
        $totalCollected = (float) $paymentQuery->sum('amount');
        $remainingBalance = $totalReceivable - $totalCollected;

        // Today's collection
        $collectionToday = (float) $paymentQuery->clone()
            ->whereDate('payment_date', today())
            ->sum('amount');

        // Debtor counts
        $activeCount = $debtorQuery->clone()->where('status', 'active')->count();
        $overdueCount = $debtorQuery->clone()->where('status', 'overdue')->count();
        $fullyPaidCount = $debtorQuery->clone()->where('status', 'fully_paid')->count();
        $pausedCount = $debtorQuery->clone()->where('status', 'paused')->count();
        $totalDebtors = $debtorQuery->clone()->count();

        // Recent payments (last 8)
        $recentPayments = $paymentQuery->clone()
            ->with('debtor:id,first_name,last_name')
            ->orderBy('payment_date', 'desc')
            ->orderBy('payment_time', 'desc')
            ->limit(8)
            ->get();

        // Debtors with unpaid balance (sorted by remaining)
        $debtorsWithBalance = $debtorQuery->clone()
            ->whereNot('status', 'fully_paid')
            ->withSum('payments', 'amount')
            ->get()
            ->sortByDesc(function ($d) {
                return (float) $d->total_debt - (float) ($d->payments_sum_amount ?? 0);
            })
            ->values();

        // 7-day collection for reports
        $last7Days = [];
        for ($i = 6; $i >= 0; $i--) {
            $date = now()->subDays($i)->format('Y-m-d');
            $total = (float) $paymentQuery->clone()
                ->whereDate('payment_date', $date)
                ->sum('amount');
            $count = $paymentQuery->clone()
                ->whereDate('payment_date', $date)
                ->count();
            $last7Days[] = [
                'date' => $date,
                'label' => now()->subDays($i)->format('D'),
                'total' => $total,
                'count' => $count,
            ];
        }

        // Monthly total
        $monthTotal = (float) $paymentQuery->clone()
            ->whereMonth('payment_date', now()->month)
            ->whereYear('payment_date', now()->year)
            ->sum('amount');

        return response()->json([
            'total_receivable' => $totalReceivable,
            'total_collected' => $totalCollected,
            'remaining_balance' => $remainingBalance,
            'collection_today' => $collectionToday,
            'month_total' => $monthTotal,
            'active_count' => $activeCount,
            'overdue_count' => $overdueCount,
            'fully_paid_count' => $fullyPaidCount,
            'paused_count' => $pausedCount,
            'total_debtors' => $totalDebtors,
            'recent_payments' => $recentPayments,
            'debtors_with_balance' => $debtorsWithBalance,
            'last_7_days' => $last7Days,
            'overall_progress' => $totalReceivable > 0
                ? round(($totalCollected / $totalReceivable) * 100)
                : 0,
        ]);
    }
}
