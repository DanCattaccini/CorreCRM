export const queryKeys = {
  contacts: {
    all: ["contacts"] as const,
    list: (params?: { search?: string; page?: number; pageSize?: number }) =>
      ["contacts", "list", params] as const,
    detail: (id: string) => ["contacts", "detail", id] as const,
  },
  opportunities: {
    all: ["opportunities"] as const,
    list: (params?: {
      stage?: string;
      search?: string;
      page?: number;
      pageSize?: number;
    }) => ["opportunities", "list", params] as const,
    detail: (id: string) => ["opportunities", "detail", id] as const,
    byContact: (contactId: string) =>
      ["opportunities", "byContact", contactId] as const,
  },
  actions: {
    all: ["actions"] as const,
    list: (params?: {
      status?: string;
      from?: string;
      to?: string;
      page?: number;
      pageSize?: number;
    }) => ["actions", "list", params] as const,
    byDueRange: (tab: "hoje" | "atrasados" | "semana") =>
      ["actions", "byDueRange", tab] as const,
    detail: (id: string) => ["actions", "detail", id] as const,
    byOpportunity: (opportunityId: string) =>
      ["actions", "byOpportunity", opportunityId] as const,
  },
  templates: {
    all: ["templates"] as const,
    list: (params?: { type?: string }) => ["templates", "list", params] as const,
    detail: (id: string) => ["templates", "detail", id] as const,
  },
};
