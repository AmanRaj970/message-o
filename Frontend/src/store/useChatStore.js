import { create } from "zustand";
import { persist } from "zustand/middleware";

import { axiosInstance } from "../lib/axios";
import { useAuthStore } from "./useAuthStore";
import toast from "react-hot-toast";

function mergeMessages(history, incoming) {
  const byId = new Map([...history, ...incoming].map(message => [message._id, message]));
  return [...byId.values()].sort((a, b) => a.createdAt.localeCompare(b.createdAt));
}

export const useChatStore = create(
  persist(
    (set, get) => ({
      users: [],
      conversations: [],
      messages: [],
      isSendingText: false,
      isConversationsLoading: false,
      isUsersLoading: false,
      isMessagesLoading: false,
      activeConversationId: null,
      searchQuery: "",
      sidebarTab: "chats",
      composerText: "",
      isSoundEnabled: true,
      isSendingMedia: false,

      getUsers: async () => {
        set({ isUsersLoading: true });
        try {
          const res = await axiosInstance.get("/messages/users");
          set({ users: res.data });
        } catch (error) {
          if (error.code !== "ERR_CANCELED") toast.error("Could not load people");
        } finally {
          set({ isUsersLoading: false });
        }
      },

      getConversations: async () => {
        set({ isConversationsLoading: true });
        try {
          const res = await axiosInstance.get("/messages/conversations");
          set({ conversations: res.data });
        } catch (error) {
          if (error.code !== "ERR_CANCELED") toast.error("Could not load chats");
        } finally {
          set({ isConversationsLoading: false });
        }
      },

      getMessages: async (userId) => {
        if (!userId) return;
        set({ isMessagesLoading: true });
        try {
          const res = await axiosInstance.get(`/messages/${userId}`);
          if (get().activeConversationId === userId) set(state => ({ messages: mergeMessages(res.data, state.messages) }));
        } catch (error) {
          if (error.code !== "ERR_CANCELED") toast.error(error.response?.data?.message || "Failed to load messages");
        } finally {
          if (get().activeConversationId === userId) set({ isMessagesLoading: false });
        }
      },

      sendMessage: async (messageData) => {
        const id = get().activeConversationId;
        if (!id) return false;
        try {
          const { data } = await axiosInstance.post(`/messages/send/${id}`, messageData);
          if (get().activeConversationId === id) {
            set(state => ({ messages: mergeMessages(state.messages, [data]) }));
          }
          get().getConversations();
          return true;
        } catch (error) {
          if (error.code !== "ERR_CANCELED") toast.error(error.response?.data?.message || "Failed to send message");
          return false;
        }
      },

      subscribeToMessages: () => {
        const socket = useAuthStore.getState().socket;
        const receive = (message) => {
          const me = useAuthStore.getState().authUser._id;
          const peer = message.senderId === me ? message.receiverId : message.senderId;
          if (peer === get().activeConversationId) {
            set(state => ({ messages: mergeMessages(state.messages, [message]) }));
          }
          get().getConversations();
        };
        socket.on("newMessage", receive);
        return () => socket.off("newMessage", receive);
      },

      setActiveConversationId: (activeConversationId) => {
        if (get().activeConversationId === activeConversationId) return;
        set({ activeConversationId, messages: [], composerText: "", isMessagesLoading: !!activeConversationId });
      },

      setSearchQuery: (searchQuery) => set({ searchQuery }),
      setSidebarTab: (sidebarTab) => set({ sidebarTab }),
      setComposerText: (composerText) => set({ composerText }),
      setSoundEnabled: (isSoundEnabled) => set({ isSoundEnabled }),

      sendTextMessage: async (conversationId) => {
        const messageText = get().composerText.trim();
        if (!conversationId || !messageText) return false;

        if (get().isSendingText) return false;
        const draft = get().composerText;
        set({ isSendingText: true });
        try {
          const sent = await get().sendMessage({ text: messageText });
          if (sent && get().activeConversationId === conversationId && get().composerText === draft) {
            set({ composerText: "" });
          }
          return sent;
        } finally {
          set({ isSendingText: false });
        }
      },

      sendMediaMessage: async ({ conversationId, file }) => {
        if (!conversationId || !file) return false;

        const formData = new FormData();
        formData.append("media", file);

        set({ isSendingMedia: true });
        try {
          return await get().sendMessage(formData);
        } finally {
          set({ isSendingMedia: false });
        }
      },
    }),
    {
      name: "imessage-storage",
      partialize: (state) => ({ isSoundEnabled: state.isSoundEnabled }),
    },
  ),
);
