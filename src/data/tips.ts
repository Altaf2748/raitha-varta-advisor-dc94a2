import paddy from "@/assets/crop-paddy.jpg";
import areca from "@/assets/crop-areca.jpg";
import coconut from "@/assets/crop-coconut.jpg";
import tomato from "@/assets/crop-tomato.jpg";
import pest from "@/assets/crop-pest.jpg";
import farmer from "@/assets/farmer-success.jpg";

export type Crop = "paddy" | "areca" | "coconut" | "tomato";

export interface Tip {
  id: string;
  crop: Crop;
  image: string;
  title: { en: string; kn: string };
  body: { en: string; kn: string };
  expert: { en: string; kn: string };
  type?: "tip" | "story";
  related?: { id: string; image: string; title: { en: string; kn: string }; body: { en: string; kn: string } }[];
}

export const CROPS: { id: Crop | "all"; label: { en: string; kn: string }; emoji: string }[] = [
  { id: "all", label: { en: "All", kn: "ಎಲ್ಲಾ" }, emoji: "🌱" },
  { id: "paddy", label: { en: "Paddy", kn: "ಭತ್ತ" }, emoji: "🌾" },
  { id: "areca", label: { en: "Areca nut", kn: "ಅಡಿಕೆ" }, emoji: "🌴" },
  { id: "coconut", label: { en: "Coconut", kn: "ತೆಂಗು" }, emoji: "🥥" },
  { id: "tomato", label: { en: "Tomato", kn: "ಟೊಮೆಟೊ" }, emoji: "🍅" },
];

