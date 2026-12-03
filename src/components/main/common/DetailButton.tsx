import { EyeIcon } from "@/icons";
import ActionButton from "./ActionButton";

export default function DetailButton({ onClick }: { onClick: () => void }) {
  return (
    <ActionButton
      tone="info"
      className="table-detail-button"
      icon={<EyeIcon focusable="false" />}
      onClick={onClick}
    >
      Detail
    </ActionButton>
  );
}
