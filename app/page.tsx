"use client";

import { useState, useRef, useEffect, useCallback, useMemo } from "react";
import Link from "next/link";

type Skill = { name: string; level: string };

type Member = {
  id: number;
  name: string;
  age: number;
  location: string;
  state: string;
  initials: string;
  color: string;
  headline: string;
  bio: string;
  availability: string[];
  online: boolean;
  rating: number;
  canTeach: Skill[];
  wantsToLearn: Skill[];
  interests: string[];
  matchPercent: number;
  matchReasons: string[];
  youCanTeach: string[];
};

const members: Member[] = [
  {
    id: 1,
    name: "Aditi Sharma",
    age: 24,
    location: "Bengaluru",
    state: "Karnataka",
    initials: "AS",
    color: "from-[#e8dcf5] to-[#d9c9ed]",
    headline: "Product designer at a fintech startup.",
    bio: "I can make your side project look like a real product.",
    availability: ["Weekends", "Online"],
    online: true,
    rating: 4.9,
    canTeach: [
      { name: "UI/UX Design", level: "Advanced" },
      { name: "Figma Prototyping", level: "Expert" },
    ],
    wantsToLearn: [
      { name: "Python", level: "Beginner" },
      { name: "Data Analysis", level: "Beginner" },
    ],
    interests: ["Design systems", "Sketching", "Coffee"],
    matchPercent: 100,
    matchReasons: [
      "You can teach Python, which Aditi wants to learn.",
      "Aditi can teach UI/UX Design, which you want to learn.",
      "You are both advanced in what you would teach.",
      "You both prefer weekend online sessions.",
      "You both speak English.",
      "You are both in Bengaluru.",
    ],
    youCanTeach: ["Python", "React"],
  },
  {
    id: 2,
    name: "Sofia Martinez",
    age: 28,
    location: "Mumbai",
    state: "Maharashtra",
    initials: "SM",
    color: "from-[#f3e4dc] to-[#ead3c8]",
    headline: "Spanish teacher from Madrid, living in Mumbai.",
    bio: "Curious about automating my lesson planning.",
    availability: ["Weekdays", "Evenings"],
    online: true,
    rating: 4.7,
    canTeach: [
      { name: "Spanish", level: "Expert" },
      { name: "Salsa", level: "Intermediate" },
    ],
    wantsToLearn: [
      { name: "Python", level: "Beginner" },
      { name: "Web Development", level: "Beginner" },
    ],
    interests: ["Languages", "Dance", "Street food"],
    matchPercent: 96,
    matchReasons: [
      "You can teach Python, which Sofia wants to learn.",
      "Sofia can teach Spanish, which you want to learn.",
      "You are both highly experienced in your field.",
      "You both prefer evening online sessions.",
      "You both speak English.",
    ],
    youCanTeach: ["Python", "React"],
  },
  {
    id: 3,
    name: "Rahul Mehta",
    age: 26,
    location: "Delhi",
    state: "Delhi",
    initials: "RM",
    color: "from-[#e4eadb] to-[#d1ddc6]",
    headline: "Developer who enjoys helping people grow.",
    bio: "Happy to help you get started with Python and build practical projects.",
    availability: ["Evenings", "Online"],
    online: false,
    rating: 4.6,
    canTeach: [
      { name: "Python", level: "Advanced" },
      { name: "JavaScript", level: "Advanced" },
      { name: "Web Development", level: "Expert" },
    ],
    wantsToLearn: [
      { name: "Public Speaking", level: "Beginner" },
      { name: "Presentation Skills", level: "Beginner" },
    ],
    interests: ["Technology", "Startups", "Gaming"],
    matchPercent: 88,
    matchReasons: [
      "Rahul can teach Python, which you want to learn.",
      "You can teach Public Speaking, which Rahul wants to learn.",
      "You both prefer online sessions.",
      "You both speak English.",
    ],
    youCanTeach: ["Public Speaking", "Content Writing"],
  },
];

// --- Matching preference reference data -------------------------------------

type Preferences = {
  skillCategory: string;
  location: string;
  proficiency: string;
  availability: string;
  otherTime: string;
  format: string;
  minCompatibility: number;
};

const DEFAULT_PREFERENCES: Preferences = {
  skillCategory: "Any",
  location: "Any",
  proficiency: "Any",
  availability: "Any",
  otherTime: "",
  format: "Any",
  minCompatibility: 0,
};

// Which category each teachable skill belongs to.
const SKILL_CATEGORIES: Record<string, string> = {
  "UI/UX Design": "Design",
  "Figma Prototyping": "Design",
  Figma: "Design",
  Python: "Tech",
  JavaScript: "Tech",
  "Web Development": "Tech",
  "Node.js": "Tech",
  SQL: "Tech",
  "Power BI": "Tech",
  "Data Analysis": "Tech",
  Statistics: "Tech",
  Spanish: "Language",
  Salsa: "Lifestyle",
  "Public Speaking": "Business",
  "Presentation Skills": "Business",
  "Content Writing": "Business",
  Storytelling: "Business",
  Excel: "Business",
  Photography: "Lifestyle",
  "Video Editing": "Lifestyle",
};

const SKILL_CATEGORY_OPTIONS = [
  "Any",
  "Tech",
  "Design",
  "Language",
  "Music",
  "Business",
  "Lifestyle",
];

const PROFICIENCY_OPTIONS = [
  "Any",
  "Beginner",
  "Intermediate",
  "Advanced",
  "Expert",
];

const AVAILABILITY_OPTIONS = ["Any", "Weekdays", "Weekends", "Other"];

const FORMAT_OPTIONS = ["Any", "Online", "In person"];

const INDIAN_STATES = [
  "Andhra Pradesh",
  "Arunachal Pradesh",
  "Assam",
  "Bihar",
  "Chhattisgarh",
  "Goa",
  "Gujarat",
  "Haryana",
  "Himachal Pradesh",
  "Jharkhand",
  "Karnataka",
  "Kerala",
  "Madhya Pradesh",
  "Maharashtra",
  "Manipur",
  "Meghalaya",
  "Mizoram",
  "Nagaland",
  "Odisha",
  "Punjab",
  "Rajasthan",
  "Sikkim",
  "Tamil Nadu",
  "Telangana",
  "Tripura",
  "Uttar Pradesh",
  "Uttarakhand",
  "West Bengal",
];

const INDIAN_UNION_TERRITORIES = [
  "Andaman and Nicobar Islands",
  "Chandigarh",
  "Dadra and Nagar Haveli and Daman and Diu",
  "Delhi",
  "Jammu and Kashmir",
  "Ladakh",
  "Lakshadweep",
  "Puducherry",
];

// Does a member satisfy every active filter?
function matchesPreferences(member: Member, prefs: Preferences) {
  if (prefs.skillCategory !== "Any") {
    const inCategory = member.canTeach.some(
      (s) => SKILL_CATEGORIES[s.name] === prefs.skillCategory
    );
    if (!inCategory) return false;
  }

  if (prefs.location !== "Any" && member.state !== prefs.location) {
    return false;
  }

  if (prefs.proficiency !== "Any") {
    const level = prefs.proficiency.toLowerCase();
    const teachesAtLevel = member.canTeach.some(
      (s) => s.level.toLowerCase() === level
    );
    if (!teachesAtLevel) return false;
  }

  if (prefs.availability !== "Any") {
    if (prefs.availability === "Other") {
      const wanted = prefs.otherTime.trim().toLowerCase();
      if (!wanted) return false;
      const matchesTime = member.availability.some((a) =>
        a.toLowerCase().includes(wanted)
      );
      if (!matchesTime) return false;
    } else if (!member.availability.includes(prefs.availability)) {
      return false;
    }
  }

  if (prefs.format !== "Any" && !member.availability.includes(prefs.format)) {
    return false;
  }

  if (member.matchPercent < prefs.minCompatibility) return false;

  return true;
}

type Message = {
  id: number;
  text: string;
  sender: "me" | "them";
  timestamp: string;
};

type MatchRecord = {
  member: Member;
  matchedAt: string;
  isNew: boolean;
  activeExchange: boolean;
  youTeach: string;
  youLearn: string;
};

type Tab =
  | "Discover"
  | "Matches"
  | "Messages"
  | "Activity"
  | "Learn with AI"
  | "My profile";

type ActivityItem = {
  id: number;
  type: "conversation" | "match" | "like" | "certification" | "profile" | "ai";
  text: string;
  date: string;
  unread: boolean;
};

type Certification = {
  id: number;
  skill: string;
  title: string;
  issuer: string;
  fileName?: string;
};

type Account = {
  name: string;
  email: string;
  color: string;
};

type AuthMode = "signin" | "register";

type ProfileData = {
  name: string;
  email: string;
  age: number;
  location: string;
  bio: string;
  interests: string;
  availability: string[];
  teach: Skill[];
  learn: Skill[];
};

type SkillGap = {
  area: string;
  youLevel: number;
  neededLevel: number;
  priority: "High" | "Medium" | "Low";
  status: "Missing" | "Weak" | "Strong";
  note: string;
};

type SkillGapResult = {
  goal: string;
  summary: string;
  estimatedWeeks: number;
  hoursPerWeek: string;
  gaps: SkillGap[];
  learningOrder: string[];
  milestones: { title: string; weeks: number; description: string }[];
};

type RoadmapResult = {
  goal: string;
  summary: string;
  totalWeeks: number;
  phases: {
    title: string;
    weeks: number;
    focus: string;
    outcomes: string[];
    resources: string[];
  }[];
};

type AssessmentResult = {
  skill: string;
  level: string;
  passingScore: number;
  questions: {
    question: string;
    options: string[];
    answerIndex: number;
    explanation: string;
  }[];
};

type AiChatMessage = {
  id: number;
  role: "user" | "model";
  text: string;
};

type LearnTool = "Skill gap" | "Roadmap" | "Assessment" | "Assistant";

const DISCOVER_START = 0;

// --- Session + cloud state persistence --------------------------------------
// The session lives in localStorage so a refresh keeps the member signed in,
// and their working state is mirrored to Supabase so it survives reloads and
// stays tied to the account rather than the browser tab.
const SESSION_STORAGE_KEY = "skillswap.session";

type PersistedState = {
  profile: ProfileData | null;
  matches: MatchRecord[] | null;
  conversations: Record<number, Message[]> | null;
  activity: ActivityItem[] | null;
};

function readStoredAccount(): Account | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<Account>;
    if (
      parsed &&
      typeof parsed.name === "string" &&
      typeof parsed.email === "string"
    ) {
      return {
        name: parsed.name,
        email: parsed.email,
        color: typeof parsed.color === "string" ? parsed.color : "",
      };
    }
  } catch {
    // ignore malformed session data
  }
  return null;
}

function writeStoredAccount(account: Account | null) {
  if (typeof window === "undefined") return;
  try {
    if (account) {
      window.localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(account));
    } else {
      window.localStorage.removeItem(SESSION_STORAGE_KEY);
    }
  } catch {
    // ignore storage failures (private mode, quota, etc.)
  }
}

const profileTeach: Skill[] = [
  { name: "Python", level: "Advanced" },
  { name: "React", level: "Intermediate" },
];

const profileLearn: Skill[] = [
  { name: "UI/UX Design", level: "Beginner" },
  { name: "Spanish", level: "Beginner" },
  { name: "Guitar", level: "Beginner" },
];

const PROFILE_AVAILABILITY_OPTIONS = [
  "Weekends",
  "Weekdays",
  "Mornings",
  "Evenings",
  "Online",
  "In person",
];

function availabilityIcon(label: string) {
  return label === "Online" || label === "In person" ? "globe" : "clock";
}

const DEFAULT_PROFILE: ProfileData = {
  name: "AS",
  email: "guest@skillswap.app",
  age: 26,
  location: "Bengaluru",
  bio: "Backend developer who loves explaining code in plain words. Trying to get better at design and finally learn the guitar.",
  interests: "Side projects, Indie music, Travel",
  availability: ["Weekends", "Evenings", "Online"],
  teach: profileTeach,
  learn: profileLearn,
};

const LEARN_TOOLS: LearnTool[] = [
  "Skill gap",
  "Roadmap",
  "Assessment",
  "Assistant",
];

const LEVEL_OPTIONS = ["Beginner", "Intermediate", "Advanced", "Expert"];

function initialsFrom(name: string) {
  return (
    name
      .trim()
      .split(/\s+/)
      .map((word) => word[0])
      .slice(0, 2)
      .join("")
      .toUpperCase() || "You"
  );
}

function levelWord(value: number) {
  if (value <= 0) return "Not yet";
  if (value < 30) return "Beginner";
  if (value < 60) return "Intermediate";
  if (value < 85) return "Advanced";
  return "Expert";
}

function ClockIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-4 w-4"
    >
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </svg>
  );
}

function GlobeIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-4 w-4"
    >
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3c2.6 2.8 2.6 15.2 0 18M12 3c-2.6 2.8-2.6 15.2 0 18" />
    </svg>
  );
}

function VerifiedBadge() {
  return (
    <span
      className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-[#c7b6e4] text-[#8d75bb]"
      title="Certified"
      aria-label="Certified"
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="h-3 w-3"
      >
        <path d="M5 13l4 4L19 7" />
      </svg>
    </span>
  );
}

function ActivityIcon({ type }: { type: ActivityItem["type"] }) {
  const common = {
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.6,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    className: "h-6 w-6",
  };
  if (type === "conversation") {
    return (
      <svg {...common}>
        <path d="M20 12a7.5 7.5 0 0 1-10.9 6.7L4.5 20l1.3-4.5A7.5 7.5 0 1 1 20 12Z" />
      </svg>
    );
  }
  if (type === "match") {
    return (
      <svg {...common}>
        <path d="M4 13l3.5-3.5 3 1.5 3-2L18 11l2-1.5" />
        <path d="M8.5 15.5l-1.5 1.5M12.5 16.5l-2 2M16.5 15.5l-1.5 1.5" />
      </svg>
    );
  }
  if (type === "certification") {
    return (
      <svg {...common}>
        <path d="M7 3h10v9.5a5 5 0 0 1-10 0V3Z" />
        <path d="M10 21l2-1.6L14 21v-3.8" />
        <path d="M9.5 8.5l1.8 1.8L15 6.6" />
      </svg>
    );
  }
  if (type === "profile") {
    return (
      <svg {...common}>
        <circle cx="12" cy="8" r="3.5" />
        <path d="M5.5 19.5a6.5 6.5 0 0 1 13 0" />
      </svg>
    );
  }
  if (type === "ai") {
    return (
      <svg {...common}>
        <path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3Z" />
        <path d="M18.5 15.5l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8.8-2Z" />
      </svg>
    );
  }
  return (
    <svg {...common}>
      <path d="M12 20s-7-4.3-7-9.3A4.1 4.1 0 0 1 12 7.5a4.1 4.1 0 0 1 7 3.2C19 15.7 12 20 12 20Z" />
    </svg>
  );
}

function SparkIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M12 2.5l2.2 5.8 5.8 2.2-5.8 2.2L12 18.5l-2.2-5.8L4 10.5l5.8-2.2L12 2.5Z" />
    </svg>
  );
}

