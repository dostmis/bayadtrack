// Utility functions used directly in this file

/**
 * Sample debtors with realistic Filipino names and data
 */
export const sampleDebtors = [
  {
    id: 'd1',
    firstName: 'Maria',
    lastName: 'Santos',
    contactNumber: '0917-555-1234',
    address: '123 Rizal St., Barangay San Isidro, Manila',
    totalDebt: 15000,
    dailyPayment: 300,
    startDate: '2025-01-15',
    status: 'active', // active | fully_paid | paused | overdue
    notes: 'Lender since 2024. Reliable payer.',
  },
  {
    id: 'd2',
    firstName: 'Juan',
    lastName: 'Dela Cruz',
    contactNumber: '0918-555-2345',
    address: '456 Mabini St., Quezon City',
    totalDebt: 25000,
    dailyPayment: 500,
    startDate: '2025-02-01',
    status: 'active',
    notes: '',
  },
  {
    id: 'd3',
    firstName: 'Elena',
    lastName: 'Rivera',
    contactNumber: '0920-555-3456',
    address: '789 Bonifacio Ave., Makati City',
    totalDebt: 8000,
    dailyPayment: 200,
    startDate: '2025-03-10',
    status: 'overdue',
    notes: 'Missed payments since last week. Follow up needed.',
  },
  {
    id: 'd4',
    firstName: 'Roberto',
    lastName: 'Gonzales',
    contactNumber: '0919-555-4567',
    address: '321 Aguinaldo Hwy., Cavite',
    totalDebt: 50000,
    dailyPayment: 1000,
    startDate: '2025-01-05',
    status: 'active',
    notes: 'Business loan for sari-sari store.',
  },
  {
    id: 'd5',
    firstName: 'Catherine',
    lastName: 'Mendoza',
    contactNumber: '0921-555-5678',
    address: '654 Luna St., Pasig City',
    totalDebt: 12000,
    dailyPayment: 400,
    startDate: '2025-02-20',
    status: 'paused',
    notes: 'Temporarily paused due to medical emergency.',
  },
  {
    id: 'd6',
    firstName: 'Antonio',
    lastName: 'Reyes',
    contactNumber: '0922-555-6789',
    address: '987 Roxas Blvd., Parañaque',
    totalDebt: 30000,
    dailyPayment: 600,
    startDate: '2024-11-01',
    status: 'fully_paid',
    notes: 'Completed payment on April 15, 2025.',
  },
  {
    id: 'd7',
    firstName: 'Luz',
    lastName: 'Villanueva',
    contactNumber: '0923-555-7890',
    address: '159 Jacinto St., Caloocan',
    totalDebt: 18000,
    dailyPayment: 350,
    startDate: '2025-03-01',
    status: 'active',
    notes: '',
  },
  {
    id: 'd8',
    firstName: 'Pedro',
    lastName: 'Aquino',
    contactNumber: '0924-555-8901',
    address: '753 Silang Rd., Batangas',
    totalDebt: 7500,
    dailyPayment: 250,
    startDate: '2025-03-25',
    status: 'overdue',
    notes: 'New debtor. Already late on first payments.',
  },
];

/**
 * Generate realistic payment history for each debtor
 */
function generatePayments(debtor) {
  const payments = [];
  const startDate = new Date(debtor.startDate);
  const endDate = debtor.status === 'fully_paid'
    ? new Date('2025-04-15')
    : new Date('2025-05-29');
  let currentDate = new Date(startDate);

  // Simulate payments every 1-2 days on average
  while (currentDate <= endDate) {
    // Skip some days randomly
    if (Math.random() > 0.3) {
      const baseAmount = debtor.dailyPayment;
      const variation = Math.round((Math.random() - 0.3) * baseAmount * 0.4);
      const amount = Math.max(0, baseAmount + variation);

      payments.push({
        id: `p-${debtor.id}-${payments.length + 1}`,
        debtorId: debtor.id,
        debtorName: `${debtor.firstName} ${debtor.lastName}`,
        amount,
        date: currentDate.toISOString().split('T')[0],
        time: `${String(Math.floor(Math.random() * 12) + 8).padStart(2, '0')}:${String(Math.floor(Math.random() * 60)).padStart(2, '0')}`,
        notes: amount < debtor.dailyPayment * 0.8
          ? 'Partial payment - short on cash'
          : amount > debtor.dailyPayment * 1.1
            ? 'Including arrears'
            : '',
      });
    }

    // Advance 1-2 days
    currentDate = new Date(currentDate.getTime() + (Math.random() > 0.5 ? 1 : 2) * 86400000);
  }

  // Sort by date descending
  payments.sort((a, b) => new Date(b.date) - new Date(a.date));
  return payments;
}

