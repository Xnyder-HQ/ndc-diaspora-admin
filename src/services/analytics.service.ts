import api from './api';

export interface AdministrationStats {
  total_users: number;
  total_users_via_role: { Role: { name: string; stripped: string }; total_count: number }[];
}

export interface AdministrationStatsResponse {
  success: boolean;
  message: string;
  data: AdministrationStats | null;
}

export interface ApprovalStats {
  total_approvals: number;
  total_approval_via_approval_status: { approval_status: string; total_count: number }[];
  total_approvals_via_module: { Module: { name: string; stripped: string }; total_count: number }[];
  total_approvals_via_sub_module: { SubModule: { name: string; stripped: string }; total_count: number }[];
}

export interface ApprovalStatsResponse {
  success: boolean;
  message: string;
  data: ApprovalStats | null;
}

export interface LogStats {
  total_logs: number;
  total_log_via_type: { type: string; total_count: number }[];
}

export interface LogStatsResponse {
  success: boolean;
  message: string;
  data: LogStats | null;
}

export interface AclStats {
  total_acls: number;
  total_acls_via_role: { Role: { name: string; stripped: string }; total_count: number }[];
  total_acls_via_module: { Module: { name: string; stripped: string }; total_count: number }[];
  total_acls_via_sub_module: { SubModule: { name: string; stripped: string }; total_count: number }[];
}

export interface AclStatsResponse {
  success: boolean;
  message: string;
  data: AclStats | null;
}

export interface RoleStats {
  total_roles: number;
  total_role_acls: number;
  total_role_acls_via_role: { Role: { name: string; stripped: string }; total_count: number }[];
  total_role_acls_via_module: { Module: { name: string; stripped: string }; total_count: number }[];
  total_role_acls_via_sub_module: { SubModule: { name: string; stripped: string }; total_count: number }[];
}

export interface RoleStatsResponse {
  success: boolean;
  message: string;
  data: RoleStats | null;
}

export interface DiasporaStats {
  total_countries: number;
  total_members: number;
  total_member_roles: number;
  total_member_role_acls: number;
  total_members_via_country: { Country: { name: string; stripped: string }; total_count: number }[];
  total_members_via_member_role: { MemberRole: { name: string; stripped: string } | null; total_count: number }[];
  total_member_role_acls_via_member_role: { MemberRole: { name: string } | null; total_count: number }[];
  total_member_role_acls_via_module: { Module: { name: string } | null; total_count: number }[];
  total_member_role_acls_via_sub_module: { SubModule: { name: string } | null; total_count: number }[];
}

export interface DiasporaStatsResponse {
  success: boolean;
  message: string;
  data: DiasporaStats | null;
}

export interface CountryPortalStats {
  total_announcements: number;
  total_categories: number;
  total_enquiries: number;
  total_events: number;
  total_faqs: number;
  total_file_storage: number;
  total_galleries: number;
  total_members: number;
  total_newsletters: number;
  total_posts: number;
}

export interface CountryPortalStatsResponse {
  success: boolean;
  message: string;
  data: CountryPortalStats | null;
}

export type CampaignStats = DiasporaStats;
export type CampaignStatsResponse = DiasporaStatsResponse;
export type CandidatePortalStats = CountryPortalStats;
export type CandidatePortalStatsResponse = CountryPortalStatsResponse;

interface ModuleParams {
  module_unique_id: string;
  sub_module_unique_id?: string;
}

const buildQueryParams = (params: ModuleParams): string => {
  const queryParams = new URLSearchParams();
  if (params.module_unique_id) queryParams.append('module_unique_id', params.module_unique_id);
  if (params.sub_module_unique_id) queryParams.append('sub_module_unique_id', params.sub_module_unique_id);
  return queryParams.toString();
};

export const analyticsService = {
  getAdministrationStats: async (params: ModuleParams): Promise<AdministrationStatsResponse> => {
    const query = buildQueryParams(params);
    const response = await api.get(`/user/administration/stats?${query}`);
    return response.data;
  },

  getApprovalStats: async (params: ModuleParams): Promise<ApprovalStatsResponse> => {
    const query = buildQueryParams(params);
    const response = await api.get(`/user/approval/stats?${query}`);
    return response.data;
  },

  getLogStats: async (params: ModuleParams): Promise<LogStatsResponse> => {
    const query = buildQueryParams(params);
    const response = await api.get(`/user/log/stats?${query}`);
    return response.data;
  },

  getAclStats: async (params: ModuleParams): Promise<AclStatsResponse> => {
    const query = buildQueryParams(params);
    const response = await api.get(`/user/acl/stats?${query}`);
    return response.data;
  },

  getRoleStats: async (params: ModuleParams): Promise<RoleStatsResponse> => {
    const query = buildQueryParams(params);
    const response = await api.get(`/user/role/stats?${query}`);
    return response.data;
  },

  getDiasporaStats: async (params: ModuleParams): Promise<DiasporaStatsResponse> => {
    const query = buildQueryParams(params);
    const response = await api.get(`/user/diaspora/stats?${query}`);
    return response.data;
  },

  getCampaignStats: async (params: ModuleParams): Promise<DiasporaStatsResponse> => {
    const query = buildQueryParams(params);
    const response = await api.get(`/user/diaspora/stats?${query}`);
    return response.data;
  },

  getCountryPortalStats: async (params: ModuleParams): Promise<CountryPortalStatsResponse> => {
    const query = buildQueryParams(params);
    const response = await api.get(`/user/country/portal/stats?${query}`);
    return response.data;
  },

  getCandidatePortalStats: async (params: ModuleParams): Promise<CountryPortalStatsResponse> => {
    const query = buildQueryParams(params);
    const response = await api.get(`/user/country/portal/stats?${query}`);
    return response.data;
  },
};

export default analyticsService;
