'use client';
import type { UseFormRegister, FieldErrors } from 'react-hook-form';
import type { CountryFormData } from './types';
import { ImageUpload } from '../../../components/common';

interface Props {
  register: UseFormRegister<CountryFormData>;
  errors: FieldErrors<CountryFormData>;
  image: string;
  imagePublicId: string;
  onImageFileSelect: (file: File, previewUrl: string) => void;
  onImageChange: (url: string, pubId: string) => void;
  onImageError: (msg: string) => void;
}

const CountryBasicTab = ({
  register, errors, image, imagePublicId, onImageFileSelect, onImageChange, onImageError,
}: Props) => (
  <div className="xui-d-grid xui-grid-col-1 xui-md-grid-col-2 xui-grid-gap-2">
    <div>
      <div className="xui-form-box" {...(errors.name && { 'xui-error': 'true' })}>
        <label htmlFor="name">Name *</label>
        <input type="text" id="name" placeholder="e.g. NDC United Kingdom" {...register('name', { required: 'Country name is required' })} />
        {errors.name && <span className="message">{errors.name.message}</span>}
      </div>
      <div className="xui-form-box">
        <label htmlFor="bio">Bio</label>
        <textarea id="bio" placeholder="Brief description of this diaspora country group..." rows={8} {...register('bio')} />
      </div>
    </div>
    <div>
      <ImageUpload
        label="Country Image"
        value={image}
        publicId={imagePublicId}
        onFileSelect={onImageFileSelect}
        onChange={onImageChange}
        onError={onImageError}
        folder="ndc-diaspora/countries"
      />
    </div>
  </div>
);

export default CountryBasicTab;
