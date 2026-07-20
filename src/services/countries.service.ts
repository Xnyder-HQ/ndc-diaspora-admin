import api from './api';

export interface Country {
  unique_id: string;
  name: string;
  stripped: string;
  bio: string | null;
  social_media: any[] | null;
  contact_office_address: string | null;
  contact_phone_number: string | null;
  contact_alt_phone_number: string | null;
  contact_email: string | null;
  views: number;
  image: string | null;
  image_public_id: string | null;
  image_base64: string | null;
  status: number;
  createdAt: string;
  updatedAt: string;
}

export interface CountriesResponse {
  success: boolean;
  message: string;
  data: { count: number; rows: Country[]; pages: number } | Country[] | null;
}

export interface CountryResponse {
  success: boolean;
  message: string;
  data: Country | null;
}

interface PaginationParams { page?: number; size?: number; orderBy?: string; sortBy?: 'ASC' | 'DESC'; module_unique_id: string; sub_module_unique_id?: string; }
interface SearchParams extends PaginationParams { search: string; }
interface FilterParams extends PaginationParams { start_date: string; end_date: string; }

const buildQueryParams = (params: Record<string, any>): string => {
  const qp = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => { if (v !== undefined && v !== null && v !== '') qp.append(k, String(v)); });
  return qp.toString();
};

const countriesService = {
  publicGetAll: async (params: { module_unique_id: string; sub_module_unique_id?: string; size?: number; page?: number }): Promise<CountriesResponse> => {
    const response = await api.get(`/countries?${buildQueryParams(params)}`);
    return response.data;
  },

  getAll: async (params: PaginationParams): Promise<CountriesResponse> => {
    const response = await api.get(`/user/countries?${buildQueryParams(params)}`);
    return response.data;
  },

  getOne: async (unique_id: string, params: Omit<PaginationParams, 'page' | 'size'>): Promise<CountryResponse> => {
    const response = await api.get(`/user/country?${buildQueryParams({ unique_id, ...params })}`);
    return response.data;
  },

  search: async (params: SearchParams): Promise<CountriesResponse> => {
    const response = await api.get(`/user/search/countries?${buildQueryParams(params)}`);
    return response.data;
  },

  filter: async (params: FilterParams): Promise<CountriesResponse> => {
    const response = await api.get(`/user/filter/countries?${buildQueryParams(params)}`);
    return response.data;
  },

  add: async (data: Record<string, any>, params: Omit<PaginationParams, 'page' | 'size'>): Promise<CountryResponse> => {
    const response = await api.post(`/user/country/add?${buildQueryParams(params)}`, data);
    return response.data;
  },

  editDetails: async (data: Record<string, any>, params: Omit<PaginationParams, 'page' | 'size'>): Promise<CountryResponse> => {
    const response = await api.put(`/user/country/edit/details?${buildQueryParams(params)}`, data);
    return response.data;
  },

  editBio: async (data: { unique_id: string; bio?: string }, params: Omit<PaginationParams, 'page' | 'size'>): Promise<CountryResponse> => {
    const response = await api.put(`/user/country/edit/bio?${buildQueryParams(params)}`, data);
    return response.data;
  },

  editContents: async (data: { unique_id: string; social_media?: any[] }, params: Omit<PaginationParams, 'page' | 'size'>): Promise<CountryResponse> => {
    const response = await api.put(`/user/country/edit/contents?${buildQueryParams(params)}`, data);
    return response.data;
  },

  editContactInformation: async (data: { unique_id: string; contact_office_address?: string; contact_phone_number?: string; contact_alt_phone_number?: string; contact_email?: string }, params: Omit<PaginationParams, 'page' | 'size'>): Promise<CountryResponse> => {
    const response = await api.put(`/user/country/edit/contact_information?${buildQueryParams(params)}`, data);
    return response.data;
  },

  editImage: async (data: { unique_id: string; image: string; image_public_id?: string }, params: Omit<PaginationParams, 'page' | 'size'>): Promise<CountryResponse> => {
    const response = await api.put(`/user/country/edit/image?${buildQueryParams(params)}`, data);
    return response.data;
  },

  remove: async (unique_id: string, params: Omit<PaginationParams, 'page' | 'size'>): Promise<{ success: boolean; message: string }> => {
    const response = await api.delete(`/user/country?${buildQueryParams(params)}`, { data: { unique_id } });
    return response.data;
  },

  getProfile: async (params: Omit<PaginationParams, 'page' | 'size'>): Promise<CountryResponse> => {
    const response = await api.get(`/portal/country/profile?${buildQueryParams(params)}`);
    return response.data;
  },

  editProfileDetails: async (data: Record<string, any>, params: Omit<PaginationParams, 'page' | 'size'>): Promise<CountryResponse> => {
    const response = await api.put(`/portal/country/profile/edit/details?${buildQueryParams(params)}`, data);
    return response.data;
  },

  editProfileBio: async (data: Record<string, any>, params: Omit<PaginationParams, 'page' | 'size'>): Promise<CountryResponse> => {
    const response = await api.put(`/portal/country/profile/edit/bio?${buildQueryParams(params)}`, data);
    return response.data;
  },

  editProfileContents: async (data: Record<string, any>, params: Omit<PaginationParams, 'page' | 'size'>): Promise<CountryResponse> => {
    const response = await api.put(`/portal/country/profile/edit/contents?${buildQueryParams(params)}`, data);
    return response.data;
  },

  editProfileContactInformation: async (data: Record<string, any>, params: Omit<PaginationParams, 'page' | 'size'>): Promise<CountryResponse> => {
    const response = await api.put(`/portal/country/profile/edit/contact_information?${buildQueryParams(params)}`, data);
    return response.data;
  },

  editProfileImage: async (data: Record<string, any>, params: Omit<PaginationParams, 'page' | 'size'>): Promise<CountryResponse> => {
    const response = await api.put(`/portal/country/profile/edit/image?${buildQueryParams(params)}`, data);
    return response.data;
  },
};

export default countriesService;
