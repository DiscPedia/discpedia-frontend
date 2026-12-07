import BackButton from "../common/BackButton";

interface Props {
  title: string;
  onBack: () => void;
}

const AddCollectionHeader = ({ title, onBack }: Props) => {
  return (
    <header className="flex items-center gap-3 px-4 pt-4">
      <BackButton onClick={onBack} />
      <h1 className="text-base font-semibold text-gray-900 flex-1 text-center">
        {title}
      </h1>
      <div className="w-9" />
    </header>
  );
};

export default AddCollectionHeader;
