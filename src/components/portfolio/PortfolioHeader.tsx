import PageHeader from "../common/PageHeader";

type PortfolioHeaderProps = {
  onBack: () => void;
};

const PortfolioHeader = ({ onBack }: PortfolioHeaderProps) => {
  return (
    <PageHeader
      title="포트폴리오 리포트"
      onBack={onBack}
      backLabel="마이페이지로 돌아가기"
    />
  );
};

export default PortfolioHeader;
