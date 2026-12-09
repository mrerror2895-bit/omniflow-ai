'use client';

import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { Sparkles, MessageSquare, FileText, BarChart3, Check, ArrowRight, ShieldCheck, Clock } from 'lucide-react';

const OFFER_END_TIME = new Date('2026-12-12T23:59:59+06:00').getTime();

export default function LandingPage({ onGetStarted }) {
  const [isOfferActive, setIsOfferActive] = useState(true);
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  const [slots, setSlots] = useState({ lifetime: 12, growth: 121 });

  useEffect(() => {
    const updateTimer = () => {
      const diff = OFFER_END_TIME - Date.now();
      if (diff > 0) {
        setIsOfferActive(true);
        setTimeLeft({
          days: Math.floor(diff / (1000 * 60 * 60 * 24)),
          hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
          minutes: Math.floor((diff / 1000 / 60) % 60),
          seconds: Math.floor((diff / 1000) % 60),
        });
      } else {
        setIsOfferActive(false);
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0 });
      }
    };

    updateTimer();
    const timer = setInterval(updateTimer, 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    supabase.rpc('get_remaining_slots').then(({ data }) => {
      if (data) setSlots(data);
    });
  }, []);

  return (
    <div className="min-h-screen bg-white text-slate-900 selection:bg-emerald-100 selection:text-emerald-900">
      {isOfferActive && (
        <div className="bg-emerald-950 text-emerald-50 text-xs sm:text-sm py-2.5 px-4 text-center font-medium">
          <div className="max-w-5xl mx-auto flex items-center justify-center gap-2.5 flex-wrap">
            <span className="bg-emerald-500 text-emerald-950 text-[11px] font-extrabold px-2 py-0.5 rounded">12.12 MEGA OFFER</span>
            <span>বাকি আছে মাত্র <strong>{slots.lifetime}টি Lifetime স্লট</strong> ও <strong>{slots.growth}টি Growth স্লট!</strong></span>
            <span className="inline-flex items-center gap-1 bg-emerald-900 border border-emerald-700 text-emerald-200 px-2.5 py-0.5 rounded-md font-mono text-xs">
              <Clock className="w-3 h-3 text-emerald-400" />
              {String(timeLeft.days).padStart(2, '0')}d : {String(timeLeft.hours).padStart(2, '0')}h : {String(timeLeft.minutes).padStart(2, '0')}m : {String(timeLeft.seconds).padStart(2, '0')}s
            </span>
            <button onClick={onGetStarted} className="underline text-emerald-300 hover:text-white font-semibold">
              অফারটি নিন →
            </button>
          </div>
        </div>
      )}

      <header className="border-b border-slate-100 sticky top-0 bg-white/95 backdrop-blur z-20">
        <div className="max-w-5xl mx-auto px-4 py-3.5 flex justify-between items-center gap-2">
          <div className="flex items-center gap-2 font-extrabold text-lg sm:text-xl tracking-tight text-slate-900 whitespace-nowrap">
            <span className="w-8 h-8 rounded-lg bg-emerald-600 text-white flex items-center justify-center shrink-0">
              <Sparkles className="w-4 h-4" />
            </span>
            OmniFlow <span className="text-emerald-600">AI</span>
          </div>
          <div className="flex items-center gap-2 sm:gap-3">
            <button onClick={onGetStarted} className="text-xs sm:text-sm font-medium text-slate-600 hover:text-emerald-700 px-2.5 py-1.5 whitespace-nowrap">
              Sign In
            </button>
            <button
              onClick={onGetStarted}
              className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-semibold px-3.5 py-2 rounded-lg transition whitespace-nowrap"
            >
              ফ্রিতে শুরু করুন
            </button>
          </div>
        </div>
      </header>

      <section className="max-w-4xl mx-auto px-4 pt-14 pb-12 text-center">
        <div className="inline-flex items-center gap-1.5 border border-emerald-200 bg-emerald-50/70 text-emerald-800 text-xs font-semibold px-3.5 py-1.5 rounded-full mb-6">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
          অনলাইন শপ ও F-Commerce ব্যবসার স্মার্ট অপারেটিং সিস্টেম
        </div>
        <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-900 leading-[1.18] mb-5">
          অর্ডার ট্র্যাকিং, অটো PDF ইনভয়েস এবং <span className="text-emerald-600">AI কাস্টমার রিপ্লাই</span> এক জায়গায়
        </h1>
        <p className="text-slate-500 text-base sm:text-lg max-w-2xl mx-auto mb-8 leading-relaxed">
          মডারেটরের সময় বাঁচান, খাতা-কলমের হিসাবের ভুল বন্ধ করুন এবং ১ ক্লিকে প্রফেশনাল রসিদ ও AI সেলস রিপ্লাই দিয়ে আপনার দোকানের বিক্রি বাড়ান।
        </p>
        <div className="flex flex-col sm:flex-row justify-center gap-3">
          <button
            onClick={onGetStarted}
            className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold px-7 py-3.5 rounded-xl flex items-center justify-center gap-2 transition shadow-sm"
          >
            চিরকাল ফ্রি অ্যাকাউন্ট খুলুন (৳০) <ArrowRight className="w-4 h-4" />
          </button>
          <a
            href="#pricing"
            className="border border-slate-200 hover:border-emerald-300 hover:bg-emerald-50/40 text-slate-800 font-semibold px-7 py-3.5 rounded-xl transition"
          >
            {isOfferActive ? '১২.১২ ক্যাম্পেইন অফার দেখুন' : 'প্রাইসিং প্ল্যান দেখুন'}
          </a>
        </div>
      </section>

      <section className="max-w-5xl mx-auto px-4 py-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-6 rounded-2xl border border-slate-100 bg-white shadow-sm hover:border-emerald-200 transition">
            <div className="w-10 h-10 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center mb-4">
              <MessageSquare className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-lg text-slate-900 mb-2">১-ক্লিক AI সেলস রিপ্লাই</h3>
            <p className="text-sm text-slate-500 leading-relaxed">
              WhatsApp ও Facebook কাস্টমারের বাংলা বা বাংলিশ মেসেজের নিখুঁত উত্তর ১ সেকেন্ডে তৈরি করে মডারেটরের কাজ ৩ গুণ দ্রুত করে।
            </p>
          </div>

          <div className="p-6 rounded-2xl border border-slate-100 bg-white shadow-sm hover:border-emerald-200 transition">
            <div className="w-10 h-10 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center mb-4">
              <FileText className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-lg text-slate-900 mb-2">অটো PDF ইনভয়েস ও ট্র্যাকিং</h3>
            <p className="text-sm text-slate-500 leading-relaxed">
              প্রতিটি অর্ডারের স্ট্যাটাস আপডেট করুন এবং ১ ক্লিকে দোকানের নামসহ প্রফেশনাল PDF রসিদ ডাউনলোড করে কাস্টমারকে পাঠান।
            </p>
          </div>

          <div className="p-6 rounded-2xl border border-slate-100 bg-white shadow-sm hover:border-emerald-200 transition">
            <div className="w-10 h-10 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center mb-4">
              <BarChart3 className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-lg text-slate-900 mb-2">লাইভ সেলস অ্যানালিটিক্স</h3>
            <p className="text-sm text-slate-500 leading-relaxed">
              দিন বা মাস শেষে মোট বিক্রি, ডেলিভারি ও পেন্ডিং অর্ডারের রিয়েল-টাইম চার্ট দেখুন সরাসরি আপনার মোবাইল ড্যাশবোর্ডে।
            </p>
          </div>
        </div>
      </section>

      <section id="pricing" className="max-w-5xl mx-auto px-4 py-14 border-t border-slate-100">
        <div className="text-center mb-10">
          <span className="text-xs font-bold tracking-wider uppercase text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full">
            {isOfferActive ? '12.12 Mega Campaign' : 'Flexible Monthly Plans'}
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-3">স্বচ্ছ ও সাশ্রয়ী প্রাইসিং প্ল্যান</h2>
          <p className="text-slate-500 text-sm mt-2">শুরুতে কোনো পেমেন্ট ছাড়াই চিরকাল ফ্রি প্ল্যান ব্যবহার করে দেখুন</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="border border-slate-200 rounded-2xl p-6 flex flex-col justify-between bg-white">
            <div>
              <span className="text-xs font-bold text-slate-400">FREE FOREVER</span>
              <div className="text-3xl font-extrabold mt-2 text-slate-900">৳০ <span className="text-sm font-normal text-slate-400">/ চিরকাল</span></div>
              <p className="text-xs text-slate-500 mt-2">নতুন অনলাইন শপ শুরু করার জন্য আদর্শ</p>
              <ul className="mt-6 space-y-3 text-sm text-slate-700">
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-600" /> মাসে ৩০টি অর্ডার ও PDF ইনভয়েস</li>
                <li className="flex items-center gap-2 font-semibold text-emerald-700">
                  <Check className="w-4 h-4 text-emerald-600" /> {isOfferActive ? 'বোনাস: ১,২১২টি ফ্রি AI রিপ্লাই ক্রেডিট' : 'বোনাস: ৫০০টি ফ্রি AI রিপ্লাই ক্রেডিট'}
                </li>
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-600" /> লাইভ সেলস অ্যানালিটিক্স ড্যাশবোর্ড</li>
              </ul>
            </div>
            <button onClick={onGetStarted} className="mt-8 w-full py-2.5 rounded-xl border border-slate-200 font-semibold text-sm hover:border-emerald-600 hover:text-emerald-700 transition">
              ফ্রিতে শুরু করুন
            </button>
          </div>

          <div className="border-2 border-emerald-600 rounded-2xl p-6 flex flex-col justify-between bg-white relative shadow-sm">
            <span className="absolute -top-3 right-4 bg-emerald-600 text-white text-[11px] font-bold px-3 py-0.5 rounded-full">
              {isOfferActive ? 'প্রথম ১২১ জনের জন্য' : 'সবচেয়ে জনপ্রিয়'}
            </span>
            <div>
                                                          <span className="text-xs font-bold text-emerald-600">
                {isOfferActive ? '12.12 GROWTH OFFER' : 'GROWTH PLAN'}
              </span>
              <div className="text-3xl font-extrabold mt-2 text-slate-900">
                {isOfferActive ? (
                  <>
                    ৳১২১ <span className="text-sm font-normal text-slate-400 line-through">৳২৯৯</span> <span className="text-xs font-normal text-slate-500">/ মাস</span>
                  </>
                ) : (
                  <>
                    ৳২৯৯ <span className="text-xs font-normal text-slate-500">/ মাস</span>
                  </>
                )}
              </div>
              <p className="text-xs text-slate-500 mt-2">
                {isOfferActive ? 'দিনে মাত্র ৪ টাকায় পুরো দোকানের হিসাব' : 'দিনে মাত্র ১০ টাকায় পুরো দোকানের হিসাব'}
              </p>
              <ul className="mt-6 space-y-3 text-sm text-slate-700">
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-600" /> আনলিমিটেড অর্ডার ও PDF ইনভয়েস</li>
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-600" /> ১৫,০০০ Gemini AI অটো-রিপ্লাই ক্রেডিট</li>
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-600" /> প্রোডাক্ট ক্যাটালগ ও স্টক ম্যানেজমেন্ট</li>
              </ul>
            </div>
            <button onClick={onGetStarted} className="mt-8 w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm transition">
              {isOfferActive ? '৳১২১ অফারটি নিন' : 'Growth প্ল্যান নিন'}
            </button>
          </div>

          {isOfferActive ? (
            <div className="border border-emerald-950 rounded-2xl p-6 flex flex-col justify-between bg-emerald-950 text-white relative">
              <span className="absolute -top-3 right-4 bg-emerald-400 text-emerald-950 text-[11px] font-extrabold px-3 py-0.5 rounded-full">
                মাত্র {slots.lifetime}টি স্লট বাকি
              </span>
              <div>
                <span className="text-xs font-bold text-emerald-400">12.12 VIP LIFETIME DEAL</span>
                <div className="text-3xl font-extrabold mt-2">
                  ৳১,২১২ <span className="text-xs font-normal text-emerald-300">/ এককালীন (আজীবন)</span>
                </div>
                <p className="text-xs text-emerald-200/80 mt-2">কোনো মাসিক ফি ছাড়াই আজীবন প্রো অ্যাক্সেস</p>
                <ul className="mt-6 space-y-3 text-sm text-emerald-50">
                  <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-400" /> আজীবন (Lifetime) সব প্রো ফিচার</li>
                  <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-400" /> ভবিষ্যতের সব নতুন আপডেট ফ্রি</li>
                  <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-400" /> সরাসরি WhatsApp প্রাইওরিটি সাপোর্ট</li>
                </ul>
              </div>
              <button onClick={onGetStarted} className="mt-8 w-full py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-emerald-950 font-bold text-sm transition">
                লাইফটাইম ডিল ক্লেইম করুন
              </button>
            </div>
          ) : (
            <div className="border border-emerald-950 rounded-2xl p-6 flex flex-col justify-between bg-emerald-950 text-white relative">
              <span className="absolute -top-3 right-4 bg-emerald-400 text-emerald-950 text-[11px] font-extrabold px-3 py-0.5 rounded-full">
                বড় ব্যবসার জন্য
              </span>
              <div>
                <span className="text-xs font-bold text-emerald-400">BUSINESS PRO</span>
                <div className="text-3xl font-extrabold mt-2">
                  ৳৫৯৯ <span className="text-xs font-normal text-emerald-300">/ মাস</span>
                </div>
                <p className="text-xs text-emerald-200/80 mt-2">বেশি কাস্টমার ও বড় অনলাইন ব্র্যান্ডের জন্য</p>
                <ul className="mt-6 space-y-3 text-sm text-emerald-50">
                  <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-400" /> আনলিমিটেড অর্ডার ও PDF ইনভয়েস</li>
                  <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-400" /> ৫০,০০০ Gemini AI অটো-রিপ্লাই ক্রেডিট</li>
                  <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-400" /> সরাসরি WhatsApp প্রাইওরিটি সাপোর্ট</li>
                </ul>
              </div>
              <button onClick={onGetStarted} className="mt-8 w-full py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-emerald-950 font-bold text-sm transition">
                Business Pro নিন
              </button>
            </div>
          )}
        </div>
      </section>

      <footer className="border-t border-slate-100 py-8 text-center text-xs text-slate-400">
        © {new Date().getFullYear()} OmniFlow AI. Built for Modern E-Commerce & F-Commerce Businesses.
      </footer>
    </div>
  );
            }
            
