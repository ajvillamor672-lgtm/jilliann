export interface Memory {
  id: string;
  type: 'valentine' | 'memory';
  title: string;
  date: string; // YYYY-MM-DD
  profilePic: string;
  message: string;
  gallery: string[];
}

// Helper to generate placeholder images
const getPlaceholder = (text: string, bgColor: string = 'ffe6f0') => 
  `https://placehold.co/600x800/${bgColor}/c24a75?text=${encodeURIComponent(text)}`;

const getProfile = (text: string) => 
  `https://placehold.co/200x200/ffadd2/550022?text=${encodeURIComponent(text)}`;

export const memories: Memory[] = [
  {
    id: "valentine-main",
    type: "valentine",
    title: "Happy Valentine's Day",
    date: "2025-02-14",
    profilePic: getProfile("Love"),
    message: "My Dearest Jilliann,\n\nFrom the moment you walked into my life, everything changed. \n\nI love you more than words can express, and I promise to make every day feel like Valentine's Day. You are my heart, my soul, and my forever.\n\nWith all my love,\nAJ",
    gallery: [] // No gallery for the main letter
  },
  {
    id: "month10",
    type: "memory",
    title: "10th Month",
    date: "2025-02-14",
    profilePic: getProfile("10M"),
    message: "Happy 10 Months! We made it to double digits. You are my heart, my soul, and my everything.",
    gallery: [getPlaceholder("Valentine"), getPlaceholder("Roses"), getPlaceholder("Us Forever"), getPlaceholder("Love")]
  },
  {
    id: "month9",
    type: "memory",
    title: "9th Month",
    date: "2025-01-14",
    profilePic: getProfile("9M"),
    message: "Nine months. We are getting closer to a year, and I'm more excited than ever.",
    gallery: [getPlaceholder("New Year"), getPlaceholder("Hug")]
  },
  {
    id: "month8",
    type: "memory",
    title: "8th Month",
    date: "2024-12-14",
    profilePic: getProfile("8M"),
    message: "Eight months of warmth, even in the cold winter. You are my sunshine.",
    gallery: [getPlaceholder("Winter Lights"), getPlaceholder("Hot Cocoa")]
  },
  {
    id: "month7",
    type: "memory",
    title: "7th Month",
    date: "2024-11-14",
    profilePic: getProfile("7M"),
    message: "Lucky number seven. I'm so lucky to have you in my life.",
    gallery: [getPlaceholder("Cozy Fall"), getPlaceholder("Movie Night")]
  },
  {
    id: "month6",
    type: "memory",
    title: "Half Year Anniversary",
    date: "2024-10-14",
    profilePic: getProfile("6M"),
    message: "Six months! Half a year of pure happiness. I love you more than words can say.",
    gallery: [getPlaceholder("Celebration"), getPlaceholder("Gift"), getPlaceholder("Smile")]
  },
  {
    id: "month5",
    type: "memory",
    title: "5th Month",
    date: "2024-09-14",
    profilePic: getProfile("5M"),
    message: "Five months strong. Every moment with you is a precious memory.",
    gallery: [getPlaceholder("Dinner Date"), getPlaceholder("Cute Moment")]
  },
  {
    id: "month4",
    type: "memory",
    title: "4th Month",
    date: "2024-08-14",
    profilePic: getProfile("4M"),
    message: "You are my favorite notification. Happy 4 months, my love.",
    gallery: [getPlaceholder("Adventure"), getPlaceholder("Holding Hands")]
  },
  {
    id: "birthday19",
    type: "memory",
    title: "19th Birthday",
    date: "2025-01-05", 
    profilePic: getProfile("19"),
    message: "Happy 19th Birthday to the most beautiful girl in the world! You deserve everything.",
    gallery: [getPlaceholder("Party"), getPlaceholder("Cake"), getPlaceholder("Birthday Girl")]
  },
  {
    id: "month3",
    type: "memory",
    title: "3rd Month",
    date: "2024-07-14",
    profilePic: getProfile("3M"),
    message: "Three months of laughter, late night talks, and falling more in love.",
    gallery: [getPlaceholder("Summer Vibes"), getPlaceholder("Ice Cream")]
  },
  {
    id: "month2",
    type: "memory",
    title: "2nd Month",
    date: "2024-06-14",
    profilePic: getProfile("2M"),
    message: "Two months in and you still make me smile every single day. Here's to us.",
    gallery: [getPlaceholder("Park Walk"), getPlaceholder("Sunset"), getPlaceholder("Selfie")]
  },
  {
    id: "month1",
    type: "memory",
    title: "1st Month Together",
    date: "2024-05-14",
    profilePic: getProfile("1M"),
    message: "It feels like we just started, yet I've known you forever. This first month has been a dream.",
    gallery: [getPlaceholder("First Date"), getPlaceholder("Coffee Run")]
  }
];