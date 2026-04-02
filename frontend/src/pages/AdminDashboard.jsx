import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  BarChart3, 
  Package, 
  Users as UsersIcon, 
  Trash2, 
  Calendar, 
  CheckCircle2, 
  Clock, 
  Truck,
  Save,
  AlertCircle
} from 'lucide-react';

function AdminDashboard() {
  const [orders, setOrders] = useState([]);
  const [users, setUsers] = useState([]);
  const [activeTab, setActiveTab] = useState('overview');
  const [editingDates, setEditingDates] = useState({});
  const navigate = useNavigate();

  useEffect(() => {
    fetchOrders();
    fetchUsers();
  }, []);

  const fetchOrders = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) return navigate('/admin/login');

      const res = await fetch('http://localhost:3001/api/orders/all', {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (res.ok) {
        const data = await res.json();
        setOrders(data);
      } else {
        navigate('/admin/login');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchUsers = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('http://localhost:3001/api/users/all', {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (res.ok) {
        const data = await res.json();
        setUsers(data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const updateOrder = async (id, status, deliveryDate, price) => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`http://localhost:3001/api/orders/${id}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ status, deliveryDate, price })
      });

      if (res.ok) {
        fetchOrders();
        // Clear editing state for this order
        setEditingDates(prev => {
          const newState = { ...prev };
          delete newState[id];
          return newState;
        });
      }
    } catch (err) {
      console.error(err);
    }
  };

  const deleteOrder = async (orderId) => {
    if (!window.confirm('Are you sure you want to delete this order?')) return;
    
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`http://localhost:3001/api/orders/${orderId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (res.ok) {
        fetchOrders();
      } else {
        const data = await res.json();
        alert(data.error || 'Failed to delete order');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const deleteUser = async (userId) => {
    if (!window.confirm('Are you sure you want to delete this user? This will also delete all their orders.')) return;
    
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`http://localhost:3001/api/users/${userId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (res.ok) {
        fetchUsers();
        fetchOrders(); // Refresh orders as well since they are deleted too
      } else {
        const data = await res.json();
        alert(data.error || 'Failed to delete user');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDateChange = (orderId, value) => {
    setEditingDates(prev => ({
      ...prev,
      [orderId]: value
    }));
  };

  return (
    <div className="admin-layout">
      {/* Sidebar Navigation */}
      <div className="admin-sidebar glass-panel">
        <div className="sidebar-brand">
          <Truck className="brand-icon" />
          <h3 className="sidebar-title">Admin Hub</h3>
        </div>
        <ul className="sidebar-menu">
          <li className={activeTab === 'overview' ? 'active' : ''} onClick={() => setActiveTab('overview')}>
            <BarChart3 size={20} /> Overview
          </li>
          <li className={activeTab === 'orders' ? 'active' : ''} onClick={() => setActiveTab('orders')}>
            <Package size={20} /> Manage Orders
          </li>
          <li className={activeTab === 'users' ? 'active' : ''} onClick={() => setActiveTab('users')}>
            <UsersIcon size={20} /> View Users
          </li>
        </ul>
      </div>

      <div className="admin-content">
        {activeTab === 'overview' && (
          <div className="tab-pane fade-in">
            <h2 className="section-header">Dashboard Overview</h2>
            <div className="stats-grid">
              <div className="glass-panel stat-card">
                <div className="stat-icon-wrapper blue">
                  <Package />
                </div>
                <h2>{orders.length}</h2>
                <p>Total Orders</p>
              </div>
              <div className="glass-panel stat-card">
                <div className="stat-icon-wrapper orange">
                  <Clock />
                </div>
                <h2>{orders.filter(o => o.status === 'Pending').length}</h2>
                <p>Pending Review</p>
              </div>
              <div className="glass-panel stat-card">
                <div className="stat-icon-wrapper green">
                  <UsersIcon />
                </div>
                <h2>{users.length}</h2>
                <p>Active Users</p>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'orders' && (
          <div className="tab-pane fade-in">
            <div className="header-with-action">
              <h2 className="section-header">Manage Orders</h2>
              <button className="btn btn-secondary" onClick={fetchOrders}><Clock size={16} /> Refresh</button>
            </div>
            <div className="table-responsive glass-panel">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Order ID</th>
                    <th>Customer</th>
                    <th>Pickup</th>
                    <th>Delivery Date</th>
                    <th>Price ($)</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map(order => (
                    <tr key={order.id}>
                      <td className="monospace-id">#{order.id.slice(-6).toUpperCase()}</td>
                      <td>
                        <div className="user-cell">
                          <div className="user-avatar-small">{order.customerName[0]}</div>
                          {order.customerName}
                        </div>
                      </td>
                      <td>{new Date(order.pickupDate).toLocaleDateString()}</td>
                      <td>
                        <div className="delivery-date-cell">
                          <input 
                            type="date" 
                            className="form-input date-picker-small"
                            value={editingDates[order.id] !== undefined ? editingDates[order.id] : (order.deliveryDate || '')}
                            onChange={(e) => handleDateChange(order.id, e.target.value)}
                          />
                          {editingDates[order.id] !== undefined && (
                            <button 
                              className="btn-save-date" 
                              onClick={() => updateOrder(order.id, order.status, editingDates[order.id], order.price)}
                              title="Save Delivery Date"
                            >
                              <Save size={16} />
                            </button>
                          )}
                        </div>
                      </td>
                      <td>
                        <input 
                          type="number" 
                          className="form-input" 
                          style={{ width: '80px', padding: '0.25rem' }}
                          defaultValue={order.price}
                          onBlur={(e) => updateOrder(order.id, order.status, order.deliveryDate, e.target.value)}
                        />
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                          <select 
                            className="status-select-modern" 
                            value={order.status} 
                            onChange={(e) => updateOrder(order.id, e.target.value, order.deliveryDate, order.price)}
                          >
                            <option value="Pending">Pending</option>
                            <option value="Washing">Washing</option>
                            <option value="Ironing">Ironing</option>
                            <option value="Ready">Ready</option>
                            <option value="Delivered">Delivered</option>
                          </select>
                          <button 
                            className="btn-delete" 
                            onClick={() => deleteOrder(order.id)}
                            title="Delete Order"
                            style={{ width: '30px', height: '30px' }}
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {orders.length === 0 && (
                    <tr><td colSpan="7" className="empty-message"><Package size={48} /><p>No orders found.</p></td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'users' && (
          <div className="tab-pane fade-in">
            <h2 className="section-header">Registered Users</h2>
            <div className="table-responsive glass-panel">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>User ID</th>
                    <th>Username</th>
                    <th>Role</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map(u => (
                    <tr key={u.id}>
                      <td className="monospace-id">#{u.id.slice(-6).toUpperCase()}</td>
                      <td>
                        <div className="user-cell">
                          <div className="user-avatar-small">{u.username[0]}</div>
                          {u.username}
                        </div>
                      </td>
                      <td>
                        <span className={`role-badge role-${u.roles}`}>
                          {u.roles}
                        </span>
                      </td>
                      <td>
                        {u.username !== 'admin' && (
                          <button 
                            className="btn-delete" 
                            onClick={() => deleteUser(u.id)}
                            title="Delete User"
                          >
                            <Trash2 size={18} />
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                  {users.length === 0 && (
                    <tr><td colSpan="4" className="empty-message"><UsersIcon size={48} /><p>No users found.</p></td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default AdminDashboard;
