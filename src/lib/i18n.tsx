import { createContext, useContext, useEffect, useState, ReactNode } from "react";

export type Lang = "en" | "kn";

type Dict = Record<string, { en: string; kn: string }>;

const DICT: Dict = {
  appName: { en: "Raitha-Varta", kn: "ರೈತ-ವಾರ್ತಾ" },
  tagline: { en: "1-minute farming wisdom, daily", kn: "ದಿನಕ್ಕೆ 1-ನಿಮಿಷದ ಕೃಷಿ ಜ್ಞಾನ" },
  navFeed: { en: "Tips", kn: "ಸಲಹೆಗಳು" },
  navAsk: { en: "Diagnose", kn: "ರೋಗ" },
  navRecommend: { en: "Crop", kn: "ಬೆಳೆ" },
  navCommunity: { en: "Community", kn: "ಸಮುದಾಯ" },
  navChat: { en: "KrishiBot", kn: "ಕೃಷಿಬಾಟ್" },
  navProfile: { en: "Profile", kn: "ಪ್ರೊಫೈಲ್" },
  filterAll: { en: "All", kn: "ಎಲ್ಲಾ" },
  swipeHint: { en: "Swipe up for next tip • → for related", kn: "ಮುಂದಿನ ಸಲಹೆಗೆ ಮೇಲೆ ಸ್ವೈಪ್ ಮಾಡಿ • → ಸಂಬಂಧಿತಕ್ಕೆ" },
  successStory: { en: "Success Story", kn: "ಯಶಸ್ವಿ ಕಥೆ" },
  askTitle: { en: "Ask an Expert", kn: "ತಜ್ಞರನ್ನು ಕೇಳಿ" },
  askSub: { en: "Snap a leaf — get an instant diagnosis", kn: "ಎಲೆಯ ಫೋಟೋ ತೆಗೆಯಿರಿ — ತಕ್ಷಣ ರೋಗ ತಿಳಿಯಿರಿ" },
  takePhoto: { en: "Take Photo", kn: "ಫೋಟೋ ತೆಗೆಯಿರಿ" },
  uploadPhoto: { en: "Upload Image", kn: "ಚಿತ್ರ ಅಪ್ಲೋಡ್ ಮಾಡಿ" },
  analyze: { en: "Analyze Disease", kn: "ರೋಗ ವಿಶ್ಲೇಷಿಸಿ" },
  analyzing: { en: "Analyzing your crop…", kn: "ನಿಮ್ಮ ಬೆಳೆ ವಿಶ್ಲೇಷಿಸಲಾಗುತ್ತಿದೆ…" },
  retake: { en: "Retake", kn: "ಮತ್ತೆ ತೆಗೆಯಿರಿ" },
  disease: { en: "Detected Disease", kn: "ಪತ್ತೆಯಾದ ರೋಗ" },
  solution: { en: "Verified Solutions", kn: "ಪರಿಶೀಲಿತ ಪರಿಹಾರ" },
  growthTip: { en: "Growth Tip", kn: "ಬೆಳವಣಿಗೆ ಸಲಹೆ" },
  recoTitle: { en: "Smart Crop Recommender", kn: "ಸ್ಮಾರ್ಟ್ ಬೆಳೆ ಶಿಫಾರಸು" },
  recoSub: { en: "Pick conditions, get the best crop", kn: "ಪರಿಸ್ಥಿತಿ ಆರಿಸಿ, ಉತ್ತಮ ಬೆಳೆ ಪಡೆಯಿರಿ" },
  soilType: { en: "Soil Type", kn: "ಮಣ್ಣಿನ ವಿಧ" },
  water: { en: "Water Availability", kn: "ನೀರಿನ ಲಭ್ಯತೆ" },
  weather: { en: "Climate", kn: "ಹವಾಮಾನ" },
  getReco: { en: "Get Recommendation", kn: "ಶಿಫಾರಸು ಪಡೆಯಿರಿ" },
  bestCrop: { en: "Best Crop For You", kn: "ನಿಮಗೆ ಉತ್ತಮ ಬೆಳೆ" },
  why: { en: "Why this works", kn: "ಇದು ಏಕೆ ಸೂಕ್ತ" },
  red: { en: "Red", kn: "ಕೆಂಪು" },
  black: { en: "Black", kn: "ಕಪ್ಪು" },
  sandy: { en: "Sandy", kn: "ಮರಳು" },
  clay: { en: "Clay", kn: "ಜೇಡಿ" },
  low: { en: "Low", kn: "ಕಡಿಮೆ" },
  medium: { en: "Medium", kn: "ಮಧ್ಯಮ" },
  high: { en: "High", kn: "ಹೆಚ್ಚು" },
  hot: { en: "Hot & Dry", kn: "ಬಿಸಿ ಮತ್ತು ಒಣ" },
  tropical: { en: "Tropical", kn: "ಉಷ್ಣವಲಯ" },
  temperate: { en: "Temperate", kn: "ಸಮಶೀತೋಷ್ಣ" },
  monsoon: { en: "Monsoon", kn: "ಮಾನ್ಸೂನ್" },
  errorAnalyze: { en: "Could not analyze. Try a clearer photo.", kn: "ವಿಶ್ಲೇಷಿಸಲಾಗಲಿಲ್ಲ. ಸ್ಪಷ್ಟ ಫೋಟೋ ಪ್ರಯತ್ನಿಸಿ." },

  // Auth
  signIn: { en: "Sign In", kn: "ಸೈನ್ ಇನ್" },
  signUp: { en: "Sign Up", kn: "ಸೈನ್ ಅಪ್" },
  signOut: { en: "Sign Out", kn: "ಸೈನ್ ಔಟ್" },
  email: { en: "Email", kn: "ಇಮೇಲ್" },
  password: { en: "Password", kn: "ಪಾಸ್‌ವರ್ಡ್" },
  username: { en: "Username", kn: "ಬಳಕೆದಾರ ಹೆಸರು" },
  displayName: { en: "Display Name", kn: "ಪ್ರದರ್ಶನ ಹೆಸರು" },
  bio: { en: "Bio", kn: "ಪರಿಚಯ" },
  noAccount: { en: "Don't have an account?", kn: "ಖಾತೆ ಇಲ್ಲವೇ?" },
  haveAccount: { en: "Already have an account?", kn: "ಈಗಾಗಲೇ ಖಾತೆ ಇದೆಯೇ?" },

  // Community
  community: { en: "Community", kn: "ಸಮುದಾಯ" },
  newPost: { en: "Share your farming update", kn: "ನಿಮ್ಮ ಕೃಷಿ ಮಾಹಿತಿ ಹಂಚಿಕೊಳ್ಳಿ" },
  whatsHappening: { en: "What's growing in your field?", kn: "ನಿಮ್ಮ ಹೊಲದಲ್ಲಿ ಏನು ಬೆಳೆಯುತ್ತಿದೆ?" },
  post: { en: "Post", kn: "ಪೋಸ್ಟ್" },
  posting: { en: "Posting…", kn: "ಪೋಸ್ಟ್ ಮಾಡುತ್ತಿದೆ…" },
  noPosts: { en: "No posts yet. Be the first to share!", kn: "ಯಾವುದೇ ಪೋಸ್ಟ್‌ಗಳಿಲ್ಲ. ಮೊದಲಿಗರಾಗಿ!" },
  addImage: { en: "Add image", kn: "ಚಿತ್ರ ಸೇರಿಸಿ" },

  // Chat
  chatTitle: { en: "KrishiBot", kn: "ಕೃಷಿಬಾಟ್" },
  chatSub: { en: "Crops • Weather • Prices • PDFs", kn: "ಬೆಳೆ • ಹವಾಮಾನ • ಬೆಲೆ • PDF" },
  typeMessage: { en: "Ask about crops, weather, prices…", kn: "ಬೆಳೆ, ಹವಾಮಾನ, ಬೆಲೆ ಬಗ್ಗೆ ಕೇಳಿ…" },
  uploadPdf: { en: "Upload PDF to summarize", kn: "ಸಾರಾಂಶಕ್ಕಾಗಿ PDF ಅಪ್ಲೋಡ್ ಮಾಡಿ" },
  summarizing: { en: "Reading your PDF…", kn: "ನಿಮ್ಮ PDF ಓದಲಾಗುತ್ತಿದೆ…" },

  // Settings / Profile
  settings: { en: "Settings", kn: "ಸೆಟ್ಟಿಂಗ್‌ಗಳು" },
  editProfile: { en: "Edit Profile", kn: "ಪ್ರೊಫೈಲ್ ಸಂಪಾದಿಸಿ" },
  saveChanges: { en: "Save Changes", kn: "ಬದಲಾವಣೆ ಉಳಿಸಿ" },
  saved: { en: "Saved!", kn: "ಉಳಿಸಲಾಗಿದೆ!" },
  changeAvatar: { en: "Change Avatar", kn: "ಅವತಾರ್ ಬದಲಿಸಿ" },
  language: { en: "Language", kn: "ಭಾಷೆ" },

  loginRequired: { en: "Please sign in to continue", kn: "ಮುಂದುವರಿಯಲು ಸೈನ್ ಇನ್ ಮಾಡಿ" },
};

interface I18nCtx {
  lang: Lang;
  setLang: (l: Lang) => void;
  t: (key: keyof typeof DICT) => string;
}
const Ctx = createContext<I18nCtx | null>(null);

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(() => (localStorage.getItem("rv-lang") as Lang) || "en");
  useEffect(() => {
    localStorage.setItem("rv-lang", lang);
    document.documentElement.lang = lang;
  }, [lang]);
  const setLang = (l: Lang) => setLangState(l);
  const t = (key: keyof typeof DICT) => DICT[key]?.[lang] ?? String(key);
  return <Ctx.Provider value={{ lang, setLang, t }}>{children}</Ctx.Provider>;
}

export function useI18n() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useI18n must be inside I18nProvider");
  return c;
}
