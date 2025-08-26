import { Layout } from "antd";
import { RightSidebar } from "../components/WorkspacePage/RightSidebar/RightSidebar";
import { LeftSidebar } from "../components/WorkspacePage/LeftSidebar/LeftSidebar";
import { observer } from "mobx-react-lite";
import { TranscriptionsList } from "../components/WorkspacePage/TranscriptionsWorkspace/TranscriptionsWorkspace";
import { useAppStore } from "../utils/contexts/AppStoreProvider";

export const Workspace = observer(() => {

  const { user } = useAppStore();

  return (
      <Layout style={{display: 'flex', flexDirection: 'row', height: '100%', width: '100%', justifyContent: 'space-between', flexGrow: '1'}}>
        <LeftSidebar
          authUser={user}
        />
        <Layout className="w-full">
          <TranscriptionsList/>
        </Layout>
        <RightSidebar />
      </Layout>
  );
})
