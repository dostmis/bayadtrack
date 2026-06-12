<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Debtor;
use App\Models\Payment;
use Illuminate\Http\Request;

class PaymentController extends Controller
{
    public function index(Request $request)
    {
        $query = Payment::where('user_id', $request->user()->id)
            ->with('debtor:id,first_name,last_name');

        // Date filters
        if ($dateFilter = $request->query('date')) {
            if ($dateFilter === 'today') {
                $query->whereDate('payment_date', today());
            } elseif ($dateFilter === 'week') {
                $query->whereBetween('payment_date', [now()->startOfWeek(), now()->endOfWeek()]);
            } elseif ($dateFilter === 'month') {
                $query->whereMonth('payment_date', now()->month)
                      ->whereYear('payment_date', now()->year);
            }
        }

        // Search by debtor name
        if ($search = $request->query('search')) {
            $query->whereHas('debtor', function ($q) use ($search) {
                $q->where('first_name', 'ilike', "%{$search}%")
                  ->orWhere('last_name', 'ilike', "%{$search}%");
            });
        }

        return response()->json(
            $query->orderBy('payment_date', 'desc')
                  ->orderBy('payment_time', 'desc')
                  ->limit(100)
                  ->get()
        );
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'debtor_id' => 'required|exists:debtors,id',
            'amount' => 'required|numeric|min:0.01',
            'payment_date' => 'required|date',
            'payment_time' => 'nullable|date_format:H:i',
            'notes' => 'nullable|string',
        ]);

        // Verify debtor belongs to user
        $debtor = Debtor::where('id', $validated['debtor_id'])
            ->where('user_id', $request->user()->id)
            ->firstOrFail();

        $payment = $request->user()->payments()->create([
            'debtor_id' => $debtor->id,
            'amount' => $validated['amount'],
            'payment_date' => $validated['payment_date'],
            'payment_time' => $validated['payment_time'] ?? now()->format('H:i'),
            'notes' => $validated['notes'] ?? '',
        ]);

        // Check if debtor is now fully paid
        $totalPaid = $debtor->payments()->sum('amount');
        if ((float) $totalPaid >= (float) $debtor->total_debt) {
            $debtor->update(['status' => 'fully_paid']);
        }

        $debtor->loadSum('payments', 'amount');

        return response()->json([
            'payment' => $payment,
            'debtor' => $debtor,
            'new_remaining' => (float) $debtor->total_debt - (float) $totalPaid,
        ], 201);
    }

    public function show(Request $request, Payment $payment)
    {
        if ($payment->user_id !== $request->user()->id) {
            abort(403, 'Unauthorized');
        }

        return response()->json($payment->load('debtor:id,first_name,last_name'));
    }

    public function update(Request $request, Payment $payment)
    {
        if ($payment->user_id !== $request->user()->id) {
            abort(403, 'Unauthorized');
        }

        $validated = $request->validate([
            'amount' => 'sometimes|numeric|min:0.01',
            'payment_date' => 'sometimes|date',
            'payment_time' => 'nullable|date_format:H:i',
            'notes' => 'nullable|string',
        ]);

        $payment->update($validated);

        // Re-check if debtor status needs updating
        $debtor = $payment->debtor;
        $totalPaid = (float) $debtor->payments()->sum('amount');
        if ((float) $totalPaid >= (float) $debtor->total_debt) {
            $debtor->update(['status' => 'fully_paid']);
        } elseif ($debtor->status === 'fully_paid') {
            $debtor->update(['status' => 'active']);
        }

        return response()->json([
            'payment' => $payment->load('debtor:id,first_name,last_name'),
            'debtor' => $debtor->fresh()->loadSum('payments', 'amount'),
        ]);
    }

    public function destroy(Request $request, Payment $payment)
    {
        if ($payment->user_id !== $request->user()->id) {
            abort(403, 'Unauthorized');
        }

        $debtorId = $payment->debtor_id;
        $payment->delete();

        // Re-check debtor status after deletion
        $debtor = Debtor::find($debtorId);
        if ($debtor) {
            $totalPaid = (float) $debtor->payments()->sum('amount');
            if ($debtor->status === 'fully_paid' && $totalPaid < (float) $debtor->total_debt) {
                $debtor->update(['status' => 'active']);
            }
        }

        return response()->json(['message' => 'Payment deleted']);
    }
}
