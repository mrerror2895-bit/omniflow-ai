import './globals.css';

export const metadata = {
  title: 'OmniFlow AI - Omni-Channel CRM & Order Management',
  description: 'All-in-One AI CRM, Order Tracking, Analytics & PDF Invoice System',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <script src="https://cdn.tailwindcss.com"></script>
      </head>
      <body className="bg-slate-50 text-slate-900 antialiased">{children}</body>
    </html>
  );
}
