import { create } from "zustand";

type MediaLoad = {
  blob: Blob;
  type: "download" | "upload";
  status: "pending" | "loading" | "done" | "error";
  handledOnce: boolean;
  error?: string;
};

type User = {
  id?: string;
  email?: string;
};

type UiState = {
  language: string;
  setLanguage: (lang: string) => void;
  user: User;
  setUser: (user: Partial<User>) => void;
  activeOrgId: string | undefined;
  setActiveOrg: (orgId: string | null) => void;
};

type ChatState = {
  mediaLoads: Map<string, MediaLoad>;
  setMediaLoad: (messageId: string, load: Partial<MediaLoad>) => void;
  pushConversations: (conversations: unknown[]) => void;
  pushMessages: (messages: unknown[]) => void;
  setOwnAgentId: (agentId: string | null) => void;
  pushMembershipExtras: (memberships: unknown[]) => void;
};

type BoundStore = {
  ui: UiState;
  chat: ChatState;
};

const DEFAULT_LANGUAGE = "en";

const store = create<BoundStore>((set) => ({
  ui: {
    language: DEFAULT_LANGUAGE,
    setLanguage: (lang: string) =>
      set((state) => ({ ui: { ...state.ui, language: lang } })),
    user: {},
    setUser: (patch) =>
      set((state) => ({ ui: { ...state.ui, user: { ...state.ui.user, ...patch } } })),
    activeOrgId: undefined,
    setActiveOrg: (orgId: string | null) =>
      set((state) => ({ ui: { ...state.ui, activeOrgId: orgId ?? undefined } })),
  },
  chat: {
    mediaLoads: new Map(),
    setMediaLoad: (messageId, patch) =>
      set((state) => {
        const current = state.chat.mediaLoads.get(messageId);
        const next: MediaLoad = current
          ? { ...current, ...patch }
          : { ...patch, status: "pending", handledOnce: false, type: "download", blob: new Blob() };
        const mediaLoads = new Map(state.chat.mediaLoads);
        mediaLoads.set(messageId, next);
        return { chat: { ...state.chat, mediaLoads } };
      }),
    pushConversations: () => {},
    pushMessages: () => {},
    setOwnAgentId: () => {},
    pushMembershipExtras: () => {},
  },
}));

export default store;
