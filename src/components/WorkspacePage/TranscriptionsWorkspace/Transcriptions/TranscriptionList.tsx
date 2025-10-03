import { Affix, Button, Flex, Layout, notification, Progress } from 'antd'
import { observer } from 'mobx-react-lite'
import { useEffect, useState } from 'react'
import { Comment, Speaker, Transcription } from '../../../../utils/lib/types'
import { Bubble } from '@ant-design/x'
import { CopyOutlined, ExclamationCircleFilled } from '@ant-design/icons'
import { CustomPlayer } from './CustomPlayer'
import { useAppStore } from '../../../../utils/contexts/AppStoreProvider'
import TranscriptionService from '../../../../utils/services/TranscriptionService'
import UserService from '../../../../utils/services/UserService'

export const TranscriptionList = observer (() => {
    const [api, contextHolder] = notification.useNotification();

    const {selectedTranscription, THEME, isLoading, progress} = useAppStore();
    const [flexStyle, setFlexStyle] = useState({});
    const accessToken = UserService.getAccessToken();
    const audioUrl = TranscriptionService.getAudioDownloadUrl(selectedTranscription ? selectedTranscription?.audio_file_id : null, accessToken);

    useEffect(() => {
        setFlexStyle(THEME === true ? {borderWidth: "1px", borderColor: "#767676"} : {borderWidth: "1px", borderColor: "#bcbcbc"});
    },[THEME]); 

    const openNotification = () => {    
        api.info({
            message: 'Текст скопирован в буфер обмена',
            placement: 'bottomRight',
            icon: <ExclamationCircleFilled style={{color: '#8bc43b', fontSize: '70%'}}/>
        }) 
    }

    return(
        <Layout id='container' className='relative w-full h-[100%]'>
            {contextHolder}
            { selectedTranscription && selectedTranscription.status == false && <Progress percent={progress}></Progress> }
            { selectedTranscription && selectedTranscription.status && 
                <Flex vertical className='border rounded-lg px-[15px] py-[10px] h-full overflow-y-auto' style={flexStyle}>
                        {selectedTranscription != null && selectedTranscription.comments != null &&
                            selectedTranscription.comments.map((comment: Comment) =>
                            <Bubble className='py-[5px]' key={comment.id}
                                header={ selectedTranscription.speakers
                                .filter((speaker: Speaker) => speaker.id === comment.speaker_id)
                                .map((speaker: Speaker) => speaker.name)}

                                content={
                                    <Flex vertical>
                                        {comment.source_content}
                                        <Flex justify='end'>
                                            <Button
                                                color="default" variant="text" size="small"
                                                icon={<CopyOutlined style={{color: '#8bc43b'}}/>}
                                                onClick={() => {
                                                    navigator.clipboard.writeText(comment.source_content)
                                                    openNotification();
                                                    }}/>
                                        </Flex>
                                    </Flex>                                    
                                }
                            /> 
                        )}
                    </Flex>
            }
                           
            {selectedTranscription != null && selectedTranscription.audio_file_id  &&
                <Affix offsetBottom={0} target={() => document.getElementById('container')}
                    className='mt-[10px]'>
                        <Flex className='rounded-lg ' style={flexStyle}>
                    <CustomPlayer url={audioUrl} />
                    </Flex>
                </Affix>
            }            

        </Layout>
    )
})
