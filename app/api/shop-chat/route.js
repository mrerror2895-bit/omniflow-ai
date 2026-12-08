import { GoogleGenerativeAI } from '@google/generative-ai';
import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

export async function POST(req) {
  try {
    const { shopId, messages, customerInfo } = await req.json();

    // ১. শপ মালিকের প্রোডাক্ট আনা
    const { data: products } = await supabase
      .from('products')
      .select('id, name, price, stock, description')
      .eq('user_id', shopId);

    const productListText = products?.length
      ? products.map(p => `- ${p.name}: দাম ৳${p.price}, স্টক ${p.stock}টি (${p.description || ''})`).join('\n')
      : 'কোনো পণ্য পাওয়া যায়নি।';

    // ২. কাস্টমার সরাসরি অর্ডার ফর্ম সাবমিট করলে
    if (customerInfo?.isOrder) {
      const orderNum = 'ORD-' + Math.floor(100000 + Math.random() * 900000);
      
      await supabase.from('customers').insert([{
        user_id: shopId,
        name: customerInfo.name,
        phone: customerInfo.phone,
        channel: 'Web Shop',
        last_message: `অর্ডার: ${customerInfo.productName} (${customerInfo.qty}টি) - ঠিকানা: ${customerInfo.address}`,
        ai_suggested_reply: 'অর্ডার কনফার্ম করা হয়েছে'
      }]);

      await supabase.from('orders').insert([{
        user_id: shopId,
        order_number: orderNum,
        customer_name: customerInfo.name,
        items: [{ name: customerInfo.productName, qty: customerInfo.qty, price: customerInfo.price }],
        total_amount: Number(customerInfo.price) * Number(customerInfo.qty),
        status: 'pending'
      }]);

      // অটো-স্টক কমানো
      const matchedProduct = products?.find(p => p.name === customerInfo.productName);
      if (matchedProduct) {
        await supabase.rpc('reduce_product_stock', {
          target_product_id: matchedProduct.id,
          order_qty: Number(customerInfo.qty)
        });
      }

      return NextResponse.json({
        reply: `ধন্যবাদ ${customerInfo.name}! আপনার অর্ডারটি (${orderNum}) সফলভাবে গ্রহণ করা হয়েছে। শীঘ্রই আমাদের প্রতিনিধি যোগাযোগ করবেন।`
      });
    }

    // ৩. ক্রেডিট চেক ও ১ ক্রেডিট কমানো
    const { data: hasCredit } = await supabase.rpc('use_ai_credit', {
      target_user_id: shopId
    });

    if (!hasCredit) {
      return NextResponse.json({
        reply: 'দুঃখিত, এই শপটির AI অ্যাসিস্ট্যান্টের ফ্রি ক্রেডিট শেষ হয়ে গেছে। অনুগ্রহ করে সরাসরি পেজে যোগাযোগ করুন।'
      });
    }

    // ৪. Gemini SDK দিয়ে উত্তর তৈরি
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ reply: 'API Key কনফিগার করা নেই।' }, { status: 500 });
    }

    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: 'gemini-3.5-flash-lite' });

    const systemPrompt = `তুমি একটি অনলাইন শপের স্মার্ট সেলস অ্যাসিস্ট্যান্ট। 
নিচের পণ্যের তালিকা দেখে কাস্টমারের প্রশ্নের উত্তর দাও (বাংলা, ইংলিশ বা বাংলিশ—কাস্টমার যে ভাষায় লিখবে সেই ভাষায়):
${productListText}

নিয়মাবলি:
- পণ্যের আসল দাম ও স্টক দেখে সঠিক তথ্য দাও। স্টক ০ হলে জানাও যে এটি স্টক আউট।
- কাস্টমার অর্ডার করতে চাইলে তাকে চ্যাট বক্সের উপরে থাকা "অর্ডার করুন" বাটনে ক্লিক করে নাম, ফোন ও ঠিকানা দিতে বলো।
- উত্তর সংক্ষিপ্ত, ভদ্র ও সেলস-ফ্রেন্ডলি রাখো।`;

    const conversation = messages.map(m => `${m.role === 'user' ? 'Customer' : 'Assistant'}: ${m.text}`).join('\n');
    const prompt = `${systemPrompt}\n\n${conversation}\nAssistant:`;

    const result = await model.generateContent(prompt);
    const reply = result.response.text();

    return NextResponse.json({ reply });
  } catch (error) {
    return NextResponse.json({ reply: 'সার্ভারে সমস্যা হয়েছে, আবার চেষ্টা করুন।' }, { status: 500 });
  }
      }
    
