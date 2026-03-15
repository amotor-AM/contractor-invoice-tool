import { Client, Invoice, BusinessProfile } from './types';

const STORAGE_KEYS = {
  CLIENTS: 'contractor_invoice_clients',
  INVOICES: 'contractor_invoice_invoices',
  PROFILE: 'contractor_invoice_profile',
  NEXT_INVOICE_NUMBER: 'contractor_invoice_next_number',
};

// Clients
export const getClients = (): Client[] => {
  if (typeof window === 'undefined') return [];
  const data = localStorage.getItem(STORAGE_KEYS.CLIENTS);
  return data ? JSON.parse(data) : [];
};

export const saveClient = (client: Client): void => {
  const clients = getClients();
  const index = clients.findIndex(c => c.id === client.id);
  if (index >= 0) {
    clients[index] = client;
  } else {
    clients.push(client);
  }
  localStorage.setItem(STORAGE_KEYS.CLIENTS, JSON.stringify(clients));
};

export const deleteClient = (id: string): void => {
  const clients = getClients().filter(c => c.id !== id);
  localStorage.setItem(STORAGE_KEYS.CLIENTS, JSON.stringify(clients));
};

// Invoices
export const getInvoices = (): Invoice[] => {
  if (typeof window === 'undefined') return [];
  const data = localStorage.getItem(STORAGE_KEYS.INVOICES);
  return data ? JSON.parse(data) : [];
};

export const saveInvoice = (invoice: Invoice): void => {
  const invoices = getInvoices();
  const index = invoices.findIndex(inv => inv.id === invoice.id);
  if (index >= 0) {
    invoices[index] = invoice;
  } else {
    invoices.push(invoice);
  }
  localStorage.setItem(STORAGE_KEYS.INVOICES, JSON.stringify(invoices));
};

export const deleteInvoice = (id: string): void => {
  const invoices = getInvoices().filter(inv => inv.id !== id);
  localStorage.setItem(STORAGE_KEYS.INVOICES, JSON.stringify(invoices));
};

export const getNextInvoiceNumber = (): string => {
  if (typeof window === 'undefined') return 'INV-001';
  const current = localStorage.getItem(STORAGE_KEYS.NEXT_INVOICE_NUMBER);
  const num = current ? parseInt(current) : 1;
  const formatted = `INV-${String(num).padStart(3, '0')}`;
  localStorage.setItem(STORAGE_KEYS.NEXT_INVOICE_NUMBER, String(num + 1));
  return formatted;
};

// Profile
export const getProfile = (): BusinessProfile => {
  if (typeof window === 'undefined') {
    return { name: '', email: '', taxRate: 0 };
  }
  const data = localStorage.getItem(STORAGE_KEYS.PROFILE);
  return data ? JSON.parse(data) : { name: '', email: '', taxRate: 0 };
};

export const saveProfile = (profile: BusinessProfile): void => {
  localStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(profile));
};
