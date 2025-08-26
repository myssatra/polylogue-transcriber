import testApi from "../api/axiosMock";
import { AIchat, Audiofile, Directory, Speaker, Transcription, Treeview } from "../lib/types"
import { Axios, AxiosAdapter, AxiosResponse } from "axios";
import http from "../api/http-common";


const getTranscriptionById = async (transcript_id: number): Promise<Transcription> => {
  const resp = await http.get(`/transcripts/views/${transcript_id}`);
  return resp.data;
};

const deleteTranscription = async(transcript_id: number): Promise<Transcription> => {
  const resp = await http.delete<any>(`/transcripts/${transcript_id}`);
  return resp.data;  
}

const updateTranscription = async(transcript_id: number, updates: Partial<{name: string, description: string | null, directory_id: number}>): Promise<Transcription> => {
try {
    const resp = await http.patch<any>(`/transcripts/${transcript_id}`, updates);
    return resp.data;
  } catch (error: any) {
    throw error;
  }
}

const getSpeakers = async (): Promise<Speaker[]> => {
  const resp = await http.get('/speakers');
  // const resp = await testApi.get("/speakers");
  return resp.data;
};

const getAIchat = async (): Promise<AIchat> => {
  const resp = await testApi.get("/ai_chat");
  return resp.data;
}

const createTranscription = async(name: string, description: string, dir_id: number, lang_id: number, audio_id: number): Promise<Transcription> => {
  const resp = await http.post('/transcripts/', {
    'name': name,
    'description': description,
    'directory_id': dir_id,
    'language_speech_id': lang_id,
    'audio_file_id':audio_id
  });
  return resp.data;
}

const uploadAudio = async(formData: FormData): Promise<Audiofile> => {
  const resp = await http.post('/files/upload', formData);
  return resp.data;
}

const TranscriptionService = {
  //getTranscriptionById,
  getTranscriptionById,
  deleteTranscription,
  updateTranscription,
  createTranscription,
  getSpeakers,
  getAIchat,
  uploadAudio
};

export default TranscriptionService;
