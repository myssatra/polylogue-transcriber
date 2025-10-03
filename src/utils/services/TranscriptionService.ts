import testApi from "../api/axiosMock";
import { AIchat, Audiofile, Speaker, Transcription, Treeview } from "../lib/types"
import http from "../api/http-common";
import { Url } from "url";


const getTranscriptById = async (transcript_id: number): Promise<Transcription> => {
  const resp = await http.get(`/transcripts/views/${transcript_id}`);
  console.log('sukaaaaaaaaaaaaaaaaaaaa', resp.data);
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

const getSpeakers = async(): Promise<Speaker[]> => {
  const resp = await http.get('/speakers');
  return resp.data;
};

const updateSpeaker = async(speaker_id: number, newName: string) => {
  const resp = await http.patch(`/speakers/${speaker_id}`, {'name': newName});
  return resp.data;
}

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

const transcribeById = async(transcript_id: number, num_speakers: number | null, langId: number) => {
  // const params = new URLSearchParams({
  //   num_speakers: (num_speakers ?? 1).toString(),
  //   language_speech_id: langId.toString(),
  // });
  const resp = await http({
    method: 'get',
    url: `/transcripts/transcribe/${transcript_id}`,
    data: {
      num_speakers: num_speakers ? num_speakers?.toString() : null,
      language_speech_id: langId.toString(),
    }
  })
  console.log(resp.data)
  return resp.data;
}

const startTranscription = async(transcriptId: number, numSpeakers: number | null, langId: number ) => {
  const params = new URLSearchParams({
      language_speech_id: langId ? langId.toString() : 'none',
      num_speakers: numSpeakers ? numSpeakers.toString() : 'none',
    });

    const response = await http.post(`/transcripts/${transcriptId}/jobs?${params.toString()}`);
    return response.data;
}

const uploadAudio = async(formData: FormData): Promise<Audiofile> => {
  const resp = await http.post('/files/upload', formData);
  return resp.data;
}

const getStreamInfo = async(transcriptId: number): Promise<string> => {
  const resp = await http.get(`/transcripts/${transcriptId}/stream`);
  return resp.data;
}

const getAudioDownloadUrl = (audioId: number | null, accessToken: string | null): string => {
  if (!audioId) {return ''};

  const path = `/files/${audioId}/download`;
  const url = new URL(path, http.defaults.baseURL);

  if(accessToken){
    url.searchParams.append("access_token",accessToken);
  }

  console.log(url.href);
  return url.href;
}

const TranscriptionService = {
  //getTranscriptionById,
  getTranscriptById,
  deleteTranscription,
  updateTranscription,
  createTranscription,
  transcribeById,
  getSpeakers,
  updateSpeaker,
  getAIchat,
  uploadAudio,
  getAudioDownloadUrl,
  getStreamInfo,
  startTranscription
}

export default TranscriptionService;
