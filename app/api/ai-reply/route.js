import { GoogleGenerativeAI } from '@google/generative-ai';
import { NextResponse } from 'next/server';

export async function POST(req) {
  try {
    const { message, customerName, channel } = await req.json();
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return NextResponse.json({ error: 'GEMINI_API_KEY is missing' }, { status: 500 });
    }

    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: 'gemini-3.5-flash-lite' });

    const prompt = `You are a polite, smart e-commerce sales assistant for a Bangladeshi online shop.
Customer Name: ${customerName}
Platform: ${channel}
Customer Message: "${message}"

Write a short, helpful, persuasive reply in the exact same language the customer used (Bengali, English, or Banglish). Keep it friendly, ask for their delivery address/phone if they want to order, and do not add extra explanations.`;

    const result = await model.generateContent(prompt);
    const reply = result.response.text();

    return NextResponse.json({ reply });
  } catch (error) {
    return NextResponse.json({ error: error.message || 'AI failed' }, { status: 500 });
  }
      }
