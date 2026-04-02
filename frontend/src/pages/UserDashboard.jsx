import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  PlusCircle, 
  History, 
  Activity, 
  Calendar, 
  Package, 
  CheckCircle2, 
  Clock, 
  Star,
  ChevronRight,
  Info
} from 'lucide-react';

function UserDashboard() {
  const [orders, setOrders] = useState([]);
  const [pickupDate, setPickupDate] = useState('');
  const [itemsCount, setItemsCount] = useState(1);
  const [activeTab, setActiveTab] = useState('active');
  const [user, setUser] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const userStr = localStorage.getItem('user');
    if (userStr) setUser(JSON.parse(userStr));
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) return navigate('/auth');

      const res = await fetch('http://localhost:3001/api/orders/my-orders', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setOrders(data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('http://localhost:3001/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ pickupDate, itemsCount })
      });

      if (res.ok) {
        setPickupDate('');
        setItemsCount(1);
        fetchOrders(); // Refresh orders
        setActiveTab('active'); // Switch to active orders tab
      }
    } catch (err) {
      console.error(err);
    }
  };

  const getStatusIndex = (status) => {
    const statuses = ['Pending', 'Washing', 'Ironing', 'Ready', 'Delivered'];
    return statuses.indexOf(status);
  };

  const activeOrders = orders.filter(o => o.status !== 'Delivered');
  const pastOrders = orders.filter(o => o.status === 'Delivered');

  return (
    <div className="fade-in">
      {/* Hero Section */}
      <div className="user-hero">
        <div className="user-hero-content">
          <h1>Welcome back, {user?.username || 'Guest'}! 🌟</h1>
          <p>Your laundry is in safe hands. Track your active orders or schedule a new pickup below.</p>
        </div>
      </div>

      {/* Modern Tab Navigation */}
      <div className="dashboard-nav-tabs">
        <div 
          className={`nav-tab ${activeTab === 'active' ? 'active' : ''}`}
          onClick={() => setActiveTab('active')}
        >
          <Activity size={20} /> Active Orders ({activeOrders.length})
        </div>
        <div 
          className={`nav-tab ${activeTab === 'new' ? 'active' : ''}`}
          onClick={() => setActiveTab('new')}
        >
          <PlusCircle size={20} /> Schedule Pickup
        </div>
        <div 
          className={`nav-tab ${activeTab === 'history' ? 'active' : ''}`}
          onClick={() => setActiveTab('history')}
        >
          <History size={20} /> Order History
        </div>
      </div>

      <div className="dashboard-content">
        {/* Active Orders Tab */}
        {activeTab === 'active' && (
          <div className="tab-pane fade-in">
            <div className="orders-grid">
              {activeOrders.map(order => (
                <div key={order.id} className="glass-panel order-card-premium">
                  <div className="order-card-header">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <Package className="text-primary" size={20} />
                      <span style={{ fontWeight: '700' }}>#{order.id.slice(-6).toUpperCase()}</span>
                    </div>
                    <span className={`status-badge status-${order.status.toLowerCase()}`}>
                      {order.status}
                    </span>
                  </div>
                  
                  <div className="order-card-body">
                    <div className="info-grid-modern">
                      <div className="info-item-modern">
                        <label>Pickup Date</label>
                        <span>{new Date(order.pickupDate).toLocaleDateString()}</span>
                      </div>
                      <div className="info-item-modern" style={{ background: order.deliveryDate ? 'rgba(16, 185, 129, 0.05)' : '' }}>
                        <label>Delivery Date</label>
                        <span style={{ color: order.deliveryDate ? '#10b981' : '#f59e0b', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                          {order.deliveryDate ? (
                            <><CheckCircle2 size={16} /> {new Date(order.deliveryDate).toLocaleDateString()}</>
                          ) : (
                            <><Clock size={16} /> Pending...</>
                          )}
                        </span>
                      </div>
                    </div>

                    <div className="info-grid-modern" style={{ marginTop: '1rem' }}>
                      <div className="info-item-modern">
                        <label>Items</label>
                        <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                          <Star size={16} style={{ color: '#f59e0b' }} /> {order.itemsCount} Units
                        </span>
                      </div>
                      <div className="info-item-modern" style={{ border: order.price > 0 ? '1px solid var(--primary)' : 'none' }}>
                        <label>{order.price > 0 ? 'Confirmed Total' : 'Estimated Total'}</label>
                        <span style={{ fontWeight: 'bold', color: order.price > 0 ? 'var(--primary)' : 'inherit' }}>
                          ${order.price > 0 ? order.price.toFixed(2) : (order.itemsCount * 2).toFixed(2)}
                        </span>
                      </div>
                    </div>

                    {/* Modern Timeline Tracking */}
                    <div className="order-timeline">
                      {['Pending', 'Washing', 'Ironing', 'Ready', 'Delivered'].map((step, idx) => {
                        const currentIdx = getStatusIndex(order.status);
                        const isCompleted = idx < currentIdx;
                        const isCurrent = idx === currentIdx;
                        
                        return (
                          <div key={step} className="timeline-step">
                            <div className={`step-circle ${isCompleted ? 'completed' : ''} ${isCurrent ? 'current' : ''}`}>
                              {isCompleted ? <CheckCircle2 size={16} /> : (idx + 1)}
                            </div>
                            <span className={`step-label ${isCurrent ? 'active' : ''}`}>{step}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              ))}
              {activeOrders.length === 0 && (
                <div className="empty-message glass-panel" style={{ gridColumn: '1 / -1' }}>
                  <Package size={48} />
                  <h3>No Active Orders</h3>
                  <p>Ready for fresh clothes? Schedule a pickup to get started!</p>
                  <button className="btn btn-primary" style={{ marginTop: '1.5rem' }} onClick={() => setActiveTab('new')}>
                    <PlusCircle size={18} /> New Request
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Schedule Pickup Tab */}
        {activeTab === 'new' && (
          <div className="tab-pane fade-in" style={{ maxWidth: '600px', margin: '0 auto' }}>
            <div className="glass-panel" style={{ padding: '3rem' }}>
              <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
                <div className="stat-icon-wrapper blue" style={{ width: '64px', height: '64px' }}>
                  <Calendar size={32} />
                </div>
                <h2 style={{ fontSize: '1.75rem', marginBottom: '0.5rem' }}>Schedule Pickup</h2>
                <p style={{ color: '#64748b' }}>Choose a convenient time for us to collect your laundry.</p>
              </div>

              <form onSubmit={handleSubmit}>
                <div className="form-group" style={{ marginBottom: '1.5rem' }}>
                  <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Calendar size={18} /> Preferred Pickup Date
                  </label>
                  <input 
                    type="date" 
                    className="form-input custom-input"
                    style={{ fontSize: '1.1rem', padding: '0.85rem' }}
                    value={pickupDate}
                    onChange={(e) => setPickupDate(e.target.value)}
                    required
                  />
                </div>
                <div className="form-group" style={{ marginBottom: '1.5rem' }}>
                  <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Package size={18} /> Estimated Number of Items
                  </label>
                  <input 
                    type="number" 
                    className="form-input custom-input"
                    style={{ fontSize: '1.1rem', padding: '0.85rem' }}
                    min="1"
                    value={itemsCount}
                    onChange={(e) => setItemsCount(e.target.value)}
                    required
                  />
                </div>

                <div className="glass-panel" style={{ marginBottom: '2rem', background: 'rgba(99, 102, 241, 0.05)', border: '1px dashed var(--primary)', textAlign: 'center', padding: '1rem' }}>
                  <p style={{ fontSize: '0.9rem', color: '#64748b', marginBottom: '0.25rem' }}>Estimated Bill</p>
                  <h2 style={{ color: 'var(--primary)', fontSize: '2rem' }}>${(itemsCount * 2.0).toFixed(2)}</h2>
                  <p style={{ fontSize: '0.75rem', color: '#94a3b8' }}>($2.00 per item base rate)</p>
                </div>

                <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '1rem', fontSize: '1.1rem', borderRadius: '12px' }}>
                  Confirm Pickup Request <ChevronRight size={20} />
                </button>
              </form>

              <div style={{ marginTop: '2rem', padding: '1rem', background: 'rgba(99, 102, 241, 0.05)', borderRadius: '12px', display: 'flex', gap: '1rem' }}>
                <Info size={24} style={{ color: 'var(--primary)', flexShrink: 0 }} />
                <p style={{ fontSize: '0.85rem', color: '#475569' }}>
                  Our team will verify your request and confirm the delivery date within 2 hours of pickup.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Order History Tab */}
        {activeTab === 'history' && (
          <div className="tab-pane fade-in">
            <div className="orders-grid">
              {pastOrders.map(order => (
                <div key={order.id} className="glass-panel order-card-premium" style={{ opacity: 0.8 }}>
                  <div className="order-card-header">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <CheckCircle2 className="text-green" style={{ color: '#10b981' }} size={20} />
                      <span style={{ fontWeight: '700' }}>#{order.id.slice(-6).toUpperCase()}</span>
                    </div>
                    <span className="status-badge status-delivered">Delivered</span>
                  </div>
                  <div className="order-card-body">
                    <div className="info-grid-modern">
                      <div className="info-item-modern">
                        <label>Pickup</label>
                        <span>{new Date(order.pickupDate).toLocaleDateString()}</span>
                      </div>
                      <div className="info-item-modern">
                        <label>Total Paid</label>
                        <span style={{ color: 'var(--primary)', fontWeight: 'bold' }}>
                          ${order.price ? order.price.toFixed(2) : (order.itemsCount * 2).toFixed(2)}
                        </span>
                      </div>
                    </div>
                    <div style={{ marginTop: '1rem', borderTop: '1px solid var(--border-color)', paddingTop: '1rem', color: '#64748b', fontSize: '0.9rem', display: 'flex', justifyContent: 'space-between' }}>
                      <span>Completed on {new Date(order.createdAt).toLocaleDateString()}</span>
                      <span>{order.itemsCount} Items</span>
                    </div>
                  </div>
                </div>
              ))}
              {pastOrders.length === 0 && (
                <div className="empty-message glass-panel" style={{ gridColumn: '1 / -1' }}>
                  <History size={48} />
                  <h3>No Past Orders</h3>
                  <p>When you complete your first laundry request, it will show up here.</p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default UserDashboard;
