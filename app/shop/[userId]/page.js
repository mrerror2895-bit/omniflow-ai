'use client';
import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { supabase } from '../../../lib/supabase';

export default function PublicShopPage() {
  const params = useParams();
  const userId = params?.userId;
  const [shop, setShop] = useState({ shop_name: 'AI শপ অ্যাসিস্ট্যান্ট', shop_phone: '', delivery_inside: 70, delivery_outside: 130 });
  const [products, setProducts] = useState([]);
  const [view, setView] = useState('chat'); // 'chat' | 'catalog' | 'order'
  const [messages, setMessages] = useState([
    { role: 'ai', text: 'আসসালামু আলাইকুম! আমাদের শপে স্বাগতম। পণ্য দেখতে উপরে "পণ্যসমূহ" বাটনে ক্লিক করুন অথবা এখানে প্রশ্ন করুন।' }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [order, setOrder] = useState({ name: '', phone: '', address: '', productId: '', qty: 1, area: 'inside' });

  useEffect(() => {
    if (!userId) return;
    async function loadShopData() {
      const [{ data: shopData }, { data: prodData }] = await Promise.all([
        supabase.from('profiles').select('shop_name, shop_phone, delivery_inside, delivery_outside').eq('id', userId).maybeSingle(),
        supabase.from('products').select('*').eq('user_id', userId)
      ]);
      if (shopData) setShop(shopData);
      if (prodData) {
        setProducts(prodData);
        if (prodData[0]) setOrder(prev => ({ ...prev, productId: prodData[0].id }));
      }
    }
    loadShopData();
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
          area: order.area,
          productName: selected.name,
          price: selected.price,
          qty: order.qty
        }
      })
    });
    const data = await res.json();
    setMessages(prev => [...prev, { role: 'ai', text: data.reply }]);
    setView('chat');
    setOrder({ ...order, name: '', phone: '', address: '', qty: 1 });
    setLoading(false);
  }

  const selectedProduct = products.find(p => p.id === order.productId);
  const deliveryFee = order.area === 'inside' ? Number(shop.delivery_inside ?? 70) : Number(shop.delivery_outside ?? 130);
  const totalBill = selectedProduct ? (Number(selectedProduct.price) * Number(order.qty)) + deliveryFee : 0;

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center p-2 sm:p-6">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-sm border border-gray-200 flex flex-col h-[90vh]">
        {/* Header */}
        <div className="bg-emerald-600 text-white p-4 rounded-t-2xl">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="font-bold text-base">{shop.shop_name || 'AI শপ অ্যাসিস্ট্যান্ট'}</h1>
              <p className="text-xs text-emerald-100">{shop.shop_phone ? `হটলাইন: ${shop.shop_phone}` : 'তাৎক্ষণিক দাম, স্টক ও অর্ডার'}</p>
            </div>
              <a href="/track" target="_blank" className="bg-emerald-700 hover:bg-emerald-800 text-white text-xs px-2.5 py-1.5 rounded-lg font-medium shrink-0">
              অর্ডার ট্র্যাক
            </a>
          </div>
          {/* Navigation Tabs */}
          <div className="grid grid-cols-3 gap-1.5 mt-3 bg-emerald-700/50 p-1 rounded-xl text-xs font-semibold">
            <button onClick={() => setView('chat')} className={`py-1.5 rounded-lg ${view === 'chat' ? 'bg-white text-emerald-700' : 'text-white'}`}>AI চ্যাট</button>
            <button onClick={() => setView('catalog')} className={`py-1.5 rounded-lg ${view === 'catalog' ? 'bg-white text-emerald-700' : 'text-white'}`}>পণ্যসমূহ ({products.length})</button>
            <button onClick={() => setView('order')} className={`py-1.5 rounded-lg ${view === 'order' ? 'bg-white text-emerald-700' : 'text-white'}`}>অর্ডার করুন</button>
          </div>
        </div>

        {/* 1. CATALOG VIEW */}
        {view === 'catalog' && (
          <div className="p-4 space-y-3 overflow-y-auto flex-1">
            {products.map(p => (
              <div key={p.id} className="border rounded-xl p-3 flex gap-3 items-center">
                {p.image_url ? (
                  <img src={p.image_url} alt={p.name} className="w-16 h-16 rounded-lg object-cover border shrink-0" />
                ) : (
                  <div className="w-16 h-16 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center text-xs font-bold shrink-0">No Img</div>
                )}
                <div className="flex-1">
                  <h3 className="font-bold text-sm text-gray-800">{p.name}</h3>
                  <p className="text-xs text-gray-500 line-clamp-1">{p.description}</p>
                  <div className="flex justify-between items-center mt-1.5">
                    <span className="text-xs font-bold text-emerald-700">৳{p.price} (স্টক: {p.stock})</span>
                    <button
                      disabled={p.stock <= 0}
                      onClick={() => { setOrder({ ...order, productId: p.id }); setView('order'); }}
                      className="bg-emerald-600 disabled:bg-gray-300 text-white text-xs px-3 py-1 rounded-lg font-medium"
                    >
                      {p.stock > 0 ? 'অর্ডার' : 'স্টক আউট'}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* 2. ORDER FORM VIEW */}
        {view === 'order' && (
          <form onSubmit={submitOrder} className="p-4 space-y-3 overflow-y-auto flex-1">
            <h2 className="font-bold text-gray-800 text-sm">সরাসরি অর্ডার ফর্ম</h2>
            <select value={order.productId} onChange={(e) => setOrder({ ...order, productId: e.target.value })} className="w-full border p-2.5 rounded-lg text-sm">
              {products.map(p => <option key={p.id} value={p.id}>{p.name} - ৳{p.price}</option>)}
            </select>
            <div className="grid grid-cols-2 gap-2">
              <input type="number" min="1" required placeholder="পরিমাণ" value={order.qty} onChange={(e) => setOrder({ ...order, qty: e.target.value })} className="border p-2.5 rounded-lg text-sm" />
              <select value={order.area} onChange={(e) => setOrder({ ...order, area: e.target.value })} className="border p-2.5 rounded-lg text-sm">
                <option value="inside">ঢাকার ভেতরে (৳{shop.delivery_inside ?? 70})</option>
                <option value="outside">ঢাকার বাইরে (৳{shop.delivery_outside ?? 130})</option>
              </select>
            </div>
            <input required placeholder="আপনার নাম" value={order.name} onChange={(e) => setOrder({ ...order, name: e.target.value })} className="w-full border p-2.5 rounded-lg text-sm" />
            <input required placeholder="মোবাইল নম্বর" value={order.phone} onChange={(e) => setOrder({ ...order, phone: e.target.value })} className="w-full border p-2.5 rounded-lg text-sm" />
            <textarea required placeholder="সম্পূর্ণ ডেলিভারি ঠিকানা" value={order.address} onChange={(e) => setOrder({ ...order, address: e.target.value })} className="w-full border p-2.5 rounded-lg text-sm" rows="2" />
            
            <div className="bg-emerald-50 p-3 rounded-xl text-xs font-semibold text-emerald-900 flex justify-between">
              <span>সর্বমোট বিল (ডেলিভারি চার্জসহ):</span>
              <span className="text-sm font-bold">৳{totalBill}</span>
            </div>

            <button disabled={loading} className="w-full bg-emerald-600 text-white py-2.5 rounded-lg font-medium text-sm">
              {loading ? 'সাবমিট হচ্ছে...' : 'অর্ডার কনফার্ম করুন'}
            </button>
          </form>
        )}

        {/* 3. CHAT VIEW */}
        {view === 'chat' && (
          <>
            <div className="flex-1 p-4 overflow-y-auto space-y-3">
              {messages.map((m, i) => (
                <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[80%] px-3.5 py-2.5 rounded-2xl text-sm ${
                    m.role === 'user' ? 'bg-emerald-600 text-white rounded-br-none' : 'bg-gray-100 text-gray-800 rounded-bl-none'
                  }`}>{m.text}</div>
                </div>
              ))}
              {loading && <p className="text-xs text-gray-400">AI টাইপ করছে...</p>}
            </div>
            <form onSubmit={sendMessage} className="p-3 border-t flex gap-2">
              <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="পণ্যের দাম বা স্টক জানতে লিখুন..." className="flex-1 border rounded-xl px-3 py-2 text-sm focus:outline-emerald-600" />
              <button className="bg-emerald-600 text-white px-4 py-2 rounded-xl text-sm font-medium">পাঠান</button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
