export interface CountryFormData {
  name: string;
  bio: string;
  contact_office_address: string;
  contact_phone_number: string;
  contact_alt_phone_number: string;
  contact_email: string;
  social_media_facebook: string;
  social_media_twitter: string;
  social_media_instagram: string;
  social_media_youtube: string;
  social_media_linkedin: string;
}

export type Tab = 'basic' | 'contact';

export const TABS: { key: Tab; label: string }[] = [
  { key: 'basic', label: 'Basic Info' },
  { key: 'contact', label: 'Contact Info' },
];
