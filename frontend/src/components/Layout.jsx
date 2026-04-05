import React, { useContext, useState } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { AuthContext } from '../contexts/AuthContext';
import {
  LayoutDashboard, Users, PlusCircle, List, Receipt,
  XCircle, Package, Calculator, LogOut, ChevronLeft, ChevronRight, Gem
} from 'lucide-react';

const menuItems = [
  { label: 'Dashboard', icon: <LayoutDashboard size={18} />, path: '/dashboard', roles: ['superadmin', 'admin', 'user'] },
  { label: 'Customers', icon: <Users size={18} />, path: '/customers', roles: ['superadmin', 'admin', 'user'] },
  { label: 'Create Loan', icon: <PlusCircle size={18} />, path: '/loans/new', roles: ['superadmin', 'admin'] },
  { label: 'JL Stock', icon: <List size={18} />, path: '/loans', roles: ['superadmin', 'admin', 'user'] },
  { label: 'EMI Receipt', icon: <Receipt size={18} />, path: '/emi', roles: ['superadmin', 'admin'] },
  { label: 'Foreclosure', icon: <XCircle size={18} />, path: '/foreclosure', roles: ['superadmin', 'admin'] },
  { label: 'JL Stock View', icon: <Package size={18} />, path: '/stock', roles: ['superadmin', 'admin', 'user'] },
  { label: 'Calculator', icon: <Calculator size={18} />, path: '/calculator', roles: ['superadmin', 'admin', 'user'] },
];

export default function Layout() {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const visibleMenuItems = menuItems.filter(item => item.roles.includes(user?.role));

  return (
    <div className="app-layout">
      <aside className="sidebar" style={{ width: collapsed ? '64px' : '260px' }}>
        <div className="sidebar-header" style={{ justifyContent: collapsed ? 'center' : 'flex-start' }}>
          <Gem size={22} />
          {!collapsed && <span>AlagandraGold</span>}
        </div>
        <ul className="sidebar-menu">
          {visibleMenuItems.map(item => (
            <li key={item.path}>
              <NavLink
                to={item.path}
                className={({ isActive }) => `sidebar-item ${isActive ? 'active' : ''}`}
                title={collapsed ? item.label : ''}
                style={{ justifyContent: collapsed ? 'center' : 'flex-start' }}
              >
                {item.icon}
                {!collapsed && <span>{item.label}</span>}
              </NavLink>
            </li>
          ))}
        </ul>
        <div
          onClick={() => setCollapsed(!collapsed)}
          style={{
            padding: '1rem', cursor: 'pointer', color: 'rgba(255,255,255,0.7)',
            display: 'flex', justifyContent: collapsed ? 'center' : 'flex-end',
            borderTop: '1px solid rgba(255,255,255,0.1)'
          }}
        >
          {collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
        </div>
      </aside>

      <div className="main-content">
        <header className="top-navbar">
          <h2 style={{ fontSize: '1.125rem', fontWeight: 600, color: 'var(--primary-dark)' }}>
            Jewel Loan Management System
          </h2>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: '0.875rem', fontWeight: 600 }}>{user?.username}</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-light)', textTransform: 'capitalize' }}>{user?.role}</div>
            </div>
            <button className="btn btn-outline" onClick={handleLogout} style={{ gap: '0.5rem' }}>
              <LogOut size={16} /> Logout
            </button>
          </div>
        </header>
        <main className="page-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
