import { jsPDF } from 'jspdf';

export function generateInvoicePDF(order, shopName) {
  const doc = new jsPDF();

  // Brand Header
  doc.setFillColor(37, 99, 235);
  doc.rect(0, 0, 210, 35, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(22);
  doc.text(shopName || 'OmniFlow AI', 15, 22);
  doc.setFontSize(11);
  doc.text('OFFICIAL INVOICE', 155, 22);

  // Order & Customer Details
  doc.setTextColor(30, 41, 59);
  doc.setFontSize(12);
  doc.text(`Invoice No: ${order.order_number}`, 15, 50);
  doc.text(`Date: ${new Date(order.created_at || Date.now()).toLocaleDateString()}`, 15, 58);
  doc.text(`Status: ${order.status}`, 15, 66);

  doc.text('Billed To:', 130, 50);
  doc.setFont(undefined, 'bold');
  doc.text(`${order.customer_name}`, 130, 58);
  doc.setFont(undefined, 'normal');

  // Table Header
  doc.setFillColor(241, 245, 249);
  doc.rect(15, 80, 180, 10, 'F');
  doc.setFont(undefined, 'bold');
  doc.text('Item Description', 20, 87);
  doc.text('Qty', 130, 87);
  doc.text('Price (BDT)', 160, 87);

  // Items List
  doc.setFont(undefined, 'normal');
  let y = 98;
  const items = Array.isArray(order.items) ? order.items : [];
  items.forEach((item) => {
    doc.text(String(item.name || 'Product'), 20, y);
    doc.text(String(item.qty || 1), 132, y);
    doc.text(String(item.price || 0), 165, y);
    y += 10;
  });

  // Total Amount
  doc.line(15, y + 5, 195, y + 5);
  doc.setFont(undefined, 'bold');
  doc.setFontSize(14);
  doc.text(`Total Amount: BDT ${order.total_amount}`, 125, y + 16);

  // Footer
  doc.setFontSize(10);
  doc.setFont(undefined, 'normal');
  doc.setTextColor(100, 116, 139);
  doc.text('Thank you for your business! Powered by OmniFlow AI CRM.', 15, 280);

  doc.save(`Invoice_${order.order_number}.pdf`);
                   }
              
