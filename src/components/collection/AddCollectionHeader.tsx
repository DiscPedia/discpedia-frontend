import PageHeader from "../common/PageHeader";

interface Props {
  title: string;
  onBack: () => void;
}

const AddCollectionHeader = ({ title, onBack }: Props) => {
  return <PageHeader title={title} onBack={onBack} />;
};

export default AddCollectionHeader;