function AuthModal({
  initialMode,
  onClose,
  onSuccess,
}: {
  initialMode: AuthMode;
  onClose: () => void;
  onSuccess: (account: Account) => void;
}) {
  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const isRegister = mode === "register";
  const canSubmit =
    !busy &&
    email.trim().length > 0 &&
    password.length > 0 &&
    (!isRegister || name.trim().length > 0);

  const submit = async () => {
    if (!canSubmit) return;
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/skillswap/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: isRegister ? "register" : "login",
          name: name.trim(),
          email: email.trim(),
          password,
        }),
      });
      const data = (await res.json()) as { user?: Account; error?: string };
      if (!res.ok || !data.user) {
        setError(data.error ?? "Something went wrong. Please try again.");
        return;
      }
      onSuccess(data.user);
    } catch {
      setError("Couldn't reach the server. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  const switchMode = () => {
    setMode(isRegister ? "signin" : "register");
    setError(null);
  };

  const inputClass =
    "w-full rounded-xl border border-[#dadce0] px-4 py-2.5 text-sm outline-none focus:border-[#8d75bb]";

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md overflow-hidden rounded-3xl bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="border-b border-[#e9e5ed] px-7 py-5">
          <h2 className="text-xl font-medium text-[#1f1f1f]">
            {isRegister ? "Create your account" : "Welcome back"}
          </h2>
          <p className="mt-1 text-sm text-[#5f6368]">
            {isRegister
              ? "Register with your name, email and password."
              : "Sign in with the credentials you registered."}
          </p>
        </div>

        <form
          className="px-7 py-6"
          onSubmit={(e) => {
            e.preventDefault();
            void submit();
          }}
        >
          {isRegister && (
            <div className="mb-4">
              <label className="mb-1.5 block text-sm text-[#5f6368]">
                Full name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Priya Nair"
                autoComplete="name"
                className={inputClass}
              />
            </div>
          )}
          <div className="mb-4">
            <label className="mb-1.5 block text-sm text-[#5f6368]">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              autoComplete="email"
              className={inputClass}
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm text-[#5f6368]">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 6 characters"
              autoComplete={isRegister ? "new-password" : "current-password"}
              className={inputClass}
            />
          </div>

          {error && (
            <p className="mt-4 rounded-xl bg-[#fce8e6] px-4 py-2.5 text-sm text-[#c5221f]">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={!canSubmit}
            className="mt-6 w-full rounded-full bg-[#1c1a16] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-[#33302a] disabled:opacity-40"
          >
            {busy ? "Please wait…" : isRegister ? "Create account" : "Sign in"}
          </button>
        </form>

        <div className="flex items-center justify-between gap-3 border-t border-[#e9e5ed] px-7 py-4">
          <button
            type="button"
            onClick={switchMode}
            className="text-xs font-medium text-[#8d75bb] hover:underline"
          >
            {isRegister
              ? "Already have an account? Sign in"
              : "New here? Create an account"}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="text-xs font-medium text-[#5f6368] hover:underline"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}

function SkillChip({
  skill,
  tone,
  verified,
}: {
  skill: Skill;
  tone: "purple" | "sand";
  verified?: boolean;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-sm ${
        tone === "purple"
          ? "border-[#e5dcf0] bg-white text-[#3a3347]"
          : "border-[#eee3d5] bg-white text-[#5a4d3f]"
      }`}
    >
      {skill.name}
      <span
        className={`text-xs ${
          tone === "purple" ? "text-[#9b83c9]" : "text-[#b8966f]"
        }`}
      >
        {skill.level}
      </span>
      {verified && <VerifiedBadge />}
    </span>
  );
}

function PreferenceSelect({
  label,
  value,
  onChange,
  children,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="mb-1.5 block text-sm text-[#77736d]">{label}</label>
      <div className="relative">
        <select
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full appearance-none rounded-xl border border-[#e9e5dd] bg-white px-4 py-2.5 text-sm text-[#3a3347] outline-none focus:border-[#9b83c9]"
        >
          {children}
        </select>
        <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#99948b]">
          ⌄
        </span>
      </div>
    </div>
  );
}

export default function SkillSwapPage() {
  const [activeTab, setActiveTab] = useState<Tab>("Discover");

  // Auth + editable profile
  const [account, setAccount] = useState<Account | null>(null);
  const [sessionReady, setSessionReady] = useState(false);
  const [stateLoaded, setStateLoaded] = useState(false);
  const [signInOpen, setSignInOpen] = useState(false);
  const [authMode, setAuthMode] = useState<AuthMode>("signin");
  const [profile, setProfile] = useState<ProfileData>(DEFAULT_PROFILE);
  const [profileEditing, setProfileEditing] = useState(false);
  const [profileDraft, setProfileDraft] = useState<ProfileData>(DEFAULT_PROFILE);

  // Learn with AI
  const [learnTool, setLearnTool] = useState<LearnTool>("Skill gap");
  const [gapGoal, setGapGoal] = useState("");
  const [gapSkills, setGapSkills] = useState<Skill[]>([
    { name: "", level: "Beginner" },
  ]);
  const [skillGap, setSkillGap] = useState<SkillGapResult | null>(null);
  const [gapLoading, setGapLoading] = useState(false);
  const [gapError, setGapError] = useState("");

  const [roadmapGoal, setRoadmapGoal] = useState("");
  const [roadmapSkills, setRoadmapSkills] = useState<Skill[]>([
    { name: "", level: "Beginner" },
  ]);
  const [roadmap, setRoadmap] = useState<RoadmapResult | null>(null);
  const [roadmapLoading, setRoadmapLoading] = useState(false);
  const [roadmapError, setRoadmapError] = useState("");

  const [assessSkill, setAssessSkill] = useState("");
  const [assessLevel, setAssessLevel] = useState("Beginner");
  const [assessment, setAssessment] = useState<AssessmentResult | null>(null);
  const [assessAnswers, setAssessAnswers] = useState<Record<number, number>>({});
  const [assessGraded, setAssessGraded] = useState(false);
  const [assessLoading, setAssessLoading] = useState(false);
  const [assessError, setAssessError] = useState("");

  const [assistantMessages, setAssistantMessages] = useState<AiChatMessage[]>([]);
  const [assistantInput, setAssistantInput] = useState("");
  const [assistantLoading, setAssistantLoading] = useState(false);
  const [assistantError, setAssistantError] = useState("");
  const assistantIdRef = useRef(1);
  const [index, setIndex] = useState(DISCOVER_START);
  const [dragX, setDragX] = useState(0);
  const [dragY, setDragY] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [leaving, setLeaving] = useState<null | "left" | "right">(null);
  const [history, setHistory] = useState<number[]>([]);
  const [matchedMember, setMatchedMember] = useState<Member | null>(null);
  const [preferences, setPreferences] = useState<Preferences>(
    DEFAULT_PREFERENCES
  );
  const [draftPreferences, setDraftPreferences] = useState<Preferences>(
    DEFAULT_PREFERENCES
  );

  // Live matches & messaging state — this is a member's real data, populated as
  // they swipe and chat, then persisted to Supabase per account.
  const [matches, setMatches] = useState<MatchRecord[]>([]);
  const matchesRef = useRef(matches);
  const [conversations, setConversations] = useState<Record<number, Message[]>>({});
  const [activeChat, setActiveChat] = useState<number | null>(members[0].id);
  const [matchFilter, setMatchFilter] = useState<"all" | "new" | "active">("all");
  const [messageInput, setMessageInput] = useState("");
  const [swapRequestOpen, setSwapRequestOpen] = useState<Record<number, boolean>>({});
  const [swapTeach, setSwapTeach] = useState<string>("");
  const [swapLearn, setSwapLearn] = useState<string>("");
  const [sendingMsg, setSendingMsg] = useState(false);
  const [swapSent, setSwapSent] = useState<Record<number, boolean>>({});

  // Live activity feed — a member's real activity, prepended to as they interact.
  const [activity, setActivity] = useState<ActivityItem[]>([]);
  const [likesSent, setLikesSent] = useState(0);

  // Verification via uploaded certificates — a member starts with none and only
  // earns a verification badge once they upload a certificate.
  const [certifications, setCertifications] = useState<Certification[]>([]);
  const [certFormOpen, setCertFormOpen] = useState(false);
  const [certSkill, setCertSkill] = useState(profileTeach[0].name);
  const [certTitle, setCertTitle] = useState("");
  const [certIssuer, setCertIssuer] = useState("");
  const [certFile, setCertFile] = useState<File | null>(null);
  const [certError, setCertError] = useState("");

  const messageIdRef = useRef(1);
  const activityIdRef = useRef(1);
  const certIdRef = useRef(1);

  // Keep the latest matches available to the swipe handler
  useEffect(() => {
    matchesRef.current = matches;
  }, [matches]);

  const pushActivity = useCallback(
    (type: ActivityItem["type"], text: string) => {
      setActivity((prev) => [
        {
          id: activityIdRef.current++,
          type,
          text,
          date: new Date().toLocaleDateString("en-GB", {
            day: "numeric",
            month: "short",
            year: "numeric",
          }),
          unread: true,
        },
        ...prev,
      ]);
    },
    []
  );

  // Restore a saved session once on mount so a refresh keeps the member signed
  // in instead of dropping them back to the sign-in screen.
  useEffect(() => {
    const stored = readStoredAccount();
    if (stored) {
      setAccount(stored);
      setProfile((prev) => ({ ...prev, name: stored.name, email: stored.email }));
    }
    setSessionReady(true);
  }, []);

  // Load this member's saved state from Supabase whenever the account changes.
  useEffect(() => {
    if (!account) {
      setStateLoaded(false);
      return;
    }
    let cancelled = false;
    setStateLoaded(false);
    (async () => {
      try {
        const res = await fetch(
          `/api/skillswap/state?email=${encodeURIComponent(account.email)}`
        );
        if (!res.ok) return;
        const data = (await res.json()) as { state?: PersistedState };
        if (cancelled || !data.state) return;
        const saved = data.state;
        if (saved.profile) setProfile(saved.profile);
        const restoredMatches = Array.isArray(saved.matches) ? saved.matches : [];
        const restoredConversations =
          saved.conversations && typeof saved.conversations === "object"
            ? saved.conversations
            : {};
        const restoredActivity = Array.isArray(saved.activity) ? saved.activity : [];
        setMatches(restoredMatches);
        setConversations(restoredConversations);
        setActivity(restoredActivity);
        // Keep the id counters ahead of anything we just restored.
        const maxActivityId = restoredActivity.reduce(
          (max, item) => Math.max(max, item.id),
          0
        );
        activityIdRef.current = maxActivityId + 1;
        const maxMessageId = Object.values(restoredConversations)
          .flat()
          .reduce((max, message) => Math.max(max, message.id), 0);
        messageIdRef.current = maxMessageId + 1;
      } catch {
        // Not reachable — keep whatever is already in memory.
      } finally {
        if (!cancelled) setStateLoaded(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [account]);

  // Mirror changes to Supabase (debounced) so state survives reloads and stays
  // attached to the account.
  useEffect(() => {
    if (!account || !stateLoaded) return;
    const handle = window.setTimeout(() => {
      void fetch("/api/skillswap/state", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: account.email,
          profile,
          matches,
          conversations,
          activity,
        }),
      }).catch(() => {});
    }, 500);
    return () => window.clearTimeout(handle);
  }, [account, stateLoaded, profile, matches, conversations, activity]);

  const startRef = useRef({ x: 0, y: 0 });
  const movedRef = useRef(false);

  // Discover deck = members that satisfy the matching preferences
  const discoverPool = useMemo(
    () => members.filter((member) => matchesPreferences(member, preferences)),
    [preferences]
  );

  // Live preview of the real partners that match the currently-selected
  // filters, ranked by matching rate (best fit first).
  const preferenceMatches = useMemo(
    () =>
      members
        .filter((member) => matchesPreferences(member, draftPreferences))
        .sort((a, b) => b.matchPercent - a.matchPercent),
    [draftPreferences]
  );

  const current = discoverPool[index];
  const next = discoverPool[index + 1];

  const resetDrag = useCallback(() => {
    setDragX(0);
    setDragY(0);
  }, []);

  // Restart the deck whenever the preferences change
  const prefsInitialized = useRef(false);
  useEffect(() => {
    if (!prefsInitialized.current) {
      prefsInitialized.current = true;
      return;
    }
    setIndex(0);
    setHistory([]);
    resetDrag();
  }, [preferences, resetDrag]);

  const advance = useCallback(
    (direction: "left" | "right") => {
      setLeaving(direction);
      const likedId = current.id;
      setHistory((h) => [...h, likedId]);

      window.setTimeout(() => {
        setIndex((i) => Math.min(i + 1, discoverPool.length));
        setLeaving(null);
        resetDrag();

        if (direction === "right") {
          const alreadyMatched = matchesRef.current.some(
            (m) => m.member.id === current.id
          );
          // Real-time match: add to matches if not already present
          setMatches((prev) => {
            if (prev.some((m) => m.member.id === current.id)) return prev;
            return [
              ...prev,
              {
                member: current,
                matchedAt: new Date().toLocaleDateString("en-GB", {
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                }),
                isNew: true,
                activeExchange: false,
                youTeach: current.youCanTeach[0] || "",
                youLearn: current.canTeach[0]?.name || "",
              },
            ];
          });
          if (!alreadyMatched) {
            setLikesSent((n) => n + 1);
            pushActivity(
              "match",
              `You have a new mutual match with ${current.name}.`
            );
          }
          setMatchedMember(current);
        }
      }, 320);
    },
    [current, resetDrag, pushActivity, discoverPool]
  );

  const onPointerDown = (e: React.PointerEvent) => {
    if (leaving || index >= discoverPool.length) return;
    setIsDragging(true);
    movedRef.current = false;
    startRef.current = { x: e.clientX, y: e.clientY };
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: React.PointerEvent) => {
    if (!isDragging) return;
    const dx = e.clientX - startRef.current.x;
    const dy = e.clientY - startRef.current.y;
    if (Math.abs(dx) > 2 || Math.abs(dy) > 2) movedRef.current = true;
    setDragX(dx);
    setDragY(dy);
  };

  const onPointerUp = () => {
    if (!isDragging) return;
    setIsDragging(false);
    const threshold = 110;
    if (dragX > threshold) {
      advance("right");
    } else if (dragX < -threshold) {
      advance("left");
    } else {
      resetDrag();
    }
  };

  const handlePass = () => {
    if (leaving || index >= discoverPool.length) return;
    setLeaving("left");
    setHistory((h) => [...h, current.id]);
    window.setTimeout(() => {
      setIndex((i) => Math.min(i + 1, discoverPool.length));
      setLeaving(null);
      resetDrag();
    }, 320);
  };

  const handleLike = () => {
    if (leaving || index >= discoverPool.length) return;
    advance("right");
  };

  const handleUndo = () => {
    if (history.length === 0) return;
    setHistory((h) => h.slice(0, -1));
    setIndex((i) => Math.max(i - 1, 0));
    resetDrag();
  };

  const resetDiscovery = () => {
    setIndex(DISCOVER_START);
    setHistory([]);
    resetDrag();
  };

  const markAllRead = () => {
    setActivity((prev) => prev.map((item) => ({ ...item, unread: false })));
  };

  const updatePreference = <K extends keyof Preferences>(
    key: K,
    value: Preferences[K]
  ) => setDraftPreferences((prev) => ({ ...prev, [key]: value }));

  const applyPreferences = () => setPreferences(draftPreferences);

  const prefsDirty =
    (Object.keys(draftPreferences) as (keyof Preferences)[]).some(
      (key) => draftPreferences[key] !== preferences[key]
    );

  const resetPreferences = () => {
    setPreferences(DEFAULT_PREFERENCES);
    setDraftPreferences(DEFAULT_PREFERENCES);
  };

  const addCertification = () => {
    if (!certSkill) {
      setCertError("Choose a skill to verify.");
      return;
    }
    if (!certFile) {
      setCertError("Upload a certificate file to verify this skill.");
      return;
    }
    const fallbackTitle = certFile.name.replace(/\.[^.]+$/, "");
    setCertifications((prev) => [
      ...prev,
      {
        id: certIdRef.current++,
        skill: certSkill,
        title: certTitle.trim() || fallbackTitle,
        issuer: certIssuer.trim() || "Self-published",
        fileName: certFile.name,
      },
    ]);
    setCertTitle("");
    setCertIssuer("");
    setCertFile(null);
    setCertError("");
    setCertFormOpen(false);
    pushActivity("certification", `${certSkill} skill verified by uploaded certificate.`);
  };

  // --- Auth (name + email + password) -------------------------------------
  const openAuth = (mode: AuthMode = "signin") => {
    setAuthMode(mode);
    setSignInOpen(true);
  };

  const signIn = (acc: Account) => {
    writeStoredAccount(acc);
    setAccount(acc);
    setProfile((prev) => ({ ...prev, name: acc.name, email: acc.email }));
    setSignInOpen(false);
  };

  const signOut = () => {
    writeStoredAccount(null);
    setAccount(null);
    setProfile(DEFAULT_PROFILE);
    setProfileEditing(false);
    setMatches([]);
    setConversations({});
    setActivity([]);
    setLikesSent(0);
    setSwapSent({});
    setSwapRequestOpen({});
    setMatchedMember(null);
    setActiveChat(members[0].id);
    setIndex(DISCOVER_START);
    setHistory([]);
    setActiveTab("Discover");
  };

  // --- Editable profile ----------------------------------------------------
  const startEditProfile = () => {
    setProfileDraft(profile);
    setProfileEditing(true);
  };

  const saveProfile = () => {
    setProfile(profileDraft);
    setProfileEditing(false);
    pushActivity("profile", "You updated your profile.");
  };

  const updateDraft = (patch: Partial<ProfileData>) =>
    setProfileDraft((prev) => ({ ...prev, ...patch }));

  const toggleDraftAvailability = (label: string) =>
    setProfileDraft((prev) => ({
      ...prev,
      availability: prev.availability.includes(label)
        ? prev.availability.filter((item) => item !== label)
        : [...prev.availability, label],
    }));

  const updateDraftSkill = (
    key: "teach" | "learn",
    indexToEdit: number,
    patch: Partial<Skill>
  ) =>
    setProfileDraft((prev) => ({
      ...prev,
      [key]: prev[key].map((skill, i) =>
        i === indexToEdit ? { ...skill, ...patch } : skill
      ),
    }));

  const addDraftSkill = (key: "teach" | "learn") =>
    setProfileDraft((prev) => ({
      ...prev,
      [key]: [...prev[key], { name: "", level: "Beginner" }],
    }));

  const removeDraftSkill = (key: "teach" | "learn", indexToRemove: number) =>
    setProfileDraft((prev) => ({
      ...prev,
      [key]: prev[key].filter((_, i) => i !== indexToRemove),
    }));

  // --- Skill gap helpers + AI calls ---------------------------------------
  const addGapSkill = () =>
    setGapSkills((prev) => [...prev, { name: "", level: "Beginner" }]);

  const updateGapSkill = (indexToEdit: number, patch: Partial<Skill>) =>
    setGapSkills((prev) =>
      prev.map((skill, i) => (i === indexToEdit ? { ...skill, ...patch } : skill))
    );

  const removeGapSkill = (indexToRemove: number) =>
    setGapSkills((prev) => prev.filter((_, i) => i !== indexToRemove));

  // --- Roadmap skills ------------------------------------------------------
  const addRoadmapSkill = () =>
    setRoadmapSkills((prev) => [...prev, { name: "", level: "Beginner" }]);

  const updateRoadmapSkill = (indexToEdit: number, patch: Partial<Skill>) =>
    setRoadmapSkills((prev) =>
      prev.map((skill, i) => (i === indexToEdit ? { ...skill, ...patch } : skill))
    );

  const removeRoadmapSkill = (indexToRemove: number) =>
    setRoadmapSkills((prev) => prev.filter((_, i) => i !== indexToRemove));

  const analyzeSkillGap = async () => {
    const goal = gapGoal.trim();
    if (!goal || gapLoading) return;
    setGapLoading(true);
    setGapError("");
    try {
      const response = await fetch("/api/skillswap/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "skillgap",
          goal,
          skills: gapSkills.filter((skill) => skill.name.trim()),
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.error || "Unable to analyze your skill gap.");
      }
      setSkillGap(data.analysis);
      pushActivity("ai", `Skill gap analysis generated for "${goal}".`);
    } catch (error) {
      setGapError(
        error instanceof Error ? error.message : "Something went wrong."
      );
    } finally {
      setGapLoading(false);
    }
  };

  const buildRoadmap = async (goalOverride?: string) => {
    const goal = (goalOverride ?? roadmapGoal).trim();
    if (!goal || roadmapLoading) return;
    if (goalOverride) setRoadmapGoal(goalOverride);
    setRoadmapLoading(true);
    setRoadmapError("");
    try {
      const response = await fetch("/api/skillswap/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "roadmap",
          goal,
          skills: roadmapSkills.filter((skill) => skill.name.trim()),
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.error || "Unable to build a roadmap.");
      }
      setRoadmap(data.roadmap);
      pushActivity("ai", `Roadmap built for "${goal}".`);
    } catch (error) {
      setRoadmapError(
        error instanceof Error ? error.message : "Something went wrong."
      );
    } finally {
      setRoadmapLoading(false);
    }
  };

  const generateAssessment = async () => {
    const skill = assessSkill.trim();
    if (!skill || assessLoading) return;
    setAssessLoading(true);
    setAssessError("");
    try {
      const response = await fetch("/api/skillswap/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "assessment",
          skill,
          level: assessLevel,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.error || "Unable to generate an assessment.");
      }
      setAssessment(data.assessment);
      setAssessAnswers({});
      setAssessGraded(false);
      pushActivity("ai", `Assessment generated for ${skill} (${assessLevel}).`);
    } catch (error) {
      setAssessError(
        error instanceof Error ? error.message : "Something went wrong."
      );
    } finally {
      setAssessLoading(false);
    }
  };

  const sendAssistantMessage = async () => {
    const text = assistantInput.trim();
    if (!text || assistantLoading) return;
    const userMessage: AiChatMessage = {
      id: assistantIdRef.current++,
      role: "user",
      text,
    };
    const next = [...assistantMessages, userMessage];
    setAssistantMessages(next);
    setAssistantInput("");
    setAssistantLoading(true);
    setAssistantError("");
    try {
      const response = await fetch("/api/skillswap/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "assistant",
          messages: next.map((message) => ({
            role: message.role,
            text: message.text,
          })),
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.error || "Unable to get a reply.");
      }
      setAssistantMessages((prev) => [
        ...prev,
        { id: assistantIdRef.current++, role: "model", text: data.reply },
      ]);
    } catch (error) {
      setAssistantError(
        error instanceof Error ? error.message : "Something went wrong."
      );
    } finally {
      setAssistantLoading(false);
    }
  };

  const closeMatch = () => setMatchedMember(null);

  const startConversation = (member: Member) => {
    setMatchedMember(null);
    setActiveChat(member.id);
    setSwapTeach(member.youCanTeach[0] || "");
    setSwapLearn(member.canTeach[0]?.name || "");
    const isNewConversation = !(conversations[member.id]?.length);
    // Seed the conversation with a starter message from "them" if empty
    setConversations((prev) => {
      if (prev[member.id]?.length) return prev;
      return {
        ...prev,
        [member.id]: [
          {
            id: messageIdRef.current++,
            text: `Hi! I'd love to trade ${member.canTeach[0]?.name.toLowerCase()} sessions for ${member.youCanTeach[0]?.toLowerCase()} basics. When are you free this weekend?`,
            sender: "them",
            timestamp: new Date().toLocaleTimeString("en-US", {
              hour: "numeric",
              minute: "2-digit",
            }),
          },
        ],
      };
    });
    if (isNewConversation) {
      pushActivity("conversation", `${member.name} started a conversation.`);
    }
    setActiveTab("Messages");
  };

  const sendMessage = () => {
    if (!account) {
      openAuth();
      return;
    }
    const text = messageInput.trim();
    if (!text || activeChat === null) return;
    setSendingMsg(true);

    const newMsg: Message = {
      id: messageIdRef.current++,
      text,
      sender: "me",
      timestamp: new Date().toLocaleTimeString("en-US", {
        hour: "numeric",
        minute: "2-digit",
      }),
    };

    setConversations((prev) => ({
      ...prev,
      [activeChat]: [...(prev[activeChat] || []), newMsg],
    }));
    setMessageInput("");

    // Simulate a reply after a short delay (real-time feel)
    const match = matches.find((m) => m.member.id === activeChat);
    window.setTimeout(() => {
      const reply: Message = {
        id: messageIdRef.current++,
        text: match
          ? "Sounds great! Let me know what works for you."
          : "That sounds good to me!",
        sender: "them",
        timestamp: new Date().toLocaleTimeString("en-US", {
          hour: "numeric",
          minute: "2-digit",
        }),
      };
      setConversations((prev) => ({
        ...prev,
        [activeChat]: [...(prev[activeChat] || []), reply],
      }));
      setSendingMsg(false);
    }, 900);
  };

  const sendSwapRequest = (memberId: number) => {
    if (!account) {
      openAuth();
      return;
    }
    setSwapSent((prev) => ({ ...prev, [memberId]: true }));
    setSwapRequestOpen((prev) => ({ ...prev, [memberId]: false }));
    // Mark the match as having an active exchange
    setMatches((prev) =>
      prev.map((m) =>
        m.member.id === memberId ? { ...m, activeExchange: true, isNew: false } : m
      )
    );
    // Add a system-ish message to the conversation
    const systemMsg: Message = {
      id: messageIdRef.current++,
      text: `Swap request sent: I'll teach ${swapTeach}, you teach ${swapLearn}.`,
      sender: "me",
      timestamp: new Date().toLocaleTimeString("en-US", {
        hour: "numeric",
        minute: "2-digit",
      }),
    };
    setConversations((prev) => ({
      ...prev,
      [memberId]: [...(prev[memberId] || []), systemMsg],
    }));
  };

  // Keyboard support
  useEffect(() => {
    if (activeTab !== "Discover" || matchedMember) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") handleLike();
      else if (e.key === "ArrowLeft") handlePass();
      else if (e.key === "z" || e.key === "Z") handleUndo();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab, index, matchedMember, leaving]);

  const tabs: Tab[] = [
    "Discover",
    "Matches",
    "Messages",
    "Activity",
    "Learn with AI",
    "My profile",
  ];
  const displayedMatches = matches;
  const displayedConversations = conversations;
  const activityItems: ActivityItem[] = activity;
  const activityCount = activityItems.filter((item) => item.unread).length;
  const displayedLikesSent = likesSent;
  const displayedRoadmap: RoadmapResult | null = roadmap;
  const verifiedSkills = new Set(certifications.map((c) => c.skill));
  const activeExchangeCount = displayedMatches.filter((m) => m.activeExchange).length;
  const profileInitials = initialsFrom(profile.name);
  const assessScore = assessment
    ? assessment.questions.reduce(
        (total, question, i) =>
          total + (assessAnswers[i] === question.answerIndex ? 1 : 0),
        0
      )
    : 0;
  const assessPercent = assessment
    ? Math.round((assessScore / assessment.questions.length) * 100)
    : 0;

  const rotation = dragX / 18;
  const opacity = Math.max(0, 1 - Math.abs(dragX) / 380);

  const likeOpacity = dragX > 0 ? Math.min(dragX / 110, 1) : 0;
  const passOpacity = dragX < 0 ? Math.min(-dragX / 110, 1) : 0;

  // Signed-out visitors get the sign-in screen only — there is no guest or
  // sample data, every member must be a real registered account.
  if (!sessionReady) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#faf9f6] text-[#24231f]">
        <p className="text-sm text-[#99948b]">Loading…</p>
      </main>
    );
  }

  if (!account) {
    return (
      <main className="min-h-screen bg-[#faf9f6] text-[#24231f]">
        <nav className="border-b border-[#e9e5dd] bg-[#faf9f6]">
          <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4 md:px-12">
            <Link href="/" className="text-2xl font-semibold tracking-tight">
              Skill Swap<span className="text-[#9b83c9]">.</span>
            </Link>
            <div className="hidden text-xs tracking-[0.24em] text-[#77736d] sm:block">
              THE SKILL EXCHANGE COMMUNITY
            </div>
          </div>
        </nav>

        <section className="mx-auto flex max-w-2xl flex-col items-center px-6 py-24 text-center">
          <p className="text-[11px] font-semibold tracking-[0.24em] text-[#8d75bb]">
            YOUR SKILLS HAVE VALUE
          </p>
          <h1 className="mt-5 text-5xl font-medium leading-[1.08] tracking-tight md:text-6xl">
            Learn from people.
            <br />
            <span className="text-[#9b83c9]">Grow with people.</span>
          </h1>
          <p className="mt-5 max-w-xl text-base leading-7 text-[#77736d]">
            Sign in to start swapping skills. Create an account to teach what you
            know and learn what you&apos;ve always wanted to.
          </p>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <button
              onClick={() => openAuth("register")}
              className="rounded-full bg-[#1c1a16] px-8 py-3 text-sm font-medium text-white transition hover:bg-[#33302a]"
            >
              Create account
            </button>
            <button
              onClick={() => openAuth("signin")}
              className="rounded-full border border-[#e9e5dd] bg-white px-8 py-3 text-sm font-medium text-[#3a3347] transition hover:bg-[#f5f3ef]"
            >
              Sign in
            </button>
          </div>
        </section>

        {signInOpen && (
          <AuthModal
            initialMode={authMode}
            onClose={() => setSignInOpen(false)}
            onSuccess={signIn}
          />
        )}
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#faf9f6] text-[#24231f]">
      <nav className="border-b border-[#e9e5dd] bg-[#faf9f6]">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4 md:px-12">
          <Link href="/" className="text-2xl font-semibold tracking-tight">
            Skill Swap<span className="text-[#9b83c9]">.</span>
          </Link>
          <div className="hidden text-xs tracking-[0.24em] text-[#77736d] sm:block">
            THE SKILL EXCHANGE COMMUNITY
          </div>
          {account ? (
            <div className="flex items-center gap-2">
              <span className="hidden text-sm font-medium text-[#3a3347] sm:block">
                {account.name}
              </span>
              <button
                onClick={() => setActiveTab("My profile")}
                className="rounded-full border border-[#e9e5dd] bg-white px-4 py-2 text-sm font-medium text-[#3a3347] transition hover:bg-[#f5f3ef]"
              >
                Account
              </button>
              <button
                onClick={signOut}
                className="rounded-full border border-[#e9e5dd] bg-white px-4 py-2 text-sm font-medium text-[#3a3347] transition hover:bg-[#f5f3ef]"
              >
                Sign out
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <button
                onClick={() => openAuth("signin")}
                className="rounded-full border border-[#e9e5dd] bg-white px-4 py-2 text-sm font-medium text-[#3a3347] transition hover:bg-[#f5f3ef]"
              >
                Sign in
              </button>
              <button
                onClick={() => openAuth("register")}
                className="rounded-full bg-[#1c1a16] px-4 py-2 text-sm font-medium text-white transition hover:bg-[#33302a]"
              >
                Create account
              </button>
            </div>
          )}
        </div>
      </nav>

      <header className="mx-auto max-w-7xl px-6 pb-6 pt-10 md:px-12 md:pt-14">
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="text-[11px] font-semibold tracking-[0.24em] text-[#8d75bb]">
              YOUR SKILLS HAVE VALUE
            </p>
            <h1 className="mt-5 text-5xl font-medium leading-[1.08] tracking-tight md:text-7xl">
              Learn from people.
              <br />
              <span className="text-[#9b83c9]">Grow with people.</span>
            </h1>
            <p className="mt-5 max-w-xl text-base leading-7 text-[#77736d]">
              You teach something you know. Someone teaches you something new.
              No course fees, no awkward transactions. Just people helping
              people grow.
            </p>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-6 md:px-12">
        <div className="flex gap-2 overflow-x-auto pb-3">
          {tabs.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`shrink-0 rounded-full px-5 py-2.5 text-sm transition ${
                activeTab === tab
                  ? "bg-[#292720] text-white"
                  : "text-[#77736d] hover:bg-[#f0ebf7]"
              }`}
            >
              {tab}
              {tab === "Matches" && displayedMatches.length > 0 && (
                <span className="ml-2 inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#9b83c9] px-1.5 text-[11px] text-white">
                  {displayedMatches.length}
                </span>
              )}
              {tab === "Activity" && activityCount > 0 && (
                <span className="ml-2 inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#9b83c9] px-1.5 text-[11px] text-white">
                  {activityCount}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      {activeTab === "Discover" && (
        <section className="mx-auto max-w-7xl px-6 py-8 md:px-12">
          <div className="mb-7">
            <div>
              <h2 className="text-2xl font-medium tracking-tight">Discover Partners</h2>
              <p className="mt-1 text-sm text-[#99948b]">
                Best fits first. Drag a card right to like, left to pass, or use
                the buttons.
              </p>
            </div>
          </div>

          <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
            {/* Card stack */}
            <div className="mx-auto w-full max-w-[640px]">
              <div className="relative h-[680px] select-none">
                {discoverPool.length === 0 ? (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-full rounded-[28px] border border-dashed border-[#e5ddee] bg-white px-8 py-16 text-center shadow-sm">
                      <div className="text-4xl text-[#9b83c9]">✳</div>
                      <h3 className="mt-5 text-2xl font-medium">
                        No partners match your preferences.
                      </h3>
                      <p className="mx-auto mt-3 max-w-sm text-sm leading-7 text-[#77736d]">
                        Try widening your filters or lowering the minimum
                        compatibility to see more people.
                      </p>
                      <button
                        onClick={resetPreferences}
                        className="mt-7 rounded-full bg-[#292720] px-6 py-3 text-sm text-white transition hover:bg-[#514b40]"
                      >
                        Reset preferences
                      </button>
                    </div>
                  </div>
                ) : index >= discoverPool.length ? (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-full rounded-[28px] border border-[#e9e5dd] bg-white px-8 py-16 text-center shadow-sm">
                      <div className="text-4xl text-[#9b83c9]">✳</div>
                      <h3 className="mt-5 text-2xl font-medium">
                        You&apos;ve seen everyone!
                      </h3>
                      <p className="mx-auto mt-3 max-w-sm text-sm leading-7 text-[#77736d]">
                        That&apos;s everyone in this sample community. Start
                        exploring again to find new matches.
                      </p>
                      <button
                        onClick={resetDiscovery}
                        className="mt-7 rounded-full bg-[#292720] px-6 py-3 text-sm text-white transition hover:bg-[#514b40]"
                      >
                        Discover again
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    {/* Back card (next profile peek) */}
                    {next && (
                      <div
                        className="absolute inset-x-0 top-3 rounded-[28px] border border-[#e9e5dd] bg-white opacity-50"
                        style={{
                          transform: "scale(0.97)",
                          zIndex: 1,
                        }}
                      >
                        <div className="h-48 rounded-t-[28px] bg-gradient-to-br from-[#e8dcf5] to-[#d9c9ed]" />
                        <div className="p-8">
                          <div className="h-7 w-40 rounded bg-[#f0ece7]" />
                          <div className="mt-2 h-4 w-28 rounded bg-[#f0ece7]" />
                          <div className="mt-6 h-16 w-full rounded-2xl bg-[#f5f2f8]" />
                        </div>
                      </div>
                    )}

                    {/* Active card */}
                    <div
                      className="absolute inset-0 cursor-grab touch-none rounded-[28px] border border-[#e9e5dd] bg-white shadow-[0_20px_60px_rgba(52,43,72,0.12)] active:cursor-grabbing"
                      style={{
                        transform: `translate(${dragX}px, ${dragY}px) rotate(${rotation}deg)`,
                        opacity: leaving ? 0 : opacity,
                        transition: isDragging
                          ? "none"
                          : "transform 0.32s cubic-bezier(0.22,1,0.36,1), opacity 0.32s ease",
                        zIndex: 2,
                      }}
                      onPointerDown={onPointerDown}
                      onPointerMove={onPointerMove}
                      onPointerUp={onPointerUp}
                      onPointerCancel={onPointerUp}
                    >
                      {/* LIKE / PASS overlay labels */}
                      <div
                        className="pointer-events-none absolute left-6 top-6 z-10 rounded-xl border-4 border-[#22c55e] px-4 py-2 text-xl font-bold tracking-[0.2em] text-[#22c55e]"
                        style={{
                          opacity: likeOpacity,
                          transform: "rotate(-14deg)",
                        }}
                      >
                        LIKE
                      </div>
                      <div
                        className="pointer-events-none absolute right-6 top-6 z-10 rounded-xl border-4 border-[#ef4444] px-4 py-2 text-xl font-bold tracking-[0.2em] text-[#ef4444]"
                        style={{
                          opacity: passOpacity,
                          transform: "rotate(14deg)",
                        }}
                      >
                        PASS
                      </div>

                      {/* Header */}
                      <div
                        className={`relative flex h-52 items-center justify-center bg-gradient-to-br ${current.color} rounded-t-[28px]`}
                      >
                        <div className="absolute left-5 top-5 rounded-full border border-white/60 bg-white/70 px-4 py-2 text-[11px] font-medium tracking-[0.14em] text-[#65527f] backdrop-blur">
                          SKILL SWAP MEMBER
                        </div>
                        <div className="absolute right-5 top-5 rounded-full bg-[#1c1a16] px-4 py-2 text-sm font-medium text-white">
                          {current.matchPercent}% match
                        </div>

                        <div className="flex h-28 w-28 items-center justify-center rounded-full border-[5px] border-white/70 bg-white/60 text-3xl font-medium text-[#51466b] shadow-sm">
                          {current.initials}
                        </div>

                        <div className="absolute bottom-4 left-5 flex items-center gap-2 rounded-full bg-white/80 px-3.5 py-1.5 text-sm text-[#3a3347] backdrop-blur">
                          <span className="h-2.5 w-2.5 rounded-full bg-[#22c55e]" />
                          {current.online ? "Online now" : "Offline"}
                        </div>
                        <div className="absolute bottom-4 right-5 rounded-full bg-white/80 px-3.5 py-1.5 text-sm text-[#3a3347] backdrop-blur">
                          <span className="mr-1">◎</span>
                          {current.location}
                        </div>
                      </div>

                      {/* Body */}
                      <div className="overflow-y-auto px-7 py-6" style={{ maxHeight: "calc(680px - 208px)" }}>
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <h3 className="text-2xl font-semibold tracking-tight">
                              {current.name}
                            </h3>
                            <p className="mt-1 text-sm text-[#99948b]">
                              {current.age} years · {current.location}
                            </p>
                          </div>
                          <div className="flex items-center gap-1.5 rounded-full bg-[#f5f2f8] px-3 py-1.5 text-sm font-medium text-[#51466b]">
                            <span className="text-[#f5b800]">★</span>
                            {current.rating}
                          </div>
                        </div>

                        <p className="mt-4 text-base leading-7 text-[#514b40]">
                          {current.bio}
                        </p>

                        <div className="mt-5 flex flex-wrap gap-2">
                          {current.availability.map((item) => (
                            <span
                              key={item}
                              className="rounded-full border border-[#e5dcf0] bg-white px-3.5 py-1.5 text-sm text-[#65527f]"
                            >
                              {item}
                            </span>
                          ))}
                        </div>

                        <p className="mt-6 text-[11px] font-semibold tracking-[0.16em] text-[#99948b]">
                          CAN TEACH
                        </p>
                        <div className="mt-3 flex flex-wrap gap-2">
                          {current.canTeach.map((skill) => (
                            <SkillChip key={skill.name} skill={skill} tone="purple" />
                          ))}
                        </div>

                        <p className="mt-6 text-[11px] font-semibold tracking-[0.16em] text-[#99948b]">
                          WANTS TO LEARN
                        </p>
                        <div className="mt-3 flex flex-wrap gap-2">
                          {current.wantsToLearn.map((skill) => (
                            <SkillChip key={skill.name} skill={skill} tone="sand" />
                          ))}
                        </div>

                        <div className="mt-6">
                          <p className="text-[11px] font-semibold tracking-[0.16em] text-[#99948b]">
                            INTERESTS
                          </p>
                          <p className="mt-2 text-sm text-[#514b40]">
                            {current.interests.join(" · ")}
                          </p>
                        </div>

                        <div className="mt-6">
                          <p className="text-[11px] font-semibold tracking-[0.16em] text-[#99948b]">
                            WHY YOU MATCH · {current.matchPercent}%
                          </p>
                          <ul className="mt-3 space-y-2.5">
                            {current.matchReasons.map((reason, i) => (
                              <li key={i} className="flex gap-2.5 text-sm leading-6 text-[#514b40]">
                                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#9b83c9]" />
                                {reason}
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </div>
                  </>
                )}
              </div>

              {/* Action buttons */}
              {index < discoverPool.length && (
                <div className="mt-6 flex items-center justify-center gap-5">
                  <button
                    onClick={handlePass}
                    className="flex items-center gap-2.5 rounded-full border-2 border-[#ef4444] bg-white px-8 py-4 text-base font-semibold text-[#ef4444] transition hover:-translate-y-0.5 hover:bg-[#fef2f2]"
                  >
                    <span className="text-xl">✕</span> Pass
                  </button>
                  <button
                    onClick={handleUndo}
                    disabled={history.length === 0}
                    className="flex items-center gap-2 rounded-full border border-[#e9e5dd] bg-white px-6 py-4 text-base text-[#99948b] transition hover:-translate-y-0.5 hover:text-[#514b40] disabled:opacity-40 disabled:hover:translate-y-0"
                  >
                    <span className="text-lg">↶</span> Undo
                  </button>
                  <button
                    onClick={handleLike}
                    className="flex items-center gap-2.5 rounded-full bg-[#16a34a] px-9 py-4 text-base font-semibold text-white shadow-lg shadow-[#16a34a]/25 transition hover:-translate-y-0.5 hover:bg-[#15803d]"
                  >
                    <span className="text-xl">♥</span> Like
                  </button>
                </div>
              )}

              {/* Progress dots */}
              <div className="mt-5 flex justify-center gap-2">
                {discoverPool.map((_, i) => (
                  <div
                    key={i}
                    className={`h-1.5 rounded-full transition-all ${
                      i < index
                        ? "w-7 bg-[#9b83c9]"
                        : i === index
                          ? "w-7 bg-[#51466b]"
                          : "w-3 bg-[#e5e0d8]"
                    }`}
                  />
                ))}
              </div>
            </div>

            {/* Matching preferences sidebar */}
            <aside className="space-y-5">
              <div className="rounded-3xl border border-[#e9e5dd] bg-white p-6">
                <div className="flex items-center justify-between">
                  <p className="text-[11px] font-semibold tracking-[0.18em] text-[#8d75bb]">
                    MATCHING PREFERENCES
                  </p>
                  <button
                    onClick={resetPreferences}
                    className="text-xs font-medium text-[#8d75bb] transition hover:underline"
                  >
                    Reset
                  </button>
                </div>

                <p className="mt-3 rounded-2xl bg-[#f3eff8] px-4 py-2.5 text-sm text-[#65527f]">
                  {preferenceMatches.length === 0
                    ? "No partners match your filters."
                    : `${preferenceMatches.length} of ${members.length} partners match your filters.`}
                </p>

                {preferenceMatches.length > 0 && (
                  <div className="mt-2 space-y-2">
                    {preferenceMatches.map((member) => (
                      <div
                        key={member.id}
                        className="flex items-center justify-between gap-3 rounded-2xl bg-[#f3eff8] px-4 py-2.5 text-sm text-[#65527f]"
                      >
                        <span className="truncate">{member.name}</span>
                        <span className="shrink-0 font-medium text-[#8d75bb]">
                          {member.matchPercent}% match
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                <div className="mt-5 space-y-4">
                  <PreferenceSelect
                    label="Skill category"
                    value={draftPreferences.skillCategory}
                    onChange={(value) => updatePreference("skillCategory", value)}
                  >
                    {SKILL_CATEGORY_OPTIONS.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </PreferenceSelect>

                  <PreferenceSelect
                    label="Location"
                    value={draftPreferences.location}
                    onChange={(value) => updatePreference("location", value)}
                  >
                    <option value="Any">Any</option>
                    <optgroup label="States">
                      {INDIAN_STATES.map((state) => (
                        <option key={state} value={state}>
                          {state}
                        </option>
                      ))}
                    </optgroup>
                    <optgroup label="Union Territories">
                      {INDIAN_UNION_TERRITORIES.map((state) => (
                        <option key={state} value={state}>
                          {state}
                        </option>
                      ))}
                    </optgroup>
                  </PreferenceSelect>

                  <PreferenceSelect
                    label="Proficiency"
                    value={draftPreferences.proficiency}
                    onChange={(value) => updatePreference("proficiency", value)}
                  >
                    {PROFICIENCY_OPTIONS.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </PreferenceSelect>

                  <div>
                    <PreferenceSelect
                      label="Availability"
                      value={draftPreferences.availability}
                      onChange={(value) =>
                        updatePreference("availability", value)
                      }
                    >
                      {AVAILABILITY_OPTIONS.map((option) => (
                        <option key={option} value={option}>
                          {option}
                        </option>
                      ))}
                    </PreferenceSelect>

                    {draftPreferences.availability === "Other" && (
                      <div className="mt-2">
                        <input
                          type="text"
                          value={draftPreferences.otherTime}
                          onChange={(e) =>
                            updatePreference("otherTime", e.target.value)
                          }
                          placeholder="e.g. Evenings, Flexible, after 7pm"
                          className="w-full rounded-xl border border-[#e9e5dd] bg-white px-4 py-2.5 text-sm outline-none focus:border-[#9b83c9]"
                        />
                        <p className="mt-1.5 text-xs text-[#99948b]">
                          Type the time slots that work for you.
                        </p>
                      </div>
                    )}
                  </div>

                  <PreferenceSelect
                    label="Online or in person"
                    value={draftPreferences.format}
                    onChange={(value) => updatePreference("format", value)}
                  >
                    {FORMAT_OPTIONS.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </PreferenceSelect>

                  <div className="pt-2">
                    <div className="mb-2 flex items-center justify-between">
                      <label className="text-sm text-[#77736d]">
                        Minimum compatibility
                      </label>
                      <span className="text-sm font-medium text-[#51466b]">
                        {draftPreferences.minCompatibility}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={draftPreferences.minCompatibility}
                      onChange={(e) =>
                        updatePreference(
                          "minCompatibility",
                          Number(e.target.value)
                        )
                      }
                      className="w-full accent-[#9b83c9]"
                    />
                  </div>
                </div>

                <button
                  onClick={applyPreferences}
                  disabled={!prefsDirty}
                  className="mt-5 w-full rounded-full bg-[#9b83c9] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-[#8069a9] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  {prefsDirty ? "Apply preferences" : "Preferences applied"}
                </button>
              </div>
            </aside>
          </div>
        </section>
      )}

      {activeTab === "Matches" && (
        <section className="mx-auto max-w-7xl px-6 py-8 md:px-12">
          <div className="mb-7">
            <h2 className="text-3xl font-medium tracking-tight">My Matches</h2>
            <p className="mt-2 text-sm text-[#77736d]">
              People who liked you back.
            </p>
          </div>

          <div className="mb-6 flex flex-wrap gap-3">
            {(
              [
                { key: "all", label: "All Matches" },
                { key: "new", label: "New Matches" },
                { key: "active", label: "Active Exchanges" },
              ] as const
            ).map((filter) => (
              <button
                key={filter.key}
                onClick={() => setMatchFilter(filter.key)}
                className={`rounded-full border px-5 py-2.5 text-sm transition ${
                  matchFilter === filter.key
                    ? "border-[#e5dcf0] bg-[#f3eff8] text-[#65527f]"
                    : "border-[#e9e5dd] bg-white text-[#77736d] hover:bg-[#f5f3ef]"
                }`}
              >
                {filter.label}
              </button>
            ))}
          </div>

          {matchFilter === "active" && displayedMatches.filter((m) => m.activeExchange).length === 0 && (
            <div className="rounded-3xl border border-dashed border-[#e5ddee] bg-white px-8 py-16 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#f3eff8] text-2xl text-[#9b83c9]">
                ✦
              </div>
              <p className="mx-auto mt-5 max-w-md text-lg leading-8 text-[#3a3347]">
                No active exchanges yet. Send a swap request from a conversation
                to start one.
              </p>
              <button
                onClick={() => setActiveTab("Discover")}
                className="mt-7 rounded-full bg-[#292720] px-6 py-3 text-sm text-white transition hover:bg-[#514b40]"
              >
                Discover partners
              </button>
            </div>
          )}

          {matchFilter !== "active" && displayedMatches.length === 0 && (
            <div className="rounded-3xl border border-dashed border-[#e5ddee] bg-white px-8 py-16 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#f3eff8] text-2xl text-[#9b83c9]">
                ♥
              </div>
              <p className="mx-auto mt-5 max-w-md text-lg leading-8 text-[#3a3347]">
                No matches yet. Swipe right on people you&apos;d like to exchange
                skills with.
              </p>
              <button
                onClick={() => setActiveTab("Discover")}
                className="mt-7 rounded-full bg-[#292720] px-6 py-3 text-sm text-white transition hover:bg-[#514b40]"
              >
                Discover partners
              </button>
            </div>
          )}

          {matchFilter !== "active" && displayedMatches.length > 0 && (
            <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              {displayedMatches
                .filter((m) =>
                  matchFilter === "new" ? m.isNew : true
                )
                .map((record) => (
                  <article
                    key={record.member.id}
                    className="rounded-3xl border border-[#e9e5dd] bg-white p-6 shadow-sm transition hover:shadow-md"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-4">
                        <div
                          className={`flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br ${record.member.color} text-lg font-semibold text-[#51466b]`}
                        >
                          {record.member.initials}
                        </div>
                        <div>
                          <h3 className="text-lg font-medium">
                            {record.member.name}
                          </h3>
                          <div className="mt-1 flex items-center gap-1.5 text-sm text-[#77736d]">
                            <span
                              className={`h-2 w-2 rounded-full ${record.member.online ? "bg-[#22c55e]" : "bg-[#ccc7bd]"}`}
                            />
                            {record.member.online ? "Online" : "Offline"}
                          </div>
                        </div>
                      </div>
                      <span className="rounded-full bg-[#1c1a16] px-3 py-1.5 text-sm font-medium text-white">
                        {record.member.matchPercent}%
                      </span>
                    </div>

                    <div className="mt-4 space-y-1.5 text-sm text-[#514b40]">
                      <p>
                        <span className="text-[#99948b]">Matched skills: </span>
                        {record.youTeach} ↔ {record.youLearn}
                      </p>
                      <p className="text-[#99948b]">
                        Matched {record.matchedAt}
                        {record.isNew ? " · New match" : ""}
                      </p>
                    </div>

                    <div className="mt-5 flex flex-wrap gap-3">
                      <button
                        onClick={() => startConversation(record.member)}
                        className="rounded-full bg-[#1c1a16] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-[#3a3347]"
                      >
                        Start Chat
                      </button>
                      <button
                        onClick={() => startConversation(record.member)}
                        className="rounded-full border border-[#e9e5dd] bg-white px-5 py-2.5 text-sm font-medium text-[#3a3347] transition hover:bg-[#f5f3ef]"
                      >
                        View Profile
                      </button>
                    </div>
                  </article>
                ))}
            </div>
          )}

          {matchFilter === "active" && displayedMatches.filter((m) => m.activeExchange).length > 0 && (
            <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              {displayedMatches
                .filter((m) => m.activeExchange)
                .map((record) => (
                  <article
                    key={record.member.id}
                    className="rounded-3xl border border-[#e5dcef] bg-[#faf8fd] p-6 shadow-sm"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-4">
                        <div
                          className={`flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br ${record.member.color} text-lg font-semibold text-[#51466b]`}
                        >
                          {record.member.initials}
                        </div>
                        <div>
                          <h3 className="text-lg font-medium">
                            {record.member.name}
                          </h3>
                          <p className="mt-1 text-sm text-[#8069a9]">
                            Active exchange
                          </p>
                        </div>
                      </div>
                      <span className="rounded-full bg-[#1c1a16] px-3 py-1.5 text-sm font-medium text-white">
                        {record.member.matchPercent}%
                      </span>
                    </div>
                    <div className="mt-4 text-sm text-[#514b40]">
                      {record.youTeach} ↔ {record.youLearn}
                    </div>
                    <button
                      onClick={() => startConversation(record.member)}
                      className="mt-5 rounded-full bg-[#1c1a16] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-[#3a3347]"
                    >
                      Continue Chat
                    </button>
                  </article>
                ))}
            </div>
          )}
        </section>
      )}

      {activeTab === "Messages" && (
        <section className="mx-auto max-w-7xl px-6 py-8 md:px-12">
          <div className="mb-7">
            <h2 className="text-3xl font-medium tracking-tight">Messages</h2>
            <p className="mt-2 text-sm text-[#77736d]">
              Conversations open only after a mutual match.
            </p>
          </div>

          {displayedMatches.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-[#e5ddee] bg-white px-8 py-16 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#f3eff8] text-2xl text-[#9b83c9]">
                ✉
              </div>
              <p className="mx-auto mt-5 max-w-md text-lg leading-8 text-[#3a3347]">
                No conversations yet. Match with someone to start chatting.
              </p>
              <button
                onClick={() => setActiveTab("Discover")}
                className="mt-7 rounded-full bg-[#292720] px-6 py-3 text-sm text-white transition hover:bg-[#514b40]"
              >
                Discover partners
              </button>
            </div>
          ) : (
            <div className="grid gap-6 lg:grid-cols-[300px_1fr]">
              {/* Conversation list */}
              <div className="space-y-3">
                {displayedMatches.map((record) => {
                  const msgs = displayedConversations[record.member.id] || [];
                  const lastMsg = msgs[msgs.length - 1];
                  const isActive = activeChat === record.member.id;
                  return (
                    <button
                      key={record.member.id}
                      onClick={() => {
                        setActiveChat(record.member.id);
                        setSwapTeach(record.youTeach);
                        setSwapLearn(record.youLearn);
                      }}
                      className={`flex w-full items-center gap-3 rounded-2xl border p-3 text-left transition ${
                        isActive
                          ? "border-[#e5dcf0] bg-[#f3eff8]"
                          : "border-[#e9e5dd] bg-white hover:bg-[#faf9f6]"
                      }`}
                    >
                      <div
                        className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-gradient-to-br ${record.member.color} text-base font-semibold text-[#51466b]`}
                      >
                        {record.member.initials}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-medium text-[#24231f]">
                          {record.member.name}
                        </p>
                        <p className="truncate text-sm text-[#99948b]">
                          {lastMsg
                            ? lastMsg.text
                            : `Matched · ${record.member.matchPercent}% compatible`}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Chat panel */}
              <div className="rounded-3xl border border-[#e9e5dd] bg-white">
                {activeChat === null ? (
                  <div className="flex h-[500px] items-center justify-center text-center text-[#99948b]">
                    <div>
                      <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-[#f3eff8] text-2xl text-[#9b83c9]">
                        💬
                      </div>
                      <p>Select a conversation to start messaging.</p>
                    </div>
                  </div>
                ) : (
                  (() => {
                    const record = displayedMatches.find((m) => m.member.id === activeChat);
                    if (!record) return null;
                    const msgs = displayedConversations[activeChat] || [];
                    const swapOpen = swapRequestOpen[activeChat];
                    const isSwapSent = swapSent[activeChat];
                    return (
                      <>
                        {/* Chat header */}
                        <div className="flex items-center justify-between border-b border-[#eeeae4] p-5">
                          <div className="flex items-center gap-3">
                            <div
                              className={`flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br ${record.member.color} text-base font-semibold text-[#51466b]`}
                            >
                              {record.member.initials}
                            </div>
                            <div>
                              <p className="font-medium">{record.member.name}</p>
                              <p className="text-sm text-[#99948b]">
                                Matched · {record.member.matchPercent}% compatible
                              </p>
                            </div>
                          </div>
                          {!isSwapSent && (
                            <button
                              onClick={() =>
                                setSwapRequestOpen((prev) => ({
                                  ...prev,
                                  [activeChat]: !swapOpen,
                                }))
                              }
                              className="flex items-center gap-2 rounded-full bg-[#1c1a16] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#3a3347]"
                            >
                              <span>🤝</span> Start Skill Exchange
                            </button>
                          )}
                          {isSwapSent && (
                            <span className="rounded-full bg-[#f3eff8] px-4 py-2.5 text-sm font-medium text-[#8069a9]">
                              Exchange active
                            </span>
                          )}
                        </div>

                        {/* Swap request panel */}
                        {swapOpen && !isSwapSent && (
                          <div className="border-b border-[#eeeae4] bg-[#faf9f6] p-5">
                            <div className="grid gap-4 md:grid-cols-[1fr_1fr_auto]">
                              <div>
                                <label className="mb-1.5 block text-sm text-[#77736d]">
                                  You teach
                                </label>
                                <div className="relative">
                                  <select
                                    value={swapTeach}
                                    onChange={(e) => setSwapTeach(e.target.value)}
                                    className="w-full appearance-none rounded-xl border border-[#e9e5dd] bg-white px-4 py-2.5 text-sm text-[#3a3347] outline-none focus:border-[#9b83c9]"
                                  >
                                    {record.member.youCanTeach.map((s) => (
                                      <option key={s} value={s}>
                                        {s}
                                      </option>
                                    ))}
                                  </select>
                                  <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#99948b]">
                                    ⌄
                                  </span>
                                </div>
                              </div>
                              <div>
                                <label className="mb-1.5 block text-sm text-[#77736d]">
                                  You learn
                                </label>
                                <div className="relative">
                                  <select
                                    value={swapLearn}
                                    onChange={(e) => setSwapLearn(e.target.value)}
                                    className="w-full appearance-none rounded-xl border border-[#e9e5dd] bg-white px-4 py-2.5 text-sm text-[#3a3347] outline-none focus:border-[#9b83c9]"
                                  >
                                    {record.member.canTeach.map((s) => (
                                      <option key={s.name} value={s.name}>
                                        {s.name}
                                      </option>
                                    ))}
                                  </select>
                                  <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#99948b]">
                                    ⌄
                                  </span>
                                </div>
                              </div>
                              <div className="flex items-end">
                                <button
                                  onClick={() => sendSwapRequest(activeChat)}
                                  className="w-full rounded-full bg-[#9b83c9] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-[#8069a9]"
                                >
                                  Send swap request
                                </button>
                              </div>
                            </div>
                          </div>
                        )}

                        {/* Messages */}
                        <div className="flex h-[380px] flex-col gap-3 overflow-y-auto p-5">
                          {msgs.map((msg) => (
                            <div
                              key={msg.id}
                              className={`flex ${msg.sender === "me" ? "justify-end" : "justify-start"}`}
                            >
                              <div
                                className={`max-w-[75%] rounded-2xl px-4 py-3 text-sm leading-6 ${
                                  msg.sender === "me"
                                    ? "bg-[#f3eff8] text-[#3a3347]"
                                    : "bg-[#f5f3ef] text-[#3a3347]"
                                }`}
                              >
                                {msg.text}
                              </div>
                            </div>
                          ))}
                        </div>

                        {/* Message input */}
                        <div className="flex items-center gap-3 border-t border-[#eeeae4] p-4">
                          <button className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#e9e5dd] text-[#99948b] transition hover:bg-[#f5f3ef]">
                            🔗
                          </button>
                          <input
                            type="text"
                            value={messageInput}
                            onChange={(e) => setMessageInput(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === "Enter") sendMessage();
                            }}
                            placeholder={`Message ${record.member.name.split(" ")[0]}`}
                            className="flex-1 rounded-full border border-[#e9e5dd] bg-[#faf9f6] px-5 py-3 text-sm outline-none focus:border-[#9b83c9]"
                          />
                          <button
                            onClick={sendMessage}
                            disabled={!messageInput.trim() || sendingMsg}
                            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#9b83c9] text-white transition hover:bg-[#8069a9] disabled:opacity-40"
                          >
                            ➤
                          </button>
                        </div>
                      </>
                    );
                  })()
                )}
              </div>
            </div>
          )}
        </section>
      )}

      {activeTab === "Activity" && (
        <section className="mx-auto max-w-7xl px-6 py-8 md:px-12">
          <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="text-3xl font-medium tracking-tight">Activity</h2>
              <p className="mt-2 text-sm text-[#77736d]">
                Likes stay anonymous until you match.
              </p>
            </div>
            <button
              onClick={markAllRead}
              disabled={activityCount === 0}
              className="rounded-full border border-[#e9e5dd] bg-white px-6 py-3 text-sm font-medium text-[#3a3347] transition hover:bg-[#f5f3ef] disabled:opacity-40"
            >
              Mark all read
            </button>
          </div>

          {activityItems.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-[#e5ddee] bg-white px-8 py-16 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#f3eff8] text-2xl text-[#9b83c9]">
                ✳
              </div>
              <p className="mx-auto mt-5 max-w-md text-lg leading-8 text-[#3a3347]">
                No activity yet. Like a few profiles to get things moving.
              </p>
              <button
                onClick={() => setActiveTab("Discover")}
                className="mt-7 rounded-full bg-[#292720] px-6 py-3 text-sm text-white transition hover:bg-[#514b40]"
              >
                Discover partners
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {activityItems.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center gap-5 rounded-[28px] border border-[#e9e5dd] bg-white px-6 py-5"
                >
                  <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#f1ebf9] text-[#9b83c9]">
                    <ActivityIcon type={item.type} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-lg text-[#24231f]">{item.text}</p>
                    <p className="mt-1 text-sm text-[#99948b]">{item.date}</p>
                  </div>
                  {item.unread && (
                    <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-[#9b83c9]" />
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {activeTab === "Learn with AI" && (
        <section className="mx-auto max-w-7xl px-6 py-8 md:px-12">
          <div className="mb-7">
            <h2 className="text-3xl font-medium tracking-tight">Learn with AI</h2>
            <p className="mt-2 text-sm text-[#77736d]">
              AI-written guidance to plan and check your learning. Treat it as
              advice, not as a qualification.
            </p>
          </div>

          <div className="mb-6 flex flex-wrap gap-2">
            {LEARN_TOOLS.map((tool) => (
              <button
                key={tool}
                onClick={() => setLearnTool(tool)}
                className={`rounded-full px-5 py-2.5 text-sm transition ${
                  learnTool === tool
                    ? "bg-[#f1ebf9] font-medium text-[#65527f]"
                    : "border border-[#e9e5dd] bg-white text-[#77736d] hover:bg-[#f5f3ef]"
                }`}
              >
                {tool}
              </button>
            ))}
          </div>

          <>
            <>
              {/* SKILL GAP */}
              {learnTool === "Skill gap" && (
                <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,360px)_minmax(0,1fr)]">
                  <div className="rounded-3xl border border-[#e9e5dd] bg-white p-7">
                    <h3 className="text-xl font-medium tracking-tight">
                      Skill gap analyzer
                    </h3>
                    <p className="mt-2 text-sm leading-6 text-[#77736d]">
                      Tell the AI where you want to go and what you know today.
                      It compares the two.
                    </p>

                    <label className="mt-6 block text-sm font-medium text-[#3a3347]">
                      Career goal
                    </label>
                    <input
                      type="text"
                      value={gapGoal}
                      onChange={(e) => setGapGoal(e.target.value)}
                      placeholder="For example: AI Engineer"
                      className="mt-2 w-full rounded-xl border border-[#e9e5dd] bg-white px-4 py-2.5 text-sm outline-none focus:border-[#9b83c9]"
                    />

                    <p className="mt-6 text-sm font-medium text-[#3a3347]">
                      Your current skills
                    </p>
                    <div className="mt-2 space-y-2">
                      {gapSkills.map((skill, i) => (
                        <div key={i} className="flex items-center gap-2">
                          <input
                            type="text"
                            value={skill.name}
                            onChange={(e) =>
                              updateGapSkill(i, { name: e.target.value })
                            }
                            placeholder="Skill, e.g. Python"
                            className="min-w-0 flex-1 rounded-xl border border-[#e9e5dd] bg-white px-4 py-2.5 text-sm outline-none focus:border-[#9b83c9]"
                          />
                          <div className="relative">
                            <select
                              value={skill.level}
                              onChange={(e) =>
                                updateGapSkill(i, { level: e.target.value })
                              }
                              className="appearance-none rounded-xl border border-[#e9e5dd] bg-white py-2.5 pl-3 pr-8 text-sm text-[#3a3347] outline-none focus:border-[#9b83c9]"
                            >
                              {LEVEL_OPTIONS.map((level) => (
                                <option key={level} value={level}>
                                  {level}
                                </option>
                              ))}
                            </select>
                            <span className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-[#99948b]">
                              ⌄
                            </span>
                          </div>
                          <button
                            onClick={() => removeGapSkill(i)}
                            aria-label="Remove skill"
                            className="text-lg text-[#99948b] transition hover:text-[#c0463f]"
                          >
                            ×
                          </button>
                        </div>
                      ))}
                    </div>

                    <button
                      onClick={addGapSkill}
                      className="mt-3 rounded-full border border-[#e9e5dd] bg-white px-4 py-2 text-sm text-[#3a3347] transition hover:bg-[#f5f3ef]"
                    >
                      + Add a skill
                    </button>

                    <button
                      onClick={analyzeSkillGap}
                      disabled={!gapGoal.trim() || gapLoading}
                      className="mt-6 w-full rounded-full bg-[#1c1a16] px-5 py-3 text-sm font-medium text-white transition hover:bg-[#33302a] disabled:opacity-40"
                    >
                      {gapLoading ? "Analyzing..." : "Analyze my skill gap"}
                    </button>
                    {gapError && (
                      <p className="mt-3 text-xs font-medium text-[#c0463f]">
                        {gapError}
                      </p>
                    )}
                  </div>

                  <div className="rounded-3xl border border-[#e9e5dd] bg-white p-8">
                    {gapLoading ? (
                      <div className="flex flex-col items-center justify-center py-24 text-center">
                        <SparkIcon className="h-8 w-8 animate-pulse text-[#8d75bb]" />
                        <p className="mt-4 text-sm text-[#77736d]">
                          Comparing your skills with the goal...
                        </p>
                      </div>
                    ) : !skillGap ? (
                      <div className="flex flex-col items-center justify-center py-24 text-center">
                        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#ede4f8] text-[#8d75bb]">
                          <SparkIcon className="h-7 w-7" />
                        </div>
                        <p className="mt-6 max-w-md text-lg leading-8 text-[#3a3347]">
                          Your skill gap analysis will appear here, and is saved
                          to your account.
                        </p>
                      </div>
                    ) : (
                      <div>
                        <div className="flex items-start justify-between gap-4">
                          <div>
                            <p className="text-[11px] font-semibold tracking-[0.18em] text-[#99948b]">
                              AI ANALYSIS ·{" "}
                              {new Date()
                                .toLocaleDateString("en-GB", {
                                  day: "numeric",
                                  month: "short",
                                  year: "numeric",
                                })
                                .toUpperCase()}
                            </p>
                            <h3 className="mt-2 text-2xl font-medium tracking-tight">
                              {skillGap.goal}
                            </h3>
                          </div>
                          <button
                            onClick={() => setSkillGap(null)}
                            aria-label="Clear analysis"
                            className="rounded-full border border-[#e9e5dd] p-2.5 text-[#77736d] transition hover:bg-[#f5f3ef]"
                          >
                            ✕
                          </button>
                        </div>

                        <p className="mt-4 text-base leading-7 text-[#514b40]">
                          {skillGap.summary} The checkpoints below estimate{" "}
                          {skillGap.estimatedWeeks} weeks at{" "}
                          {skillGap.hoursPerWeek}.
                        </p>

                        <p className="mt-8 text-[11px] font-semibold tracking-[0.16em] text-[#99948b]">
                          WHERE YOU ARE VS WHAT THE GOAL NEEDS
                        </p>

                        <div className="mt-4 space-y-6">
                          {skillGap.gaps.map((gap) => (
                            <div
                              key={gap.area}
                              className="border-b border-[#f0eee9] pb-5 last:border-0"
                            >
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="text-lg font-medium text-[#24231f]">
                                  {gap.area}
                                </span>
                                <span
                                  className={`rounded-full px-3 py-0.5 text-xs font-medium ${
                                    gap.priority === "High"
                                      ? "bg-[#fdecec] text-[#c0463f]"
                                      : gap.priority === "Medium"
                                        ? "bg-[#f1ebf9] text-[#65527f]"
                                        : "bg-[#f2f2ef] text-[#77736d]"
                                  }`}
                                >
                                  {gap.status} · {gap.priority} priority
                                </span>
                              </div>

                              <div className="mt-3 space-y-2">
                                <div className="flex items-center gap-3 text-sm">
                                  <span className="w-14 shrink-0 text-[#99948b]">
                                    You
                                  </span>
                                  <span className="h-2.5 flex-1 overflow-hidden rounded-full bg-[#f0eee9]">
                                    <span
                                      className="block h-full rounded-full bg-[#9b83c9]"
                                      style={{ width: `${gap.youLevel}%` }}
                                    />
                                  </span>
                                  <span className="w-24 shrink-0 text-right text-[#514b40]">
                                    {levelWord(gap.youLevel)}
                                  </span>
                                </div>
                                <div className="flex items-center gap-3 text-sm">
                                  <span className="w-14 shrink-0 text-[#99948b]">
                                    Needed
                                  </span>
                                  <span className="h-2.5 flex-1 overflow-hidden rounded-full bg-[#f0eee9]">
                                    <span
                                      className="block h-full rounded-full bg-[#1c1a16]"
                                      style={{ width: `${gap.neededLevel}%` }}
                                    />
                                  </span>
                                  <span className="w-24 shrink-0 text-right text-[#514b40]">
                                    {levelWord(gap.neededLevel)}
                                  </span>
                                </div>
                              </div>

                              <p className="mt-3 text-base leading-7 text-[#514b40]">
                                {gap.note}
                              </p>
                            </div>
                          ))}
                        </div>

                        <div className="mt-8 grid gap-8 sm:grid-cols-2">
                          <div>
                            <p className="text-[11px] font-semibold tracking-[0.16em] text-[#99948b]">
                              SUGGESTED LEARNING ORDER
                            </p>
                            <ol className="mt-4 space-y-2.5 text-base text-[#514b40]">
                              {skillGap.learningOrder.map((item, i) => (
                                <li key={item} className="flex gap-3">
                                  <span className="text-[#9b83c9]">
                                    {i + 1}.
                                  </span>
                                  <span>{item}</span>
                                </li>
                              ))}
                            </ol>
                          </div>

                          <div>
                            <p className="text-[11px] font-semibold tracking-[0.16em] text-[#99948b]">
                              ESTIMATED MILESTONES
                            </p>
                            <div className="mt-4 space-y-5">
                              {skillGap.milestones.map((milestone) => (
                                <div key={milestone.title}>
                                  <p className="text-base font-medium text-[#24231f]">
                                    {milestone.title}
                                    <span className="font-normal text-[#99948b]">
                                      {" "}
                                      · about {milestone.weeks} weeks
                                    </span>
                                  </p>
                                  <p className="mt-1 text-sm leading-6 text-[#77736d]">
                                    {milestone.description}
                                  </p>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>

                        <div className="mt-8 flex flex-wrap items-center gap-4">
                          <button
                            onClick={() => {
                              setLearnTool("Roadmap");
                              buildRoadmap(skillGap.goal);
                            }}
                            className="rounded-full bg-[#1c1a16] px-6 py-3 text-sm font-medium text-white transition hover:bg-[#33302a]"
                          >
                            Build a roadmap for this goal
                          </button>
                          <span className="rounded-full bg-[#f1ebf9] px-4 py-2 text-xs font-medium text-[#65527f]">
                            Estimates from AI, not a guarantee
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* ROADMAP */}
              {learnTool === "Roadmap" && (
                <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,360px)_minmax(0,1fr)]">
                  <div className="rounded-3xl border border-[#e9e5dd] bg-white p-7">
                    <h3 className="text-xl font-medium tracking-tight">
                      Roadmap builder
                    </h3>
                    <p className="mt-2 text-sm leading-6 text-[#77736d]">
                      Enter a goal and what you already know to get a phased,
                      week-by-week learning plan.
                    </p>

                    <label className="mt-6 block text-sm font-medium text-[#3a3347]">
                      Learning goal
                    </label>
                    <input
                      type="text"
                      value={roadmapGoal}
                      onChange={(e) => setRoadmapGoal(e.target.value)}
                      placeholder="For example: AI Engineer"
                      className="mt-2 w-full rounded-xl border border-[#e9e5dd] bg-white px-4 py-2.5 text-sm outline-none focus:border-[#9b83c9]"
                    />

                    <label className="mt-5 block text-sm font-medium text-[#3a3347]">
                      Your current skills
                    </label>
                    <div className="mt-2 space-y-2">
                      {roadmapSkills.map((skill, index) => (
                        <div key={index} className="flex items-center gap-2">
                          <input
                            type="text"
                            value={skill.name}
                            onChange={(e) =>
                              updateRoadmapSkill(index, { name: e.target.value })
                            }
                            placeholder="Skill, e.g. Python"
                            className="min-w-0 flex-1 rounded-xl border border-[#e9e5dd] bg-white px-4 py-2.5 text-sm outline-none focus:border-[#9b83c9]"
                          />
                          <select
                            value={skill.level}
                            onChange={(e) =>
                              updateRoadmapSkill(index, { level: e.target.value })
                            }
                            className="rounded-xl border border-[#e9e5dd] bg-white px-3 py-2.5 text-sm text-[#3a3347] outline-none focus:border-[#9b83c9]"
                          >
                            {LEVEL_OPTIONS.map((level) => (
                              <option key={level} value={level}>
                                {level}
                              </option>
                            ))}
                          </select>
                          <button
                            onClick={() => removeRoadmapSkill(index)}
                            aria-label={`Remove ${skill.name || "skill"}`}
                            className="rounded-full border border-[#e9e5dd] bg-white px-3 py-2.5 text-[#99948b] transition hover:bg-[#f5f3ef]"
                          >
                            ×
                          </button>
                        </div>
                      ))}
                    </div>
                    <button
                      onClick={addRoadmapSkill}
                      className="mt-2 rounded-full border border-[#e9e5dd] bg-white px-4 py-2 text-sm font-medium text-[#3a3347] transition hover:bg-[#f5f3ef]"
                    >
                      + Add a skill
                    </button>

                    <button
                      onClick={() =>
                        buildRoadmap()
                      }
                      disabled={!roadmapGoal.trim() || roadmapLoading}
                      className="mt-6 w-full rounded-full bg-[#1c1a16] px-5 py-3 text-sm font-medium text-white transition hover:bg-[#33302a] disabled:opacity-40"
                    >
                      {roadmapLoading ? "Building..." : "Build my roadmap"}
                    </button>
                    {roadmapError && (
                      <p className="mt-3 text-xs font-medium text-[#c0463f]">
                        {roadmapError}
                      </p>
                    )}
                  </div>

                  <div className="rounded-3xl border border-[#e9e5dd] bg-white p-8">
                    {roadmapLoading ? (
                      <div className="flex flex-col items-center justify-center py-24 text-center">
                        <SparkIcon className="h-8 w-8 animate-pulse text-[#8d75bb]" />
                        <p className="mt-4 text-sm text-[#77736d]">
                          Designing your roadmap...
                        </p>
                      </div>
                    ) : !displayedRoadmap ? (
                      <div className="flex flex-col items-center justify-center py-24 text-center">
                        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#ede4f8] text-[#8d75bb]">
                          <SparkIcon className="h-7 w-7" />
                        </div>
                        <p className="mt-6 max-w-md text-lg leading-8 text-[#3a3347]">
                          Your roadmap will appear here, and is saved to your
                          account.
                        </p>
                      </div>
                    ) : (
                      <div>
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <p className="text-[11px] font-semibold tracking-[0.18em] text-[#99948b]">
                            AI ROADMAP · {displayedRoadmap.totalWeeks} WEEKS ·{" "}
                            {displayedRoadmap.phases.length} PHASES
                          </p>
                        </div>
                        <h3 className="mt-2 text-2xl font-medium tracking-tight">
                          {displayedRoadmap.goal}
                        </h3>
                        <p className="mt-3 text-base leading-7 text-[#514b40]">
                          {displayedRoadmap.summary}
                        </p>

                        <div className="mt-8 space-y-6">
                          {displayedRoadmap.phases.map((phase, i) => (
                            <div
                              key={phase.title}
                              className="rounded-2xl border border-[#ece5f5] bg-[#faf8fd] p-5"
                            >
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <p className="text-lg font-medium text-[#24231f]">
                                  {i + 1}. {phase.title}
                                </p>
                                <span className="rounded-full bg-white px-3 py-0.5 text-xs font-medium text-[#65527f]">
                                  about {phase.weeks} weeks
                                </span>
                              </div>
                              <p className="mt-2 text-sm leading-6 text-[#77736d]">
                                {phase.focus}
                              </p>
                              <p className="mt-4 text-[11px] font-semibold tracking-[0.16em] text-[#99948b]">
                                OUTCOMES
                              </p>
                              <ul className="mt-2 space-y-1.5 text-sm text-[#514b40]">
                                {phase.outcomes.map((outcome) => (
                                  <li key={outcome} className="flex gap-2">
                                    <span className="text-[#9b83c9]">•</span>
                                    <span>{outcome}</span>
                                  </li>
                                ))}
                              </ul>
                              <p className="mt-4 text-[11px] font-semibold tracking-[0.16em] text-[#99948b]">
                                RESOURCES
                              </p>
                              <div className="mt-2 flex flex-wrap gap-2">
                                {phase.resources.map((resource) => (
                                  <span
                                    key={resource}
                                    className="rounded-full border border-[#e9e5dd] bg-white px-3 py-1 text-xs text-[#514b40]"
                                  >
                                    {resource}
                                  </span>
                                ))}
                              </div>
                            </div>
                          ))}
                        </div>

                        <span className="mt-6 inline-block rounded-full bg-[#f1ebf9] px-4 py-2 text-xs font-medium text-[#65527f]">
                          Estimates from AI, not a guarantee
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* ASSESSMENT */}
              {learnTool === "Assessment" && (
                <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,360px)_minmax(0,1fr)]">
                  <div className="rounded-3xl border border-[#e9e5dd] bg-white p-7">
                    <h3 className="text-xl font-medium tracking-tight">
                      Skill assessment
                    </h3>
                    <p className="mt-2 text-sm leading-6 text-[#77736d]">
                      Ten multiple-choice questions written and marked by AI.
                    </p>

                    <label className="mt-6 block text-sm font-medium text-[#3a3347]">
                      Skill
                    </label>
                    <input
                      type="text"
                      value={assessSkill}
                      onChange={(e) => setAssessSkill(e.target.value)}
                      placeholder="For example: Python"
                      className="mt-2 w-full rounded-xl border border-[#e9e5dd] bg-white px-4 py-2.5 text-sm outline-none focus:border-[#9b83c9]"
                    />

                    <label className="mt-5 block text-sm font-medium text-[#3a3347]">
                      Level to test
                    </label>
                    <div className="relative mt-2">
                      <select
                        value={assessLevel}
                        onChange={(e) => setAssessLevel(e.target.value)}
                        className="w-full appearance-none rounded-xl border border-[#e9e5dd] bg-white px-4 py-2.5 text-sm text-[#3a3347] outline-none focus:border-[#9b83c9]"
                      >
                        {LEVEL_OPTIONS.map((level) => (
                          <option key={level} value={level}>
                            {level}
                          </option>
                        ))}
                      </select>
                      <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#99948b]">
                        ⌄
                      </span>
                    </div>

                    <button
                      onClick={generateAssessment}
                      disabled={!assessSkill.trim() || assessLoading}
                      className="mt-6 w-full rounded-full bg-[#1c1a16] px-5 py-3 text-sm font-medium text-white transition hover:bg-[#33302a] disabled:opacity-40"
                    >
                      {assessLoading ? "Generating..." : "Generate assessment"}
                    </button>
                    {assessError && (
                      <p className="mt-3 text-xs font-medium text-[#c0463f]">
                        {assessError}
                      </p>
                    )}
                  </div>

                  <div className="rounded-3xl border border-[#e9e5dd] bg-white p-8">
                    {assessLoading ? (
                      <div className="flex flex-col items-center justify-center py-24 text-center">
                        <SparkIcon className="h-8 w-8 animate-pulse text-[#8d75bb]" />
                        <p className="mt-4 text-sm text-[#77736d]">
                          Writing your questions...
                        </p>
                      </div>
                    ) : !assessment ? (
                      <div className="flex flex-col items-center justify-center py-24 text-center">
                        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#ede4f8] text-[#8d75bb]">
                          <SparkIcon className="h-7 w-7" />
                        </div>
                        <p className="mt-6 max-w-md text-lg leading-8 text-[#3a3347]">
                          Pick a skill and a level to get your first
                          assessment. Results are saved to your account.
                        </p>
                      </div>
                    ) : (
                      <div>
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <h3 className="text-2xl font-medium tracking-tight">
                            {assessment.skill} · {assessment.level}
                          </h3>
                          {assessGraded && (
                            <span
                              className={`rounded-full px-4 py-1.5 text-sm font-medium ${
                                assessPercent >= assessment.passingScore
                                  ? "bg-[#eaf5ee] text-[#2f7d4f]"
                                  : "bg-[#fdecec] text-[#c0463f]"
                              }`}
                            >
                              {assessScore}/
                              {assessment.questions.length} · {assessPercent}%
                            </span>
                          )}
                        </div>

                        <div className="mt-6 space-y-6">
                          {assessment.questions.map((question, i) => (
                            <div
                              key={question.question}
                              className="border-b border-[#f0eee9] pb-5 last:border-0"
                            >
                              <p className="text-base font-medium text-[#24231f]">
                                {i + 1}. {question.question}
                              </p>
                              <div className="mt-3 space-y-2">
                                {question.options.map((option, optionIndex) => {
                                  const chosen = assessAnswers[i] === optionIndex;
                                  const isCorrect =
                                    optionIndex === question.answerIndex;
                                  let classes =
                                    "border-[#e9e5dd] bg-white text-[#3a3347]";
                                  if (assessGraded && isCorrect) {
                                    classes =
                                      "border-[#bfe3cd] bg-[#eaf5ee] text-[#265f3d]";
                                  } else if (assessGraded && chosen) {
                                    classes =
                                      "border-[#f0c7c4] bg-[#fdecec] text-[#a53a34]";
                                  } else if (chosen) {
                                    classes =
                                      "border-[#c7b6e4] bg-[#f3eff8] text-[#51466b]";
                                  }
                                  return (
                                    <button
                                      key={option}
                                      onClick={() =>
                                        !assessGraded &&
                                        setAssessAnswers((prev) => ({
                                          ...prev,
                                          [i]: optionIndex,
                                        }))
                                      }
                                      className={`flex w-full items-center justify-between gap-3 rounded-xl border px-4 py-2.5 text-left text-sm transition ${classes}`}
                                    >
                                      <span>{option}</span>
                                      {assessGraded && isCorrect && (
                                        <span className="text-xs font-medium">
                                          Correct
                                        </span>
                                      )}
                                    </button>
                                  );
                                })}
                              </div>
                              {assessGraded && (
                                <p className="mt-2 text-sm leading-6 text-[#77736d]">
                                  {question.explanation}
                                </p>
                              )}
                            </div>
                          ))}
                        </div>

                        {!assessGraded ? (
                          <button
                            onClick={() => setAssessGraded(true)}
                            disabled={
                              Object.keys(assessAnswers).length <
                              assessment.questions.length
                            }
                            className="mt-6 rounded-full bg-[#1c1a16] px-6 py-3 text-sm font-medium text-white transition hover:bg-[#33302a] disabled:opacity-40"
                          >
                            Grade my assessment
                          </button>
                        ) : (
                          <button
                            onClick={() => {
                              setAssessAnswers({});
                              setAssessGraded(false);
                            }}
                            className="mt-6 rounded-full border border-[#e9e5dd] bg-white px-6 py-3 text-sm font-medium text-[#3a3347] transition hover:bg-[#f5f3ef]"
                          >
                            Try again
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* ASSISTANT */}
              {learnTool === "Assistant" && (
                <div className="rounded-3xl border border-[#e9e5dd] bg-white">
                  <div className="flex h-[520px] flex-col">
                    <div className="flex-1 space-y-4 overflow-y-auto p-7">
                      {assistantMessages.length === 0 && (
                        <div className="flex h-full flex-col items-center justify-center text-center">
                          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#ede4f8] text-[#8d75bb]">
                            <SparkIcon className="h-7 w-7" />
                          </div>
                          <p className="mt-6 max-w-md text-lg leading-8 text-[#3a3347]">
                            Hi, I am your SkillSwap learning coach. Ask me what
                            to learn next or how to plan your practice.
                          </p>
                        </div>
                      )}
                      {assistantMessages.map((message) => (
                        <div
                          key={message.id}
                          className={`flex ${
                            message.role === "user"
                              ? "justify-end"
                              : "justify-start"
                          }`}
                        >
                          <div
                            className={`max-w-[75%] whitespace-pre-wrap rounded-2xl px-4 py-3 text-sm leading-6 ${
                              message.role === "user"
                                ? "bg-[#9b83c9] text-white"
                                : "bg-[#f5f3ef] text-[#3a3347]"
                            }`}
                          >
                            {message.text}
                          </div>
                        </div>
                      ))}
                      {assistantLoading && (
                        <div className="flex justify-start">
                          <div className="rounded-2xl bg-[#f5f3ef] px-4 py-3 text-sm text-[#99948b]">
                            Thinking...
                          </div>
                        </div>
                      )}
                    </div>

                    {assistantError && (
                      <p className="px-7 pb-2 text-xs font-medium text-[#c0463f]">
                        {assistantError}
                      </p>
                    )}

                    <div className="flex items-center gap-3 border-t border-[#e9e5dd] p-4">
                      <input
                        type="text"
                        value={assistantInput}
                        onChange={(e) => setAssistantInput(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") sendAssistantMessage();
                        }}
                        placeholder="Ask about what to learn or how to practise"
                        className="min-w-0 flex-1 rounded-full border border-[#e9e5dd] bg-white px-5 py-3 text-sm outline-none focus:border-[#9b83c9]"
                      />
                      <button
                        onClick={sendAssistantMessage}
                        disabled={!assistantInput.trim() || assistantLoading}
                        className="rounded-full bg-[#1c1a16] px-6 py-3 text-sm font-medium text-white transition hover:bg-[#33302a] disabled:opacity-40"
                      >
                        Send
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </>
          </>
        </section>
      )}

      {activeTab === "My profile" && (
        <section className="mx-auto max-w-7xl px-6 py-8 md:px-12">
          <div className="mb-7">
            <h2 className="text-3xl font-medium tracking-tight">My profile</h2>
            <p className="mt-2 text-sm text-[#77736d]">
              This is how other members see you.
            </p>
          </div>

          <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_340px]">
            {/* Profile card */}
            <div className="overflow-hidden rounded-[28px] border border-[#e9e5dd] bg-white shadow-sm">
              <div className="relative flex h-44 items-center justify-center bg-gradient-to-br from-[#e3d6f5] to-[#d3c3ec]">
                <div className="flex h-28 w-28 items-center justify-center rounded-full border-[5px] border-white/70 bg-white/40 text-3xl font-medium text-[#51466b]">
                  {profileInitials}
                </div>
                <div className="absolute right-4 top-4 flex gap-2">
                  {profileEditing ? (
                    <>
                      <button
                        onClick={() => setProfileEditing(false)}
                        className="rounded-full border border-[#e9e5dd] bg-white/80 px-4 py-2 text-sm font-medium text-[#3a3347] backdrop-blur transition hover:bg-white"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={saveProfile}
                        className="rounded-full bg-[#1c1a16] px-4 py-2 text-sm font-medium text-white transition hover:bg-black"
                      >
                        Save changes
                      </button>
                    </>
                  ) : (
                    <button
                      onClick={startEditProfile}
                      className="rounded-full border border-[#e9e5dd] bg-white/80 px-4 py-2 text-sm font-medium text-[#3a3347] backdrop-blur transition hover:bg-white"
                    >
                      Edit profile
                    </button>
                  )}
                </div>
              </div>

              <div className="px-8 py-7">
                {account && (
                  <div className="mb-6 flex items-center gap-3 rounded-2xl border border-[#ece5f5] bg-[#faf8fd] px-4 py-3">
                    <span
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br ${account.color} text-sm font-semibold text-[#51466b]`}
                    >
                      {initialsFrom(account.name)}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-[#24231f]">
                        {account.name}
                      </p>
                      <p className="truncate text-sm text-[#99948b]">
                        {account.email}
                      </p>
                    </div>
                  </div>
                )}

                {profileEditing ? (
                  <div className="space-y-6">
                    <div className="grid gap-4 md:grid-cols-2">
                      <div>
                        <label className="mb-1.5 block text-sm text-[#77736d]">
                          Full name
                        </label>
                        <input
                          type="text"
                          value={profileDraft.name}
                          onChange={(e) => updateDraft({ name: e.target.value })}
                          className="w-full rounded-xl border border-[#e9e5dd] bg-white px-4 py-2.5 text-sm outline-none focus:border-[#9b83c9]"
                        />
                      </div>
                      <div>
                        <label className="mb-1.5 block text-sm text-[#77736d]">
                          Email
                        </label>
                        <input
                          type="email"
                          value={profileDraft.email}
                          onChange={(e) => updateDraft({ email: e.target.value })}
                          className="w-full rounded-xl border border-[#e9e5dd] bg-white px-4 py-2.5 text-sm outline-none focus:border-[#9b83c9]"
                        />
                      </div>
                      <div>
                        <label className="mb-1.5 block text-sm text-[#77736d]">
                          Age
                        </label>
                        <input
                          type="number"
                          min={13}
                          value={profileDraft.age}
                          onChange={(e) =>
                            updateDraft({ age: Number(e.target.value) || 0 })
                          }
                          className="w-full rounded-xl border border-[#e9e5dd] bg-white px-4 py-2.5 text-sm outline-none focus:border-[#9b83c9]"
                        />
                      </div>
                      <div>
                        <label className="mb-1.5 block text-sm text-[#77736d]">
                          Location
                        </label>
                        <input
                          type="text"
                          value={profileDraft.location}
                          onChange={(e) =>
                            updateDraft({ location: e.target.value })
                          }
                          className="w-full rounded-xl border border-[#e9e5dd] bg-white px-4 py-2.5 text-sm outline-none focus:border-[#9b83c9]"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="mb-1.5 block text-sm text-[#77736d]">
                        About you
                      </label>
                      <textarea
                        rows={3}
                        value={profileDraft.bio}
                        onChange={(e) => updateDraft({ bio: e.target.value })}
                        className="w-full resize-none rounded-xl border border-[#e9e5dd] bg-white px-4 py-3 text-sm leading-6 outline-none focus:border-[#9b83c9]"
                      />
                    </div>

                    <div>
                      <label className="mb-1.5 block text-sm text-[#77736d]">
                        Interests (separate with commas)
                      </label>
                      <input
                        type="text"
                        value={profileDraft.interests}
                        onChange={(e) =>
                          updateDraft({ interests: e.target.value })
                        }
                        className="w-full rounded-xl border border-[#e9e5dd] bg-white px-4 py-2.5 text-sm outline-none focus:border-[#9b83c9]"
                      />
                    </div>

                    <div>
                      <label className="mb-2 block text-sm text-[#77736d]">
                        Availability
                      </label>
                      <div className="flex flex-wrap gap-2">
                        {PROFILE_AVAILABILITY_OPTIONS.map((option) => {
                          const active =
                            profileDraft.availability.includes(option);
                          return (
                            <button
                              key={option}
                              onClick={() => toggleDraftAvailability(option)}
                              className={`rounded-full border px-4 py-2 text-sm transition ${
                                active
                                  ? "border-[#9b83c9] bg-[#f1ebf9] text-[#65527f]"
                                  : "border-[#e9e5dd] bg-white text-[#77736d] hover:bg-[#f5f3ef]"
                              }`}
                            >
                              {option}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div>
                      <label className="mb-2 block text-sm text-[#77736d]">
                        Can teach
                      </label>
                      <div className="space-y-2">
                        {profileDraft.teach.map((skill, index) => (
                          <div
                            key={`teach-${index}`}
                            className="flex items-center gap-2"
                          >
                            <input
                              type="text"
                              value={skill.name}
                              onChange={(e) =>
                                updateDraftSkill("teach", index, {
                                  name: e.target.value,
                                })
                              }
                              placeholder="Skill, e.g. Python"
                              className="min-w-0 flex-1 rounded-xl border border-[#e9e5dd] bg-white px-4 py-2.5 text-sm outline-none focus:border-[#9b83c9]"
                            />
                            <select
                              value={skill.level}
                              onChange={(e) =>
                                updateDraftSkill("teach", index, {
                                  level: e.target.value,
                                })
                              }
                              className="rounded-xl border border-[#e9e5dd] bg-white px-3 py-2.5 text-sm text-[#3a3347] outline-none focus:border-[#9b83c9]"
                            >
                              {LEVEL_OPTIONS.map((level) => (
                                <option key={level} value={level}>
                                  {level}
                                </option>
                              ))}
                            </select>
                            <button
                              onClick={() => removeDraftSkill("teach", index)}
                              aria-label={`Remove ${skill.name || "skill"}`}
                              className="rounded-full border border-[#e9e5dd] bg-white px-3 py-2.5 text-[#99948b] transition hover:bg-[#f5f3ef]"
                            >
                              ×
                            </button>
                          </div>
                        ))}
                      </div>
                      <button
                        onClick={() => addDraftSkill("teach")}
                        className="mt-2 rounded-full border border-[#e9e5dd] bg-white px-4 py-2 text-sm font-medium text-[#3a3347] transition hover:bg-[#f5f3ef]"
                      >
                        + Add skill
                      </button>
                    </div>

                    <div>
                      <label className="mb-2 block text-sm text-[#77736d]">
                        Wants to learn
                      </label>
                      <div className="space-y-2">
                        {profileDraft.learn.map((skill, index) => (
                          <div
                            key={`learn-${index}`}
                            className="flex items-center gap-2"
                          >
                            <input
                              type="text"
                              value={skill.name}
                              onChange={(e) =>
                                updateDraftSkill("learn", index, {
                                  name: e.target.value,
                                })
                              }
                              placeholder="Skill, e.g. Guitar"
                              className="min-w-0 flex-1 rounded-xl border border-[#e9e5dd] bg-white px-4 py-2.5 text-sm outline-none focus:border-[#9b83c9]"
                            />
                            <select
                              value={skill.level}
                              onChange={(e) =>
                                updateDraftSkill("learn", index, {
                                  level: e.target.value,
                                })
                              }
                              className="rounded-xl border border-[#e9e5dd] bg-white px-3 py-2.5 text-sm text-[#3a3347] outline-none focus:border-[#9b83c9]"
                            >
                              {LEVEL_OPTIONS.map((level) => (
                                <option key={level} value={level}>
                                  {level}
                                </option>
                              ))}
                            </select>
                            <button
                              onClick={() => removeDraftSkill("learn", index)}
                              aria-label={`Remove ${skill.name || "skill"}`}
                              className="rounded-full border border-[#e9e5dd] bg-white px-3 py-2.5 text-[#99948b] transition hover:bg-[#f5f3ef]"
                            >
                              ×
                            </button>
                          </div>
                        ))}
                      </div>
                      <button
                        onClick={() => addDraftSkill("learn")}
                        className="mt-2 rounded-full border border-[#e9e5dd] bg-white px-4 py-2 text-sm font-medium text-[#3a3347] transition hover:bg-[#f5f3ef]"
                      >
                        + Add skill
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="text-3xl font-semibold tracking-tight">
                          {profile.name}
                        </h3>
                        <p className="mt-1 text-sm text-[#99948b]">
                          {profile.age} years · {profile.location}
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5 text-base font-medium text-[#51466b]">
                        <span className="text-[#9b83c9]">★</span> 4.8
                      </div>
                    </div>

                    <p className="mt-5 text-base leading-7 text-[#514b40]">
                      {profile.bio}
                    </p>

                    <div className="mt-5 flex flex-wrap gap-3">
                      {profile.availability.map((label) => (
                        <span
                          key={label}
                          className="inline-flex items-center gap-2 rounded-full bg-[#f1ebf9] px-4 py-2 text-sm text-[#65527f]"
                        >
                          {availabilityIcon(label) === "clock" ? (
                            <ClockIcon />
                          ) : (
                            <GlobeIcon />
                          )}
                          {label}
                        </span>
                      ))}
                    </div>

                    <p className="mt-7 text-[11px] font-semibold tracking-[0.16em] text-[#99948b]">
                      CAN TEACH
                    </p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {profile.teach.map((skill, index) => (
                        <SkillChip
                          key={`${skill.name}-${index}`}
                          skill={skill}
                          tone="purple"
                          verified={verifiedSkills.has(skill.name)}
                        />
                      ))}
                    </div>

                    <p className="mt-7 text-[11px] font-semibold tracking-[0.16em] text-[#99948b]">
                      WANTS TO LEARN
                    </p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {profile.learn.map((skill, index) => (
                        <SkillChip
                          key={`${skill.name}-${index}`}
                          skill={skill}
                          tone="sand"
                        />
                      ))}
                    </div>

                    <div className="mt-7">
                      <p className="text-[11px] font-semibold tracking-[0.16em] text-[#99948b]">
                        INTERESTS
                      </p>
                      <p className="mt-2 text-sm text-[#514b40]">
                        {profile.interests
                          .split(",")
                          .map((item) => item.trim())
                          .filter(Boolean)
                          .join(" · ")}
                      </p>
                    </div>
                  </>
                )}

                {/* Certifications → verification badges */}
                <div className="mt-7">
                  <p className="text-[11px] font-semibold tracking-[0.16em] text-[#99948b]">
                    CERTIFICATIONS
                  </p>

                  {certifications.length === 0 && !certFormOpen && (
                    <p className="mt-3 rounded-2xl border border-dashed border-[#ece5f5] bg-[#faf8fd] px-4 py-3 text-sm text-[#99948b]">
                      No certificates yet. Upload one to earn a verification
                      badge on your skill.
                    </p>
                  )}

                  <div className="mt-3 space-y-3">
                    {certifications.map((cert) => (
                      <div
                        key={cert.id}
                        className="flex items-start gap-3 rounded-2xl border border-[#ece5f5] bg-[#faf8fd] px-4 py-3"
                      >
                        <span className="mt-0.5">
                          <VerifiedBadge />
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="text-sm font-medium text-[#24231f]">
                              {cert.title}
                            </p>
                            <span className="rounded-full bg-[#eaf5ee] px-2.5 py-0.5 text-[11px] font-medium text-[#2f7d4f]">
                              Verified
                            </span>
                          </div>
                          <p className="mt-0.5 text-sm text-[#99948b]">
                            {cert.issuer} · certifies {cert.skill}
                          </p>
                          {cert.fileName && (
                            <p className="mt-1 inline-flex items-center gap-1.5 truncate rounded-full bg-[#f1ebf9] px-2.5 py-0.5 text-xs text-[#65527f]">
                              <span aria-hidden="true">📎</span>
                              {cert.fileName}
                            </p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>

                  {!certFormOpen ? (
                    <button
                      onClick={() => setCertFormOpen(true)}
                      className="mt-3 rounded-full border border-[#e9e5dd] bg-white px-5 py-2.5 text-sm font-medium text-[#3a3347] transition hover:bg-[#f5f3ef]"
                    >
                      + Upload certificate
                    </button>
                  ) : (
                    <div className="mt-3 rounded-2xl border border-[#e9e5dd] bg-[#faf9f6] p-4">
                      <div className="grid gap-3 md:grid-cols-2">
                        <div>
                          <label className="mb-1.5 block text-sm text-[#77736d]">
                            Skill
                          </label>
                          <div className="relative">
                            <select
                              value={certSkill}
                              onChange={(e) => setCertSkill(e.target.value)}
                              className="w-full appearance-none rounded-xl border border-[#e9e5dd] bg-white px-4 py-2.5 text-sm text-[#3a3347] outline-none focus:border-[#9b83c9]"
                            >
                              {profile.teach.map((skill) => (
                                <option key={skill.name} value={skill.name}>
                                  {skill.name}
                                </option>
                              ))}
                            </select>
                            <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#99948b]">
                              ⌄
                            </span>
                          </div>
                        </div>
                        <div>
                          <label className="mb-1.5 block text-sm text-[#77736d]">
                            Certification title
                          </label>
                          <input
                            type="text"
                            value={certTitle}
                            onChange={(e) => setCertTitle(e.target.value)}
                            placeholder="e.g. Advanced React"
                            className="w-full rounded-xl border border-[#e9e5dd] bg-white px-4 py-2.5 text-sm outline-none focus:border-[#9b83c9]"
                          />
                        </div>
                        <div>
                          <label className="mb-1.5 block text-sm text-[#77736d]">
                            Issued by
                          </label>
                          <input
                            type="text"
                            value={certIssuer}
                            onChange={(e) => setCertIssuer(e.target.value)}
                            placeholder="e.g. Coursera, DeepLearning.AI"
                            className="w-full rounded-xl border border-[#e9e5dd] bg-white px-4 py-2.5 text-sm outline-none focus:border-[#9b83c9]"
                          />
                        </div>
                        <div className="md:col-span-2">
                          <label className="mb-1.5 block text-sm text-[#77736d]">
                            Certificate file{" "}
                            <span className="text-[#c0463f]">*</span>
                          </label>
                          <input
                            type="file"
                            accept="image/*,application/pdf"
                            onChange={(e) => {
                              setCertFile(e.target.files?.[0] ?? null);
                              if (certError) setCertError("");
                            }}
                            className="w-full rounded-xl border border-[#e9e5dd] bg-white px-4 py-2 text-sm text-[#3a3347] outline-none file:mr-3 file:cursor-pointer file:rounded-full file:border-0 file:bg-[#f1ebf9] file:px-4 file:py-1.5 file:text-sm file:font-medium file:text-[#65527f] focus:border-[#9b83c9]"
                          />
                          {certFile && (
                            <p className="mt-1.5 text-xs font-medium text-[#2f7d4f]">
                              {certFile.name} ready to upload
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="mt-4 flex flex-wrap gap-3">
                        <button
                          onClick={addCertification}
                          disabled={!certFile}
                          className="rounded-full bg-[#9b83c9] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-[#8069a9] disabled:opacity-40"
                        >
                          Upload &amp; verify
                        </button>
                        <button
                          onClick={() => {
                            setCertError("");
                            setCertFile(null);
                            setCertFormOpen(false);
                          }}
                          className="rounded-full border border-[#e9e5dd] bg-white px-5 py-2.5 text-sm font-medium text-[#3a3347] transition hover:bg-[#f5f3ef]"
                        >
                          Cancel
                        </button>
                      </div>
                      {certError && (
                        <p className="mt-3 text-xs font-medium text-[#c0463f]">
                          {certError}
                        </p>
                      )}
                      <p className="mt-3 text-xs text-[#99948b]">
                        Upload your certificate file. Once uploaded, a
                        verification badge is added to that skill.
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Stats sidebar */}
            <aside className="rounded-3xl border border-[#e9e5dd] bg-white p-7">
              {[
                { label: "LIKES SENT", value: displayedLikesSent },
                { label: "MATCHES", value: displayedMatches.length },
                { label: "ACTIVE EXCHANGES", value: activeExchangeCount },
              ].map((stat, i) => (
                <div key={stat.label} className={i > 0 ? "mt-7" : ""}>
                  <p className="text-[11px] font-semibold tracking-[0.18em] text-[#99948b]">
                    {stat.label}
                  </p>
                  <p className="mt-2 text-4xl font-medium">{stat.value}</p>
                </div>
              ))}
            </aside>
          </div>
        </section>
      )}

      {/* Match popup */}
      {matchedMember && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4 backdrop-blur-sm"
          onClick={closeMatch}
        >
          <div
            className="w-full max-w-md overflow-hidden rounded-3xl bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="relative bg-gradient-to-br from-[#e8dcf5] to-[#d9c9ed] px-8 pb-8 pt-10 text-center">
              <button
                onClick={closeMatch}
                className="absolute right-4 top-4 text-2xl text-[#77736d] hover:text-[#3a3347]"
                aria-label="Close"
              >
                ×
              </button>
              <div className="flex items-center justify-center">
                <div className="flex h-24 w-24 items-center justify-center rounded-full border-4 border-white/70 bg-white/60 text-2xl font-semibold text-[#51466b]">
                  AS
                </div>
                <div className="-ml-6 flex h-24 w-24 items-center justify-center rounded-full border-4 border-white/70 bg-white/60 text-2xl font-semibold text-[#51466b]">
                  {matchedMember.initials}
                </div>
              </div>
              <h2 className="mt-5 text-3xl font-bold tracking-tight text-[#1c1a16]">
                IT&apos;S A MATCH!
              </h2>
              <p className="mt-3 text-base text-[#51466b]">
                You and{" "}
                <span className="font-semibold">{matchedMember.name}</span> are
                interested in exchanging skills.
              </p>
              <div className="mt-5 inline-flex rounded-full bg-[#1c1a16] px-5 py-2 text-sm font-medium text-white">
                {matchedMember.matchPercent}% compatible
              </div>
            </div>

            {/* Body */}
            <div className="px-8 py-7">
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <p className="text-[11px] font-semibold tracking-[0.16em] text-[#8d75bb]">
                    YOU CAN TEACH
                  </p>
                  <p className="mt-2 text-sm leading-6 text-[#3a3347]">
                    {matchedMember.youCanTeach.join(", ")}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] font-semibold tracking-[0.16em] text-[#8d75bb]">
                    {matchedMember.name.toUpperCase().split(" ")[0]} CAN TEACH
                  </p>
                  <p className="mt-2 text-sm leading-6 text-[#3a3347]">
                    {matchedMember.canTeach.map((s) => s.name).join(", ")}
                  </p>
                </div>
              </div>

              <div className="mt-6 border-t border-[#eeeae4] pt-5">
                <p className="text-[11px] font-semibold tracking-[0.16em] text-[#99948b]">
                  SHARED LEARNING OPPORTUNITIES
                </p>
                <ul className="mt-3 space-y-2.5">
                  {matchedMember.matchReasons.slice(0, 4).map((reason, i) => (
                    <li key={i} className="flex gap-2.5 text-sm leading-6 text-[#514b40]">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#9b83c9]" />
                      {reason}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                <button
                  onClick={() => startConversation(matchedMember)}
                  className="flex-1 rounded-full bg-[#1c1a16] px-6 py-3.5 text-sm font-medium text-white transition hover:bg-[#3a3347]"
                >
                  Start Conversation
                </button>
                <button
                  onClick={closeMatch}
                  className="flex-1 rounded-full border border-[#e9e5dd] bg-white px-6 py-3.5 text-sm font-medium text-[#3a3347] transition hover:bg-[#f5f3ef]"
                >
                  Continue Discovering
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <footer className="mt-12 border-t border-[#e9e5dd] px-6 py-8 md:px-12">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-3 text-sm text-[#99948b] sm:flex-row">
          <Link href="/" className="transition hover:text-[#8069a9]">
            ← Back to Workloom
          </Link>
          <p>Skill Swap · Learn something. Teach something.</p>
        </div>
      </footer>

      {signInOpen && (
        <AuthModal
          initialMode={authMode}
          onClose={() => setSignInOpen(false)}
          onSuccess={signIn}
        />
      )}
    </main>
  );
}
