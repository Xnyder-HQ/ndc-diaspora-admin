'use client';
import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from 'react';
import Cookies from 'js-cookie';
import type { ACL } from '../services/auth.service';
import { checkUserAccess, type AccessType, type CheckUserAccessResult } from '../utils/checkUserAccess';

interface User {
  fullname: string;
  email?: string;
  profile_image?: string | null;
}

interface AccessIds {
  module_unique_id: string;
  sub_module_unique_id: string;
}

interface GeneralContextType {
  user: User | null;
  acls: ACL[];
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (token: string, user: User, acls: ACL[], rememberMe?: boolean) => void;
  logout: () => void;
  hasAccess: (moduleStripped: string, subModuleStripped?: string) => boolean;
  getAccessIds: (moduleStripped: string, subModuleStripped: string) => AccessIds | null;
  checkAccess: (moduleUniqueId: string, subModuleUniqueId?: string, accessType?: AccessType) => CheckUserAccessResult;
}

const GeneralContext = createContext<GeneralContextType | undefined>(undefined);

interface GeneralProviderProps {
  children: ReactNode;
}

const ACL_KEY = 'ndc-diaspora-acls';

type PackedACL = [string, string, string | null, number, 0|1, 0|1, 0|1, 0|1, 0|1, string | null, string | null, string | null, string | null];

function packAcls(acls: ACL[]): PackedACL[] {
  return acls.map(a => [
    a.module_unique_id,
    a.sub_module_unique_id,
    a.acl_expiring ?? null,
    a.status,
    a.view ? 1 : 0,
    a.add ? 1 : 0,
    a.edit ? 1 : 0,
    a.delete ? 1 : 0,
    a.elevated_role ? 1 : 0,
    a.Module?.stripped ?? null,
    a.SubModule?.stripped ?? null,
    a.Module?.name ?? null,
    a.SubModule?.name ?? null,
  ]);
}

function unpackAcls(packed: PackedACL[]): Partial<ACL>[] {
  return packed.map(p => ({
    module_unique_id: p[0],
    sub_module_unique_id: p[1],
    acl_expiring: p[2],
    status: p[3],
    view: !!p[4],
    add: !!p[5],
    edit: !!p[6],
    delete: !!p[7],
    elevated_role: !!p[8],
    Module: p[9] ? { stripped: p[9], name: p[11] } as ACL['Module'] : null as any,
    SubModule: p[10] ? { stripped: p[10], name: p[12] } as ACL['SubModule'] : null as any,
  }));
}

function saveAcls(acls: ACL[]) {
  const data = JSON.stringify(packAcls(acls));
  try {
    localStorage.setItem(ACL_KEY, data);
  } catch {
    try {
      sessionStorage.setItem(ACL_KEY, data);
    } catch {
    }
  }
}

function loadAcls(): Partial<ACL>[] | null {
  const raw = localStorage.getItem(ACL_KEY) ?? sessionStorage.getItem(ACL_KEY);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) return null;
    if (Array.isArray(parsed[0])) return unpackAcls(parsed as PackedACL[]);
    return parsed;
  } catch {
    return null;
  }
}

function clearAcls() {
  localStorage.removeItem(ACL_KEY);
  sessionStorage.removeItem(ACL_KEY);
}

export const GeneralProvider = ({ children }: GeneralProviderProps) => {
  const [user, setUser] = useState<User | null>(null);
  const [acls, setAcls] = useState<ACL[]>([]);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const savedToken = Cookies.get('ndc-diaspora-token');
    const savedUser = Cookies.get('ndc-diaspora-user');
    const savedAcls = loadAcls();

    if (savedToken) setToken(savedToken);
    if (savedUser) {
      try {
        setUser(JSON.parse(savedUser));
      } catch {
        Cookies.remove('ndc-diaspora-user');
      }
    }
    if (savedAcls) setAcls(savedAcls as ACL[]);
    setIsLoading(false);
  }, []);

  const login = (newToken: string, newUser: User, newAcls: ACL[], rememberMe = false) => {
    const cookieOptions = rememberMe ? { expires: 7 } : undefined;

    setToken(newToken);
    setUser(newUser);
    setAcls(newAcls);

    Cookies.set('ndc-diaspora-token', newToken, cookieOptions);
    Cookies.set('ndc-diaspora-user', JSON.stringify(newUser), cookieOptions);
    saveAcls(newAcls);
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    setAcls([]);

    Cookies.remove('ndc-diaspora-token');
    Cookies.remove('ndc-diaspora-user');
    clearAcls();
  };

  const hasAccess = (moduleStripped: string, subModuleStripped?: string): boolean => {
    if (!acls.length) return false;

    return acls.some((acl) => {
      const moduleMatch = acl.Module?.stripped === moduleStripped;
      if (!subModuleStripped) return moduleMatch;
      return moduleMatch && acl.SubModule?.stripped === subModuleStripped;
    });
  };

  const getAccessIds = (moduleStripped: string, subModuleStripped: string): AccessIds | null => {
    const acl = acls.find(
      (a) => a.Module?.stripped === moduleStripped && a.SubModule?.stripped === subModuleStripped
    );

    if (!acl) return null;

    return {
      module_unique_id: acl.module_unique_id,
      sub_module_unique_id: acl.sub_module_unique_id,
    };
  };

  const checkAccess = useCallback(
    (moduleUniqueId: string, subModuleUniqueId?: string, accessType?: AccessType): CheckUserAccessResult => {
      return checkUserAccess(acls, moduleUniqueId, subModuleUniqueId, accessType);
    },
    [acls]
  );

  const isAuthenticated = !!token && !!user;

  return (
    <GeneralContext.Provider
      value={{
        user,
        acls,
        token,
        isAuthenticated,
        isLoading,
        login,
        logout,
        hasAccess,
        getAccessIds,
        checkAccess,
      }}
    >
      {children}
    </GeneralContext.Provider>
  );
};

export const useGeneral = (): GeneralContextType => {
  const context = useContext(GeneralContext);
  if (context === undefined) {
    throw new Error('useGeneral must be used within a GeneralProvider');
  }
  return context;
};

export default GeneralContext;
