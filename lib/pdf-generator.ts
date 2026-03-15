import { jsPDF } from 'jspdf';
import { format } from 'date-fns';
import { Invoice, Client, BusinessProfile } from './types';

export const generateInvoicePDF = (invoice: Invoice, client: Client, profile: BusinessProfile) => {
  const doc = new jsPDF();
  
  // Header
  doc.setFontSize(24);
  doc.setFont('helvetica', 'bold');
  doc.text(profile.name || 'Your Business', 20, 20);
  
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  if (profile.email) doc.text(profile.email, 20, 28);
  if (profile.phone) doc.text(profile.phone, 20, 33);
  if (profile.address) {
    const addressLines = profile.address.split('\n');
    addressLines.forEach((line, i) => {
      doc.text(line, 20, 38 + (i * 5));
    });
  }
  
  // Invoice Title
  doc.setFontSize(20);
  doc.setFont('helvetica', 'bold');
  doc.text('INVOICE', 150, 20);
  
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text(`Invoice #: ${invoice.invoiceNumber}`, 150, 28);
  doc.text(`Date: ${format(new Date(invoice.date), 'MMM dd, yyyy')}`, 150, 33);
  doc.text(`Due: ${format(new Date(invoice.dueDate), 'MMM dd, yyyy')}`, 150, 38);
  
  // Bill To
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text('Bill To:', 20, 55);
  
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text(client.name, 20, 62);
  if (client.email) doc.text(client.email, 20, 67);
  if (client.phone) doc.text(client.phone, 20, 72);
  if (client.address) {
    const addressLines = client.address.split('\n');
    addressLines.forEach((line, i) => {
      doc.text(line, 20, 77 + (i * 5));
    });
  }
  
  // Items Table Header
  const tableTop = 95;
  doc.setFillColor(240, 240, 240);
  doc.rect(20, tableTop, 170, 8, 'F');
  
  doc.setFontSize(9);
  doc.setFont('helvetica', 'bold');
  doc.text('Description', 22, tableTop + 5);
  doc.text('Qty', 125, tableTop + 5);
  doc.text('Rate', 145, tableTop + 5);
  doc.text('Amount', 175, tableTop + 5);
  
  // Items
  doc.setFont('helvetica', 'normal');
  let yPos = tableTop + 13;
  
  invoice.items.forEach((item) => {
    if (yPos > 270) {
      doc.addPage();
      yPos = 20;
    }
    
    doc.text(item.description, 22, yPos);
    doc.text(item.quantity.toString(), 125, yPos);
    doc.text(`$${item.rate.toFixed(2)}`, 145, yPos);
    doc.text(`$${item.amount.toFixed(2)}`, 175, yPos);
    yPos += 7;
  });
  
  // Totals
  yPos += 5;
  doc.line(120, yPos, 190, yPos);
  yPos += 7;
  
  doc.text('Subtotal:', 145, yPos);
  doc.text(`$${invoice.subtotal.toFixed(2)}`, 175, yPos);
  yPos += 6;
  
  doc.text(`Tax (${profile.taxRate}%):`, 145, yPos);
  doc.text(`$${invoice.tax.toFixed(2)}`, 175, yPos);
  yPos += 6;
  
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('Total:', 145, yPos);
  doc.text(`$${invoice.total.toFixed(2)}`, 175, yPos);
  
  // Notes
  if (invoice.notes) {
    yPos += 15;
    doc.setFontSize(9);
    doc.setFont('helvetica', 'bold');
    doc.text('Notes:', 20, yPos);
    yPos += 5;
    doc.setFont('helvetica', 'normal');
    
    const notesLines = doc.splitTextToSize(invoice.notes, 170);
    notesLines.forEach((line: string) => {
      if (yPos > 280) {
        doc.addPage();
        yPos = 20;
      }
      doc.text(line, 20, yPos);
      yPos += 5;
    });
  }
  
  // Footer
  doc.setFontSize(8);
  doc.setTextColor(128, 128, 128);
  doc.text('Thank you for your business!', 105, 285, { align: 'center' });
  
  // Save
  doc.save(`${invoice.invoiceNumber}.pdf`);
};
