'use client';

import { useState, useEffect } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { format } from 'date-fns';
import { Client, Invoice, InvoiceItem } from '@/lib/types';
import { getClients, saveClient, deleteClient, getInvoices, saveInvoice, deleteInvoice, getNextInvoiceNumber, getProfile, saveProfile } from '@/lib/storage';
import { generateInvoicePDF } from '@/lib/pdf-generator';

export default function Home() {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'invoices' | 'clients' | 'settings'>('dashboard');
  const [clients, setClients] = useState<Client[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [profile, setProfile] = useState(getProfile());
  
  // Invoice creation state
  const [showInvoiceForm, setShowInvoiceForm] = useState(false);
  const [selectedClient, setSelectedClient] = useState<string>('');
  const [invoiceDate, setInvoiceDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [dueDate, setDueDate] = useState(format(new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), 'yyyy-MM-dd'));
  const [invoiceItems, setInvoiceItems] = useState<InvoiceItem[]>([
    { id: uuidv4(), description: '', quantity: 1, rate: 0, amount: 0 }
  ]);
  const [invoiceNotes, setInvoiceNotes] = useState('');

  // Client creation state
  const [showClientForm, setShowClientForm] = useState(false);
  const [clientName, setClientName] = useState('');
  const [clientEmail, setClientEmail] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [clientAddress, setClientAddress] = useState('');

  useEffect(() => {
    setClients(getClients());
    setInvoices(getInvoices());
  }, []);

  const addInvoiceItem = () => {
    setInvoiceItems([...invoiceItems, { id: uuidv4(), description: '', quantity: 1, rate: 0, amount: 0 }]);
  };

  const updateInvoiceItem = (id: string, field: keyof InvoiceItem, value: any) => {
    setInvoiceItems(invoiceItems.map(item => {
      if (item.id === id) {
        const updated = { ...item, [field]: value };
        if (field === 'quantity' || field === 'rate') {
          updated.amount = updated.quantity * updated.rate;
        }
        return updated;
      }
      return item;
    }));
  };

  const removeInvoiceItem = (id: string) => {
    setInvoiceItems(invoiceItems.filter(item => item.id !== id));
  };

  const calculateInvoiceTotals = () => {
    const subtotal = invoiceItems.reduce((sum, item) => sum + item.amount, 0);
    const tax = subtotal * (profile.taxRate / 100);
    const total = subtotal + tax;
    return { subtotal, tax, total };
  };

  const createInvoice = () => {
    if (!selectedClient || invoiceItems.length === 0) {
      alert('Please select a client and add at least one item');
      return;
    }

    const client = clients.find(c => c.id === selectedClient);
    if (!client) return;

    const { subtotal, tax, total } = calculateInvoiceTotals();
    const newInvoice: Invoice = {
      id: uuidv4(),
      invoiceNumber: getNextInvoiceNumber(),
      clientId: client.id,
      clientName: client.name,
      date: invoiceDate,
      dueDate: dueDate,
      items: invoiceItems,
      subtotal,
      tax,
      total,
      status: 'draft',
      notes: invoiceNotes,
      createdAt: new Date().toISOString(),
    };

    saveInvoice(newInvoice);
    setInvoices(getInvoices());
    setShowInvoiceForm(false);
    resetInvoiceForm();
  };

  const resetInvoiceForm = () => {
    setSelectedClient('');
    setInvoiceDate(format(new Date(), 'yyyy-MM-dd'));
    setDueDate(format(new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), 'yyyy-MM-dd'));
    setInvoiceItems([{ id: uuidv4(), description: '', quantity: 1, rate: 0, amount: 0 }]);
    setInvoiceNotes('');
  };

  const createClient = () => {
    if (!clientName || !clientEmail) {
      alert('Please enter client name and email');
      return;
    }

    const newClient: Client = {
      id: uuidv4(),
      name: clientName,
      email: clientEmail,
      phone: clientPhone,
      address: clientAddress,
      createdAt: new Date().toISOString(),
    };

    saveClient(newClient);
    setClients(getClients());
    setShowClientForm(false);
    resetClientForm();
  };

  const resetClientForm = () => {
    setClientName('');
    setClientEmail('');
    setClientPhone('');
    setClientAddress('');
  };

  const downloadPDF = (invoice: Invoice) => {
    const client = clients.find(c => c.id === invoice.clientId);
    if (client) {
      generateInvoicePDF(invoice, client, profile);
    }
  };

  const updateInvoiceStatus = (id: string, status: Invoice['status']) => {
    const invoice = invoices.find(inv => inv.id === id);
    if (invoice) {
      const updated = { ...invoice, status };
      saveInvoice(updated);
      setInvoices(getInvoices());
    }
  };

  const stats = {
    totalInvoices: invoices.length,
    paidInvoices: invoices.filter(inv => inv.status === 'paid').length,
    totalRevenue: invoices.filter(inv => inv.status === 'paid').reduce((sum, inv) => sum + inv.total, 0),
    pendingRevenue: invoices.filter(inv => inv.status === 'sent').reduce((sum, inv) => sum + inv.total, 0),
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-slate-900">Contractor Invoice Tool</h1>
              <p className="text-slate-600 mt-1">Simple invoicing for contractors</p>
            </div>
            {profile.name && (
              <div className="text-right">
                <p className="font-semibold text-slate-900">{profile.name}</p>
                <p className="text-sm text-slate-600">{profile.email}</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Navigation */}
      <div className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="flex space-x-8">
            {(['dashboard', 'invoices', 'clients', 'settings'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`py-4 px-2 border-b-2 font-medium text-sm capitalize ${
                  activeTab === tab
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab}
              </button>
            ))}
          </nav>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Dashboard Tab */}
        {activeTab === 'dashboard' && (
          <div className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="bg-white rounded-xl shadow-sm p-6 border border-slate-200">
                <p className="text-sm text-slate-600 mb-2">Total Invoices</p>
                <p className="text-3xl font-bold text-slate-900">{stats.totalInvoices}</p>
              </div>
              <div className="bg-white rounded-xl shadow-sm p-6 border border-slate-200">
                <p className="text-sm text-slate-600 mb-2">Paid Invoices</p>
                <p className="text-3xl font-bold text-green-600">{stats.paidInvoices}</p>
              </div>
              <div className="bg-white rounded-xl shadow-sm p-6 border border-slate-200">
                <p className="text-sm text-slate-600 mb-2">Total Revenue</p>
                <p className="text-3xl font-bold text-blue-600">${stats.totalRevenue.toFixed(2)}</p>
              </div>
              <div className="bg-white rounded-xl shadow-sm p-6 border border-slate-200">
                <p className="text-sm text-slate-600 mb-2">Pending</p>
                <p className="text-3xl font-bold text-amber-600">${stats.pendingRevenue.toFixed(2)}</p>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm p-6">
              <h2 className="text-xl font-bold text-slate-900 mb-4">Recent Invoices</h2>
              {invoices.slice(0, 5).map(invoice => (
                <div key={invoice.id} className="flex items-center justify-between py-3 border-b last:border-b-0">
                  <div>
                    <p className="font-semibold text-slate-900">{invoice.invoiceNumber}</p>
                    <p className="text-sm text-slate-600">{invoice.clientName}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-slate-900">${invoice.total.toFixed(2)}</p>
                    <span className={`text-xs px-2 py-1 rounded-full ${
                      invoice.status === 'paid' ? 'bg-green-100 text-green-700' :
                      invoice.status === 'sent' ? 'bg-blue-100 text-blue-700' :
                      invoice.status === 'overdue' ? 'bg-red-100 text-red-700' :
                      'bg-slate-100 text-slate-700'
                    }`}>
                      {invoice.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Invoices Tab */}
        {activeTab === 'invoices' && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold text-slate-900">Invoices</h2>
              <button
                onClick={() => setShowInvoiceForm(!showInvoiceForm)}
                className="bg-blue-600 text-white px-6 py-2.5 rounded-lg font-semibold hover:bg-blue-700 transition"
              >
                + New Invoice
              </button>
            </div>

            {showInvoiceForm && (
              <div className="bg-white rounded-xl shadow-sm p-6 space-y-6">
                <h3 className="text-lg font-semibold text-slate-900">Create Invoice</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">Client</label>
                    <select
                      value={selectedClient}
                      onChange={(e) => setSelectedClient(e.target.value)}
                      className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="">Select a client</option>
                      {clients.map(client => (
                        <option key={client.id} value={client.id}>{client.name}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">Invoice Date</label>
                    <input
                      type="date"
                      value={invoiceDate}
                      onChange={(e) => setInvoiceDate(e.target.value)}
                      className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">Due Date</label>
                    <input
                      type="date"
                      value={dueDate}
                      onChange={(e) => setDueDate(e.target.value)}
                      className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between items-center mb-4">
                    <label className="block text-sm font-medium text-slate-700">Line Items</label>
                    <button
                      onClick={addInvoiceItem}
                      className="text-blue-600 hover:text-blue-700 font-medium text-sm"
                    >
                      + Add Item
                    </button>
                  </div>
                  
                  <div className="space-y-3">
                    {invoiceItems.map(item => (
                      <div key={item.id} className="grid grid-cols-12 gap-2">
                        <input
                          type="text"
                          placeholder="Description"
                          value={item.description}
                          onChange={(e) => updateInvoiceItem(item.id, 'description', e.target.value)}
                          className="col-span-5 px-3 py-2 border border-slate-300 rounded-lg text-sm"
                        />
                        <input
                          type="number"
                          placeholder="Qty"
                          value={item.quantity}
                          onChange={(e) => updateInvoiceItem(item.id, 'quantity', parseFloat(e.target.value) || 0)}
                          className="col-span-2 px-3 py-2 border border-slate-300 rounded-lg text-sm"
                        />
                        <input
                          type="number"
                          placeholder="Rate"
                          value={item.rate}
                          onChange={(e) => updateInvoiceItem(item.id, 'rate', parseFloat(e.target.value) || 0)}
                          className="col-span-2 px-3 py-2 border border-slate-300 rounded-lg text-sm"
                        />
                        <div className="col-span-2 px-3 py-2 bg-slate-50 rounded-lg text-sm font-semibold">
                          ${item.amount.toFixed(2)}
                        </div>
                        <button
                          onClick={() => removeInvoiceItem(item.id)}
                          className="col-span-1 text-red-600 hover:text-red-700"
                        >
                          ✕
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="border-t pt-4">
                  {(() => {
                    const { subtotal, tax, total } = calculateInvoiceTotals();
                    return (
                      <div className="space-y-2 text-right">
                        <div className="flex justify-end gap-4">
                          <span className="text-slate-600">Subtotal:</span>
                          <span className="font-semibold w-24">${subtotal.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-end gap-4">
                          <span className="text-slate-600">Tax ({profile.taxRate}%):</span>
                          <span className="font-semibold w-24">${tax.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-end gap-4 text-lg">
                          <span className="text-slate-900 font-bold">Total:</span>
                          <span className="font-bold text-blue-600 w-24">${total.toFixed(2)}</span>
                        </div>
                      </div>
                    );
                  })()}
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Notes</label>
                  <textarea
                    value={invoiceNotes}
                    onChange={(e) => setInvoiceNotes(e.target.value)}
                    placeholder="Payment terms, thank you message, etc."
                    rows={3}
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div className="flex gap-3">
                  <button
                    onClick={createInvoice}
                    className="bg-blue-600 text-white px-6 py-2.5 rounded-lg font-semibold hover:bg-blue-700"
                  >
                    Create Invoice
                  </button>
                  <button
                    onClick={() => { setShowInvoiceForm(false); resetInvoiceForm(); }}
                    className="bg-slate-200 text-slate-700 px-6 py-2.5 rounded-lg font-semibold hover:bg-slate-300"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}

            <div className="bg-white rounded-xl shadow-sm overflow-hidden">
              <table className="w-full">
                <thead className="bg-slate-50 border-b">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-700 uppercase">Invoice #</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-700 uppercase">Client</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-700 uppercase">Date</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-700 uppercase">Amount</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-700 uppercase">Status</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-700 uppercase">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {invoices.map(invoice => (
                    <tr key={invoice.id} className="hover:bg-slate-50">
                      <td className="px-6 py-4 text-sm font-medium text-slate-900">{invoice.invoiceNumber}</td>
                      <td className="px-6 py-4 text-sm text-slate-700">{invoice.clientName}</td>
                      <td className="px-6 py-4 text-sm text-slate-700">{format(new Date(invoice.date), 'MMM dd, yyyy')}</td>
                      <td className="px-6 py-4 text-sm font-semibold text-slate-900">${invoice.total.toFixed(2)}</td>
                      <td className="px-6 py-4">
                        <select
                          value={invoice.status}
                          onChange={(e) => updateInvoiceStatus(invoice.id, e.target.value as Invoice['status'])}
                          className="text-xs px-2 py-1 rounded-full border-0 font-medium"
                        >
                          <option value="draft">Draft</option>
                          <option value="sent">Sent</option>
                          <option value="paid">Paid</option>
                          <option value="overdue">Overdue</option>
                        </select>
                      </td>
                      <td className="px-6 py-4">
                        <button
                          onClick={() => downloadPDF(invoice)}
                          className="text-blue-600 hover:text-blue-700 font-medium text-sm"
                        >
                          Download PDF
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Clients Tab */}
        {activeTab === 'clients' && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold text-slate-900">Clients</h2>
              <button
                onClick={() => setShowClientForm(!showClientForm)}
                className="bg-blue-600 text-white px-6 py-2.5 rounded-lg font-semibold hover:bg-blue-700 transition"
              >
                + Add Client
              </button>
            </div>

            {showClientForm && (
              <div className="bg-white rounded-xl shadow-sm p-6 space-y-4">
                <h3 className="text-lg font-semibold text-slate-900">Add New Client</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">Name *</label>
                    <input
                      type="text"
                      value={clientName}
                      onChange={(e) => setClientName(e.target.value)}
                      className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">Email *</label>
                    <input
                      type="email"
                      value={clientEmail}
                      onChange={(e) => setClientEmail(e.target.value)}
                      className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">Phone</label>
                    <input
                      type="tel"
                      value={clientPhone}
                      onChange={(e) => setClientPhone(e.target.value)}
                      className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">Address</label>
                    <input
                      type="text"
                      value={clientAddress}
                      onChange={(e) => setClientAddress(e.target.value)}
                      className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>
                <div className="flex gap-3">
                  <button
                    onClick={createClient}
                    className="bg-blue-600 text-white px-6 py-2.5 rounded-lg font-semibold hover:bg-blue-700"
                  >
                    Add Client
                  </button>
                  <button
                    onClick={() => { setShowClientForm(false); resetClientForm(); }}
                    className="bg-slate-200 text-slate-700 px-6 py-2.5 rounded-lg font-semibold hover:bg-slate-300"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {clients.map(client => (
                <div key={client.id} className="bg-white rounded-xl shadow-sm p-6">
                  <h3 className="text-lg font-bold text-slate-900 mb-2">{client.name}</h3>
                  <p className="text-sm text-slate-600 mb-1">{client.email}</p>
                  {client.phone && <p className="text-sm text-slate-600 mb-1">{client.phone}</p>}
                  {client.address && <p className="text-sm text-slate-600">{client.address}</p>}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Settings Tab */}
        {activeTab === 'settings' && (
          <div className="max-w-2xl">
            <h2 className="text-2xl font-bold text-slate-900 mb-6">Business Settings</h2>
            <div className="bg-white rounded-xl shadow-sm p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Business Name</label>
                <input
                  type="text"
                  value={profile.name}
                  onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Email</label>
                <input
                  type="email"
                  value={profile.email}
                  onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Phone</label>
                <input
                  type="tel"
                  value={profile.phone || ''}
                  onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Address</label>
                <textarea
                  value={profile.address || ''}
                  onChange={(e) => setProfile({ ...profile, address: e.target.value })}
                  rows={2}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Tax Rate (%)</label>
                <input
                  type="number"
                  value={profile.taxRate}
                  onChange={(e) => setProfile({ ...profile, taxRate: parseFloat(e.target.value) || 0 })}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <button
                onClick={() => saveProfile(profile)}
                className="bg-blue-600 text-white px-6 py-2.5 rounded-lg font-semibold hover:bg-blue-700 w-full"
              >
                Save Settings
              </button>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
