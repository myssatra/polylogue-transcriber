import { InboxOutlined, UploadOutlined } from "@ant-design/icons";
import { Button, Form, Input, message, Radio, Select, Switch, UploadFile } from "antd";
import FormItem from "antd/es/form/FormItem";
import TextArea from "antd/es/input/TextArea";
import Dragger from "antd/es/upload/Dragger";
import { Directory, Transcription } from "../../utils/lib/types";
import { useEffect, useRef, useState } from "react";
import { AudioRecorder, useAudioRecorder } from "react-audio-voice-recorder";
import { useAppStore } from "../../utils/contexts/AppStoreProvider";
import { observer } from "mobx-react-lite";
import TranscriptionService from "../../utils/services/TranscriptionService";
import { useForm } from "antd/es/form/Form";



interface TranscriptionFormValues {
  title: string,
  directoryId: number,
  description: string,
  langId: number,
  num_speakers: number,
  diarization: boolean
}


export const CreateTranscription = observer(() => {
    const { treeView, setTreeView, startTranscription, notifyDirectoryUpdate } = useAppStore();
    const [audioId, setAudioId] = useState<number | null>(null);
    const [transcriptCreationForm] = useForm();
    // const [options, setOptions] = useState<{ value: number; label: string; }[]>([]);

    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [audioURL, setAudioURL] = useState<string | null>(null);
    const [isRecordingStopped, setIsRecordingStopped] = useState<boolean>(false);


    const recorderControls = useAudioRecorder()

    const handleRecordingComplete = (blob: Blob) => {
        // const audioFile: File = new File([blob], `залупа-${Date.now()}.webm`, {type: 'audio/webm'});
        // const url: string = URL.createObjectURL(audioFile);
        // // Создаем ссылку для скачивания (нихуя не понятно)
        // const link: HTMLAnchorElement = document.createElement('a');
        // link.href = url;
        // link.download = audioFile.name; // Имя файла для скачивания
        // document.body.appendChild(link);
        // link.click();
        // document.body.removeChild(link);
        
        // // Освобождаем URL
        // URL.revokeObjectURL(url);
        // message.success('Запись сохранена блять');

        const url = URL.createObjectURL(blob);
        setAudioURL(url);
        setIsRecordingStopped(true);
    }

    useEffect(() => {
        const fetchTreeView = async () => {
            try {
                await setTreeView(); 
            } catch (error) {
                console.error("Failed to fetch treeView:", error);
            }
        };

        if (!treeView?.directories?.length) {
            fetchTreeView();
        } else {
            console.log("treeView already loaded:", treeView);
        }
    }, [setTreeView]);


    // useEffect(() => {
      const options: { value: number; label: string }[] =
            treeView?.directories?.map((dir: Directory) => ({
            value: dir.id,
            label: dir.name,
        })) || []; 
    //     setOptions(options); 
    // }, [treeView])
    
    console.log("Current options:", options);

    const handleCreate = async(values: TranscriptionFormValues) => {
        console.log('enter handleCreate');
        const { title, directoryId, description, langId, num_speakers } = values;
        console.log(values);

        if(!audioId){
            console.log('аудиофайл не выбран');
        } else {
            console.log('creation params', {title, directoryId, description, langId});
            const transcript: Transcription = await TranscriptionService.createTranscription(title, description, directoryId, langId, audioId);
            console.log('транскрипция создана');
            transcriptCreationForm.resetFields();
            await setTreeView();
            if(transcript){
                console.log("обработка транскрипции в компоненте");
                await startTranscription(transcript.id, langId, num_speakers);
            } else {
                console.log('pizda');
            }
        }
    }


    return(
        <Form form={transcriptCreationForm} className="min-w-full min-h-full" layout="vertical" onFinish={handleCreate} initialValues={{diarization: true}}>
            <FormItem>
                <Dragger
                    maxCount={1}
                    accept=".mp3,.wav,.flac"
                    name='file'
                    customRequest={async({file, onSuccess, onError}) => {
                        try{
                            const formData = new FormData();
                            formData.append("file", file);
                            const createdFile = await TranscriptionService.uploadAudio(formData);
                            const audioId = createdFile.id;
                            console.log(audioId)
                            setAudioId(audioId);
                            if(onSuccess) {
                                onSuccess(formData);
                            }
                        } catch(error) {
                            // onError(error);
                            console.log(error);
                        }   
                    }}>
                    <p className="m-2" style={{ fontSize: '24px', color: 'blue' }}>
                        <InboxOutlined style={{color: '#8bc43b'}} />
                    </p>
                    <p className="m-2">
                        <Button icon={<UploadOutlined />} className="w-1/2">Выберите файл</Button>
                    </p>
                    <p className="text-xs">Для наилучших результатов рекомендуется использовать аудиофайлы с высоким качеством звука. Форматы WAV и FLAC обеспечивают наилучшее качество, но занимают больше места.</p>
                </Dragger>
            </FormItem>

            <FormItem>
                <AudioRecorder onRecordingComplete={handleRecordingComplete} showVisualizer={true}/>
            </FormItem>

            <Form.Item name='title' label='Название' rules={[{required: true, message: ''}]}>
                <Input placeholder="Название расшифровки" />
            </Form.Item>

            <Form.Item name='directoryId' label='Папка' rules={[{required: true, message: ''}]}>
                <Select options={options} />
            </Form.Item>

            <Form.Item name='description' label='Описание'> 
                <TextArea className="max-h-[300px]" placeholder="Описание" maxLength={250} autoSize />
            </Form.Item>

            <Form.Item>
                <p className="flex justify-center font-semibold" style={{ fontSize: '18px'}} >
                    Дополнительные настройки
                </p>
            </Form.Item>

            <Form.Item name='langId' label='Язык оригинала'>
                 <Select options={[{value: 1, label: 'Русский'}, {value: 2, label: 'English'}]}  />
            </Form.Item>

            <Form.Item name='diarization' label='Разбиение на спикеров'>
                <Switch />
            </Form.Item>

            <Form.Item name='num_speakers' label='Количество спикеров' layout="horizontal" >
                <Radio.Group  size='small' optionType="button" options={[1, 2, 3, 4, 5, 6]} />
            </Form.Item>

            <Form.Item>
                <Button className="w-full" type="primary" htmlType="submit">
                    Расшифровать
                </Button>
            </Form.Item>
        </Form>
    )
    
})