export const TIPS: Tip[] = [
  {
    id: "p1",
    crop: "paddy",
    image: paddy,
    title: { en: "Stop Stem Borer Early", kn: "ಕಾಂಡ ಕೊರಕವನ್ನು ಬೇಗ ತಡೆಯಿರಿ" },
    body: {
      en: "Spray Cartap Hydrochloride 50 SP at 2g/L when you see dead-heart shoots. Apply in the cool of evening for best results.",
      kn: "ಮೃತ-ಹೃದಯ ಚಿಗುರು ಕಂಡಾಗ ಕಾರ್ಟಾಪ್ ಹೈಡ್ರೋಕ್ಲೋರೈಡ್ 50 SP ಅನ್ನು 2g/L ನಲ್ಲಿ ಸಿಂಪಡಿಸಿ. ಸಂಜೆ ಸಮಯದಲ್ಲಿ ಮಾಡಿದರೆ ಉತ್ತಮ.",
    },
    expert: { en: "Dr. K. Nayak • UAS Bengaluru", kn: "ಡಾ. ಕೆ. ನಾಯಕ್ • UAS ಬೆಂಗಳೂರು" },
    related: [
      {
        id: "p1a",
        image: paddy,
        title: { en: "Water Level Tip", kn: "ನೀರಿನ ಮಟ್ಟ ಸಲಹೆ" },
        body: { en: "Maintain 5cm water during tillering — boosts yield 12%.", kn: "ಟಿಲ್ಲರಿಂಗ್ ಸಮಯದಲ್ಲಿ 5cm ನೀರು ಇರಿಸಿ — ಇಳುವರಿ 12% ಹೆಚ್ಚಳ." },
      },
      {
        id: "p1b",
        image: pest,
        title: { en: "Spot Blast Disease", kn: "ಬ್ಲಾಸ್ಟ್ ರೋಗ ಗುರುತಿಸಿ" },
        body: { en: "Diamond-shaped grey spots = rice blast. Spray Tricyclazole 0.6g/L.", kn: "ಡೈಮಂಡ್ ಆಕಾರದ ಬೂದು ಚುಕ್ಕೆ = ರೈಸ್ ಬ್ಲಾಸ್ಟ್. ಟ್ರೈಸೈಕ್ಲಜೋಲ್ 0.6g/L ಸಿಂಪಡಿಸಿ." },
      },
    ],
  },
  {
    id: "story1",
    crop: "paddy",
    image: farmer,
    type: "story",
    title: { en: "Ramesh tripled his paddy yield", kn: "ರಮೇಶ್ ಭತ್ತದ ಇಳುವರಿ ಮೂರು ಪಟ್ಟು ಹೆಚ್ಚಿಸಿದರು" },
    body: {
      en: "Mandya farmer used SRI method + neem cake. Yield jumped from 18 to 52 quintals/acre this season.",
      kn: "ಮಂಡ್ಯ ರೈತ SRI ವಿಧಾನ + ಬೇವಿನ ಹಿಂಡಿ ಬಳಸಿದರು. ಇಳುವರಿ 18 ರಿಂದ 52 ಕ್ವಿಂಟಾಲ್/ಎಕರೆಗೆ ಏರಿತು.",
    },
    expert: { en: "Ramesh Gowda • Mandya", kn: "ರಮೇಶ್ ಗೌಡ • ಮಂಡ್ಯ" },
  },
  {
    id: "a1",
    crop: "areca",
    image: areca,
    title: { en: "Beat Mahali Disease", kn: "ಮಹಾಳಿ ರೋಗ ಸೋಲಿಸಿ" },
    body: {
      en: "Spray 1% Bordeaux mixture on bunches before monsoon onset. Repeat every 40 days through rainy season.",
      kn: "ಮಾನ್ಸೂನ್ ಆರಂಭಕ್ಕೂ ಮೊದಲು ಗೊಂಚಲುಗಳ ಮೇಲೆ 1% ಬೋರ್ಡೊ ಮಿಶ್ರಣ ಸಿಂಪಡಿಸಿ. ಮಳೆಗಾಲದಲ್ಲಿ 40 ದಿನಗಳಿಗೊಮ್ಮೆ ಪುನರಾವರ್ತಿಸಿ.",
    },
    expert: { en: "CPCRI Vittal", kn: "CPCRI ವಿಟ್ಲ" },
    related: [
      {
        id: "a1a",
        image: areca,
        title: { en: "Yellow Leaf? Add Boron", kn: "ಹಳದಿ ಎಲೆ? ಬೋರಾನ್ ಸೇರಿಸಿ" },
        body: { en: "Apply 50g Borax per palm yearly to fix yellowing crowns.", kn: "ಪ್ರತಿ ತಾಳೆಗೆ ವರ್ಷಕ್ಕೆ 50g ಬೋರಾಕ್ಸ್ ಹಾಕಿ — ಹಳದಿ ಸರಿಪಡಿಸುತ್ತದೆ." },
      },
    ],
  },
  {
    id: "c1",
    crop: "coconut",
    image: coconut,
    title: { en: "Stop Rhinoceros Beetle", kn: "ಘೇಂಡಾಮೃಗ ದುಂಬಿ ತಡೆಯಿರಿ" },
    body: {
      en: "Place 3 naphthalene balls in the topmost leaf axil every 45 days. Cheap, safe, 90% effective.",
      kn: "ಪ್ರತಿ 45 ದಿನಗಳಿಗೊಮ್ಮೆ ಮೇಲಿನ ಎಲೆ ಸಂದಿಯಲ್ಲಿ 3 ನಾಫ್ತಲೀನ್ ಗುಳಿಗೆ ಇಡಿ. ಅಗ್ಗ, ಸುರಕ್ಷಿತ, 90% ಪರಿಣಾಮಕಾರಿ.",
    },
    expert: { en: "ICAR-CPCRI", kn: "ICAR-CPCRI" },
    related: [
      {
        id: "c1a",
        image: coconut,
        title: { en: "Drip Irrigation Wins", kn: "ಡ್ರಿಪ್ ನೀರಾವರಿ ಗೆಲುವು" },
        body: { en: "30L/palm/day via drip — saves 60% water vs flood.", kn: "ಡ್ರಿಪ್ ಮೂಲಕ ಪ್ರತಿ ತಾಳೆಗೆ 30L/ದಿನ — 60% ನೀರು ಉಳಿತಾಯ." },
      },
    ],
  },
  {
    id: "t1",
    crop: "tomato",
    image: tomato,
    title: { en: "Beat Early Blight", kn: "ಆರಂಭಿಕ ಬ್ಲೈಟ್ ಸೋಲಿಸಿ" },
    body: {
      en: "Spray Mancozeb 75 WP at 2.5g/L when first concentric brown rings appear. Mulch with straw to reduce splash.",
      kn: "ಮೊದಲ ಕಂದು ವೃತ್ತಗಳು ಕಾಣಿಸಿಕೊಂಡಾಗ ಮ್ಯಾಂಕೋಜೆಬ್ 75 WP ಅನ್ನು 2.5g/L ನಲ್ಲಿ ಸಿಂಪಡಿಸಿ. ಒಣಹುಲ್ಲಿನ ಮಲ್ಚ್ ಬಳಸಿ.",
    },
    expert: { en: "IIHR Bengaluru", kn: "IIHR ಬೆಂಗಳೂರು" },
    related: [
      {
        id: "t1a",
        image: tomato,
        title: { en: "Stake Early, Harvest Big", kn: "ಬೇಗ ಆಧಾರ ಕೊಡಿ" },
        body: { en: "Stake plants at 30cm — fruits stay clean, yields rise 25%.", kn: "30cm ನಲ್ಲಿ ಆಧಾರ ಕೊಡಿ — ಹಣ್ಣು ಶುದ್ಧ, ಇಳುವರಿ 25% ಹೆಚ್ಚು." },
      },
    ],
  },
  {
    id: "p2",
    crop: "paddy",
    image: paddy,
    title: { en: "Zinc Deficiency Fix", kn: "ಸತುವಿನ ಕೊರತೆ ಪರಿಹಾರ" },
    body: {
      en: "Bronze patches on lower leaves? Apply 25kg ZnSO4 per hectare before transplanting. Seedlings recover in 10 days.",
      kn: "ಕೆಳಗಿನ ಎಲೆಗಳ ಮೇಲೆ ಕಂಚಿನ ಪ್ಯಾಚ್? ನಾಟಿಗೆ ಮೊದಲು ಪ್ರತಿ ಹೆಕ್ಟೇರ್‌ಗೆ 25kg ZnSO4 ಹಾಕಿ. 10 ದಿನಗಳಲ್ಲಿ ಚೇತರಿಕೆ.",
    },
    expert: { en: "Dr. S. Manjunath • UAS Dharwad", kn: "ಡಾ. ಎಸ್. ಮಂಜುನಾಥ್ • UAS ಧಾರವಾಡ" },
  },
  {
    id: "story2",
    crop: "tomato",
    image: farmer,
    type: "story",
    title: { en: "Lakshmi earned ₹3L from polyhouse", kn: "ಲಕ್ಷ್ಮಿ ಪಾಲಿಹೌಸ್‌ನಿಂದ ₹3 ಲಕ್ಷ ಗಳಿಸಿದರು" },
    body: {
      en: "Kolar farmer switched to drip + mulch in 1/4 acre polyhouse. Earned ₹3 lakh in one tomato cycle of 5 months.",
      kn: "ಕೋಲಾರದ ರೈತ 1/4 ಎಕರೆ ಪಾಲಿಹೌಸ್‌ನಲ್ಲಿ ಡ್ರಿಪ್ + ಮಲ್ಚ್ ಅಳವಡಿಸಿಕೊಂಡರು. 5 ತಿಂಗಳ ಒಂದು ಟೊಮೆಟೊ ಚಕ್ರದಲ್ಲಿ ₹3 ಲಕ್ಷ ಗಳಿಸಿದರು.",
    },
    expert: { en: "Lakshmi Devi • Kolar", kn: "ಲಕ್ಷ್ಮಿ ದೇವಿ • ಕೋಲಾರ" },
  },
  {
    id: "c2",
    crop: "coconut",
    image: coconut,
    title: { en: "Boost Nut Set with Salt", kn: "ಉಪ್ಪಿನಿಂದ ಕಾಯಿ ಸೆಟ್ ಹೆಚ್ಚಿಸಿ" },
    body: {
      en: "Apply 2kg common salt per palm yearly in coastal soils. Improves potash uptake and increases nut count by 20%.",
      kn: "ಕರಾವಳಿ ಮಣ್ಣಿನಲ್ಲಿ ಪ್ರತಿ ತಾಳೆಗೆ ವರ್ಷಕ್ಕೆ 2kg ಸಾಮಾನ್ಯ ಉಪ್ಪು ಹಾಕಿ. ಕಾಯಿ ಸಂಖ್ಯೆ 20% ಹೆಚ್ಚಿಸುತ್ತದೆ.",
    },
    expert: { en: "ICAR-CPCRI Kasaragod", kn: "ICAR-CPCRI ಕಾಸರಗೋಡು" },
  },
  {
    id: "a2",
    crop: "areca",
    image: areca,
    title: { en: "Inter-crop with Banana", kn: "ಬಾಳೆಯೊಂದಿಗೆ ಅಂತರ ಬೆಳೆ" },
    body: {
      en: "Plant banana between areca rows in years 1-4. Earns ₹40,000/acre extra while areca matures. Shares irrigation.",
      kn: "1-4 ವರ್ಷಗಳಲ್ಲಿ ಅಡಿಕೆ ಸಾಲುಗಳ ನಡುವೆ ಬಾಳೆ ನೆಡಿ. ಪ್ರತಿ ಎಕರೆಗೆ ಹೆಚ್ಚುವರಿ ₹40,000 ಗಳಿಕೆ.",
    },
    expert: { en: "KVK Shivamogga", kn: "KVK ಶಿವಮೊಗ್ಗ" },
  },
  {
    id: "t2",
    crop: "tomato",
    image: tomato,
    title: { en: "Trap Fruit Borer Naturally", kn: "ಹಣ್ಣು ಕೊರಕವನ್ನು ನೈಸರ್ಗಿಕವಾಗಿ ಹಿಡಿಯಿರಿ" },
    body: {
      en: "Install 8 pheromone traps per acre. Replace lures every 21 days. Cuts pesticide spray by 50%.",
      kn: "ಪ್ರತಿ ಎಕರೆಗೆ 8 ಫೆರೋಮೋನ್ ಬಲೆಗಳನ್ನು ಸ್ಥಾಪಿಸಿ. 21 ದಿನಗಳಿಗೊಮ್ಮೆ ಲ್ಯೂರ್ ಬದಲಿಸಿ. ಸ್ಪ್ರೇ 50% ಕಡಿಮೆ.",
    },
    expert: { en: "IIHR Bengaluru", kn: "IIHR ಬೆಂಗಳೂರು" },
  },
  {
    id: "story3",
    crop: "areca",
    image: farmer,
    type: "story",
    title: { en: "Suresh saved his crop with neem oil", kn: "ಸುರೇಶ್ ಬೇವಿನ ಎಣ್ಣೆಯಿಂದ ಬೆಳೆ ಉಳಿಸಿದರು" },
    body: {
      en: "Shivamogga farmer replaced chemical sprays with 5% neem oil. Saved ₹18,000/acre and got organic certification.",
      kn: "ಶಿವಮೊಗ್ಗದ ರೈತ ರಾಸಾಯನಿಕ ಸ್ಪ್ರೇಗಳ ಬದಲು 5% ಬೇವಿನ ಎಣ್ಣೆ ಬಳಸಿದರು. ₹18,000/ಎಕರೆ ಉಳಿಸಿ ಸಾವಯವ ಪ್ರಮಾಣಪತ್ರ ಪಡೆದರು.",
    },
    expert: { en: "Suresh Patil • Shivamogga", kn: "ಸುರೇಶ್ ಪಾಟೀಲ್ • ಶಿವಮೊಗ್ಗ" },
  },
];
