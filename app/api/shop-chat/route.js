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

    // ১. শপ তথ্য ও প্রোডাক্ট আনা
    const [{ data: shop }, { data: products }] = await Promise.all([
      supabase.from('profiles').select('shop_name, shop_phone, delivery_inside, delivery_outside').eq('id', shopId).single(),
      supabase.from('products').select('id, name, price, stock, description').eq('user_id', shopId)
    ]);

    const shopName = shop?.shop_name || 'আমাদের অনলাইন শপ';
    const insideCharge = shop?.delivery_inside ?? 70;
    const outsideCharge = shop?.delivery_outside ?? 130;

    const productListText = products?.length
      ? products.map(p => `- ${p.name}: দাম ৳${p.price}, স্টক ${p.stock}টি (${p.description || ''})`).join('\n')
      : 'কোনো পণ্য পাওয়া যায়নি।';

    // ২. কাস্টমার অর্ডার সাবমিট করলে
    if (customerInfo?.isOrder) {
      const orderNum = 'ORD-' + Math.floor(100000 + Math.random() * 900000);
      const deliveryCharge = customerInfo.area === 'inside' ? Number(insideCharge) : Number(outsideCharge);
      const subTotal = Number(customerInfo.price) * Number(customerInfo.qty);
      const grandTotal = subTotal + deliveryCharge;

      await supabase.from('customers').insert([{
        user_id: shopId,
        name: customerInfo.name,
        phone: customerInfo.phone,
        channel: 'Web Shop',
        last_message: `অর্ডার (${orderNum}): ${customerInfo.productName} (${customerInfo.qty}টি) | মোট: ৳${grandTotal} | ঠিকানা: ${customerInfo.address}`,
        ai_suggested_reply: 'অর্ডার কনফার্ম করা হয়েছে'
      }]);

      await supabase.from('orders').insert([{
        user_id: shopId,
        order_number: orderNum,
        customer_name: customerInfo.name,
        items: [{ name: customerInfo.productName, qty: customerInfo.qty, price: customerInfo.price, delivery: deliveryCharge }],
        total_amount: grandTotal,
        status: 'pending'
      }]);

      const matchedProduct = products?.find(p => p.name === customerInfo.productName);
      if (matchedProduct) {
        await supabase.rpc('reduce_product_stock', {
          target_product_id: matchedProduct.id,
          order_qty: Number(customerInfo.qty)
        });
      }

      return NextResponse.json({
        reply: `ধন্যবাদ ${customerInfo.name}! "${shopName}"-এ আপনার অর্ডারটি (${orderNum}) গৃহীত হয়েছে। ডেলিভারি চার্জসহ সর্বমোট বিল: ৳${grandTotal}।`
      });
    }

    // ৩. ক্রেডিট চেক ও কমানো
    const { data: hasCredit } = await supabase.rpc('use_ai_credit', { target_user_id: shopId });
    if (!hasCredit) {
      return NextResponse.json({
        reply: `দুঃখিত, ${shopName}-এর AI অ্যাসিস্ট্যান্টের ক্রেডিট শেষ হয়ে গেছে। অনুগ্রহ করে সরাসরি কল করুন: ${shop?.shop_phone || 'পেজে ইনবক্স করুন'}`
      });
    }

    // ৪. Gemini AI দিয়ে উত্তর তৈরি
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({ model: 'gemini-3.5-flash-lite' });

    const systemPrompt = `তুমি "${shopName}" নামক অনলাইন শপের স্মার্ট সেলস অ্যাসিস্ট্যান্ট। হটলাইন: ${shop?.shop_phone || 'নেই'}।
ডেলিভারি চার্জ: ঢাকার ভেতরে ৳${insideCharge} এবং ঢাকার বাইরে ৳${outsideCharge}।

পণ্যের তালিকা:
${productListText}

নিয়মাবলি:
- কাস্টমার যে ভাষায় (বাংলা/ইংলিশ/বাংলিশ) প্রশ্ন করবে, সেই ভাষায় উত্তর দাও।
- পণ্যের আসল দাম, স্টক ও ডেলিভারি চার্জ সঠিকভাবে জানাও।
- অর্ডার করতে চাইলে উপরে থাকা "পণ্যসমূহ" বা "অর্ডার করুন" বাটনে ক্লিক করতে বলো।`;

    const conversation = messages.map(m => `${m.role === 'user' ? 'Customer' : 'Assistant'}: ${m.text}`).join('\n');
    const result = await model.generateContent(`${systemPrompt}\n\n${conversation}\nAssistant:`);

    return NextResponse.json({ reply: result.response.text() });
  } catch (error) {
    return NextResponse.json({ reply: 'সার্ভারে সমস্যা হয়েছে, আবার চেষ্টা করুন।' }, { status: 500 });
  }
      }
      
