import PageHeader, { HeaderAction } from "../common/PageHeader";
type AiChatHeaderProps = {
  isSending: boolean;
  onBack: () => void;
  onNewChat: () => void;
  onOpenList: () => void;
};

const AiChatHeader = ({
  isSending,
  onBack,
  onNewChat,
  onOpenList,
}: AiChatHeaderProps) => {
  return (
    <PageHeader
      title="AI에게 물어보기"
      onBack={onBack}
      right={
        <>
          <HeaderAction onClick={onOpenList} disabled={isSending}>
            목록
          </HeaderAction>
          <HeaderAction onClick={onNewChat} disabled={isSending} tone="primary">
            새 대화
          </HeaderAction>
        </>
      }
    />
  );
};

export default AiChatHeader;
