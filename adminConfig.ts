import { useEffect, useState } from 'react';
import { AdminConfig } from './models';
import { COMPANY_DEFAULTS } from './mockData';
import { getJson, setJson } from './storage';

export const ADMIN_CONFIG_KEY = 'es_admin_config_v1';
export const ADMIN_PIN = '1234'; // Senha padrão — pode ser alterada no painel admin

export async function getAdminConfig(): Promise<AdminConfig> {
  return getJson<AdminConfig>(ADMIN_CONFIG_KEY, {
    instagram: COMPANY_DEFAULTS.socials.instagram,
    youtube: COMPANY_DEFAULTS.socials.youtube,
    tiktok: COMPANY_DEFAULTS.socials.tiktok,
    whatsapp: COMPANY_DEFAULTS.socials.whatsapp,
    website: COMPANY_DEFAULTS.website,
    companyName: COMPANY_DEFAULTS.name,
    tagline: COMPANY_DEFAULTS.tagline,
  });
}

export async function saveAdminConfig(config: AdminConfig): Promise<void> {
  return setJson(ADMIN_CONFIG_KEY, config);
}

export function useAdminConfig() {
  const [config, setConfig] = useState<AdminConfig>({
    instagram: COMPANY_DEFAULTS.socials.instagram,
    youtube: COMPANY_DEFAULTS.socials.youtube,
    tiktok: COMPANY_DEFAULTS.socials.tiktok,
    whatsapp: COMPANY_DEFAULTS.socials.whatsapp,
    website: COMPANY_DEFAULTS.website,
    companyName: COMPANY_DEFAULTS.name,
    tagline: COMPANY_DEFAULTS.tagline,
  });

  useEffect(() => {
    getAdminConfig().then(setConfig);
  }, []);

  return config;
}
