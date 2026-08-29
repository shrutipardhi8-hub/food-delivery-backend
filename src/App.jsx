import React, { useState } from 'react';
import './App.css';

export default function App() {
  const [view, setView] = useState('cart'); // सुरुवातीला Cart स्क्रीन दिसेल
  const [user] = useState({ name: 'Shruti', role: 'RESTAURANT_OWNER' });

  const [restaurants] = useState([
    {
      id: 'rest_1787839329608',
      name: 'Royal Spice Restaurant',
      cuisine: 'North Indian & Biryani',
      address: 'FC Road, Deccan, Pune',
      description: 'Authentic Indian Food, Special Paneer & Biryani',
      avgRating: 4.8,
      totalReviews: 128
    }
  ]);

  const [selectedRest, setSelectedRest] = useState(null);
  
  const [menuItems] = useState([
    { id: 'm1', name: 'Paneer Butter Masala', category: 'Main Course', price: 280, description: 'Rich buttery tomato gravy with fresh paneer' },
    { id: 'm2', name: 'Special Veg Dum Biryani', category: 'Biryani', price: 220, description: 'Served with spicy Raita and Salan' }
  ]);

  // Cart with items ready for checkout
  const [cart, setCart] = useState([
    { id: 'm2', name: 'Special Veg Dum Biryani', price: 220, quantity: 2 },
    { id: 'm1', name: 'Paneer Butter Masala', price: 280, quantity: 1 }
  ]);

  // Orders List
  const [orders, setOrders] = useState([
    {
      id: 'ord_1787840548465',
      restaurantName: 'Royal Spice Restaurant',
      status: 'DELIVERED',
      totalAmount: 720,
      paymentMethod: 'UPI (Google Pay)',
      transactionId: 'TXN_9874521092',
      paymentStatus: 'PAID',
      deliveryAddress: 'Flat 302, Green Avenue, Pune',
      orderTime: '09:30 PM',
      orderDate: '28 Aug 2026',
      rating: 5,
      reviewText: 'The food was absolutely delicious, fresh, and hot! Highly recommended! 😋',
      isReviewed: true,
      items: [
        { name: 'Paneer Butter Masala', price: 280, quantity: 1 },
        { name: 'Special Veg Dum Biryani', price: 220, quantity: 2 }
      ]
    }
  ]);

  const [address, setAddress] = useState('Flat 302, Green Avenue, Pune');

  // ==========================================
  // 💳 PAYMENT GATEWAY STATES
  // ==========================================
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('UPI'); // 'UPI', 'CARD', 'COD'
  const [upiId, setUpiId] = useState('shruti@okaxis');
  const [cardNumber, setCardNumber] = useState('4532 8920 1284 9012');
  const [cardExpiry, setCardExpiry] = useState('12/28');
  const [cardCvv, setCardCvv] = useState('892');
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);

  // Review Form States
  const [activeReviewOrderId, setActiveReviewOrderId] = useState(null);
  const [selectedStars, setSelectedStars] = useState(5);
  const [reviewInput, setReviewInput] = useState('Excellent taste and super fast delivery!');

  const totalCart = cart.reduce((sum, i) => sum + (i.price * i.quantity), 0);

  // 🚀 REAL PAYMENT PROCESSING LOGIC
  const processRealPayment = () => {
    setIsProcessingPayment(true);

    // Simulate real bank transaction processing (1.5 seconds)
    setTimeout(() => {
      setIsProcessingPayment(false);
      setShowPaymentModal(false);

      const generatedTxnId = 'TXN_' + Math.floor(1000000000 + Math.random() * 9000000000);
      
      const newOrder = {
        id: 'ord_' + Date.now(),
        restaurantName: selectedRest?.name || 'Royal Spice Restaurant',
        status: 'CONFIRMED',
        totalAmount: totalCart,
        paymentMethod: paymentMethod === 'UPI' ? `UPI (${upiId})` : paymentMethod === 'CARD' ? `Card (ending ${cardNumber.slice(-4)})` : 'Cash on Delivery',
        transactionId: paymentMethod === 'COD' ? 'N/A (Pay on Delivery)' : generatedTxnId,
        paymentStatus: paymentMethod === 'COD' ? 'PENDING' : 'PAID',
        deliveryAddress: address,
        orderTime: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        orderDate: new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }),
        rating: 0,
        reviewText: '',
        isReviewed: false,
        items: cart
      };

      setOrders([newOrder, ...orders]);
      setCart([]);
      alert(`🎉 Payment of ₹${totalCart} Successful!\n\nTransaction ID: ${generatedTxnId}\nPayment Mode: ${paymentMethod}\nOrder is now Confirmed! 🚀`);
      setView('orders');
    }, 1500);
  };

  const submitReview = (orderId) => {
    setOrders(orders.map(o => o.id === orderId ? { ...o, rating: selectedStars, reviewText: reviewInput, isReviewed: true } : o));
    setActiveReviewOrderId(null);
    alert(`🎉 Thank you! Your ${selectedStars} ⭐ rating & review have been submitted!`);
  };

  const advanceOrderStatus = (orderId) => {
    const statusFlow = ['PENDING', 'CONFIRMED', 'PREPARING', 'OUT_FOR_DELIVERY', 'DELIVERED'];
    setOrders(orders.map(o => {
      if (o.id === orderId) {
        const nextIdx = (statusFlow.indexOf(o.status) + 1) % statusFlow.length;
        return { ...o, status: statusFlow[nextIdx] };
      }
      return o;
    }));
  };

  const getStatusStep = (status) => {
    switch (status) {
      case 'PENDING': return 1;
      case 'CONFIRMED': return 2;
      case 'PREPARING': return 3;
      case 'OUT_FOR_DELIVERY': return 4;
      case 'DELIVERED': return 5;
      default: return 1;
    }
  };

  const increaseQty = (id) => setCart(cart.map(i => i.id === id ? { ...i, quantity: i.quantity + 1 } : i));
  const decreaseQty = (id) => setCart(cart.map(i => i.id === id ? (i.quantity > 1 ? { ...i, quantity: i.quantity - 1 } : null) : i).filter(Boolean));
  const removeItem = (id) => setCart(cart.filter(i => i.id !== id));

  return (
    <div style={{ minHeight: '100vh', background: '#f8fafc', fontFamily: 'system-ui, sans-serif' }}>
      
      {/* NAVBAR */}
      <nav style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px 32px', background: 'white', boxShadow: '0 2px 10px rgba(0,0,0,0.06)' }}>
        <div style={{ fontSize: '24px', fontWeight: '800', color: '#ea580c', cursor: 'pointer' }} onClick={() => setView('restaurants')}>🍕 QuickBite</div>
        <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
          <button style={{ padding: '8px 16px', borderRadius: '8px', border: 'none', background: view === 'restaurants' ? '#ffedd5' : 'transparent', color: view === 'restaurants' ? '#ea580c' : '#334155', fontWeight: '600', cursor: 'pointer' }} onClick={() => setView('restaurants')}>Restaurants</button>
          <button style={{ padding: '8px 16px', borderRadius: '8px', border: 'none', background: view === 'cart' ? '#ffedd5' : 'transparent', color: view === 'cart' ? '#ea580c' : '#334155', fontWeight: '600', cursor: 'pointer' }} onClick={() => setView('cart')}>
            🛒 Cart ({cart.reduce((s,i)=>s+i.quantity,0)})
          </button>
          <button style={{ padding: '8px 16px', borderRadius: '8px', border: 'none', background: view === 'orders' ? '#ffedd5' : 'transparent', color: view === 'orders' ? '#ea580c' : '#334155', fontWeight: '600', cursor: 'pointer' }} onClick={() => setView('orders')}>📦 My Orders & Receipts</button>
          <span style={{ background: '#f1f5f9', padding: '8px 14px', borderRadius: '20px', fontSize: '14px', fontWeight: '600' }}>👤 {user.name}</span>
        </div>
      </nav>

      {/* MAIN CONTAINER */}
      <div style={{ maxWidth: '900px', margin: '30px auto', padding: '0 20px' }}>

        {/* 1. CART VIEW WITH PAYMENT GATEWAY BUTTON */}
        {view === 'cart' && (
          <div style={{ maxWidth: '550px', margin: '0 auto', background: 'white', padding: '28px', borderRadius: '20px', boxShadow: '0 8px 30px rgba(0,0,0,0.08)' }}>
            <h2 style={{ margin: '0 0 20px', display: 'flex', alignItems: 'center', gap: '8px' }}>🛒 Your Food Cart</h2>
            
            {cart.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '40px 0', color: '#64748b' }}>
                <p style={{ fontSize: '18px' }}>Your cart is empty!</p>
                <button style={{ padding: '10px 20px', background: '#ea580c', color: 'white', border: 'none', borderRadius: '8px', fontWeight: '600', cursor: 'pointer' }} onClick={() => setView('restaurants')}>Browse Menu 🍲</button>
              </div>
            ) : (
              <div>
                {cart.map((c) => (
                  <div key={c.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 0', borderBottom: '1px solid #f1f5f9' }}>
                    <div>
                      <strong style={{ fontSize: '16px' }}>{c.name}</strong>
                      <div style={{ color: '#64748b', fontSize: '14px', marginTop: '4px' }}>₹{c.price} × {c.quantity} = <strong>₹{c.price * c.quantity}</strong></div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <button style={{ width: '30px', height: '30px', borderRadius: '6px', border: '1px solid #cbd5e1', cursor: 'pointer' }} onClick={() => decreaseQty(c.id)}>-</button>
                      <span style={{ fontWeight: '700' }}>{c.quantity}</span>
                      <button style={{ width: '30px', height: '30px', borderRadius: '6px', border: '1px solid #cbd5e1', cursor: 'pointer' }} onClick={() => increaseQty(c.id)}>+</button>
                      <button style={{ background: 'none', border: 'none', cursor: 'pointer' }} onClick={() => removeItem(c.id)}>🗑️</button>
                    </div>
                  </div>
                ))}

                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '18px 0', borderTop: '2px dashed #cbd5e1', marginTop: '16px' }}>
                  <h3 style={{ margin: 0 }}>Total Bill Amount:</h3>
                  <h2 style={{ margin: 0, color: '#ea580c' }}>₹{totalCart}</h2>
                </div>

                <div style={{ margin: '16px 0' }}>
                  <label style={{ fontSize: '14px', fontWeight: '600', display: 'block', marginBottom: '6px' }}>📍 Delivery Address</label>
                  <input style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1', boxSizing: 'border-box' }} value={address} onChange={e => setAddress(e.target.value)} />
                </div>

                {/* PROCEED TO PAYMENT BUTTON */}
                <button 
                  style={{ width: '100%', padding: '14px', background: '#ea580c', color: 'white', border: 'none', borderRadius: '12px', fontWeight: '700', fontSize: '16px', cursor: 'pointer', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px' }} 
                  onClick={() => setShowPaymentModal(true)}
                >
                  🔒 Proceed to Pay ₹{totalCart}
                </button>
              </div>
            )}
          </div>
        )}

        {/* ========================================================= */}
        {/* 💳 REAL-TIME PAYMENT GATEWAY MODAL (POPUP) */}
        {/* ========================================================= */}
        {showPaymentModal && (
          <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(15,23,42,0.65)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
            <div style={{ background: 'white', width: '90%', maxWidth: '480px', borderRadius: '24px', padding: '30px', boxShadow: '0 20px 50px rgba(0,0,0,0.2)', position: 'relative' }}>
              
              {/* Header */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #f1f5f9', paddingBottom: '14px', marginBottom: '20px' }}>
                <div>
                  <h3 style={{ margin: 0, color: '#0f172a' }}>🔒 QuickBite Secure Payment</h3>
                  <span style={{ fontSize: '13px', color: '#64748b' }}>100% Encrypted & Safe Checkout</span>
                </div>
                <div style={{ fontSize: '22px', fontWeight: '800', color: '#ea580c' }}>₹{totalCart}</div>
              </div>

              {/* Payment Method Selector */}
              <div style={{ display: 'flex', gap: '10px', marginBottom: '20px' }}>
                {[
                  { id: 'UPI', label: '📱 UPI / GPay' },
                  { id: 'CARD', label: '💳 Card' },
                  { id: 'COD', label: '💵 Cash' }
                ].map(tab => (
                  <button 
                    key={tab.id}
                    style={{ 
                      flex: 1, padding: '10px', borderRadius: '10px', border: paymentMethod === tab.id ? '2px solid #ea580c' : '1px solid #cbd5e1',
                      background: paymentMethod === tab.id ? '#ffedd5' : '#f8fafc',
                      color: paymentMethod === tab.id ? '#ea580c' : '#475569',
                      fontWeight: '700', fontSize: '13px', cursor: 'pointer' 
                    }}
                    onClick={() => setPaymentMethod(tab.id)}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* 1. UPI Option */}
              {paymentMethod === 'UPI' && (
                <div style={{ background: '#f8fafc', padding: '16px', borderRadius: '12px', marginBottom: '20px' }}>
                  <label style={{ fontSize: '13px', fontWeight: '600', color: '#334155', display: 'block', marginBottom: '6px' }}>Enter UPI ID (GPay / PhonePe / Paytm):</label>
                  <input 
                    style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '14px', boxSizing: 'border-box' }}
                    value={upiId}
                    onChange={(e) => setUpiId(e.target.value)}
                    placeholder="e.g. mobile@upi"
                  />
                  <div style={{ display: 'flex', gap: '12px', marginTop: '10px', fontSize: '12px', color: '#64748b' }}>
                    <span>🟢 Google Pay</span>
                    <span>🟣 PhonePe</span>
                    <span>🔵 Paytm</span>
                  </div>
                </div>
              )}

              {/* 2. Card Option */}
              {paymentMethod === 'CARD' && (
                <div style={{ background: '#f8fafc', padding: '16px', borderRadius: '12px', marginBottom: '20px' }}>
                  <label style={{ fontSize: '13px', fontWeight: '600', color: '#334155', display: 'block', marginBottom: '4px' }}>Card Number</label>
                  <input 
                    style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '14px', boxSizing: 'border-box', marginBottom: '10px' }}
                    value={cardNumber}
                    onChange={(e) => setCardNumber(e.target.value)}
                  />
                  <div style={{ display: 'flex', gap: '10px' }}>
                    <div style={{ flex: 1 }}>
                      <label style={{ fontSize: '13px', fontWeight: '600', color: '#334155', display: 'block', marginBottom: '4px' }}>Expiry</label>
                      <input style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1', boxSizing: 'border-box' }} value={cardExpiry} onChange={(e) => setCardExpiry(e.target.value)} />
                    </div>
                    <div style={{ flex: 1 }}>
                      <label style={{ fontSize: '13px', fontWeight: '600', color: '#334155', display: 'block', marginBottom: '4px' }}>CVV</label>
                      <input style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1', boxSizing: 'border-box' }} type="password" value={cardCvv} onChange={(e) => setCardCvv(e.target.value)} />
                    </div>
                  </div>
                </div>
              )}

              {/* 3. COD Option */}
              {paymentMethod === 'COD' && (
                <div style={{ background: '#f8fafc', padding: '16px', borderRadius: '12px', marginBottom: '20px', textAlign: 'center' }}>
                  <span style={{ fontSize: '32px' }}>💵</span>
                  <p style={{ margin: '8px 0 0', fontSize: '14px', color: '#334155', fontWeight: '600' }}>Pay ₹{totalCart} in Cash upon food delivery at your door.</p>
                </div>
              )}

              {/* Actions */}
              <div style={{ display: 'flex', gap: '12px' }}>
                <button 
                  disabled={isProcessingPayment}
                  style={{ 
                    flex: 2, padding: '14px', background: isProcessingPayment ? '#94a3b8' : '#22c55e', 
                    color: 'white', border: 'none', borderRadius: '12px', fontWeight: '700', fontSize: '16px', cursor: isProcessingPayment ? 'not-allowed' : 'pointer' 
                  }}
                  onClick={processRealPayment}
                >
                  {isProcessingPayment ? '⏳ Processing Bank Payment...' : `Pay ₹${totalCart} Now 🔒`}
                </button>
                <button 
                  style={{ flex: 1, padding: '14px', background: '#e2e8f0', color: '#475569', border: 'none', borderRadius: '12px', fontWeight: '600', cursor: 'pointer' }}
                  onClick={() => setShowPaymentModal(false)}
                >
                  Cancel
                </button>
              </div>

            </div>
          </div>
        )}

        {/* 2. ORDER HISTORY & PAYMENT RECEIPTS VIEW */}
        {view === 'orders' && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h2 style={{ margin: 0, color: '#0f172a' }}>📦 Order History & Payment Receipts</h2>
              <button style={{ padding: '8px 16px', background: '#ea580c', color: 'white', border: 'none', borderRadius: '8px', fontWeight: '600', cursor: 'pointer' }} onClick={() => setView('restaurants')}>+ Order More Food</button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
              {orders.map((o) => {
                const step = getStatusStep(o.status);
                return (
                  <div key={o.id} style={{ background: 'white', borderRadius: '20px', padding: '24px', boxShadow: '0 4px 20px rgba(0,0,0,0.06)', border: '1px solid #e2e8f0' }}>
                    
                    {/* Header */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #f1f5f9', paddingBottom: '14px' }}>
                      <div>
                        <h3 style={{ margin: '0 0 4px', color: '#0f172a' }}>{o.restaurantName}</h3>
                        <span style={{ fontSize: '13px', color: '#64748b' }}>Order #{o.id.slice(-6)} • 📅 {o.orderDate} at {o.orderTime}</span>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <span style={{ 
                          background: o.status === 'DELIVERED' ? '#dcfce7' : '#fef3c7', 
                          color: o.status === 'DELIVERED' ? '#15803d' : '#b45309', 
                          padding: '6px 14px', borderRadius: '20px', fontSize: '13px', fontWeight: '800' 
                        }}>
                          ● {o.status.replace('_', ' ')}
                        </span>
                        <div style={{ fontSize: '20px', fontWeight: '800', color: '#ea580c', marginTop: '6px' }}>₹{o.totalAmount}</div>
                      </div>
                    </div>

                    {/* Progress Stepper */}
                    <div style={{ margin: '24px 0 20px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', position: 'relative' }}>
                        <div style={{ position: 'absolute', top: '14px', left: '10%', right: '10%', height: '4px', background: '#e2e8f0', zIndex: 1 }}>
                          <div style={{ width: `${(step - 1) * 25}%`, height: '100%', background: '#22c55e', transition: 'width 0.4s ease' }}></div>
                        </div>
                        {[
                          { label: 'Placed', icon: '📝' },
                          { label: 'Confirmed', icon: '✅' },
                          { label: 'Preparing', icon: '🍳' },
                          { label: 'On the Way', icon: '🛵' },
                          { label: 'Delivered', icon: '🏡' }
                        ].map((s, idx) => (
                          <div key={idx} style={{ zIndex: 2, textAlign: 'center', width: '70px' }}>
                            <div style={{ 
                              width: '32px', height: '32px', borderRadius: '50%', margin: '0 auto',
                              background: idx + 1 <= step ? '#22c55e' : '#f1f5f9',
                              color: idx + 1 <= step ? 'white' : '#94a3b8',
                              display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '14px',
                              border: '2px solid white', boxShadow: '0 2px 6px rgba(0,0,0,0.1)'
                            }}>
                              {s.icon}
                            </div>
                            <span style={{ fontSize: '11px', fontWeight: idx + 1 <= step ? '700' : '500', color: idx + 1 <= step ? '#15803d' : '#94a3b8', marginTop: '6px', display: 'block' }}>
                              {s.label}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Items & Payment Receipt Details */}
                    <div style={{ background: '#f8fafc', padding: '16px', borderRadius: '12px', marginBottom: '16px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div>
                          <div style={{ fontSize: '14px', fontWeight: '600', color: '#334155' }}>
                            {o.items.map((i) => `${i.name} (x${i.quantity})`).join(', ')}
                          </div>
                          <div style={{ fontSize: '13px', color: '#64748b', marginTop: '4px' }}>📍 {o.deliveryAddress}</div>
                        </div>
                        <button style={{ padding: '6px 12px', background: '#e2e8f0', border: 'none', borderRadius: '6px', fontSize: '12px', cursor: 'pointer' }} onClick={() => advanceOrderStatus(o.id)}>🔄 Next Status</button>
                      </div>

                      {/* 🧾 REAL-TIME PAYMENT RECEIPT INFO */}
                      <div style={{ borderTop: '1px dashed #cbd5e1', marginTop: '12px', paddingTop: '10px', display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: '#475569' }}>
                        <div>💳 <strong>Payment Method:</strong> {o.paymentMethod}</div>
                        <div>🧾 <strong>Txn ID:</strong> <code style={{ background: '#e2e8f0', padding: '2px 6px', borderRadius: '4px' }}>{o.transactionId}</code></div>
                        <div>
                          <span style={{ background: o.paymentStatus === 'PAID' ? '#dcfce7' : '#fef3c7', color: o.paymentStatus === 'PAID' ? '#15803d' : '#b45309', padding: '2px 8px', borderRadius: '10px', fontWeight: '700' }}>
                            {o.paymentStatus}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Rating Section */}
                    {o.status === 'DELIVERED' && (
                      <div style={{ borderTop: '1px solid #f1f5f9', paddingTop: '16px' }}>
                        {o.isReviewed ? (
                          <div style={{ background: '#fefce8', border: '1px solid #fef08a', padding: '14px', borderRadius: '12px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                              <span style={{ fontSize: '16px', color: '#eab308' }}>{'⭐'.repeat(o.rating)}</span>
                              <strong style={{ fontSize: '13px', color: '#854d0e' }}>Your Review ({o.rating}/5 Stars):</strong>
                            </div>
                            <p style={{ margin: '4px 0 0', fontSize: '13px', color: '#713f12', fontStyle: 'italic' }}>
                              "{o.reviewText}"
                            </p>
                          </div>
                        ) : activeReviewOrderId === o.id ? (
                          <div style={{ background: '#fffbeb', border: '1px solid #fde68a', padding: '18px', borderRadius: '12px' }}>
                            <h4 style={{ margin: '0 0 10px', color: '#92400e' }}>⭐ Rate & Review Food:</h4>
                            <div style={{ display: 'flex', gap: '6px', marginBottom: '12px', cursor: 'pointer' }}>
                              {[1, 2, 3, 4, 5].map((star) => (
                                <span key={star} style={{ fontSize: '28px', color: star <= selectedStars ? '#f59e0b' : '#cbd5e1' }} onClick={() => setSelectedStars(star)}>★</span>
                              ))}
                              <span style={{ fontSize: '15px', fontWeight: '700', color: '#b45309', alignSelf: 'center', marginLeft: '6px' }}>{selectedStars} / 5</span>
                            </div>
                            <textarea style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box', minHeight: '50px', marginBottom: '10px' }} value={reviewInput} onChange={(e) => setReviewInput(e.target.value)} />
                            <div style={{ display: 'flex', gap: '8px' }}>
                              <button style={{ padding: '8px 16px', background: '#ea580c', color: 'white', border: 'none', borderRadius: '8px', fontWeight: '700', cursor: 'pointer' }} onClick={() => submitReview(o.id)}>Submit Review ⭐</button>
                              <button style={{ padding: '8px 14px', background: '#e2e8f0', border: 'none', borderRadius: '8px', cursor: 'pointer' }} onClick={() => setActiveReviewOrderId(null)}>Cancel</button>
                            </div>
                          </div>
                        ) : (
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <span style={{ fontSize: '13px', color: '#15803d', fontWeight: '600' }}>✅ Order Delivered! How was your experience?</span>
                            <button style={{ padding: '6px 14px', background: '#f59e0b', color: 'white', border: 'none', borderRadius: '8px', fontWeight: '700', cursor: 'pointer' }} onClick={() => { setActiveReviewOrderId(o.id); setSelectedStars(5); }}>
                              ⭐ Rate & Review Order
                            </button>
                          </div>
                        )}
                      </div>
                    )}

                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* 3. RESTAURANTS VIEW */}
        {view === 'restaurants' && (
          <div>
            <h2>🔥 Popular Restaurants in Pune</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '20px', marginTop: '20px' }}>
              {restaurants.map(r => (
                <div key={r.id} style={{ background: 'white', padding: '20px', borderRadius: '16px', boxShadow: '0 4px 15px rgba(0,0,0,0.05)', border: '1px solid #e2e8f0' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ background: '#e0f2fe', color: '#0369a1', padding: '4px 10px', borderRadius: '12px', fontSize: '12px', fontWeight: '700' }}>{r.cuisine}</span>
                    <span style={{ background: '#fef3c7', color: '#b45309', padding: '4px 8px', borderRadius: '12px', fontSize: '13px', fontWeight: '800' }}>⭐ {r.avgRating} ({r.totalReviews} reviews)</span>
                  </div>
                  <h3 style={{ margin: '12px 0 6px' }}>{r.name}</h3>
                  <p style={{ color: '#64748b', fontSize: '14px', margin: '0 0 12px' }}>📍 {r.address}</p>
                  <button style={{ width: '100%', padding: '10px', background: '#ea580c', color: 'white', border: 'none', borderRadius: '8px', fontWeight: '600', cursor: 'pointer' }} onClick={() => { setSelectedRest(r); setView('menu'); }}>View Menu 🍲</button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 4. MENU VIEW */}
        {view === 'menu' && (
          <div>
            <button style={{ padding: '8px 14px', border: 'none', background: '#e2e8f0', borderRadius: '8px', cursor: 'pointer', marginBottom: '16px', fontWeight: '600' }} onClick={() => setView('restaurants')}>⬅ Back</button>
            <h2>Menu - {selectedRest?.name || 'Royal Spice'}</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '20px' }}>
              {menuItems.map(item => (
                <div key={item.id} style={{ background: 'white', padding: '20px', borderRadius: '16px', boxShadow: '0 4px 15px rgba(0,0,0,0.05)', border: '1px solid #e2e8f0' }}>
                  <span style={{ background: '#fef3c7', color: '#b45309', padding: '4px 8px', borderRadius: '12px', fontSize: '12px', fontWeight: '700' }}>{item.category}</span>
                  <h3 style={{ margin: '10px 0 6px' }}>{item.name}</h3>
                  <p style={{ color: '#64748b', fontSize: '13px' }}>{item.description}</p>
                  <h3 style={{ color: '#ea580c', margin: '10px 0' }}>₹{item.price}</h3>
                  <button style={{ width: '100%', padding: '10px', background: '#ea580c', color: 'white', border: 'none', borderRadius: '8px', fontWeight: '600', cursor: 'pointer' }} onClick={() => {
                    const existing = cart.find(c => c.id === item.id);
                    if (existing) increaseQty(item.id);
                    else setCart([...cart, { ...item, quantity: 1 }]);
                    alert(`✅ ${item.name} added to cart!`);
                  }}>Add to Cart 🛒</button>
                </div>
              ))}
            </div>
          </div>
        )}

      </div>
    </div>
  );
}