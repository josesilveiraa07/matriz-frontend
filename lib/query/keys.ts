export const qk = {
  companies: {
    all: ["companies"] as const,
    list: () => ["companies", "list"] as const,
  },
  sentInvitations: ["invitations", "sent"] as const,
  invitation: (token: string) => ["invitation", token] as const,
};
