'use client';
import { useState, useEffect, use } from 'react';
import { supabase } from '../../../lib/supabase';

export default function PublicShopPage({ params }) {
  const { userId } = use(params);
  const [products, setProducts] = useState([]);
  const [messages, setMessages] = useState([
    { role: 'ai', text: 'আসসালামু আলাইকুম! আমাদের শপে স্বাগতম। কোন পণ্য সম্পর্কে জানতে চান?' }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [showOrderForm, setShowOrderForm] = useState(false);
  const [order, setOrder] = useState({ name: '', phone: '', address: '', productId: '', qty: 1 });

  useEffect(() => {
    async function loadProducts() {
      const { data } = await supabase.from('products').select('*').eq('user_id', userId);
      if (data) {
        setProducts(data);
        if (data[0]) setOrder(prev => ({ ...prev, productId: data[0].id }));
      }
    }
    loadProducts();
  }, [userId]);

  async function sendMessage(e) {
    e.preventDefault();
    if (!input.trim()) return;
    const updated = [...messages, { role: 'user', text: input }];
    setMessages(updated);
    setInput('');
    setLoading(true);

    const res = await fetch('/api/shop-chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ shopId: userId, messages: updated })
    });
    const data = await res.json();
    setMessages([...updated, { role: 'ai', text: data.reply }]);
    setLoading(false);
  }

  async function submitOrder(e) {
    e.preventDefault();
    const selected = products.find(p => p.id === order.productId);
    if (!selected) return;
    setLoading(true);

    const res = await fetch('/api/shop-chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        shopId: userId,
        customerInfo: {
          isOrder: true,
          name: order.name,
          phone: order.phone,
          address: order.address,
          productName: selected.name,
          price: selected.price,
          qty: order.qty
        }
      })
    });
    const data = await res.json();
    setMessages(prev => [...prev, { role: 'ai', text: data.reply }]);
    setShowOrderForm(false);
    setOrder({ ...order, name: '', phone: '', address: '', qty: 1 });
    setLoading(false);
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center p-3 sm:p-6">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-sm border border-gray-200 flex flex-col h-[88vh]">
        {/* Header */}
        <div className="bg-emerald-600 text-white p-4 rounded-t-2xl flex justify-between items-center">
          <div>
            <h1 className="font-bold text-base">AI শপ অ্যাসিস্ট্যান্ট</h1>
            <p className="text-xs text-emerald-100">তাৎক্ষণিক দাম, স্টক ও অর্ডার</p>
          </div>
          <button
            onClick={() => setShowOrderForm(!showOrderForm)}
            className="bg-white text-emerald-700 text-xs font-bold px-3 py-1.5 rounded-lg"
          >
            {showOrderForm ? 'চ্যাটে ফিরুন' : 'অর্ডার করুন'}
          </button>
        </div>

        {/* Order Form OR Chat Box */}
        {showOrderForm ? (
          <form onSubmit={submitOrder} className="p-4 space-y-3 overflow-y-auto flex-1">
            <h2 className="font-bold text-gray-800 text-sm">সরাসরি অর্ডার ফর্ম</h2>
            <select
              value={order.productId}
              onChange={(e) => setOrder({ ...order, productId: e.target.value })}
              className="w-full border p-2.5 rounded-lg text-sm"
            >
              {products.map(p => (
                <option key={p.id} value={p.id}>{p.name} - ৳{p.price}</option>
              ))}
            </select>
            <input
              type="number"
              min="1"
              required
              placeholder="পরিমাণ"
              value={order.qty}
              onChange={(e) => setOrder({ ...order, qty: e.target.value })}
              className="w-full border p-2.5 rounded-lg text-sm"
            />
            <input
              required
              placeholder="আপনার নাম"
              value={order.name}
              onChange={(e) => setOrder({ ...order, name: e.target.value })}
              className="w-full border p-2.5 rounded-lg text-sm"
            />
            <input
              required
              placeholder="মোবাইল নম্বর"
              value={order.phone}
              onChange={(e) => setOrder({ ...order, phone: e.target.value })}
              className="w-full border p-2.5 rounded-lg text-sm"
            />
            <textarea
              required
              placeholder="সম্পূর্ণ ডেলিভারি ঠিকানা"
              value={order.address}
              onChange={(e) => setOrder({ ...order, address: e.target.value })}
              className="w-full border p-2.5 rounded-lg text-sm"
              rows="2"
            />
            <button
              disabled={loading}
              className="w-full bg-emerald-600 text-white py-2.5 rounded-lg font-medium text-sm"
            >
              {loading ? 'সাবমিট হচ্ছে...' : 'অর্ডার কনফার্ম করুন'}
            </button>
          </form>
        ) : (
          <>
            <div className="flex-1 p-4 overflow-y-auto space-y-3">
              {messages.map((m, i) => (
                <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[80%] px-3.5 py-2.5 rounded-2xl text-sm ${
                    m.role === 'user'
                      ? 'bg-emerald-600 text-white rounded-br-none'
                      : 'bg-gray-100 text-gray-800 rounded-bl-none'
                  }`}>
                    {m.text}
                  </div>
                </div>
              ))}
              {loading && <p className="text-xs text-gray-400">AI টাইপ করছে...</p>}
            </div>

            <form onSubmit={sendMessage} className="p-3 border-t flex gap-2">
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="পণ্যের দাম বা স্টক জানতে লিখুন..."
                className="flex-1 border rounded-xl px-3 py-2 text-sm focus:outline-emerald-600"
              />
              <button className="bg-emerald-600 text-white px-4 py-2 rounded-xl text-sm font-medium">
                পাঠান
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
         }
    
