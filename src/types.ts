export interface Teacher {
  id: string;
  name: string;
  sanskritName?: string;
  role: string;
  location: string;
  avatar: string;
  quote: string;
  sutraDescription: string;
  teachingCore: string;
  gameplayRole: string;
}

export interface DialogueNode {
  id: string;
  text: string;
  options: {
    text: string;
    nextNodeId: string;
    effects?: {
      wisdom?: number;
      compassion?: number;
      practice?: number;
    };
    feedback?: string;
  }[];
}

export interface LevelConfig {
  id: string;
  title: string;
  subtitle: string;
  teacherId: string;
  teacherName: string;
  bgGradient: string;
  illustration: string;
  description: string;
  questInstruction: string;
}

export interface GameState {
  wisdom: number;
  compassion: number;
  practice: number;
  currentLevelId: string;
  completedLevels: string[];
  historyLog: string[];
}
