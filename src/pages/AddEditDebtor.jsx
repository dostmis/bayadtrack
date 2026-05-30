import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { sampleDebtors } from '../data/sampleData';
import { IconChevronLeft, IconCheck } from '../utils/icons';

const INITIAL_FORM = {
  firstName: '',
  lastName: '',
  contactNumber: '',
  address: '',
  totalDebt: '',
  dailyPayment: '',
  startDate: new Date().toISOString().split('T')[0],
  notes: '',
};

export default function AddEditDebtor() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditing = Boolean(id);

  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (id) {
      const debtor = sampleDebtors.find((d) => d.id === id);
      if (debtor) {
        setForm({
          firstName: debtor.firstName || '',
          lastName: debtor.lastName || '',
          contactNumber: debtor.contactNumber || '',
          address: debtor.address || '',
          totalDebt: String(debtor.totalDebt || ''),
          dailyPayment: String(debtor.dailyPayment || ''),
          startDate: debtor.startDate || '',
          notes: debtor.notes || '',
        });
      }
    }
  }, [id]);

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
    setErrors((prev) => ({ ...prev, [field]: '' }));
  };

  const validate = () => {
    const errs = {};
    if (!form.firstName.trim()) errs.firstName = 'First name is required.';
    if (!form.lastName.trim()) errs.lastName = 'Last name is required.';
    if (!form.totalDebt || Number(form.totalDebt) <= 0) errs.totalDebt = 'Must be greater than 0.';
    if (!form.dailyPayment || Number(form.dailyPayment) <= 0) errs.dailyPayment = 'Must be greater than 0.';
    if (!form.startDate) errs.startDate = 'Start date is required.';
    return errs;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }

    setLoading(true);
    // Simulate save
    setTimeout(() => {
      setLoading(false);
      navigate('/debtors');
    }, 600);
  };

  return (
    <div className="max-w-lg mx-auto space-y-5">
      {/* Header */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => navigate(-1)}
          className="w-10 h-10 flex items-center justify-center rounded-xl
                     bg-white border border-slate-200 text-slate-500
                     hover:bg-slate-50 transition-colors cursor-pointer
                     focus:outline-none focus:ring-2 focus:ring-brand-500"
          aria-label="Go back"
        >
          <IconChevronLeft className="w-5 h-5" />
        </button>
        <div>
          <h2 className="text-xl font-heading font-bold text-slate-800">
            {isEditing ? 'Edit Debtor' : 'Add Debtor'}
          </h2>
          <p className="text-sm text-slate-500">
            {isEditing ? 'Update debtor information' : 'Register a new debtor'}
          </p>
        </div>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="card p-6 space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label htmlFor="firstName" className="label">First Name *</label>
            <input
              id="firstName"
              type="text"
              value={form.firstName}
              onChange={handleChange('firstName')}
              className={`input-field ${errors.firstName ? '!border-red-300 !ring-red-500' : ''}`}
              placeholder="Juan"
            />
            {errors.firstName && (
              <p className="text-xs text-red-500 mt-1">{errors.firstName}</p>
            )}
          </div>
          <div>
            <label htmlFor="lastName" className="label">Last Name *</label>
            <input
              id="lastName"
              type="text"
              value={form.lastName}
              onChange={handleChange('lastName')}
              className={`input-field ${errors.lastName ? '!border-red-300 !ring-red-500' : ''}`}
              placeholder="Dela Cruz"
            />
            {errors.lastName && (
              <p className="text-xs text-red-500 mt-1">{errors.lastName}</p>
            )}
          </div>
        </div>

        <div>
          <label htmlFor="contactNumber" className="label">Contact Number</label>
          <input
            id="contactNumber"
            type="tel"
            value={form.contactNumber}
            onChange={handleChange('contactNumber')}
            className="input-field"
            placeholder="0917-555-1234"
          />
        </div>

        <div>
          <label htmlFor="address" className="label">Address</label>
          <input
            id="address"
            type="text"
            value={form.address}
            onChange={handleChange('address')}
            className="input-field"
            placeholder="123 Rizal St., Manila"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label htmlFor="totalDebt" className="label">Total Debt (PHP) *</label>
            <input
              id="totalDebt"
              type="number"
              min="1"
              step="100"
              value={form.totalDebt}
              onChange={handleChange('totalDebt')}
              className={`input-field ${errors.totalDebt ? '!border-red-300 !ring-red-500' : ''}`}
              placeholder="15000"
            />
            {errors.totalDebt && (
              <p className="text-xs text-red-500 mt-1">{errors.totalDebt}</p>
            )}
          </div>
          <div>
            <label htmlFor="dailyPayment" className="label">Daily Payment (PHP) *</label>
            <input
              id="dailyPayment"
              type="number"
              min="1"
              step="50"
              value={form.dailyPayment}
              onChange={handleChange('dailyPayment')}
              className={`input-field ${errors.dailyPayment ? '!border-red-300 !ring-red-500' : ''}`}
              placeholder="300"
            />
            {errors.dailyPayment && (
              <p className="text-xs text-red-500 mt-1">{errors.dailyPayment}</p>
            )}
          </div>
        </div>

        <div>
          <label htmlFor="startDate" className="label">Start Date *</label>
          <input
            id="startDate"
            type="date"
            value={form.startDate}
            onChange={handleChange('startDate')}
            className={`input-field ${errors.startDate ? '!border-red-300 !ring-red-500' : ''}`}
          />
          {errors.startDate && (
            <p className="text-xs text-red-500 mt-1">{errors.startDate}</p>
          )}
        </div>

        <div>
          <label htmlFor="notes" className="label">Notes</label>
          <textarea
            id="notes"
            rows={3}
            value={form.notes}
            onChange={handleChange('notes')}
            className="input-field resize-none"
            placeholder="Optional notes about this debtor..."
          />
        </div>

        {/* Actions */}
        <div className="flex gap-3 pt-2">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="btn-secondary flex-1"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            className="btn-primary flex-1"
          >
            {loading ? (
              'Saving...'
            ) : (
              <>
                <IconCheck className="w-4 h-4" />
                {isEditing ? 'Update Debtor' : 'Add Debtor'}
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
