import { Contacts } from '@capacitor-community/contacts';
import { isNative } from './index';

export interface PhoneContact {
  id: string;
  name: string;
  numbers: string[];
}

export const contactsSupported = isNative;

/** Reads the address book (native app only; browsers/PWAs have no such access on iOS). */
export async function loadContacts(): Promise<PhoneContact[]> {
  const perm = await Contacts.requestPermissions();
  if (perm.contacts !== 'granted') throw new Error('denied');
  const { contacts } = await Contacts.getContacts({ projection: { name: true, phones: true } });
  return contacts
    .map((c, i) => ({
      id: c.contactId ?? String(i),
      name: c.name?.display || [c.name?.given, c.name?.family].filter(Boolean).join(' ') || '',
      numbers: (c.phones ?? []).map((p) => p.number ?? '').filter(Boolean),
    }))
    .filter((c) => c.name && c.numbers.length)
    .sort((a, b) => a.name.localeCompare(b.name));
}
