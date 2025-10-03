export type Transcription = {
    id: number,
    //key: string,
    name: string,
    description: string | null,
    num_speakers: number | null,
    speakers: Speaker[],
    comments: Comment[],
    language_speech_id: number | null,
    owner_id: number,
    audio_file_id: number,
    status: boolean,
    progress: number
}

export type Comment = {
    id: number,
    speaker_id: number, //(идентификаторы или объекты целиком?)
    transcript_id: number,
    source_content: string,
    //timestamp: AudioTimestamp
}

export type Speaker = {
    id: number,
    name: string,
}

export type User = {
    id: number,
    username: string,
    email: string,
    password: string,
    //transriptionIds?: number[]
}

export type UserRole = {
    user_id: number,
    role_id: number,
    id: number,
    is_deleted: boolean
}

export type Directory = {
    id: number,
    name: string,
    transcripts: Transcription[]
}

export type ChatMessage = {
    id: number,
    sender: string,
    content: string
}

export type AIchat = {
    id: string,
    title: string,
    transcription_id: number,
    messages: ChatMessage[]
}

export type Treeview = {
    directories: Directory[]
}

export type Audiofile = {
    id: number,
    name: string,
    extension: string
}



