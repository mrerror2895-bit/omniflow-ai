import { NextResponse } from 'next/server';

export async function GET(req) {
  const { searchParams } = new URL(req.url);
  const shopId = searchParams.get('shopId') || '';
  const origin = new URL(req.url).origin;

  const js = `
(function() {
  if (document.getElementById('omniflow-widget-btn')) return;
  const shopUrl = "${origin}/shop/${shopId}";
  
  const btn = document.createElement('button');
  btn.id = 'omniflow-widget-btn';
  btn.innerHTML = '💬 Chat with AI';
  Object.assign(btn.style, {
    position: 'fixed', bottom: '20px', right: '20px', zIndex: '99999',
    backgroundColor: '#059669', color: '#fff', border: 'none', borderRadius: '50px',
    padding: '12px 20px', fontSize: '14px', fontWeight: 'bold', cursor: 'pointer',
    boxShadow: '0 4px 14px rgba(0,0,0,0.2)'
  });

  const box = document.createElement('div');
  Object.assign(box.style, {
    position: 'fixed', bottom: '75px', right: '20px', zIndex: '99999',
    width: '360px', maxWidth: '90vw', height: '520px', display: 'none',
    borderRadius: '16px', overflow: 'hidden', boxShadow: '0 10px 25px rgba(0,0,0,0.25)',
    backgroundColor: '#fff', border: '1px solid #e2e8f0'
  });

  const iframe = document.createElement('iframe');
  iframe.src = shopUrl;
  Object.assign(iframe.style, { width: '100%', height: '100%', border: 'none' });
  box.appendChild(iframe);

  btn.onclick = function() {
    const isOpen = box.style.display === 'block';
    box.style.display = isOpen ? 'none' : 'block';
    btn.innerHTML = isOpen ? '💬 Chat with AI' : '✕ Close';
  };

  document.body.appendChild(btn);
  document.body.appendChild(box);
})();
  `;

  return new NextResponse(js, {
    headers: { 'Content-Type': 'application/javascript; charset=utf-8' }
  });
}
