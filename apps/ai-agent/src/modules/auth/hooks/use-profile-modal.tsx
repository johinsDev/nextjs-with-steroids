import { parseAsStringEnum, useQueryState } from "nuqs";

const tabs = ["profile", "security"];

export function useProfileModal() {
  const [tab, setTab] = useQueryState("profile", parseAsStringEnum(tabs));

  return {
    tab,
    setTab,
    isOpen: tabs.includes(tab ?? ""),
    setIsOpen: (isOpen: boolean) => {
      if (isOpen) {
        setTab("profile");
      }

      if (!isOpen) {
        setTab(null);
      }
    },
  };
}
