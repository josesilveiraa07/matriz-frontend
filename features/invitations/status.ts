/** pt-BR label and badge tone for the invitation status sent by the API. */
const STATUS: Record<string, { label: string; tone: "neutral" | "success" | "warning" | "danger" }> = {
  pending: { label: "Pendente", tone: "warning" },
  accepted: { label: "Aceito", tone: "success" },
  expired: { label: "Expirado", tone: "neutral" },
  revoked: { label: "Revogado", tone: "danger" },
};

export function invitationStatus(status: string) {
  return STATUS[status] ?? { label: status, tone: "neutral" as const };
}