export const samplePayments = sampleDebtors.flatMap(generatePayments);

/**
 * Calculate aggregated stats from sample data
 */
export function getDashboardStats() {
  const totalReceivable = sampleDebtors.reduce((sum, d) => sum + d.totalDebt, 0);
  const activeDebtors = sampleDebtors.filter(d => d.status === 'active' || d.status === 'overdue');

  // Calculate total paid per debtor
  const debtorPaidMap = {};
  samplePayments.forEach(p => {
    debtorPaidMap[p.debtorId] = (debtorPaidMap[p.debtorId] || 0) + p.amount;
  });

  const totalCollected = Object.values(debtorPaidMap).reduce((sum, v) => sum + v, 0);
  const remainingBalance = totalReceivable - totalCollected;

  // Today's collection
  const today = new Date().toISOString().split('T')[0];
  const collectionToday = samplePayments
    .filter(p => p.date === today)
    .reduce((sum, p) => sum + p.amount, 0);

  // Recent payments (last 10)
  const recentPayments = [...samplePayments]
    .sort((a, b) => new Date(b.date + 'T' + b.time) - new Date(a.date + 'T' + a.time))
    .slice(0, 8);

  // Debtors with unpaid balance
  const debtorsWithBalance = sampleDebtors
    .filter(d => d.status !== 'fully_paid')
    .map(d => ({
      ...d,
      paidAmount: debtorPaidMap[d.id] || 0,
      remainingBalance: d.totalDebt - (debtorPaidMap[d.id] || 0),
    }))
    .sort((a, b) => b.remainingBalance - a.remainingBalance);

  // Active count
  const activeCount = sampleDebtors.filter(d => d.status === 'active').length;
  const overdueCount = sampleDebtors.filter(d => d.status === 'overdue').length;
  const fullyPaidCount = sampleDebtors.filter(d => d.status === 'fully_paid').length;

  return {
    totalReceivable,
    totalCollected,
    remainingBalance,
    collectionToday,
    activeCount,
    overdueCount,
    fullyPaidCount,
    totalDebtors: sampleDebtors.length,
    activeDebtors,
    recentPayments,
    debtorsWithBalance,
    debtorPaidMap,
  };
}

/**
 * Get payment history for a specific debtor
 */
export function getDebtorPayments(debtorId) {
  return samplePayments
    .filter(p => p.debtorId === debtorId)
    .sort((a, b) => new Date(b.date + 'T' + b.time) - new Date(a.date + 'T' + a.time));
}

/**
 * Get debtor with computed fields
 */
export function getDebtorWithStats(debtorId) {
  const debtor = sampleDebtors.find(d => d.id === debtorId);
  if (!debtor) return null;

  const paidAmount = samplePayments
    .filter(p => p.debtorId === debtorId)
    .reduce((sum, p) => sum + p.amount, 0);

  return {
    ...debtor,
    paidAmount,
    remainingBalance: debtor.totalDebt - paidAmount,
    progressPercent: debtor.totalDebt > 0
      ? Math.round((paidAmount / debtor.totalDebt) * 100)
      : 0,
  };
}

/**
 * Current user (mock auth)
 */
export const currentUser = {
  id: 'u1',
  name: 'Ben Castillo',
  email: 'ben@bayadtrack.ph',
  avatar: null,
  role: 'Lender',
  joinDate: '2024-06-15',
  defaultCurrency: 'PHP',
};
