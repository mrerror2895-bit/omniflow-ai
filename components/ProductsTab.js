'use client';
import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';

export default function ProductsTab({ userId }) {
  const [products, setProducts] = useState([]);
  const [shop, setShop] = useState({
    shop_name: '',
    shop_phone: '',
    delivery_inside: 70,
    delivery_outside: 130,
    steadfast_api_key: '',
    steadfast_secret_key: ''
  });
  const [form, setForm] = useState({ name: '', price: '', stock: '', image_url: '', description: '' });
  const [loading, setLoading] = useState(false);
  const [savingShop, setSavingShop] = useState(false);
  const [copied, setCopied] = useState(false);
  const [shopUrl, setShopUrl] = useState('');

  useEffect(() => {
    if (typeof window !== 'undefined' && userId) {
      setShopUrl(`${window.location.origin}/shop/${userId}`);
    }
    if (userId) {
      fetchProducts();
      fetchShopSettings();
    }
  }, [userId]);

  async function fetchShopSettings() {
    try {
      const { data } = await supabase
        .from('profiles')
        .select('shop_name, shop_phone, delivery_inside, delivery_outside, steadfast_api_key, steadfast_secret_key')
        .eq('id', userId)
        .maybeSingle();
      if (data) {
        setShop({
          shop_name: data.shop_name || '',
          shop_phone: data.shop_phone || '',
          delivery_inside: data.delivery_inside ?? 70,
          delivery_outside: data.delivery_outside ?? 130,
          steadfast_api_key: data.steadfast_api_key || '',
          steadfast_secret_key: data.steadfast_secret_key || ''
        });
      }
    } catch (e) {}
  }

  async function saveShopSettings(e) {
    e.preventDefault();
    setSavingShop(true);
    await supabase.from('profiles').update({
      shop_name: shop.shop_name,
      shop_phone: shop.shop_phone,
      delivery_inside: Number(shop.delivery_inside || 0),
      delivery_outside: Number(shop.delivery_outside || 0),
      steadfast_api_key: shop.steadfast_api_key.trim(),
      steadfast_secret_key: shop.steadfast_secret_key.trim()
    }).eq('id', userId);
    setSavingShop(false);
    alert('শপ ও কুরিয়ার সেটিংস সেভ হয়েছে!');
  }

  async function fetchProducts() {
    try {
      const { data } = await supabase
        .from('products')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false });
      if (Array.isArray(data)) setProducts(data);
    } catch (e) {}
  }

  async function handleAdd(e) {
    e.preventDefault();
    setLoading(true);
    const { error } = await supabase.from('products').insert([{
      user_id: userId,
      name: form.name,
      price: Number(form.price),
      stock: Number(form.stock),
      image_url: form.image_url,
      description: form.description
    }]);
    if (!error) {
      setForm({ name: '', price: '', stock: '', image_url: '', description: '' });
      fetchProducts();
    }
    setLoading(false);
  }

  async function handleDelete(id) {
    await supabase.from('products').delete().eq('id', id);
    fetchProducts();
  }

  function copyLink() {
    if (!shopUrl) return;
    navigator.clipboard.writeText(shopUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  const preventEnterSubmit = (e) => {
    if (e.key === 'Enter' && e.target.tagName !== 'TEXTAREA') {
      e.preventDefault();
    }
  };
        return (
    <div className="space-y-6">
      <div className="bg-emerald-50 border border-emerald-200 p-4 rounded-xl flex flex-col sm:flex-row justify-between items-center gap-3">
        <div>
          <h3 className="font-semibold text-emerald-900 text-sm">আপনার পাবলিক AI শপ লিংক</h3>
          <p className="text-xs text-emerald-700 break-all">{shopUrl || 'লিংক লোড হচ্ছে...'}</p>
        </div>
        <button onClick={copyLink} className="bg-emerald-600 text-white px-4 py-2 rounded-lg text-sm font-medium shrink-0">
          {copied ? 'কপি হয়েছে!' : 'লিংক কপি করুন'}
        </button>
      </div>

      <div className="bg-slate-900 text-white p-4 rounded-xl space-y-2">
        <div className="flex justify-between items-center">
          <h3 className="font-semibold text-xs text-emerald-400">ওয়েবসাইট এম্বেড চ্যাট উইজেট কোড (WordPress / Shopify)</h3>
          <button
            type="button"
            onClick={() => {
              const code = `<script src="${typeof window !== 'undefined' ? window.location.origin : ''}/api/widget?shopId=${userId}" async></script>`;
              navigator.clipboard.writeText(code);
              alert('উইজেট কোড কপি হয়েছে! আপনার ওয়েবসাইটের </body> ট্যাগের আগে পেস্ট করুন।');
            }}
            className="bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-1 rounded-lg text-xs font-medium"
          >
            কোড কপি করুন
          </button>
        </div>
        <code className="block bg-slate-800 p-2.5 rounded-lg text-[11px] text-slate-300 overflow-x-auto">
          {`<script src="${typeof window !== 'undefined' ? window.location.origin : ''}/api/widget?shopId=${userId}" async></script>`}
        </code>
      </div>

      <form onSubmit={saveShopSettings} onKeyDown={preventEnterSubmit} className="bg-white p-5 rounded-xl border border-gray-200 space-y-3">
        <h3 className="font-bold text-gray-800 text-sm">শপ ব্র্যান্ডিং, ডেলিভারি ও Steadfast কুরিয়ার সেটিংস</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input
            required
            placeholder="আপনার দোকানের নাম (যেমন: Dhaka Fashion)"
            value={shop.shop_name}
            onChange={(e) => setShop({ ...shop, shop_name: e.target.value })}
            className="border p-2.5 rounded-lg text-sm"
          />
          <input
            placeholder="হটলাইন নম্বর (017...)"
            value={shop.shop_phone}
            onChange={(e) => setShop({ ...shop, shop_phone: e.target.value })}
            className="border p-2.5 rounded-lg text-sm"
          />
          <input
            type="number"
            placeholder="ঢাকার ভেতরে ডেলিভারি চার্জ (৳)"
            value={shop.delivery_inside}
            onChange={(e) => setShop({ ...shop, delivery_inside: e.target.value })}
            className="border p-2.5 rounded-lg text-sm"
          />
          <input
            type="number"
            placeholder="ঢাকার বাইরে ডেলিভারি চার্জ (৳)"
            value={shop.delivery_outside}
            onChange={(e) => setShop({ ...shop, delivery_outside: e.target.value })}
            className="border p-2.5 rounded-lg text-sm"
          />
        </div>

        <div className="pt-2 border-t border-gray-100">
          <p className="text-xs font-semibold text-slate-600 mb-1">Steadfast Courier API ইন্টিগ্রেশন (ঐচ্ছিক — ১-ক্লিক পার্সেল বুকিংয়ের জন্য)</p>
          <p className="text-[11px] text-slate-400 mb-2">আপনার API Key সম্পূর্ণ সুরক্ষিত এবং শুধুমাত্র আপনার অর্ডার কুরিয়ারে পাঠানোর কাজেই ব্যবহৃত হয়।</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              placeholder="Steadfast API Key"
              value={shop.steadfast_api_key}
              onChange={(e) => setShop({ ...shop, steadfast_api_key: e.target.value })}
              className="border p-2.5 rounded-lg text-sm font-mono"
            />
            <input
              type="password"
              placeholder="Steadfast Secret Key"
              value={shop.steadfast_secret_key}
              onChange={(e) => setShop({ ...shop, steadfast_secret_key: e.target.value })}
              className="border p-2.5 rounded-lg text-sm font-mono"
            />
          </div>
        </div>

        <button type="submit" disabled={savingShop} className="bg-slate-800 text-white px-4 py-2 rounded-lg text-xs font-semibold">
          {savingShop ? 'সেভ হচ্ছে...' : 'শপ ও কুরিয়ার তথ্য সেভ করুন'}
        </button>
      </form>

      <form onSubmit={handleAdd} onKeyDown={preventEnterSubmit} className="bg-white p-5 rounded-xl border border-gray-200 space-y-3">
        <h3 className="font-bold text-gray-800 text-sm">নতুন পণ্য যোগ করুন</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input required placeholder="পণ্যের নাম" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="border p-2.5 rounded-lg text-sm" />
          <input required type="number" placeholder="দাম (BDT)" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} className="border p-2.5 rounded-lg text-sm" />
          <input required type="number" placeholder="স্টক সংখ্যা" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} className="border p-2.5 rounded-lg text-sm" />
        </div>
        <input placeholder="পণ্যের ছবির সরাসরি লিংক / Direct Image URL (ঐচ্ছিক)" value={form.image_url} onChange={(e) => setForm({ ...form, image_url: e.target.value })} className="border p-2.5 rounded-lg text-sm w-full" />
        <textarea placeholder="পণ্যের সংক্ষিপ্ত বিবরণ" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="border p-2.5 rounded-lg text-sm w-full" rows="2" />
        <button type="submit" disabled={loading} className="bg-emerald-600 text-white px-5 py-2.5 rounded-lg text-sm font-medium">
          {loading ? 'সেভ হচ্ছে...' : 'পণ্য সেভ করুন'}
        </button>
      </form>

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="p-4 border-b font-bold text-gray-800 text-sm">পণ্য তালিকা ({products.length})</div>
        <div className="divide-y">
          {products.map((p) => (
            <div key={p.id} className="p-4 flex justify-between items-center gap-3">
              <div className="flex items-center gap-3">
                {p.image_url && <img src={p.image_url} alt={p.name} className="w-12 h-12 rounded-lg object-cover border" />}
                <div>
                  <h4 className="font-semibold text-gray-900 text-sm">{p.name}</h4>
                  <p className="text-xs text-gray-500">{p.description}</p>
                  <div className="text-xs font-medium text-emerald-700 mt-1">দাম: ৳{p.price} | স্টক: {p.stock}টি</div>
                </div>
              </div>
              <button onClick={() => handleDelete(p.id)} className="text-red-500 text-xs hover:underline">ডিলিট</button>
            </div>
          ))}
          {products.length === 0 && <p className="p-4 text-sm text-gray-500 text-center">এখনো কোনো পণ্য যোগ করা হয়নি।</p>}
        </div>
      </div>
    </div>
  );
      }
        
