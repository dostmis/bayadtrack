<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Debtor;
use Illuminate\Http\Request;

class DebtorController extends Controller
{
    public function index(Request $request)
    {
        $query = Debtor::where('user_id', $request->user()->id)
            ->withSum('payments', 'amount');

        // Default: exclude archived. Pass ?archived=1 to see archived only
        if ($request->query('archived') === '1') {
            $query->archived();
        } else {
            $query->notArchived();
        }

        if ($search = $request->query('search')) {
            $query->where(function ($q) use ($search) {
                $q->where('first_name', 'ilike', "%{$search}%")
                  ->orWhere('last_name', 'ilike', "%{$search}%")
                  ->orWhere('contact_number', 'like', "%{$search}%");
            });
        }

        if ($status = $request->query('status')) {
            $query->where('status', $status);
        }

        return response()->json(
            $query->orderByRaw("
                CASE status
                    WHEN 'overdue' THEN 0
                    WHEN 'active' THEN 1
                    WHEN 'paused' THEN 2
                    WHEN 'fully_paid' THEN 3
                END
            ")->orderBy('last_name')->get()
        );
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'first_name' => 'required|string|max:255',
            'last_name' => 'required|string|max:255',
            'contact_number' => 'nullable|string|max:20',
            'address' => 'nullable|string|max:500',
            'total_debt' => 'required|numeric|min:1',
            'daily_payment' => 'required|numeric|min:1',
            'start_date' => 'required|date',
            'notes' => 'nullable|string',
        ]);

        $debtor = $request->user()->debtors()->create($validated);

        return response()->json($debtor, 201);
    }

    public function show(Request $request, Debtor $debtor)
    {
        $this->authorizeDebtor($request, $debtor);

        $debtor->loadSum('payments', 'amount');
        $debtor->load(['payments' => function ($q) {
            $q->orderBy('payment_date', 'desc')
              ->orderBy('payment_time', 'desc')
              ->limit(30);
        }]);

        return response()->json($debtor);
    }

    public function update(Request $request, Debtor $debtor)
    {
        $this->authorizeDebtor($request, $debtor);

        $validated = $request->validate([
            'first_name' => 'sometimes|string|max:255',
            'last_name' => 'sometimes|string|max:255',
            'contact_number' => 'nullable|string|max:20',
            'address' => 'nullable|string|max:500',
            'total_debt' => 'sometimes|numeric|min:1',
            'daily_payment' => 'sometimes|numeric|min:1',
            'start_date' => 'sometimes|date',
            'status' => 'sometimes|in:active,fully_paid,paused,overdue',
            'notes' => 'nullable|string',
        ]);

        $debtor->update($validated);

        return response()->json($debtor);
    }

    public function destroy(Request $request, Debtor $debtor)
    {
        $this->authorizeDebtor($request, $debtor);

        $debtor->delete();

        return response()->json(['message' => 'Debtor deleted']);
    }

    public function forceDestroy(Request $request, Debtor $debtor)
    {
        $this->authorizeDebtor($request, $debtor);

        // Soft-delete first to keep record, then force delete
        // Payments cascade via foreign key constraint
        $debtor->payments()->delete();
        $debtor->forceDelete();

        return response()->json(['message' => 'Debtor and all payments permanently deleted.']);
    }

    // --- Archive / Unarchive ---

    public function archive(Request $request, Debtor $debtor)
    {
        $this->authorizeDebtor($request, $debtor);

        $debtor->archive();

        return response()->json([
            'message' => 'Debtor archived.',
            'debtor' => $debtor,
        ]);
    }

    public function unarchive(Request $request, Debtor $debtor)
    {
        $this->authorizeDebtor($request, $debtor);

        $debtor->unarchive();

        return response()->json([
            'message' => 'Debtor restored.',
            'debtor' => $debtor,
        ]);
    }

    private function authorizeDebtor(Request $request, Debtor $debtor): void
    {
        if ($debtor->user_id !== $request->user()->id) {
            abort(403, 'Unauthorized');
        }
    }
}
