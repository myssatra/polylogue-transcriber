import {
  FileAddOutlined,
  FolderAddOutlined,
  UserOutlined,
} from "@ant-design/icons";
import {
  Avatar,
  Button,
  Card,
  Flex,
  Modal,
  Space,
  Switch,
  Typography,
  Layout,
  Input,
  Form,
} from "antd";
import { useModal } from "../../../utils/hooks/useModal";
import { CreateTranscription } from "../CreateTranscription";
import { CreateFolder } from "../CreateFolder";
import { useNavigate } from "react-router-dom";
import { Treeview, User } from "../../../utils/lib/types";
import UserService from "../../../utils/services/UserService";
import { useEffect, useState, useRef } from "react";
import { FoldersTree } from "./FoldersTree";
import lsb from './LeftSideBar.module.scss'
import {ConfigProvider} from 'antd'
import { darkSideTheme, lightSideTheme } from "../../../utils/theme";
import { useAppStore } from "../../../utils/contexts/AppStoreProvider";
import { observer } from 'mobx-react-lite';
import DirectoryService from "../../../utils/services/DirectoryService";
import useForm from "antd/es/form/hooks/useForm";
import FormItem from "antd/es/form/FormItem";

type Transcription = {
  id: number;
  title: string;
};

export type Directory = {
  title: string;
};


export const LeftSidebar = observer( () => {
  const [isShowingAddTrans, toggleAddTrans] = useModal();
  const [isShowingAddFolder, toggleAddFolder] = useModal();
  const [directoryCreationForm] = useForm();
  const [isOpenContextMenu, setIsOpenContextMenu] = useState(false);

  const { user, fetchTreeView } = useAppStore();

  const navigate = useNavigate(); 
  const appStore = useAppStore();
  const contextRef = useRef<HTMLInputElement>(null);
 
  const handleClickOutsideContextMenu = (event: any) => {
    if (contextRef.current && !contextRef.current.contains(event.target))
      setIsOpenContextMenu(false);
  };

  useEffect(() => {
    document.addEventListener("mousedown", handleClickOutsideContextMenu);
    return () => {
      document.removeEventListener("mousedown", handleClickOutsideContextMenu);
    };
  }, []);

  const handleCreateDirectory = async(values: Directory) => {
    console.log('appStoreUser', user!.id)
    await DirectoryService.createUserDirectory(user!.id, values.title);
    directoryCreationForm.resetFields();
    await fetchTreeView();
    toggleAddFolder();
}

  return (
    <ConfigProvider theme={appStore.THEME === true ? darkSideTheme : lightSideTheme}>
      <Layout style={{display: 'flex', flexDirection: 'column', minWidth: '300px', width: '100%', maxWidth: '300px' }}>
        <Layout className={'flex flex-col justify-center items-center w-full pt-6 py-4 px-4'}>
          <Space direction="vertical" size={"small"} className="w-full">

            <Button
              className="w-full py-4"
              color="default"
              onClick={() => toggleAddTrans()}
              key={"addTranscription"}
            >
              <FileAddOutlined />
              Добавить расшифровку
            </Button>

            <Button
              className="w-full py-4"
              color="default"
              onClick={() => toggleAddFolder()}
              key={"addFolder"}
            >
              <FolderAddOutlined />
              Добавить папку
            </Button>
            
          </Space>

          <Flex className="w-full h-full py-4">
            <FoldersTree />
          </Flex>

          <Layout style={{display: 'flex', flexDirection: 'column'}} className="relative w-full py-4 pt-0">
            <Layout
              ref={contextRef}
              className={lsb.contextMenu}
              style={{
                  display: isOpenContextMenu ? "flex" : "none",
                  border: '1px solid gray',
                  borderRadius: 8,
                  gap: 8
              }}
            >
              <Layout className={lsb.contextItem}
                onClick={() => {
                  navigate("/edit");
                }}
              >
                <Typography.Text>Редактировать профиль</Typography.Text>
              </Layout>
              <Layout style={{display: 'flex', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center'}} className={lsb.contextItem}>
                <Typography.Text>Темная тема: </Typography.Text>
                <Switch
                  value={appStore.THEME}
                  size="small"
                  onChange={() => {
                    appStore.toggleTheme();}}
                />
              </Layout>
              <Layout
              style={{
                display: 'flex',
                flexDirection: 'column'
              }}
              className={lsb.contextItem}
                onClick={() => {
                  UserService.logoutUser();
                  navigate("/login");
                }}
              >
                <Typography.Text>Выйти</Typography.Text>
              </Layout>
            </Layout>
            <Card
              onClick={() => {
                setIsOpenContextMenu(true)
              }}
              size="small"
            >
              <Flex className="flex items-center space-x-4">
                <Avatar icon={<UserOutlined />} size="default" />
                <Flex vertical className="overflow-hidden overflow-ellipsis max-w-[170px]">
                  <Typography.Text data-tooltip-target="" className="font-bold text-sm">
                    {user?.username}
                  </Typography.Text>
                  <Typography.Text className="text-xs">{user?.email}</Typography.Text>
                </Flex>
              </Flex>
            </Card>
          </Layout>
        </Layout>

        <Modal
          title="Создание расшифровки"
          open={isShowingAddTrans}
          onCancel={toggleAddTrans}
          footer={false}
        >
          <CreateTranscription />
        </Modal>

        <Modal
          title="Создание папки"
          open={isShowingAddFolder}
          onCancel={toggleAddFolder}
          footer={false}
        >

          <Form form={directoryCreationForm} onFinish={handleCreateDirectory}>
            <FormItem name='title'>
              <Input placeholder="Название папки" className="my-2" />
            </FormItem>
            <FormItem>
              <Button className="w-full" type="primary" htmlType="submit">
                Создать
              </Button>
            </FormItem>
          </Form>
        </Modal>

      </Layout>
    </ConfigProvider>
  );
})
