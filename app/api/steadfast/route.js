import { NextResponse } from 'next/server';
import { supabase } from '../../../lib/supabase';

export async function POST(req) {
  try {
    const { orderId, userId } = await req.json();

    const { data: profile, error: profErr } = await supabase
      .from('profiles')
      .select('steadfast_api_key, steadfast_secret_key')
      .eq('id', userId)
      .single();

    if (profErr || !profile?.steadfast_api_key || !profile?.steadfast_secret_key) {
      return NextResponse.json(
        { error: 'প্রথমে Products ট্যাবে গিয়ে আপনার Steadfast API Key ও Secret Key সেভ করুন।' },
        { status: 400 }
      );
    }

    const { data: order, error: ordErr } = await supabase
      .from('orders')
      .select('*')
      .eq('id', orderId)
      .single();

    if (ordErr || !order) {
      return NextResponse.json({ error: 'অর্ডারটি খুঁজে পাওয়া যায়নি।' }, { status: 404 });
    }

    const payload = {
      invoice: order.order_number || `ORD-${order.id}`,
      recipient_name: order.customer_name || 'Customer',
      recipient_phone: order.customer_phone || '01700000000',
      recipient_address: order.customer_address || 'Bangladesh',
      cod_amount: Number(order.total_amount || 0),
      note: 'OmniFlow AI Order'
    };

    const apiUrl = 'https://packzy.com' + '/api/v1/create_order';
    const sfRes = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        'Api-Key': profile.steadfast_api_key,
        'Secret-Key': profile.steadfast_secret_key,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload)
    });

    const sfData = await sfRes.json();

    if (sfData?.status === 200 && sfData?.consignment?.tracking_code) {
      const trackingCode = sfData.consignment.tracking_code;

      await supabase
        .from('orders')
        .update({ tracking_code: trackingCode, status: 'Shipped' })
        .eq('id', orderId);

      return NextResponse.json({ success: true, tracking_code: trackingCode });
    } else {
      return NextResponse.json(
        { error: sfData?.message || 'Steadfast বুকিং ব্যর্থ হয়েছে। আপনার API Key ও কাস্টমার ফোন নম্বর চেক করুন।' },
        { status: 400 }
      );
    }
  } catch (err) {
    return NextResponse.json({ error: 'সার্ভার এরর: ' + err.message }, { status: 500 });
  }
      }
        
