<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class Debtor extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'user_id',
        'first_name',
        'last_name',
        'contact_number',
        'address',
        'total_debt',
        'daily_payment',
        'start_date',
        'status',
        'notes',
        'archived_at',
    ];

    protected $casts = [
        'total_debt' => 'decimal:2',
        'daily_payment' => 'decimal:2',
        'start_date' => 'date',
        'archived_at' => 'datetime',
    ];

    protected $appends = ['paid_amount', 'remaining_balance', 'progress_percent'];

    // --- Relationships ---

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function payments(): HasMany
    {
        return $this->hasMany(Payment::class);
    }

    // --- Computed Attributes ---

    public function getPaidAmountAttribute(): float
    {
        return (float) ($this->payments_sum_amount ?? $this->payments()->sum('amount'));
    }

    public function getRemainingBalanceAttribute(): float
    {
        return (float) $this->total_debt - $this->paid_amount;
    }

    public function getProgressPercentAttribute(): int
    {
        if ((float) $this->total_debt <= 0) return 0;
        return min(100, (int) round(($this->paid_amount / (float) $this->total_debt) * 100));
    }

    // --- Scopes ---

    public function scopeActive($query)
    {
        return $query->whereIn('status', ['active', 'overdue']);
    }

    public function scopeNotArchived($query)
    {
        return $query->whereNull('archived_at');
    }

    public function scopeArchived($query)
    {
        return $query->whereNotNull('archived_at');
    }

    // --- Archive helpers ---

    public function archive(): void
    {
        $this->update(['archived_at' => now()]);
    }

    public function unarchive(): void
    {
        $this->update(['archived_at' => null]);
    }

    public function getIsArchivedAttribute(): bool
    {
        return $this->archived_at !== null;
    }

    protected function appends(): array
    {
        return ['paid_amount', 'remaining_balance', 'progress_percent', 'is_archived'];
    }
}
