export interface Company {
  uuid: string;
  name: string;
  cnpj: string;
  created_at: string;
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
