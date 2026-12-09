'use client';
import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';

const OFFER_END_TIME = new Date('2026-12-12T23:59:59+06:00').getTime();

export default function BillingTab({ user }) {
  const isOfferActive = Date.now() < OFFER_END_TIME;

  const [profile, setProfile] = useState(null);
  const [requests, setRequests] = useState([]);
  const [plan, setPlan] = useState(isOfferActive ? 'growth_121' : 'growth_299');
  const [method, setMethod] = useState('bKash');
  const [sender, setSender] = useState('');
  const [trxId, setTrxId] = useState('');
  const [loading, setLoading] = useState(false);

  const PAYMENT_NUMBER = '01568968291';

  useEffect(() => {
    if (user) loadBillingData();
  }, [user]);

  async function loadBillingData() {
    const { data: prof } = await supabase.from('profiles').select('*').eq('id', user.id).single();
    if (prof) setProfile(prof);

    const { data: subs } = await supabase
      .from('subscriptions')
      .select('*')
      .order('created_at', { ascending: false });
    if (subs) setRequests(subs);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);

    let amount = 299;
    if (plan === 'growth_121') amount = 121;
    else if (plan === 'lifetime_1212') amount = 1212;
    else if (plan === 'pro_599') amount = 599;

    const { error } = await supabase.from('subscriptions').insert([{
      user_id: user.id,
      user_email: user.email,
      plan,
      amount,
      payment_method: method,
      sender_number: sender,
      trx_id: trxId
    }]);

    if (!error) {
      setSender('');
      setTrxId('');
      alert('পেমেন্ট তথ্য জমা হয়েছে! অ্যাডমিন যাচাই করে আপনার প্ল্যান আনলক করে দেবেন।');
      loadBillingData();
    }
    setLoading(false);
  }

  async function handleApprove(req) {
    let newCredits = 15000;
    let newPlan = 'Growth';

    if (req.plan === 'lifetime_1212' || req.plan === 'lifetime_1111') {
      newCredits = 999999;
      newPlan = 'Lifetime (12.12)';
    } else if (req.plan === 'pro_599') {
      newCredits = 50000;
      newPlan = 'Business Pro';
    } else if (req.plan === 'growth_121' || req.plan === 'growth_111') {
      newCredits = 15000;
      newPlan = 'Growth (12.12)';
    }

    await supabase.from('subscriptions').update({ status: 'approved' }).eq('id', req.id);
    await supabase.from('profiles').update({ plan: newPlan, ai_credits: newCredits }).eq('id', req.user_id);

    alert('সাবস্ক্রিপশন অ্যাপ্রুভ ও আনলক হয়েছে!');
    loadBillingData();
  }

  function getPlanDisplayName(planKey) {
    if (planKey === 'lifetime_1212') return 'Lifetime (৳১,২১২)';
    if (planKey === 'lifetime_1111') return 'Lifetime (৳১,১১১)';
    if (planKey === 'growth_121') return 'Growth (৳১২১)';
    if (planKey === 'growth_111') return 'Growth (৳১১১)';
    if (planKey === 'pro_599') return 'Business Pro (৳৫৯৯)';
    return 'Growth (৳২৯৯)';
  }

  return (
    <div className="space-y-6">
      <div className="bg-emerald-600 text-white p-5 rounded-2xl flex justify-between items-center">
        <div>
          <p className="text-xs text-emerald-100 uppercase font-semibold">বর্তমান প্ল্যান</p>
          <h2 className="text-xl font-bold mt-0.5">
            {profile?.plan?.toUpperCase() || (isOfferActive ? 'FREE (12.12)' : 'FREE')}
          </h2>
        </div>
        <div className="text-right">
          <p className="text-xs text-emerald-100 uppercase font-semibold">অবশিষ্ট AI ক্রেডিট</p>
          <h2 className="text-2xl font-extrabold mt-0.5">{profile?.ai_credits ?? 1212}</h2>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="bg-white p-5 rounded-2xl border border-slate-200 space-y-4">
        <h3 className="font-bold text-slate-800 text-base">
          {isOfferActive ? '১২.১২ স্পেশাল অফার আনলক করুন' : 'মাসিক সাবস্ক্রিপশন আনলক করুন'}
        </h3>
        
        <div className="bg-amber-50 border border-amber-200 p-3 rounded-xl text-xs text-amber-900 space-y-1">
          <p className="font-bold">পেমেন্ট নির্দেশনা (Send Money / Payment):</p>
          <p>bKash / Nagad নম্বর: <span className="font-bold text-sm">{PAYMENT_NUMBER}</span></p>
          <p>টাকা পাঠানোর পর নিচে আপনার নম্বর ও Transaction ID (TrxID) দিয়ে সাবমিট করুন।</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <select
            value={plan}
            onChange={(e) => setPlan(e.target.value)}
            className="border border-slate-200 p-2.5 rounded-xl text-sm bg-white"
          >
            {isOfferActive ? (
              <>
                <option value="growth_121">Growth Plan - ৳১২১/মাস (১৫,০০০ ক্রেডিট)</option>
                <option value="lifetime_1212">Lifetime Deal - ৳১,২১২ এককালীন (আনলিমিটেড)</option>
              </>
            ) : (
              <>
                <option value="growth_299">Growth Plan - ৳২৯৯/মাস (১৫,০০০ ক্রেডিট)</option>
                <option value="pro_599">Business Pro - ৳৫৯৯/মাস (৫০,০০০ ক্রেডিট)</option>
              </>
            )}
          </select>

          <select
            value={method}
            onChange={(e) => setMethod(e.target.value)}
            className="border border-slate-200 p-2.5 rounded-xl text-sm bg-white"
          >
            <option value="bKash">bKash</option>
            <option value="Nagad">Nagad</option>
          </select>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input
            required
            placeholder="যে নম্বর থেকে টাকা পাঠিয়েছেন (017...)"
            value={sender}
            onChange={(e) => setSender(e.target.value)}
            className="border border-slate-200 p-2.5 rounded-xl text-sm"
          />
          <input
            required
            placeholder="Transaction ID (TrxID)"
            value={trxId}
            onChange={(e) => setTrxId(e.target.value)}
            className="border border-slate-200 p-2.5 rounded-xl text-sm"
          />
        </div>

        <button
          disabled={loading}
          className="bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-2.5 rounded-xl text-sm font-semibold w-full sm:w-auto"
        >
          {loading ? 'সাবমিট হচ্ছে...' : 'পেমেন্ট তথ্য সাবমিট করুন'}
        </button>
      </form>

      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        <div className="p-4 border-b font-bold text-slate-800 text-sm">
          {profile?.is_admin ? 'অ্যাডমিন প্যানেল: সকল পেমেন্ট রিকোয়েস্ট' : 'আপনার পেমেন্ট হিস্ট্রি'}
        </div>
        <div className="divide-y">
          {requests.map((r) => (
            <div key={r.id} className="p-4 flex flex-col sm:flex-row justify-between sm:items-center gap-2">
              <div>
                <p className="text-sm font-bold text-slate-800">
                  {getPlanDisplayName(r.plan)} — {r.payment_method}
                </p>
                <p className="text-xs text-slate-500">
                  TrxID: <span className="font-mono font-bold text-slate-700">{r.trx_id}</span> | নম্বর: {r.sender_number}
                </p>
                {profile?.is_admin && <p className="text-xs text-emerald-700">ইউজার: {r.user_email}</p>}
              </div>

              <div className="flex items-center gap-2">
                <span className={`text-xs px-2.5 py-1 rounded-full font-semibold ${
                  r.status === 'approved' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
                }`}>
                  {r.status === 'approved' ? 'Approved' : 'Pending'}
                </span>

                {profile?.is_admin && r.status === 'pending' && (
                  <button
                    onClick={() => handleApprove(r)}
                    className="bg-emerald-600 text-white text-xs px-3 py-1.5 rounded-lg font-semibold hover:bg-emerald-700"
                  >
                    Approve & Unlock
                  </button>
                )}
              </div>
            </div>
          ))}
          {requests.length === 0 && (
            <p className="p-4 text-xs text-slate-500 text-center">কোনো পেমেন্ট রিকোয়েস্ট পাওয়া যায়নি।</p>
          )}
        </div>
      </div>
    </div>
  );
    }
              
