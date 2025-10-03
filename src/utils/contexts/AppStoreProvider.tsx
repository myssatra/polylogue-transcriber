import { createContext, useContext } from "react";
import { observer, useLocalObservable } from "mobx-react-lite";
import { action, makeAutoObservable } from "mobx";
import { Transcription, Treeview } from "../lib/types";
import UserService from "../services/UserService";
import DirectoryService from "../services/DirectoryService";
import TranscriptionService from "../services/TranscriptionService";

// Тип для store
interface AppStore {
  THEME: boolean;
  setTheme: (value: boolean) => void;
  toggleTheme: () => void;
  selectedTranscription: Transcription | null;
  setSelectedTranscription: (transcription: Transcription | null) => void;
  updateSelectedTranscription: (id: number, updates: Partial<Transcription>) => void;
  progress: number;
  isLoading: boolean;
  error: string | null;
  isCompleted: boolean;
  sseSource: EventSource | null;
  startTranscription: (transcriptId: number, numSpeakers: number, langId: number) => Promise<void>;
  //updateProgress: (id: number, progress: number) => void;
  //connectToStream: (transcriptId: number) => void;
  //stopStreaming: () => void;
  user: any;
  setAuthUser: () => Promise<void>;
  logout: () => void;
  treeView: Treeview | null;
  setTreeView: () => Promise<void>;
  fetchTreeView: () => Promise<void>;
  notifyDirectoryUpdate: number;
}

export const createAppStore = (props: any) => {
  const store = {
    THEME: props.THEME || false,
    setTheme: function (value: boolean) {
      this.THEME = value;
    },
    toggleTheme: function () {
      this.THEME = !this.THEME;
    },

    selectedTranscription: null as Transcription | null,
    setSelectedTranscription(transcription: Transcription | null) {
      this.selectedTranscription = transcription;
    },

    updateSelectedTranscription(id: number, updates: Partial<Transcription>) {
      if (this.selectedTranscription && this.selectedTranscription.id === id) {
        this.selectedTranscription = { ...this.selectedTranscription, ...updates };
      } else {
        console.log("Транскрипция не выбрана");
      }
    },

    progress: 0 as number,
    isLoading: false as boolean,
    error: null as string | null,
    isCompleted: false as boolean,
    sseSource: null as EventSource | null,
    currentTranscriptId: null as number | null,

    async startTranscription(transcriptId: number, numSpeakers: number, langId: number) {
      console.log("Starting transcription:", { transcriptId, numSpeakers, langId });
      this.isLoading = true;
      this.error = null;
      this.progress = 0;
      this.currentTranscriptId = transcriptId;
      localStorage.setItem("transcription", JSON.stringify({ id: transcriptId, progress: 0 }));

      try {
        const initData = await TranscriptionService.startTranscription(transcriptId, numSpeakers, langId);
        console.log("Init response:", initData);
        this.connectToStream(transcriptId);
      } catch (err) {
        console.error("Transcription error:", err);
        this.error = "Ошибка инициализации: " + String(err);
        this.isLoading = false;
      }
    },

    updateProgress(id: number, progress: number) {
      this.progress = progress;
      localStorage.setItem("transcription", JSON.stringify({ id, progress }));
    },

    connectToStream(transcriptId: number) {
      const accessToken = localStorage.getItem("accessToken") ?? "";
      if (!accessToken) {
        this.error = "Токен отсутствует";
        this.isLoading = false;
        return;
      }

      this.stopStreaming();

      const streamUrl = `http://localhost:8000/api/v0/transcripts/${transcriptId}/stream?access_token=${accessToken}`;
      console.log("Opening stream:", streamUrl);
      this.sseSource = new EventSource(streamUrl);

      this.sseSource.onopen = () => console.log(`SSE открыт для transcriptId=${transcriptId}`);

      this.sseSource.onmessage = (event) => {
        console.log(`Raw SSE event for ${transcriptId}:`, event.data);
        try {
          const parsedData = JSON.parse(event.data);
          console.log(`Parsed SSE for ${transcriptId}:`, parsedData);
          this.updateProgress(transcriptId, parsedData.progress || 0);
          if (parsedData.progress === 100) {
            console.log(`Stream completed for ${transcriptId}`);
            this.sseSource?.close();
            this.sseSource = null;
            localStorage.removeItem("transcription");
            this.fetchTreeView(); // Обновляем treeView после завершения транскрипции
          }
        } catch (e) {
          console.error(`Failed to parse SSE data for ${transcriptId}:`, event.data, e);
        }
      };

      this.sseSource.onerror = () => {
        console.error(`SSE error for ${transcriptId}, readyState:`, this.sseSource?.readyState);
        this.error = "Ошибка стриминга";
        this.isLoading = false;
        this.sseSource?.close();
        this.sseSource = null;
      };
    },

    stopStreaming() {
      if (this.sseSource) {
        this.sseSource.close();
        this.sseSource = null;
      }
    },

    user: props.User || null,
    async setAuthUser() {
      this.user = await UserService.getAuthUser();
    },

    logout() {
      UserService.logoutUser();
    },

    treeView: props.treeView || null as Treeview | null,
    setTreeView: action(async () => {
      try {
        store.treeView = await DirectoryService.getUserTreeview();
        console.log("setTreeData result:", store.treeView);
      } catch (error) {
        console.error("setTreeData: Failed to fetch treeView:", error);
        throw error;
      }
    }),

    notifyDirectoryUpdate: 0 as number,
    fetchTreeView: action(async () => {
    try {
      const data = await DirectoryService.getUserTreeview();
      store.treeView = { ...data }; // Глубокое копирование для реактивности
      store.notifyDirectoryUpdate += 1;
      console.log("fetchTreeView result:", store.treeView);
    } catch (error) {
      store.error = "Не удалось загрузить дерево: " + String(error);
    }
  }),

    // notifyDirectoryUpdate: action(() => {
    //   store.setTreeView();
    // }),
  };

  makeAutoObservable(store);
  return store;
};

// Создаем контекст с типом AppStore | null
const Context = createContext<AppStore | null>(null);

export const AppStoreProvider = observer(({ children, ...props }: any) => {
  const store = useLocalObservable(() => createAppStore(props));
  return <Context.Provider value={store}>{children}</Context.Provider>;
});

export const useAppStore = () => {
  const store = useContext(Context);
  if (!store) throw new Error("Use App store within provider!");
  return store;
};