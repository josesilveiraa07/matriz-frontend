export const qk = {
  me: ["company", "me"] as const,
  companies: {
    all: ["companies"] as const,
    list: () => ["companies", "list"] as const,
  },
  platformMaterials: ["platform", "materials"] as const,
  users: ["company", "users"] as const,
  materialPrices: ["company", "material-prices"] as const,
  sentInvitations: ["invitations", "sent"] as const,
  invitation: (token: string) => ["invitation", token] as const,
};
