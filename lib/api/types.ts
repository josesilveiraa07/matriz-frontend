export interface Company {
  uuid: string;
  name: string;
  cnpj: string;
  created_at: string;
}

export interface Material {
  uuid: string;
  key: string;
  name: string;
  density_kg_m3: number;
  active: boolean;
}

export type InvitationStatus = string;

export interface Invitation {
  uuid: string;
  email: string;
  status: InvitationStatus;
  expires_at: string;
}

export interface OnboardedCompany {
  uuid: string;
  name: string;
  cnpj: string;
  invitation: { uuid: string; status: InvitationStatus | null } | null;
}

export interface InvitationPreview {
  company_name: string;
  email: string;
  expires_at: string;
}

export interface AcceptedInvitation {
  uuid: string;
  company_uuid: string;
  name: string;
  email: string;
  role: string;
}

export interface CurrentUser {
  uuid: string;
  name: string;
  email: string;
  role: string;
  company_uuid: string;
}

export interface CompanyUser {
  uuid: string;
  name: string;
  email: string;
  role: string;
  active: boolean;
}

export interface UserInvitation {
  uuid: string;
  email: string;
  role: string;
  status: InvitationStatus;
  expires_at: string;
}

export interface WeightRequest {
  uuid: string;
  file_name: string;
  email: string;
}

/** An active Material with the Company's Preço do material; null price means "sem preço". */
export interface CompanyMaterialPrice {
  uuid: string;
  key: string;
  name: string;
  /** Whole cents of real per kg: 1250 is R$ 12,50/kg. */
  price_cents_per_kg: number | null;
}
