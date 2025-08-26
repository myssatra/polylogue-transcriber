import { InboxOutlined, UploadOutlined } from "@ant-design/icons";
import { Button, Form, Input, message, Radio, Select, Switch, UploadFile } from "antd";
import FormItem from "antd/es/form/FormItem";
import TextArea from "antd/es/input/TextArea";
import Dragger from "antd/es/upload/Dragger";
import { Directory, Transcription } from "../../utils/lib/types";
import { useEffect, useRef, useState } from "react";
import { AudioRecorder, useAudioRecorder } from "react-audio-voice-recorder";
import DirectoryService from "../../utils/services/DirectoryService";
import { useAppStore } from "../../utils/contexts/AppStoreProvider";
import { dir } from "console";
import { observer } from "mobx-react-lite";
import TranscriptionService from "../../utils/services/TranscriptionService";

type Folder = {
    id: number,
    title: string
}

interface TranscriptionFormValues {
  title: string;
  directoryId: number;
  description: string,
  langId: number;
}


export const CreateTranscription = observer(() => {
    const { treeView, setTreeData } = useAppStore();
    const [audioId, setAudioId] = useState<number | null>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [audioURL, setAudioURL] = useState<string | null>(null);
    const [isRecordingStopped, setIsRecordingStopped] = useState<boolean>(false);
    
    const[folders, setFolders] = useState<Folder[]>([]);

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
            await setTreeData(); 
        } catch (error) {
            console.error("Failed to fetch treeView:", error);
        }};

        if (!treeView?.directories?.length) {
            fetchTreeView();
        } else {
            console.log("treeView already loaded:", treeView);
        }
    }, [treeView, setTreeData]);

    const options = treeView?.directories?.map((dir: Directory) => ({
        value: dir.id,
        label: dir.name,
    })) || [];
    

    const handleCreate = async(values: TranscriptionFormValues) => {
        const { title, directoryId, description, langId } = values;
        console.log(title);

        await TranscriptionService.createTranscription(title, description, directoryId, langId, 2);
    }


    return(
        <Form className="min-w-full min-h-full" onFinish={handleCreate}>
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

            <Form.Item name='title'>
                Название
                <Input placeholder="Название аудиофайла" defaultValue={"Название аудиофайла"} />
            </Form.Item>

            <Form.Item name='directoryId'>
                Папка
                <Select options={options} />
            </Form.Item>


            <Form.Item name='description'>
                 Описание 
                <TextArea className="max-h-[300px]" placeholder="Описание" maxLength={250} />
            </Form.Item>


            <Form.Item>
                <p className="flex justify-center font-semibold" style={{ fontSize: '18px'}} >
                    Дополнительные настройки
                </p>
            </Form.Item>

            <Form.Item name='langId'>
                 Язык оригинала
                 <Select defaultValue='Русский' options={[{value: '1', label: 'Русский'}, {value: '2', label: 'English'}]}/>
            </Form.Item>

            {/* <Form.Item label='Разбиение на спикеров'>
                <Switch defaultChecked />
            </Form.Item> */}

            {/* <Form.Item label='Количество спикеров'>
                <Radio.Group size='small' optionType="button" options={[1, 2, 3, 4, 5, 6]} />
            </Form.Item> */}

            <Form.Item>
                <Button className="w-full" type="primary" htmlType="submit">
                    Расшифровать
                </Button>
            </Form.Item>
        </Form>
    )
    
})