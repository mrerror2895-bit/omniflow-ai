import { GoogleGenerativeAI } from '@google/generative-ai';
import { NextResponse } from 'next/server';

export async function POST(req) {
  try {
    const { message, customerName, channel } = await req.json();
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return NextResponse.json({ error: 'Gemini API Key missing' }, { status: 500 });
    }

    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

    const prompt = `You are a helpful, polite customer support & sales assistant for an e-commerce business in Bangladesh.
Customer Name: ${customerName}
Channel: ${channel}
Customer Message: "${message}"

Write a short, friendly, and persuasive reply in the same language the customer used (Bangla, Banglish, or English) to help them complete their order. Keep it under 3 sentences.`;

    const result = await model.generateContent(prompt);
    const reply = result.response.text();

    return NextResponse.json({ reply });
  } catch (error) {
    return NextResponse.json({ error: error.message || 'AI failed' }, { status: 500 });
  }
}
