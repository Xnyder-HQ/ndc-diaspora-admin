'use client';
import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { Navbar } from '../../components/layout';
import { ArrowLeft, Edit } from '@carbon/icons-react';
import { useGeneral } from '../../context/GeneralContext';
import countriesService from '../../services/countries.service';
import type { Country } from '../../services/countries.service';
import { Alert, showAlert } from '../../components/common';
import { extractErrorMessage, formatDate } from '../../utils/formatters';
import { DetailSkeleton } from '../../components/skeletons';

const Field = ({ label, value }: { label: string; value: React.ReactNode }) => (
  <div>
    <p className="xui-font-sz-80 xui-opacity-5" style={{ margin: '0 0 4px' }}>{label}</p>
    <p className="xui-font-sz-90 xui-font-w-500" style={{ margin: 0 }}>{value || <span className="xui-opacity-4">Not set</span>}</p>
  </div>
);

const SectionTitle = ({ children }: { children: React.ReactNode }) => (
  <p className="xui-font-sz-85 xui-font-w-bold xui-opacity-6 xui-mb-1">{children}</p>
);

const ViewCountry = () => {
  const router = useRouter();
  const { id } = useParams() as { id: string };
  const { getAccessIds, checkAccess } = useGeneral();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [country, setCountry] = useState<Country | null>(null);

  const accessIds = getAccessIds('diaspora', 'countries');
  const moduleId = accessIds?.module_unique_id;
  const subModuleId = accessIds?.sub_module_unique_id;

  const accessResult = moduleId ? checkAccess(moduleId, subModuleId) : { hasAccess: false, accessTypes: [] };
  const canEdit = accessResult.accessTypes.includes('edit');

  useEffect(() => {
    const fetchData = async () => {
      if (!id || !moduleId || !subModuleId) { setLoading(false); return; }
      try {
        const response = await countriesService.getOne(id, { module_unique_id: moduleId, sub_module_unique_id: subModuleId });
        if (response.success && response.data) {
          setCountry(response.data);
        } else {
          setError('Country not found or you do not have access');
          showAlert('error-alert');
        }
      } catch (err: any) {
        setError(extractErrorMessage(err, 'Failed to load country'));
        showAlert('error-alert');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id, moduleId, subModuleId]);

  if (loading) {
    return (
      <div>
        <Navbar title="View Country" subtitle="Country details" />
        <div className="xui-py-1"><DetailSkeleton /></div>
      </div>
    );
  }

  if (!country) {
    return (
      <div>
        <Navbar title="View Country" subtitle="Country details" />
        <div className="xui-py-1">
          <a onClick={() => router.back()} className="xui-w-40 xui-h-40 xui-bdr-rad-circle xui-bg-light xui-text-inherit xui-d-inline-flex xui-flex-ai-center xui-flex-jc-center xui-mb-1 xui-cursor-pointer">
            <span className="icon-container"><ArrowLeft size={20} /></span>
          </a>
          <p className="xui-opacity-5">Country not found or you do not have access.</p>
        </div>
      </div>
    );
  }

  const hasContact = !!(country.contact_office_address || country.contact_phone_number || country.contact_alt_phone_number || country.contact_email);
  const socialMedia: { platform: string; url: string }[] = Array.isArray(country.social_media) ? country.social_media.filter((s: any) => s?.url) : [];

  return (
    <div>
      <Navbar title="View Country" subtitle="Country details" />
      <div className="xui-py-1">
        <div className="xui-d-flex xui-flex-ai-center xui-flex-jc-space-between xui-mb-1">
          <a onClick={() => router.back()} className="xui-w-40 xui-h-40 xui-bdr-rad-circle xui-bg-light xui-text-inherit xui-d-inline-flex xui-flex-ai-center xui-flex-jc-center xui-cursor-pointer">
            <span className="icon-container"><ArrowLeft size={20} /></span>
          </a>
          {canEdit && (
            <button
              onClick={() => router.push(`/dashboard/diaspora/countries/edit/${country.unique_id}`)}
              className="xui-btn xui-font-sz-80 xui-bdr-rad-half xui-font-w-500 xui-d-flex xui-flex-ai-center xui-grid-gap-half"
              style={{ backgroundColor: 'var(--info-light)', border: 'none', color: 'var(--info)' }}
            >
              <span className="icon-container"><Edit size={16} /></span>
              Edit Country
            </button>
          )}
        </div>

        <div className="xui-bg-white xui-bdr-rad-half xui-p-2 xui-mb-1" style={{ border: '1px solid var(--neutral-200)' }}>
          <div className="xui-d-flex xui-flex-ai-center xui-grid-gap-1 xui-mb-2">
            {country.image ? (
              <img src={country.image} alt={country.name} style={{ width: '80px', height: '80px', borderRadius: '50%', objectFit: 'cover', border: '2px solid var(--neutral-200)', flexShrink: 0 }} />
            ) : (
              <div style={{ width: '80px', height: '80px', borderRadius: '50%', background: 'var(--neutral-100)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '28px', fontWeight: 700, color: 'var(--neutral-500)', flexShrink: 0 }}>
                {country.name.charAt(0).toUpperCase()}
              </div>
            )}
            <div>
              <h2 className="xui-font-sz-[20px] xui-font-w-600" style={{ margin: 0 }}>{country.name}</h2>
              <div className="xui-mt-half">
                <span className="xui-font-sz-75 xui-font-w-500" style={{ padding: '2px 10px', borderRadius: '20px', backgroundColor: country.status === 1 ? 'var(--success-light)' : 'var(--neutral-100)', color: country.status === 1 ? 'var(--success)' : 'var(--neutral-500)' }}>
                  {country.status === 1 ? 'Active' : 'Inactive'}
                </span>
              </div>
            </div>
          </div>

          <hr style={{ borderColor: 'var(--neutral-200)', marginBottom: '20px' }} />

          <SectionTitle>Basic Information</SectionTitle>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px', marginBottom: '20px' }}>
            <Field label="Created" value={formatDate(country.createdAt)} />
            <Field label="Last Updated" value={formatDate(country.updatedAt)} />
          </div>

          {country.bio && (
            <>
              <hr style={{ borderColor: 'var(--neutral-200)', margin: '0 0 20px' }} />
              <SectionTitle>Bio</SectionTitle>
              <p className="xui-font-sz-90" style={{ margin: 0, lineHeight: '1.6', whiteSpace: 'pre-wrap' }}>{country.bio}</p>
            </>
          )}
        </div>

        {hasContact && (
          <div className="xui-bg-white xui-bdr-rad-half xui-p-2 xui-mb-1" style={{ border: '1px solid var(--neutral-200)' }}>
            <SectionTitle>Contact Information</SectionTitle>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px' }}>
              <Field label="Office Address" value={country.contact_office_address} />
              <Field label="Phone Number" value={country.contact_phone_number} />
              <Field label="Alt. Phone" value={country.contact_alt_phone_number} />
              <Field label="Email" value={country.contact_email} />
            </div>
          </div>
        )}

        {socialMedia.length > 0 && (
          <div className="xui-bg-white xui-bdr-rad-half xui-p-2 xui-mb-1" style={{ border: '1px solid var(--neutral-200)' }}>
            <SectionTitle>Social Media</SectionTitle>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px' }}>
              {socialMedia.map((s: any, i: number) => (
                <div key={i}>
                  <p className="xui-font-sz-80 xui-opacity-5" style={{ margin: '0 0 4px', textTransform: 'capitalize' }}>{s.platform}</p>
                  <a href={s.url} target="_blank" rel="noreferrer" className="xui-font-sz-85" style={{ color: 'var(--primary-600)', wordBreak: 'break-all' }}>{s.url}</a>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <Alert id="error-alert" type="error" title="Error" message={error} />
    </div>
  );
};

export default ViewCountry;
