'use client';
import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { ChevronLeft, ChevronRight, ArrowLeft } from '@carbon/icons-react';
import { Navbar } from '../../components/layout';
import { Alert, showAlert } from '../../components/common';
import { FormSkeleton } from '../../components/skeletons';
import { useGeneral } from '../../context/GeneralContext';
import { extractErrorMessage } from '../../utils/formatters';
import { cloudinaryUpload } from '../../utils/cloudinary';
import countriesService from '../../services/countries.service';
import type { Country } from '../../services/countries.service';
import { TABS, type CountryFormData, type Tab } from './country-form/types';
import CountryBasicTab from './country-form/CountryBasicTab';
import CountryContactTab from './country-form/CountryContactTab';

const EditCountry = () => {
  const router = useRouter();
  const { id } = useParams() as { id: string };
  const { getAccessIds } = useGeneral();
  const [activeTab, setActiveTab] = useState<Tab>('basic');
  const [loading, setLoading] = useState(false);
  const [loadingItem, setLoadingItem] = useState(true);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [country, setCountry] = useState<Country | null>(null);
  const [image, setImage] = useState('');
  const [imagePublicId, setImagePublicId] = useState('');
  const [pendingImageFile, setPendingImageFile] = useState<File | null>(null);
  const [uploadingImage, setUploadingImage] = useState(false);

  const accessIds = getAccessIds('diaspora', 'countries');
  const moduleId = accessIds?.module_unique_id;
  const subModuleId = accessIds?.sub_module_unique_id;

  const { register, handleSubmit, reset, control, formState: { errors } } = useForm<CountryFormData>({
    defaultValues: {
      name: '', bio: '',
      contact_office_address: '', contact_phone_number: '', contact_alt_phone_number: '', contact_email: '',
      social_media_facebook: '', social_media_twitter: '', social_media_instagram: '', social_media_youtube: '', social_media_linkedin: '',
    },
  });

  const tabIndex = TABS.findIndex(t => t.key === activeTab);
  const prevTab = tabIndex > 0 ? TABS[tabIndex - 1] : null;
  const nextTab = tabIndex < TABS.length - 1 ? TABS[tabIndex + 1] : null;

  useEffect(() => {
    const fetchCountry = async () => {
      if (!id || !moduleId || !subModuleId) { setLoadingItem(false); return; }
      try {
        const params = { module_unique_id: moduleId, sub_module_unique_id: subModuleId };
        const res = await countriesService.getOne(id, params);
        if (res.success && res.data) {
          const c = res.data;
          setCountry(c);
          setImage(c.image || '');
          setImagePublicId(c.image_public_id || '');
          const sm = (c.social_media || []) as Array<{ platform: string; url: string }>;
          const getSm = (p: string) => sm.find(s => s.platform === p)?.url || '';
          reset({
            name: c.name || '', bio: c.bio || '',
            contact_office_address: c.contact_office_address || '',
            contact_phone_number: c.contact_phone_number || '',
            contact_alt_phone_number: c.contact_alt_phone_number || '',
            contact_email: c.contact_email || '',
            social_media_facebook: getSm('facebook'), social_media_twitter: getSm('twitter'),
            social_media_instagram: getSm('instagram'), social_media_youtube: getSm('youtube'),
            social_media_linkedin: getSm('linkedin'),
          });
        } else { setError('Country not found'); showAlert('error-alert'); }
      } catch (err: any) { setError(extractErrorMessage(err, 'Failed to load country')); showAlert('error-alert'); }
      finally { setLoadingItem(false); }
    };
    fetchCountry();
  }, [id, moduleId, subModuleId, reset]);

  const onSubmit = async (data: CountryFormData) => {
    if (!moduleId || !subModuleId || !id || !country) { setError('You do not have access to this module'); showAlert('error-alert'); return; }
    setLoading(true); setError('');
    let finalImage = image, finalImagePublicId = imagePublicId;
    if (pendingImageFile) {
      setUploadingImage(true);
      try {
        const r = await cloudinaryUpload(pendingImageFile, 'ndc-diaspora/countries');
        finalImage = r.secure_url; finalImagePublicId = r.public_id;
        setImage(r.secure_url); setImagePublicId(r.public_id); setPendingImageFile(null);
      } catch { setError('Failed to upload image'); showAlert('error-alert'); setUploadingImage(false); setLoading(false); return; }
      setUploadingImage(false);
    }
    try {
      const params = { module_unique_id: moduleId, sub_module_unique_id: subModuleId };
      const promises: Promise<any>[] = [];
      promises.push(countriesService.editDetails({ unique_id: id, name: data.name }, params));
      promises.push(countriesService.editBio({ unique_id: id, ...(data.bio && { bio: data.bio }) }, params));
      if (data.contact_office_address || data.contact_phone_number || data.contact_alt_phone_number || data.contact_email) {
        promises.push(countriesService.editContactInformation({
          unique_id: id,
          ...(data.contact_office_address && { contact_office_address: data.contact_office_address }),
          ...(data.contact_phone_number && { contact_phone_number: data.contact_phone_number }),
          ...(data.contact_alt_phone_number && { contact_alt_phone_number: data.contact_alt_phone_number }),
          ...(data.contact_email && { contact_email: data.contact_email }),
        }, params));
      }
      const sm = [
        { platform: 'facebook', url: data.social_media_facebook },
        { platform: 'twitter', url: data.social_media_twitter },
        { platform: 'instagram', url: data.social_media_instagram },
        { platform: 'youtube', url: data.social_media_youtube },
        { platform: 'linkedin', url: data.social_media_linkedin },
      ].filter(s => s.url);
      if (sm.length) promises.push(countriesService.editContents({ unique_id: id, social_media: sm }, params));
      if (finalImage !== (country.image || '') || finalImagePublicId !== (country.image_public_id || '')) {
        promises.push(countriesService.editImage({ unique_id: id, image: finalImage, image_public_id: finalImagePublicId }, params));
      }
      const results = await Promise.all(promises);
      const failed = results.find(r => !r.success);
      if (failed) { setError(failed.message || 'Failed to update country'); showAlert('error-alert'); }
      else { setSuccessMessage('Country updated successfully'); showAlert('success-alert'); setTimeout(() => router.back(), 1500); }
    } catch (err: any) { setError(extractErrorMessage(err, 'Failed to update country')); showAlert('error-alert'); }
    finally { setLoading(false); }
  };

  if (loadingItem) return (
    <div>
      <Navbar title="Edit Country" subtitle="Update country information" />
      <div className="xui-py-1"><FormSkeleton /></div>
    </div>
  );

  return (
    <div>
      <Navbar title="Edit Country" subtitle="Update country information" />
      <div className="xui-py-1">
        <a onClick={() => router.back()} className="xui-w-40 xui-h-40 xui-bdr-rad-circle xui-bg-light xui-text-inherit xui-d-inline-flex xui-flex-ai-center xui-flex-jc-center xui-mb-1 xui-cursor-pointer">
          <span className="icon-container"><ArrowLeft size={20} /></span>
        </a>
        <p className="xui-font-sz-[16px] xui-opacity-4 xui-mb-2">Update the country details below. Fields marked with * are required.</p>
        <div className="xui-d-flex xui-grid-gap-0 xui-mb-2" style={{ borderBottom: '2px solid var(--neutral-200)' }}>
          {TABS.map((tab, i) => (
            <button key={tab.key} type="button" onClick={() => setActiveTab(tab.key)} className="xui-btn xui-font-sz-85"
              style={{ borderRadius: 0, backgroundColor: 'transparent', marginBottom: '-2px',
                borderBottom: activeTab === tab.key ? '2px solid var(--primary-600)' : '2px solid transparent',
                color: activeTab === tab.key ? 'var(--primary-600)' : 'inherit',
                fontWeight: activeTab === tab.key ? 600 : 400 }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: '20px', height: '20px', borderRadius: '50%', marginRight: '8px', fontSize: '11px',
                backgroundColor: activeTab === tab.key ? 'var(--primary-600)' : 'var(--neutral-300)',
                color: activeTab === tab.key ? 'var(--secondary-700)' : 'var(--neutral-600)' }}>{i + 1}</span>
              {tab.label}
            </button>
          ))}
        </div>
        <form className="xui-form">
          <div style={{ display: activeTab === 'basic' ? 'block' : 'none' }}>
            <CountryBasicTab
              register={register} errors={errors}
              image={image} imagePublicId={imagePublicId}
              onImageFileSelect={(file, preview) => { setPendingImageFile(file); setImage(preview); setImagePublicId(''); }}
              onImageChange={(url, pubId) => { setImage(url); setImagePublicId(pubId); setPendingImageFile(null); }}
              onImageError={msg => { setError(msg); showAlert('error-alert'); }}
            />
          </div>
          <div style={{ display: activeTab === 'contact' ? 'block' : 'none' }}>
            <CountryContactTab register={register} control={control} />
          </div>
          <hr className="xui-my-2" />
          <div className="xui-d-flex xui-flex-ai-center xui-flex-jc-space-between">
            {prevTab ? (
              <button type="button" onClick={() => setActiveTab(prevTab.key)} className="xui-btn xui-bdr-rad-[4px] xui-d-inline-flex xui-flex-ai-center xui-grid-gap-half" style={{ backgroundColor: 'var(--neutral-100)', border: '1px solid var(--neutral-300)', color: 'inherit' }}>
                <ChevronLeft size={16} /> Back
              </button>
            ) : (
              <button type="button" onClick={() => router.back()} className="xui-btn xui-bdr-rad-[4px]" style={{ backgroundColor: 'transparent', border: '1px solid var(--neutral-300)', color: 'inherit' }}>
                Cancel
              </button>
            )}
            <div className="xui-d-flex xui-flex-ai-center xui-grid-gap-1">
              <button type="button" onClick={handleSubmit(onSubmit)} disabled={loading || uploadingImage} className="xui-btn xui-bdr-rad-[4px]" style={{ backgroundColor: 'var(--primary-600)', color: 'var(--secondary-700)' }}>
                {uploadingImage ? 'Uploading image...' : loading ? 'Saving...' : 'Save Changes'}
              </button>
              {nextTab && (
                <button type="button" onClick={() => setActiveTab(nextTab.key)} className="xui-btn xui-bdr-rad-[4px] xui-d-inline-flex xui-flex-ai-center xui-grid-gap-half" style={{ backgroundColor: 'var(--neutral-100)', border: '1px solid var(--neutral-300)', color: 'inherit' }}>
                  Next <ChevronRight size={16} />
                </button>
              )}
            </div>
          </div>
        </form>
      </div>
      <Alert id="error-alert" type="error" title="Error" message={error} />
      <Alert id="success-alert" type="success" title="Success" message={successMessage} />
    </div>
  );
};

export default EditCountry;
