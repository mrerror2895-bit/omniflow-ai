'use client';
import { useState } from 'react';
import { supabase } from '../../lib/supabase';

export default function OrderTrackPage() {
  const [orderNum, setOrderNum] = useState('');
  const [orderData, setOrderData] = useState(null);
  const [searched, setSearched] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleTrack(e) {
    e.preventDefault();
    if (!orderNum.trim()) return;
    setLoading(true);
    setSearched(false);

    const { data } = await supabase.rpc('track_order_status', {
      search_order_num: orderNum.trim()
    });

    setOrderData(data);
    setSearched(true);
    setLoading(false);
  }

  const statusLabels = {
    pending: { text: 'অর্ডার গৃহীত হয়েছে (Pending)', color: 'bg-amber-100 text-amber-800' },
    confirmed: { text: 'অর্ডার কনফার্ম করা হয়েছে (Confirmed)', color: 'bg-blue-100 text-blue-800' },
    shipped: { text: 'কুরিয়ারে পাঠানো হয়েছে (Shipped)', color: 'bg-purple-100 text-purple-800' },
    delivered: { text: 'ডেলিভারি সম্পন্ন হয়েছে (Delivered)', color: 'bg-emerald-100 text-emerald-800' },
    cancelled: { text: 'অর্ডার বাতিল করা হয়েছে (Cancelled)', color: 'bg-red-100 text-red-800' }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-sm border border-slate-200 p-6 space-y-5">
        <div className="text-center">
          <h1 className="text-xl font-bold text-slate-900">আপনার অর্ডার ট্র্যাক করুন</h1>
          <p className="text-xs text-slate-500 mt-1">অর্ডার কনফার্মেশনের পর পাওয়া অর্ডার নম্বরটি লিখুন (যেমন: ORD-123456)</p>
        </div>

        <form onSubmit={handleTrack} className="flex gap-2">
          <input
            required
            placeholder="ORD-XXXXXX"
            value={orderNum}
            onChange={(e) => setOrderNum(e.target.value)}
            className="flex-1 border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm uppercase font-mono focus:outline-emerald-600"
          />
          <button disabled={loading} className="bg-emerald-600 text-white px-5 py-2.5 rounded-xl text-sm font-semibold">
            {loading ? 'খুঁজছে...' : 'ট্র্যাক'}
          </button>
        </form>

        {searched && !orderData && (
          <div className="bg-red-50 border border-red-200 text-red-700 p-3.5 rounded-xl text-xs text-center font-medium">
            দুঃখিত! এই অর্ডার নম্বরটি খুঁজে পাওয়া যায়নি। নম্বরটি সঠিক কি না তা যাচাই করুন।
          </div>
        )}

        {orderData && (
          <div className="border border-slate-200 rounded-xl p-4 space-y-3 bg-slate-50/50">
            <div className="flex justify-between items-center border-b pb-2.5">
              <div>
                <p className="text-xs text-slate-500">অর্ডার নম্বর</p>
                <p className="font-mono font-bold text-slate-900 text-sm">{orderData.order_number}</p>
              </div>
              <span className={`text-xs px-3 py-1 rounded-full font-semibold ${statusLabels[orderData.status]?.color || 'bg-slate-200 text-slate-800'}`}>
                {statusLabels[orderData.status]?.text || orderData.status}
              </span>
            </div>

            <div className="text-xs space-y-1 text-slate-700">
              <p><strong>কাস্টমারের নাম:</strong> {orderData.customer_name}</p>
              <p><strong>সর্বমোট বিল:</strong> ৳{orderData.total_amount}</p>
              {Array.isArray(orderData.items) && orderData.items.map((item, idx) => (
                <p key={idx}><strong>পণ্য:</strong> {item.name} ({item.qty}টি)</p>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
  
