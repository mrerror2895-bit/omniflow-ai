'use client';

import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { generateInvoicePDF } from '../utils/invoiceGenerator';
import LandingPage from '../components/LandingPage';
import ProductsTab from '../components/ProductsTab';
import BillingTab from '../components/BillingTab';
import {
  MessageSquare, ShoppingBag, BarChart3, FileText, Sparkles,
  Plus, LogOut, Send, ArrowLeft
} from 'lucide-react';

export default function OmniFlowDashboard() {
  const [user, setUser] = useState(null);
  const [showAuth, setShowAuth] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSignUp, setIsSignUp] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);

  const [activeTab, setActiveTab] = useState('crm');
  const [customers, setCustomers] = useState([]);
  const [orders, setOrders] = useState([]);
  const [shopName, setShopName] = useState('');

  const [custName, setCustName] = useState('');
  const [custPhone, setCustPhone] = useState('');
  const [custChannel, setCustChannel] = useState('WhatsApp');
  const [custMsg, setCustMsg] = useState('');
  const [aiLoadingId, setAiLoadingId] = useState(null);

  const [orderCust, setOrderCust] = useState('');
  const [itemName, setItemName] = useState('');
  const [itemQty, setItemQty] = useState(1);
  const [itemPrice, setItemPrice] = useState('');

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      if (session?.user) fetchAllData();
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      if (session?.user) fetchAllData();
    });

    return () => subscription.unsubscribe();
  }, []);

  async function fetchAllData() {
    const { data: custData } = await supabase
      .from('customers')
      .select('*')
      .order('created_at', { ascending: false });
    if (custData) setCustomers(custData);

    const { data: ordData } = await supabase
      .from('orders')
      .select('*')
      .order('created_at', { ascending: false });
    if (ordData) setOrders(ordData);
        const { data: { user: currUser } } = await supabase.auth.getUser();
    if (currUser) {
      const { data: prof } = await supabase.from('profiles').select('shop_name').eq('id', currUser.id).maybeSingle();
      if (prof?.shop_name) setShopName(prof.shop_name);
    }
      
  }

  async function handleAuth(e) {
    e.preventDefault();
    setAuthLoading(true);
    const { error } = isSignUp
      ? await supabase.auth.signUp({ email, password })
      : await supabase.auth.signInWithPassword({ email, password });

    if (error) alert(error.message);
    else if (isSignUp) alert('Account created! You can now log in.');
    setAuthLoading(false);
  }

  async function addCustomer(e) {
    e.preventDefault();
    if (!custName || !custMsg) return;
    const { error } = await supabase.from('customers').insert([{
      user_id: user.id,
      name: custName,
      phone: custPhone,
      channel: custChannel,
      last_message: custMsg
    }]);
    if (!error) {
      setCustName('');
      setCustPhone('');
      setCustMsg('');
      fetchAllData();
    }
  }

  async function generateAIReply(customer) {
    setAiLoadingId(customer.id);
    try {
      const res = await fetch('/api/ai-reply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: customer.last_message,
          customerName: customer.name,
          channel: customer.channel
        })
      });
      const data = await res.json();
      if (data.reply) {
        await supabase
          .from('customers')
          .update({ ai_suggested_reply: data.reply })
          .eq('id', customer.id);
        fetchAllData();
      } else {
        alert(data.error || 'AI error');
      }
    } catch {
      alert('Failed to connect to AI');
    }
    setAiLoadingId(null);
  }

  async function createOrder(e) {
    e.preventDefault();
    if (!orderCust || !itemName || !itemPrice) return;
    const total = Number(itemQty) * Number(itemPrice);
    const orderNum = 'ORD-' + Math.floor(100000 + Math.random() * 900000);

    const { error } = await supabase.from('orders').insert([{
      user_id: user.id,
      order_number: orderNum,
      customer_name: orderCust,
      items: [{ name: itemName, qty: Number(itemQty), price: Number(itemPrice) }],
      total_amount: total,
      status: 'Pending'
    }]);

    if (!error) {
      setOrderCust('');
      setItemName('');
      setItemQty(1);
      setItemPrice('');
      fetchAllData();
    }
  }

  async function updateOrderStatus(id, newStatus) {
    await supabase.from('orders').update({ status: newStatus }).eq('id', id);
    fetchAllData();
  }
  const [sendingCourier, setSendingCourier] = useState(null);

  async function sendToSteadfast(orderId) {
    setSendingCourier(orderId);
    try {
      const res = await fetch('/api/steadfast', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderId, userId: user.id })
      });
      const data = await res.json();
      if (data.success) {
        alert('✅ Steadfast কুরিয়ারে পার্সেল বুকিং সফল হয়েছে! Tracking Code: ' + data.tracking_code);
        fetchAllData();
      } else {
        alert('❌ ' + (data.error || 'কুরিয়ার বুকিং ব্যর্থ হয়েছে।'));
      }
    } catch (err) {
      alert('❌ নেটওয়ার্ক সমস্যা: ' + err.message);
    }
    setSendingCourier(null);
  }

  function downloadOrdersCSV() {
    if (!orders || orders.length === 0) {
      alert('ডাউনলোড করার মতো কোনো অর্ডার নেই।');
      return;
    }
    const headers = ['Order Number', 'Customer Name', 'Phone', 'Address', 'Items', 'Total Amount', 'Status', 'Tracking Code'];
    const rows = orders.map((o) => [
      o.order_number || '',
      `"${(o.customer_name || '').replace(/"/g, '""')}"`,
      o.customer_phone || '',
      `"${(o.customer_address || '').replace(/"/g, '""')}"`,
      `"${(o.items?.[0]?.name || '')} (x${o.items?.[0]?.qty || 1})"`,
      o.total_amount || 0,
      o.status || 'Pending',
      o.tracking_code || ''
    ]);
    const csvContent = 'data:text/csv;charset=utf-8,\uFEFF' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `OmniFlow_Orders_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
        }
          
  if (!user && !showAuth) {
    return <LandingPage onGetStarted={() => setShowAuth(true)} />;
  }

  if (!user && showAuth) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 bg-slate-50">
        <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm w-full max-w-md">
          <button
            onClick={() => setShowAuth(false)}
            className="flex items-center gap-1 text-xs text-slate-500 hover:text-emerald-700 mb-6"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> হোমপেজে ফিরে যান
          </button>
          <div className="flex items-center gap-2 text-emerald-600 font-extrabold text-2xl mb-1">
            <Sparkles className="w-6 h-6" /> OmniFlow AI
          </div>
          <p className="text-slate-500 text-sm mb-6">
            {isSignUp ? 'আপনার ফ্রি শপ অ্যাকাউন্ট তৈরি করুন' : 'আপনার ড্যাশবোর্ডে লগইন করুন'}
          </p>     
             {new Date() < new Date('2026-12-12T23:59:59+06:00') && (
            <div className="mb-4 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold px-3 py-2 rounded-xl flex items-center gap-2">
              <span>🎉</span>
              <span>১২.১২ স্পেশাল: আজই ফ্রি অ্যাকাউন্ট খুললে পাচ্ছেন ১,২১২টি ফ্রি AI রিপ্লাই ক্রেডিট!</span>
            </div>
          )}
  
          <form onSubmit={handleAuth} className="space-y-4">
            <input
              type="email"
              placeholder="Email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full p-3 border border-slate-200 rounded-xl focus:outline-emerald-600 text-sm"
              required
            />
            <input
              type="password"
              placeholder="Password (min 6 chars)"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full p-3 border border-slate-200 rounded-xl focus:outline-emerald-600 text-sm"
              required
            />
            <button
              disabled={authLoading}
              className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-3 rounded-xl transition text-sm"
            >
              {authLoading ? 'Please wait...' : isSignUp ? 'ফ্রি অ্যাকাউন্ট খুলুন' : 'Sign In to Dashboard'}
            </button>
          </form>
          <button
            onClick={() => setIsSignUp(!isSignUp)}
            className="w-full text-center text-sm text-emerald-700 font-medium mt-4 hover:underline"
          >
            {isSignUp ? 'আগে থেকেই অ্যাকাউন্ট আছে? Sign In' : 'নতুন অ্যাকাউন্ট খুলতে চান? Sign Up'}
          </button>
        </div>
      </div>
    );
  }
  const totalRevenue = orders.reduce((sum, o) => sum + Number(o.total_amount || 0), 0);
  const deliveredCount = orders.filter((o) => o.status === 'Delivered').length;
  const pendingCount = orders.filter((o) => o.status === 'Pending').length;

  return (
    <div className="min-h-screen bg-slate-50/60 pb-20">
      <header className="bg-white border-b border-slate-100 sticky top-0 z-10 px-4 py-3 flex justify-between items-center">
        <div className="flex items-center gap-2 font-extrabold text-xl text-slate-900">
          <Sparkles className="w-5 h-5 text-emerald-600" /> OmniFlow <span className="text-emerald-600">AI</span>
        </div>
        <button
          onClick={() => supabase.auth.signOut()}
          className="flex items-center gap-1 text-xs font-medium text-slate-600 hover:text-red-600 bg-slate-100 px-3 py-1.5 rounded-lg"
        >
          <LogOut className="w-3.5 h-3.5" /> Logout
        </button>
      </header>

      <div className="max-w-5xl mx-auto p-4">
        <div className="grid grid-cols-5 gap-2 bg-white p-1.5 rounded-xl border border-slate-200 mb-6">
          <button
            onClick={() => setActiveTab('crm')}
            className={`flex items-center justify-center gap-2 py-2.5 rounded-lg text-xs sm:text-sm font-semibold transition ${
              activeTab === 'crm' ? 'bg-emerald-600 text-white' : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <MessageSquare className="w-4 h-4" /> AI Inbox ({customers.length})
          </button>
          <button
            onClick={() => setActiveTab('orders')}
            className={`flex items-center justify-center gap-2 py-2.5 rounded-lg text-xs sm:text-sm font-semibold transition ${
              activeTab === 'orders' ? 'bg-emerald-600 text-white' : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <ShoppingBag className="w-4 h-4" /> Orders ({orders.length})
          </button>
          <button
            onClick={() => setActiveTab('analytics')}
            className={`flex items-center justify-center gap-2 py-2.5 rounded-lg text-xs sm:text-sm font-semibold transition ${
              activeTab === 'analytics' ? 'bg-emerald-600 text-white' : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <BarChart3 className="w-4 h-4" /> Analytics
          </button>
               <button
            onClick={() => setActiveTab('products')}
            className={`flex items-center justify-center gap-2 py-2.5 rounded-lg text-xs sm:text-sm font-semibold transition ${
              activeTab === 'products' ? 'bg-emerald-600 text-white' : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            Products
          </button>
                        <button
            onClick={() => setActiveTab('billing')}
            className={`flex items-center justify-center gap-2 py-2.5 rounded-lg text-xs sm:text-sm font-semibold transition ${
              activeTab === 'billing' ? 'bg-emerald-600 text-white' : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            Billing
          </button>
        </div>

        {activeTab === 'crm' && (
          <div className="space-y-6">
            <form onSubmit={addCustomer} className="bg-white p-4 rounded-2xl border border-slate-200 space-y-3">
              <h2 className="font-bold text-slate-800 flex items-center gap-2 text-sm">
                <Plus className="w-4 h-4 text-emerald-600" /> Log Incoming Customer Message
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <input
                  placeholder="Customer Name"
                  value={custName}
                  onChange={(e) => setCustName(e.target.value)}
                  className="p-2.5 border border-slate-200 rounded-xl text-sm"
                  required
                />
                <input
                  placeholder="Phone (e.g. 017...)"
                  value={custPhone}
                  onChange={(e) => setCustPhone(e.target.value)}
                  className="p-2.5 border border-slate-200 rounded-xl text-sm"
                />
                <select
                  value={custChannel}
                  onChange={(e) => setCustChannel(e.target.value)}
                  className="p-2.5 border border-slate-200 rounded-xl text-sm bg-white"
                >
                  <option>WhatsApp</option>
                  <option>Facebook</option>
                  <option>Website</option>
                </select>
              </div>
              <textarea
                placeholder="Customer message (e.g., 'Ei product tar dam koto?')"
                value={custMsg}
                onChange={(e) => setCustMsg(e.target.value)}
                className="w-full p-2.5 border border-slate-200 rounded-xl text-sm"
                rows="2"
                required
              />
              <button className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-xl text-sm font-semibold">
                Save Message
              </button>
            </form>

            <div className="space-y-3">
              {customers.map((c) => (
                <div key={c.id} className="bg-white p-4 rounded-2xl border border-slate-200 space-y-3">
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="font-bold text-slate-800">{c.name}</span>
                      <span className="ml-2 text-xs bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-full font-medium">
                        {c.channel}
                      </span>
                      {c.phone && <p className="text-xs text-slate-500 mt-0.5">{c.phone}</p>}
                    </div>
                    <button
                      onClick={() => generateAIReply(c)}
                      disabled={aiLoadingId === c.id}
                      className="bg-emerald-900 hover:bg-emerald-800 text-white text-xs px-3 py-1.5 rounded-lg flex items-center gap-1.5 font-medium"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      {aiLoadingId === c.id ? 'Thinking...' : 'AI Auto-Reply'}
                    </button>
                  </div>
                  <p className="text-sm bg-slate-50 p-3 rounded-xl text-slate-700">"{c.last_message}"</p>
                  {c.ai_suggested_reply && (
                    <div className="bg-emerald-50/70 border border-emerald-200 p-3 rounded-xl text-sm text-emerald-950">
                      <p className="text-xs font-bold text-emerald-700 mb-1 flex items-center gap-1">
                        <Send className="w-3 h-3" /> Gemini AI Suggested Reply:
                      </p>
                      {c.ai_suggested_reply}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'orders' && (
          <div className="space-y-6">
            <form onSubmit={createOrder} className="bg-white p-4 rounded-2xl border border-slate-200 space-y-3">
              <h2 className="font-bold text-slate-800 text-sm">Create New Order</h2>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                <input
                  placeholder="Customer Name"
                  value={orderCust}
                  onChange={(e) => setOrderCust(e.target.value)}
                  className="p-2.5 border border-slate-200 rounded-xl text-sm"
                  required
                />
                <input
                  placeholder="Product Name"
                  value={itemName}
                  onChange={(e) => setItemName(e.target.value)}
                  className="p-2.5 border border-slate-200 rounded-xl text-sm"
                  required
                />
                <input
                  type="number"
                  placeholder="Qty"
                  min="1"
                  value={itemQty}
                  onChange={(e) => setItemQty(e.target.value)}
                  className="p-2.5 border border-slate-200 rounded-xl text-sm"
                  required
                />
                <input
                  type="number"
                  placeholder="Unit Price (BDT)"
                  value={itemPrice}
                  onChange={(e) => setItemPrice(e.target.value)}
                  className="p-2.5 border border-slate-200 rounded-xl text-sm"
                  required
                />
              </div>
              <button className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-xl text-sm font-semibold">
                + Confirm Order
              </button>
            </form>

                      <div className="flex justify-between items-center">
            <h3 className="font-bold text-slate-800 text-sm">সকল অর্ডার তালিকা ({orders.length})</h3>
            <button
              onClick={downloadOrdersCSV}
              className="bg-slate-800 hover:bg-slate-900 text-white text-xs font-semibold px-3.5 py-2 rounded-xl transition"
            >
              📥 Download Excel (CSV)
            </button>
          </div>

          <div className="space-y-3">
            {orders.map((ord) => (
              <div key={ord.id} className="bg-white p-4 rounded-2xl border border-slate-200 flex flex-col sm:flex-row justify-between sm:items-center gap-3">
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-mono text-xs font-bold text-emerald-700">{ord.order_number}</span>
                    <span className="text-sm font-semibold text-slate-800">{ord.customer_name}</span>
                    {ord.tracking_code && (
                      <span className="bg-blue-50 border border-blue-200 text-blue-700 text-[11px] font-mono font-bold px-2 py-0.5 rounded-md">
                        🚚 SF: {ord.tracking_code}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-500 mt-1">
                    {ord.items?.[0]?.name} (x{ord.items?.[0]?.qty}) — <strong className="text-slate-700">৳{ord.total_amount}</strong>
                  </p>
                  {(ord.customer_phone || ord.customer_address) && (
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      📞 {ord.customer_phone} {ord.customer_address ? `| 📍 ${ord.customer_address}` : ''}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  <select
                    value={ord.status}
                    onChange={(e) => updateOrderStatus(ord.id, e.target.value)}
                    className="text-xs border border-slate-200 rounded-lg px-2.5 py-1.5 bg-white font-medium"
                  >
                    <option>Pending</option>
                    <option>Processing</option>
                    <option>Shipped</option>
                    <option>Delivered</option>
                  </select>

                  {!ord.tracking_code && (
                    <button
                      onClick={() => sendToSteadfast(ord.id)}
                      disabled={sendingCourier === ord.id}
                      className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold px-3 py-1.5 rounded-lg transition disabled:opacity-60"
                    >
                      {sendingCourier === ord.id ? 'বুকিং হচ্ছে...' : '🚚 Send to Steadfast'}
                    </button>
                  )}

                  <button
                    onClick={() => generateInvoicePDF(ord, shopName)}
                    className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold px-3 py-1.5 rounded-lg flex items-center gap-1 transition"
                  >
                    <FileText className="w-3.5 h-3.5" /> PDF Invoice
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}


        {activeTab === 'analytics' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-white p-5 rounded-2xl border border-slate-200">
                <p className="text-xs text-slate-500 font-medium">TOTAL REVENUE</p>
                <p className="text-2xl font-extrabold text-slate-900 mt-1">BDT {totalRevenue.toLocaleString()}</p>
              </div>
              <div className="bg-white p-5 rounded-2xl border border-slate-200">
                <p className="text-xs text-slate-500 font-medium">DELIVERED ORDERS</p>
                <p className="text-2xl font-extrabold text-emerald-600 mt-1">{deliveredCount}</p>
              </div>
              <div className="bg-white p-5 rounded-2xl border border-slate-200">
                <p className="text-xs text-slate-500 font-medium">PENDING ORDERS</p>
                <p className="text-2xl font-extrabold text-amber-500 mt-1">{pendingCount}</p>
              </div>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200 space-y-4">
              <h3 className="font-bold text-slate-800 text-sm">Order Status Breakdown</h3>
              {['Pending', 'Processing', 'Shipped', 'Delivered'].map((st) => {
                const count = orders.filter((o) => o.status === st).length;
                const pct = orders.length ? Math.round((count / orders.length) * 100) : 0;
                return (
                  <div key={st} className="space-y-1">
                    <div className="flex justify-between text-xs font-medium text-slate-600">
                      <span>{st}</span>
                      <span>{count} orders ({pct}%)</span>
                    </div>
                    <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                      <div
                        className="bg-emerald-600 h-full rounded-full transition-all duration-500"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
        {activeTab === 'products' && <ProductsTab userId={user.id} />}  
                  {activeTab === 'billing' && <BillingTab user={user} />}
     </div>
    </div>
  );
}
