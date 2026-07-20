'use client';
import type { UseFormRegister, Control } from 'react-hook-form';
import type { CountryFormData } from './types';
import PhoneNumberInput from '../../../components/common/PhoneNumberInput';

interface Props {
  register: UseFormRegister<CountryFormData>;
  control: Control<CountryFormData>;
}

const CountryContactTab = ({ register, control }: Props) => (
  <div>
    <div className="xui-d-grid xui-grid-col-1 xui-md-grid-col-2 xui-grid-gap-2">
      <div className="xui-form-box">
        <label htmlFor="contact_office_address">Office Address</label>
        <input type="text" id="contact_office_address" placeholder="Country group office address" {...register('contact_office_address')} />
      </div>
      <PhoneNumberInput control={control} name="contact_phone_number" label="Phone Number" placeholder="+44 7123 456789" id="contact_phone_number" />
      <PhoneNumberInput control={control} name="contact_alt_phone_number" label="Alt Phone Number" placeholder="Alternate phone" id="contact_alt_phone_number" />
      <div className="xui-form-box">
        <label htmlFor="contact_email">Email</label>
        <input type="text" id="contact_email" placeholder="country@ndc.org" {...register('contact_email')} />
      </div>
    </div>
    <p className="xui-font-sz-85 xui-font-w-bold xui-mt-2 xui-mb-1">Social Media</p>
    <div className="xui-d-grid xui-grid-col-1 xui-md-grid-col-2 xui-grid-gap-2">
      <div className="xui-form-box">
        <label htmlFor="social_media_facebook">Facebook</label>
        <input type="text" id="social_media_facebook" placeholder="https://facebook.com/..." {...register('social_media_facebook')} />
      </div>
      <div className="xui-form-box">
        <label htmlFor="social_media_twitter">Twitter / X</label>
        <input type="text" id="social_media_twitter" placeholder="https://twitter.com/..." {...register('social_media_twitter')} />
      </div>
      <div className="xui-form-box">
        <label htmlFor="social_media_instagram">Instagram</label>
        <input type="text" id="social_media_instagram" placeholder="https://instagram.com/..." {...register('social_media_instagram')} />
      </div>
      <div className="xui-form-box">
        <label htmlFor="social_media_youtube">YouTube</label>
        <input type="text" id="social_media_youtube" placeholder="https://youtube.com/..." {...register('social_media_youtube')} />
      </div>
      <div className="xui-form-box">
        <label htmlFor="social_media_linkedin">LinkedIn</label>
        <input type="text" id="social_media_linkedin" placeholder="https://linkedin.com/..." {...register('social_media_linkedin')} />
      </div>
    </div>
  </div>
);

export default CountryContactTab;
