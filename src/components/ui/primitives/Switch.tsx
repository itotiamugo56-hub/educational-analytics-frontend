import { FC } from "react";
import clsx from "clsx";

export interface SwitchProps {
  label: string;
  labelPosition: string
  name?: string;
  checked: boolean;
  description: string
  onChange: (v: boolean) => void;
}

export const Switch: FC<SwitchProps> = ({ checked, onChange }) => {
  return (
    <button
      onClick={() => onChange(!checked)}
      className={clsx(
        "relative inline-flex h-6 w-11 items-center rounded-full transition",
        checked ? "bg-blue-600" : "bg-gray-300"
      )}
    >
      <span
        className={clsx(
          "inline-block h-4 w-4 transform rounded-full bg-white transition",
          checked ? "translate-x-6" : "translate-x-1"
        )}
      />
    </button>
  );
};
