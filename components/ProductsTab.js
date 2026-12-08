'use client';
import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';

export default function ProductsTab({ userId }) {
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState({ name: '', price: '', stock: '', description: '' });
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const shopUrl = typeof window !== 'undefined' ? `${window.location.origin}/shop/${userId}` : '';

  useEffect(() => {
    if (userId) fetchProducts();
  }, [userId]);

  async function fetchProducts() {
    const { data } = await supabase
      .from('products')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });
    if (data) setProducts(data);
  }

  async function handleAdd(e) {
    e.preventDefault();
    setLoading(true);
    const { error } = await supabase.from('products').insert([{
      user_id: userId,
      name: form.name,
      price: Number(form.price),
      stock: Number(form.stock),
      description: form.description
    }]);
    if (!error) {
      setForm({ name: '', price: '', stock: '', description: '' });
      fetchProducts();
    }
    setLoading(false);
  }

  async function handleDelete(id) {
    await supabase.from('products').delete().eq('id', id);
    fetchProducts();
  }

  function copyLink() {
    navigator.clipboard.writeText(shopUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="space-y-6">
      {/* Public Shop Link Box */}
      <div className="bg-emerald-50 border border-emerald-200 p-4 rounded-xl flex flex-col sm:flex-row justify-between items-center gap-3">
        <div>
          <h3 className="font-semibold text-emerald-900 text-sm">আপনার পাবলিক AI শপ লিংক</h3>
          <p className="text-xs text-emerald-700 break-all">{shopUrl}</p>
        </div>
        <button
          onClick={copyLink}
          className="bg-emerald-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-emerald-700 shrink-0"
        >
          {copied ? 'কপি হয়েছে!' : 'লিংক কপি করুন'}
        </button>
      </div>

      {/* Add Product Form */}
      <form onSubmit={handleAdd} className="bg-white p-5 rounded-xl border border-gray-200 space-y-4">
        <h3 className="font-bold text-gray-800">নতুন পণ্য যোগ করুন</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input
            required
            placeholder="পণ্যের নাম"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="border p-2.5 rounded-lg text-sm"
          />
          <input
            required
            type="number"
            placeholder="দাম (BDT)"
            value={form.price}
            onChange={(e) => setForm({ ...form, price: e.target.value })}
            className="border p-2.5 rounded-lg text-sm"
          />
          <input
            required
            type="number"
            placeholder="স্টক সংখ্যা"
            value={form.stock}
            onChange={(e) => setForm({ ...form, stock: e.target.value })}
            className="border p-2.5 rounded-lg text-sm"
          />
        </div>
        <textarea
          placeholder="পণ্যের সংক্ষিপ্ত বিবরণ (সাইজ, কালার, ডেলিভারি চার্জ ইত্যাদি)"
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          className="border p-2.5 rounded-lg text-sm w-full"
          rows="2"
        />
        <button
          disabled={loading}
          className="bg-emerald-600 text-white px-5 py-2.5 rounded-lg text-sm font-medium hover:bg-emerald-700"
        >
          {loading ? 'সেভ হচ্ছে...' : 'পণ্য সেভ করুন'}
        </button>
      </form>

      {/* Product List */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="p-4 border-b font-bold text-gray-800">পণ্য তালিকা ({products.length})</div>
        <div className="divide-y">
          {products.map((p) => (
            <div key={p.id} className="p-4 flex justify-between items-center">
              <div>
                <h4 className="font-semibold text-gray-900">{p.name}</h4>
                <p className="text-xs text-gray-500">{p.description}</p>
                <div className="text-xs font-medium text-emerald-700 mt-1">
                  দাম: ৳{p.price} | স্টক: {p.stock}টি
                </div>
              </div>
              <button
                onClick={() => handleDelete(p.id)}
                className="text-red-500 text-xs hover:underline"
              >
                ডিলিট
              </button>
            </div>
          ))}
          {products.length === 0 && (
            <p className="p-4 text-sm text-gray-500 text-center">এখনো কোনো পণ্য যোগ করা হয়নি।</p>
          )}
        </div>
      </div>
    </div>
  );
                                    }
    
