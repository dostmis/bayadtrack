<?php

namespace Database\Seeders;

use App\Models\Debtor;
use App\Models\Payment;
use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    public function run(): void
    {
        // Create demo lender account
        $user = User::create([
            'name' => 'Ben Castillo',
            'email' => 'ben@bayadtrack.ph',
            'password' => 'password',
            'role' => 'lender',
        ]);

        // Sample debtors with Filipino names
        $debtorsData = [
            [
                'first_name' => 'Maria', 'last_name' => 'Santos',
                'contact_number' => '0917-555-1234',
                'address' => '123 Rizal St., Barangay San Isidro, Manila',
                'total_debt' => 15000, 'daily_payment' => 300,
                'start_date' => '2025-01-15', 'status' => 'active',
                'notes' => 'Reliable payer.',
            ],
            [
                'first_name' => 'Juan', 'last_name' => 'Dela Cruz',
                'contact_number' => '0918-555-2345',
                'address' => '456 Mabini St., Quezon City',
                'total_debt' => 25000, 'daily_payment' => 500,
                'start_date' => '2025-02-01', 'status' => 'active',
                'notes' => '',
            ],
            [
                'first_name' => 'Elena', 'last_name' => 'Rivera',
                'contact_number' => '0920-555-3456',
                'address' => '789 Bonifacio Ave., Makati City',
                'total_debt' => 8000, 'daily_payment' => 200,
                'start_date' => '2025-03-10', 'status' => 'overdue',
                'notes' => 'Missed payments since last week.',
            ],
            [
                'first_name' => 'Roberto', 'last_name' => 'Gonzales',
                'contact_number' => '0919-555-4567',
                'address' => '321 Aguinaldo Hwy., Cavite',
                'total_debt' => 50000, 'daily_payment' => 1000,
                'start_date' => '2025-01-05', 'status' => 'active',
                'notes' => 'Business loan for sari-sari store.',
            ],
            [
                'first_name' => 'Catherine', 'last_name' => 'Mendoza',
                'contact_number' => '0921-555-5678',
                'address' => '654 Luna St., Pasig City',
                'total_debt' => 12000, 'daily_payment' => 400,
                'start_date' => '2025-02-20', 'status' => 'paused',
                'notes' => 'Medical emergency.',
            ],
            [
                'first_name' => 'Antonio', 'last_name' => 'Reyes',
                'contact_number' => '0922-555-6789',
                'address' => '987 Roxas Blvd., Parañaque',
                'total_debt' => 30000, 'daily_payment' => 600,
                'start_date' => '2024-11-01', 'status' => 'fully_paid',
                'notes' => 'Completed payment on April 15, 2025.',
            ],
            [
                'first_name' => 'Luz', 'last_name' => 'Villanueva',
                'contact_number' => '0923-555-7890',
                'address' => '159 Jacinto St., Caloocan',
                'total_debt' => 18000, 'daily_payment' => 350,
                'start_date' => '2025-03-01', 'status' => 'active',
                'notes' => '',
            ],
            [
                'first_name' => 'Pedro', 'last_name' => 'Aquino',
                'contact_number' => '0924-555-8901',
                'address' => '753 Silang Rd., Batangas',
                'total_debt' => 7500, 'daily_payment' => 250,
                'start_date' => '2025-03-25', 'status' => 'overdue',
                'notes' => 'New debtor. Late on first payments.',
            ],
        ];

        foreach ($debtorsData as $data) {
            $debtor = $user->debtors()->create($data);
            $this->generatePayments($user, $debtor);
        }
    }

    private function generatePayments(User $user, Debtor $debtor): void
    {
        $startDate = $debtor->start_date;
        $endDate = $debtor->status === 'fully_paid'
            ? '2025-04-15'
            : '2025-05-29';

        $current = strtotime($startDate);
        $end = strtotime($endDate);

        while ($current <= $end) {
            // Skip ~30% of days
            if (mt_rand(1, 100) > 30) {
                $daily = (float) $debtor->daily_payment;
                $variation = round((mt_rand(-30, 40) / 100) * $daily, 2);
                $amount = max(0, $daily + $variation);

                $notes = '';
                if ($amount < $daily * 0.8) {
                    $notes = 'Partial payment - short on cash';
                } elseif ($amount > $daily * 1.1) {
                    $notes = 'Including arrears';
                }

                $user->payments()->create([
                    'debtor_id' => $debtor->id,
                    'amount' => $amount,
                    'payment_date' => date('Y-m-d', $current),
                    'payment_time' => sprintf('%02d:%02d', mt_rand(8, 19), mt_rand(0, 59)),
                    'notes' => $notes,
                ]);
            }

            $current = strtotime('+' . (mt_rand(1, 100) > 50 ? 1 : 2) . ' days', $current);
        }
    }
}
