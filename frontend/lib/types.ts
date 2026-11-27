export type ColorKey = "indigo" | "sky" | "violet" | "emerald" | "rose" | "amber";

export type User = {
  id: string;
  name: string;
  email: string;
  avatar: string;
  goalMinutes: number;
  joinedAt: string;
  streak: number;
  level: number;
  title: string;
  xp: number;
  currentLevelXp: number;
  nextLevelXp: number;
  progress: number;
};

export type CourseSummary = {
  id: string;
  title: string;
  subtitle: string;
  category: string;
  level: string;
  emoji: string;
  color: ColorKey;
  instructor: { name: string; role: string };
  hours: number;
  rating: number;
  students: number;
  tags: string[];
  lessonCount: number;
  minutes: number;
  enrolled?: boolean;
  done?: number;
  percent?: number;
};

export type LessonOutline = {
  id: string;
  title: string;
  minutes: number;
  questions: number;
  done: boolean;
  bestCorrect: number;
};

export type CourseDetail = CourseSummary & {
  description: string;
  outcomes: string[];
  lessons: LessonOutline[];
  nextLessonId: string;
  certificateCode: string | null;
};

export type Block =
  | { type: "p" | "tip" | "warn"; text: string }
  | { type: "code"; lang: string; text: string }
  | { type: "list"; items: string[] };

export type LessonPayload = {
  course: { id: string; title: string; emoji: string; color: ColorKey };
  lesson: {
    id: string;
    title: string;
    minutes: number;
    content: Block[];
    quiz: { q: string; options: string[] }[];
  };
  index: number;
  total: number;
  prev: { id: string; title: string } | null;
  next: { id: string; title: string } | null;
  progress: { done: boolean; bestCorrect: number };
  outline: { id: string; title: string; done: boolean }[];
};

export type BadgeTier = "common" | "rare" | "epic";

export type Badge = {
  id: string;
  icon: "rocket" | "gem" | "flame" | "brain" | "target" | "zap" | "trophy" | "star";
  tier: BadgeTier;
  title: string;
  desc: string;
  target: number;
  current: number;
  reward: number;
  earned: boolean;
  earnedAt: string | null;
  action: { label: string; href: string };
};

export type SubmitResult = {
  results: { correct: boolean; answer: number; explain: string }[];
  correct: number;
  total: number;
  passed: boolean;
  xpEarned: number;
  firstCompletion: boolean;
  courseCompleted: boolean;
  levelUp: boolean;
  newBadges: Badge[];
  certificateCode: string | null;
  nextLessonId: string | null;
  user: User;
};

export type DayStat = { date: string; label: string; xp: number; minutes: number; lessons: number };

export type DashboardData = {
  user: User;
  stats: {
    lessonsDone: number;
    correct: number;
    perfect: number;
    coursesCompleted: number;
    streak: number;
    focusMinutes: number;
    xp: number;
    weeklyXp: number;
    coursesEnrolled: number;
    rank: number;
    totalLearners: number;
  };
  today: { xp: number; minutes: number; lessons: number; goalMinutes: number };
  week: DayStat[];
  heatmap: { date: string; xp: number; level: number }[];
  continueLearning: {
    courseId: string;
    title: string;
    emoji: string;
    color: ColorKey;
    lessonId: string;
    lessonTitle: string;
    minutes: number;
    done: number;
    total: number;
    percent: number;
  }[];
  recommended: (CourseSummary & { lessonCount: number })[];
  badges: Badge[];
  newBadges: Badge[];
  practice: {
    reviewDue: number;
    reviewTotal: number;
    dailyDone: boolean;
    dailyResult: { correct: number; total: number; xp: number } | null;
    dailyStreak: number;
  };
  certificates: number;
};

export type PracticeQuestion = {
  key: string;
  q: string;
  options: string[];
  courseId: string;
  courseTitle: string;
  lessonId: string;
  lessonTitle: string;
  color: ColorKey;
};

export type PracticeState = {
  review: {
    due: number;
    total: number;
    mastered: number;
    cards: (PracticeQuestion & { box: number })[];
    boxes: number[];
  };
  daily: {
    date: string;
    questions: PracticeQuestion[];
    done: boolean;
    result: { correct: number; total: number; xp: number; answers: number[] } | null;
    streak: number;
    reward: { perCorrect: number; perfectBonus: number };
  };
};

export type Certificate = {
  code: string;
  issuedAt: string;
  score: number;
  name: string;
  courseId: string;
  courseTitle: string;
  category: string;
  level: string;
  lessons: number;
  hours: number;
  instructor: { name: string; role: string };
  color: ColorKey;
};

export type MediaType = "image" | "video" | "audio" | "document";

export type MediaItem = {
  id: string;
  title: string;
  description: string;
  type: MediaType;
  mime: string;
  size: number;
  filename: string;
  courseId: string | null;
  courseTitle: string | null;
  color: ColorKey | null;
  lessonId: string | null;
  lessonTitle: string | null;
  uploader: { id: string | null; name: string };
  official: boolean;
  mine: boolean;
  views: number;
  width: number | null;
  height: number | null;
  duration: number | null;
  createdAt: string;
  url: string;
};

export type MediaList = { items: MediaItem[]; counts: Record<MediaType, number>; total: number };

export type SearchResult = {
  type: "course" | "lesson" | "media";
  mediaType?: MediaType;
  id: string;
  title: string;
  subtitle: string;
  href: string;
  color: ColorKey;
  snippet: string | null;
};

export type LeaderRow = {
  id: string;
  name: string;
  avatar: string;
  xp: number;
  level: number;
  streak: number;
  rank: number;
};

export type TutorSource = {
  courseId: string;
  lessonId: string;
  title: string;
  courseTitle: string;
  emoji: string;
};

export type TutorQuiz = {
  question: string;
  options: string[];
  answer: number;
  explain: string;
};

export type TutorMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
  sources?: TutorSource[];
  quiz?: TutorQuiz;
  suggestions?: string[];
  provider?: "claude" | "local";
};
