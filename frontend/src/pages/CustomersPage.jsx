import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { UserPlus, Search, Edit2, Trash2, Image } from 'lucide-react';

const emptyForm = { name: '', phone: '', address: '', photo_url: '' };

export default function CustomersPage() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [editId, setEditId] = useState(null);
  const [searchQ, setSearchQ] = useState('');
  const [msg, setMsg] = useState({ type: '', text: '' });
  const [errors, setErrors] = useState({});

  const fetchCustomers = (q = '') => {
    const url = q
      ? `http://localhost:5000/api/customers/search?q=${encodeURIComponent(q)}`
      : 'http://localhost:5000/api/customers';
    axios.get(url).then(res => setCustomers(res.data)).finally(() => setLoading(false));
  };

  useEffect(() => { fetchCustomers(); }, []);

  const validate = () => {
    const errs = {};
    if (!form.name.trim()) errs.name = 'Name is required';
    if (!form.phone.trim()) errs.phone = 'Phone is required';
    if (!/^\d{10}$/.test(form.phone.trim())) errs.phone = 'Enter valid 10-digit phone';
    if (!form.address.trim()) errs.address = 'Address is required';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    try {
      if (editId) {
        await axios.put(`http://localhost:5000/api/customers/${editId}`, form);
        setMsg({ type: 'success', text: 'Customer updated successfully!' });
      } else {
        await axios.post('http://localhost:5000/api/customers', form);
        setMsg({ type: 'success', text: 'Customer added successfully!' });
      }
      setShowForm(false);
      setForm(emptyForm);
      setEditId(null);
      fetchCustomers(searchQ);
    } catch (err) {
      setMsg({ type: 'error', text: err.response?.data?.message || 'Operation failed' });
    }
  };

  const handleEdit = (c) => {
    setForm({ name: c.name, phone: c.phone, address: c.address, photo_url: c.photo_url || '' });
    setEditId(c.id);
    setShowForm(true);
    setErrors({});
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this customer? All associated loans will also be deleted.')) return;
    try {
      await axios.delete(`http://localhost:5000/api/customers/${id}`);
      setMsg({ type: 'success', text: 'Customer deleted.' });
      fetchCustomers(searchQ);
    } catch (err) {
      setMsg({ type: 'error', text: err.response?.data?.message || 'Delete failed' });
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    setLoading(true);
    fetchCustomers(searchQ);
  };

  return (
    <div>
      <div className="page-header">
        <h1 style={{ fontSize: '1.5rem', fontWeight: 700 }}>Customer Management</h1>
        <button className="btn btn-primary" onClick={() => { setShowForm(!showForm); setForm(emptyForm); setEditId(null); setErrors({}); }}>
          <UserPlus size={16} /> Add Customer
        </button>
      </div>

      {msg.text && (
        <div className={`alert alert-${msg.type === 'success' ? 'success' : 'error'}`} style={{ marginBottom: '1rem' }}>
          {msg.text}
        </div>
      )}

      {showForm && (
        <div className="card">
          <h2 style={{ marginBottom: '1.25rem', fontSize: '1.1rem', fontWeight: 600 }}>
            {editId ? 'Edit Customer' : 'Add New Customer'}
          </h2>
          <form onSubmit={handleSubmit}>
            <div className="form-grid">
              <div className="form-group">
                <label className="form-label">Full Name *</label>
                <input className="form-input" value={form.name}
                  onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Customer full name" />
                {errors.name && <span style={{ color: 'var(--danger)', fontSize: '0.8rem' }}>{errors.name}</span>}
              </div>
              <div className="form-group">
                <label className="form-label">Phone Number *</label>
                <input className="form-input" value={form.phone}
                  onChange={e => setForm({ ...form, phone: e.target.value })} placeholder="10-digit phone" maxLength={10} />
                {errors.phone && <span style={{ color: 'var(--danger)', fontSize: '0.8rem' }}>{errors.phone}</span>}
              </div>
              <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                <label className="form-label">Address *</label>
                <textarea className="form-input" rows={2} value={form.address}
                  onChange={e => setForm({ ...form, address: e.target.value })} placeholder="Customer address" />
                {errors.address && <span style={{ color: 'var(--danger)', fontSize: '0.8rem' }}>{errors.address}</span>}
              </div>
              <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                <label className="form-label">Photo URL (optional)</label>
                <input className="form-input" value={form.photo_url}
                  onChange={e => setForm({ ...form, photo_url: e.target.value })} placeholder="https://..." />
              </div>
            </div>
            <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.5rem' }}>
              <button className="btn btn-primary" type="submit">{editId ? 'Update' : 'Save'} Customer</button>
              <button className="btn btn-outline" type="button" onClick={() => { setShowForm(false); setErrors({}); }}>Cancel</button>
            </div>
          </form>
        </div>
      )}

      <div className="card">
        <form onSubmit={handleSearch} style={{ display: 'flex', gap: '0.75rem', marginBottom: '1.25rem' }}>
          <input className="form-input" value={searchQ}
            onChange={e => setSearchQ(e.target.value)} placeholder="Search by name or ID..." style={{ maxWidth: '300px' }} />
          <button className="btn btn-primary" type="submit"><Search size={16} /> Search</button>
          <button className="btn btn-outline" type="button" onClick={() => { setSearchQ(''); fetchCustomers(''); }}>Clear</button>
        </form>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-light)' }}>Loading customers...</div>
        ) : (
          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Photo</th>
                  <th>Name</th>
                  <th>Phone</th>
                  <th>Address</th>
                  <th>Joined</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {customers.length === 0 ? (
                  <tr><td colSpan={7} style={{ textAlign: 'center', color: 'var(--text-light)', padding: '2rem' }}>No customers found.</td></tr>
                ) : customers.map(c => (
                  <tr key={c.id}>
                    <td><strong>#{c.id}</strong></td>
                    <td>
                      {c.photo_url ? (
                        <img src={c.photo_url} alt={c.name} style={{ width: 36, height: 36, borderRadius: '50%', objectFit: 'cover' }} />
                      ) : (
                        <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'var(--secondary)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--primary)' }}>
                          <Image size={16} />
                        </div>
                      )}
                    </td>
                    <td style={{ fontWeight: 500 }}>{c.name}</td>
                    <td>{c.phone}</td>
                    <td style={{ maxWidth: 180, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{c.address}</td>
                    <td style={{ color: 'var(--text-light)', fontSize: '0.875rem' }}>{new Date(c.created_at).toLocaleDateString('en-IN')}</td>
                    <td>
                      <div style={{ display: 'flex', gap: '0.5rem' }}>
                        <button className="btn btn-outline" style={{ padding: '0.35rem 0.75rem', fontSize: '0.8rem' }} onClick={() => handleEdit(c)}>
                          <Edit2 size={14} /> Edit
                        </button>
                        <button className="btn btn-danger" style={{ padding: '0.35rem 0.75rem', fontSize: '0.8rem' }} onClick={() => handleDelete(c.id)}>
                          <Trash2 size={14} /> Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
