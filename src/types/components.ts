import { Ionicons } from "@expo/vector-icons";

type IoniconsName = React.ComponentProps<typeof Ionicons>["name"];

export interface CardSettingProps {
  title: string;
  description: string;
  icon: IoniconsName;
  onPress: () => void;
  isBorderBottom?: boolean;
}

interface LanguageData {
  name: string;
  flag: string;
  code?: string;
}

export interface LanguageSelectorProps {
  openLanguageModal: () => void;
  targetData: LanguageData | null | undefined;
}