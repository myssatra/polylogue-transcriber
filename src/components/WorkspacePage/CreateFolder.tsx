import { Button, Form, Input } from "antd";
import { observer } from "mobx-react-lite";
import { useAppStore } from "../../utils/contexts/AppStoreProvider";
import DirectoryService from "../../utils/services/DirectoryService";

interface CreateFolderProps {
    onSuccess?: () => void;
}

export const CreateFolder = observer( ({onSuccess}: CreateFolderProps) => {
    const [form] = Form.useForm();
    const { user } = useAppStore();

    const handleCreate = async(values : {name: string, owner_id: number  }) => {
        console.log('zalupa', values.name)
        console.log('appStoreUser', user!.id)
        await DirectoryService.createUserDirectory(user!.id, values.name);
        form.resetFields();
        console.log('Значения формы после сброса:', form.getFieldsValue());
        onSuccess?.();
        console.log('успех')
    }

    return(
        <Form form={form} onFinish={handleCreate}>
            <Form.Item name='name'>
                <Input placeholder="Название папки" />
            </Form.Item>
            <Form.Item>
                <Button className="w-full" type="primary" htmlType="submit">
                    Создать
                </Button>
            </Form.Item>
        </Form>
    )
})