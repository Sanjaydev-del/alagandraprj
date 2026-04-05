import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

export default function LoanCreatePage() {
  const [customers, setCustomers] = useState([]);
  const [form, setForm] = useState({
    customer_id: '',
    jewel_weight: '',
    gold_rate_per_gram: '',
    interest_rate: '1.5',
  });
  const [calculated, setCalculated] = useState({ net_weight: 0, loan_amount: 0 });
  const [msg, setMsg] = useState({ type: '', text: '' });
  const [errors, setErrors] = useState({});
  const navigate = useNavigate();

  useEffect(() => {
    axios.get('http://localhost:5000/api/customers').then(res => setCustomers(res.data));
  }, []);

  useEffect(() => {
    const weight = parseFloat(form.jewel_weight) || 0;
    const rate = parseFloat(form.gold_rate_per_gram) || 0;
    const net = weight * 0.92; // ~92% purity factor
    const loanAmt = net * rate * 0.75; // 75% of jewel value
    setCalculated({ net_weight: net.toFixed(2), loan_amount: loanAmt.toFixed(2) });
  }, [form.jewel_weight, form.gold_rate_per_gram]);

  const validate = () => {
    const errs = {};
    if (!form.customer_id) errs.customer_id = 'Select a customer';
    if (!form.jewel_weight || parseFloat(form.jewel_weight) <= 0) errs.jewel_weight = 'Enter valid weight';
    if (!form.gold_rate_per_gram || parseFloat(form.gold_rate_per_gram) <= 0) errs.gold_rate_per_gram = 'Enter valid rate';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    try {
      await axios.post('http://localhost:5000/api/loans', {
        ...form,
        net_weight: calculated.net_weight,
        loan_amount: calculated.loan_amount,
      });
      setMsg({ type: 'success', text: 'Loan created successfully!' });
      setTimeout(() => navigate('/loans'), 1500);
    } catch (err) {
      setMsg({ type: 'error', text: err.response?.data?.message || 'Failed to create loan' });
    }
  };

  return (
    <div>
      <div className="page-header">
        <h1 style={{ fontSize: '1.5rem', fontWeight: 700 }}>Create New Jewel Loan</h1>
      </div>

      {msg.text && <div className={`alert alert-${msg.type === 'success' ? 'success' : 'error'}`}>{msg.text}</div>}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: '1.5rem' }}>
        <div className="card">
          <h2 style={{ marginBottom: '1.25rem', fontSize: '1.1rem', fontWeight: 600 }}>Loan Details</h2>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Customer *</label>
              <select className="form-input" value={form.customer_id}
                onChange={e => setForm({ ...form, customer_id: e.target.value })}>
                <option value="">-- Select Customer --</option>
                {customers.map(c => <option key={c.id} value={c.id}>{c.name} (#{c.id})</option>)}
              </select>
              {errors.customer_id && <span style={{ color: 'var(--danger)', fontSize: '0.8rem' }}>{errors.customer_id}</span>}
            </div>
            <div className="form-grid">
              <div className="form-group">
                <label className="form-label">Jewel Weight (grams) *</label>
                <input className="form-input" type="number" step="0.01" min="0"
                  value={form.jewel_weight} onChange={e => setForm({ ...form, jewel_weight: e.target.value })}
                  placeholder="e.g. 20.50" />
                {errors.jewel_weight && <span style={{ color: 'var(--danger)', fontSize: '0.8rem' }}>{errors.jewel_weight}</span>}
              </div>
              <div className="form-group">
                <label className="form-label">Gold Rate per gram (₹) *</label>
                <input className="form-input" type="number" step="0.01" min="0"
                  value={form.gold_rate_per_gram} onChange={e => setForm({ ...form, gold_rate_per_gram: e.target.value })}
                  placeholder="e.g. 6500" />
                {errors.gold_rate_per_gram && <span style={{ color: 'var(--danger)', fontSize: '0.8rem' }}>{errors.gold_rate_per_gram}</span>}
              </div>
              <div className="form-group">
                <label className="form-label">Monthly Interest Rate (%)</label>
                <input className="form-input" type="number" step="0.01" min="0"
                  value={form.interest_rate} onChange={e => setForm({ ...form, interest_rate: e.target.value })} />
              </div>
            </div>
            <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1rem' }}>
              <button className="btn btn-primary" type="submit" style={{ padding: '0.75rem 2rem' }}>
                Create Loan
              </button>
              <button className="btn btn-outline" type="button" onClick={() => navigate('/loans')}>Cancel</button>
            </div>
          </form>
        </div>

        <div>
          <div className="card" style={{ borderLeft: '4px solid var(--primary)', background: '#f0fdf4' }}>
            <h3 style={{ marginBottom: '1rem', color: 'var(--primary-dark)', fontWeight: 600 }}>Auto Calculation</h3>
            <div style={{ marginBottom: '1rem' }}>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-light)' }}>Net Weight (92% purity)</p>
              <p style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--primary)' }}>
                {calculated.net_weight} <span style={{ fontSize: '0.875rem' }}>grams</span>
              </p>
            </div>
            <div>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-light)' }}>Eligible Loan Amount (75%)</p>
              <p style={{ fontSize: '1.75rem', fontWeight: 700, color: 'var(--primary-dark)' }}>
                ₹{Number(calculated.loan_amount).toLocaleString('en-IN')}
              </p>
            </div>
            <div style={{ marginTop: '1rem', fontSize: '0.75rem', color: 'var(--text-light)', borderTop: '1px solid #bbf7d0', paddingTop: '0.75rem' }}>
              Formula: Weight × 0.92 × Rate × 0.75
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
