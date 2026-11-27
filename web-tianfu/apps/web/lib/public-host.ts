import { wire } from "@tianfu/core/compat";
const OFFICIAL_MARKETING_HOSTS = new Set<string>([wire.publicHost, wire.publicWebHost]);

export function isOfficialMarketingHost(hostname: string): boolean {
  const normalized = hostname.trim().toLowerCase().replace(/\.$/, "");
  return OFFICIAL_MARKETING_HOSTS.has(normalized);
}
