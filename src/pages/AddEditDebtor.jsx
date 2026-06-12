import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../api/client';
import { IconChevronLeft, IconCheck } from '../utils/icons';

const INITIAL_FORM = {
  first_name: '', last_name: '', contact_number: '', address: '',
  total_debt: '', daily_payment: '', start_date: new Date().toISOString().split('T')[0], notes: '',
};

export default function AddEditDebtor() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditing = Boolean(id);

  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(isEditing);

  useEffect(() => {
    if (!id) return;
    (async () => {
      try {
        const data = await api.get(`/debtors/${id}`);
        setForm({
          first_name: data.first_name || '',
          last_name: data.last_name || '',
          contact_number: data.contact_number || '',
          address: data.address || '',
          total_debt: String(data.total_debt || ''),
          daily_payment: String(data.daily_payment || ''),
          start_date: data.start_date?.split('T')[0] || '',
          notes: data.notes || '',
        });
      } catch (err) {
        console.error('Failed to fetch debtor:', err);
        navigate('/debtors');
      } finally {
        setFetching(false);
      }
    })();
  }, [id, navigate]);

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
    setErrors((prev) => ({ ...prev, [field]: '' }));
  };

  const validate = () => {
    const errs = {};
    if (!form.first_name.trim()) errs.first_name = 'First name is required.';
    if (!form.last_name.trim()) errs.last_name = 'Last name is required.';
    if (!form.total_debt || Number(form.total_debt) <= 0) errs.total_debt = 'Must be greater than 0.';
    if (!form.daily_payment || Number(form.daily_payment) <= 0) errs.daily_payment = 'Must be greater than 0.';
    if (!form.start_date) errs.start_date = 'Start date is required.';
    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }

    setLoading(true);
    try {
      if (isEditing) {
        await api.put(`/debtors/${id}`, form);
      } else {
        await api.post('/debtors', form);
      }
      navigate('/debtors');
    } catch (err) {
      setErrors({ form: err.message });
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return (
      <div className="max-w-lg mx-auto space-y-5 animate-pulse">
        <div className="h-8 w-48 bg-slate-200 dark:bg-slate-800 rounded" />
        <div className="h-96 bg-slate-200 dark:bg-slate-800 rounded-2xl" />
      </div>
    );
  }

  return (
    <div className="max-w-lg mx-auto space-y-5">
      <div className="flex items-center gap-3">
        <button onClick={() => navigate(-1)} className="w-10 h-10 flex items-center justify-center rounded-xl bg-white border border-slate-200 text-slate-500 dark:bg-slate-900 dark:border-slate-700 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer focus:outline-none focus:ring-2 focus:ring-brand-500" aria-label="Go back">
          <IconChevronLeft className="w-5 h-5" />
        </button>
        <div>
          <h2 className="text-xl font-heading font-bold text-slate-800 dark:text-slate-100">
            {isEditing ? 'Edit Debtor' : 'Add Debtor'}
          </h2>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="card p-6 space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label htmlFor="firstName" className="label">First Name *</label>
            <input id="firstName" type="text" value={form.first_name} onChange={handleChange('first_name')} className={`input-field ${errors.first_name ? '!border-red-300 !ring-red-500' : ''}`} placeholder="Juan" />
            {errors.first_name && <p className="text-xs text-red-500 mt-1">{errors.first_name}</p>}
          </div>
          <div>
            <label htmlFor="lastName" className="label">Last Name *</label>
            <input id="lastName" type="text" value={form.last_name} onChange={handleChange('last_name')} className={`input-field ${errors.last_name ? '!border-red-300 !ring-red-500' : ''}`} placeholder="Dela Cruz" />
            {errors.last_name && <p className="text-xs text-red-500 mt-1">{errors.last_name}</p>}
          </div>
        </div>
        <div><label htmlFor="contact" className="label">Contact Number</label><input id="contact" type="tel" value={form.contact_number} onChange={handleChange('contact_number')} className="input-field" placeholder="0917-555-1234" /></div>
        <div><label htmlFor="address" className="label">Address</label><input id="address" type="text" value={form.address} onChange={handleChange('address')} className="input-field" placeholder="123 Rizal St., Manila" /></div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label htmlFor="totalDebt" className="label">Total Debt (PHP) *</label>
            <input id="totalDebt" type="number" min="1" step="any" value={form.total_debt} onChange={handleChange('total_debt')} className={`input-field ${errors.total_debt ? '!border-red-300 !ring-red-500' : ''}`} placeholder="15000" />
            {errors.total_debt && <p className="text-xs text-red-500 mt-1">{errors.total_debt}</p>}
          </div>
          <div>
            <label htmlFor="dailyPayment" className="label">Daily Payment (PHP) *</label>
            <input id="dailyPayment" type="number" min="1" step="any" value={form.daily_payment} onChange={handleChange('daily_payment')} className={`input-field ${errors.daily_payment ? '!border-red-300 !ring-red-500' : ''}`} placeholder="300" />
            {errors.daily_payment && <p className="text-xs text-red-500 mt-1">{errors.daily_payment}</p>}
          </div>
        </div>
        <div>
          <label htmlFor="startDate" className="label">Start Date *</label>
          <input id="startDate" type="date" value={form.start_date} onChange={handleChange('start_date')} className={`input-field ${errors.start_date ? '!border-red-300 !ring-red-500' : ''}`} />
          {errors.start_date && <p className="text-xs text-red-500 mt-1">{errors.start_date}</p>}
        </div>
        <div>
          <label htmlFor="notes" className="label">Notes</label>
          <textarea id="notes" rows={3} value={form.notes} onChange={handleChange('notes')} className="input-field resize-none" placeholder="Optional notes..." />
        </div>
        {errors.form && <div className="p-3 rounded-xl bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 text-sm text-red-700 dark:text-red-400">{errors.form}</div>}
        <div className="flex gap-3 pt-2">
          <button type="button" onClick={() => navigate(-1)} className="btn-secondary flex-1">Cancel</button>
          <button type="submit" disabled={loading} className="btn-primary flex-1">
            {loading ? 'Saving...' : <><IconCheck className="w-4 h-4" />{isEditing ? 'Update' : 'Add'} Debtor</>}
          </button>
        </div>
      </form>
    </div>
  );
}
