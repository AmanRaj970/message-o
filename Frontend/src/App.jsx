import { useEffect, useState } from "react";
import { Navigate, Route, Routes } from "react-router";
import { useAuth, SignOutButton } from "@clerk/react";
import { io } from "socket.io-client";
import { Toaster } from "react-hot-toast";
import { WallpaperProvider } from "./context/WallpaperContext";
import { ThemeProvider } from "./context/ThemeContext";
import ChatPage from "./pages/ChatPage";
import AuthPage from "./pages/AuthPage";
import PageLoader from "./components/PageLoader";
import { useAuthStore } from "./store/useAuthStore";
import { useChatStore } from "./store/useChatStore";
import { axiosInstance, demo } from "./lib/axios";

export function Session({ getToken }) {
  const [error, setError] = useState("");
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    const interceptor = axiosInstance.interceptors.request.use(async (config) => {
      config.signal = signal;
      if (!demo) config.headers.Authorization = "Bearer " + await getToken();
      return config;
    });
    const socket = io({
      autoConnect: false,
      auth: (done) => getToken().then(token => done({ token })).catch(() => done({})),
    });
    socket.on("getOnlineUsers", onlineUsers => useAuthStore.setState({ onlineUsers }));
    socket.on("disconnect", () => useAuthStore.setState({ onlineUsers: [] }));
    socket.on("connect_error", () => {
      if (!socket.active) setError("Could not verify your chat session.");
    });
    let connectedBefore = false;
    socket.on("connect", () => {
      if (!connectedBefore) {
        connectedBefore = true;
        return;
      }
      const chat = useChatStore.getState();
      chat.getUsers();
      chat.getConversations();
      chat.getMessages(chat.activeConversationId);
    });
    axiosInstance.get("/auth/check").then(({ data }) => {
      if (signal.aborted) return;
      useAuthStore.setState({ authUser: data, socket });
      socket.connect();
      setReady(true);
    }).catch(err => {
      if (!signal.aborted) setError(err.response?.data?.message || "Could not load your profile.");
    });
    return () => {
      controller.abort();
      axiosInstance.interceptors.request.eject(interceptor);
      socket.removeAllListeners();
      socket.disconnect();
      useAuthStore.setState(useAuthStore.getInitialState());
      useChatStore.setState({ ...useChatStore.getInitialState(), isSoundEnabled: useChatStore.getState().isSoundEnabled });
    };
  }, [getToken]);

  if (error) return (
    <main className="p-8 text-center">
      <p role="alert">{error}</p>
      <button className="m-4 underline" onClick={() => location.reload()}>Retry</button>
      {!demo && <SignOutButton />}
    </main>
  );
  if (!ready) return <PageLoader />;
  return (
    <ThemeProvider>
      <WallpaperProvider>
        <ChatPage />
        <Toaster />
      </WallpaperProvider>
    </ThemeProvider>
  );
}

export default function App() {
  const { isLoaded, isSignedIn, getToken, sessionId } = useAuth();
  if (!isLoaded) return <PageLoader />;
  return (
    <Routes>
      <Route path="/" element={isSignedIn ? <Session key={sessionId} getToken={getToken} /> : <Navigate to="/auth" replace />} />
      <Route path="/auth" element={isSignedIn ? <Navigate to="/" replace /> :
        <ThemeProvider><WallpaperProvider><AuthPage /></WallpaperProvider></ThemeProvider>} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
