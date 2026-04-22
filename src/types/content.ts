import { Ionicons } from "@expo/vector-icons";

export interface QuizData {
  options: string[];
  correct_index: number;
}

export interface ContentItem {
  id: string | number;
  title: string;
  subtitle: string;
  content: string;
  icon: React.ComponentProps<typeof Ionicons>["name"];
  color: string;
  category: string;
  image_url?: string | null;
  quiz_data?: QuizData;
  [key: string]: any; 
}