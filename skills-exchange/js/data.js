// Unipedia Skills Exchange data
// This file stores the sample information used by the Skills Exchange pages.

window.UNIPEDIA_DATA = {

  // Skills that students can browse
  skills: [
    {
      id: 1,
      name: "Python for beginners",
      type: "teach",
      category: "Technology",
      level: "Beginner",
      description: "I can help you write your first scripts and understand loops and functions.",
      student: "Amina K.",
      availability: "Evenings, weekends",
      active: true
    },
    {
      id: 2,
      name: "Learn acoustic guitar",
      type: "learn",
      category: "Music",
      level: "Beginner",
      description: "Looking for someone to teach me basic chords and strumming patterns.",
      student: "Yacine B.",
      availability: "Weekday afternoons",
      active: true
    },
    {
      id: 3,
      name: "Conversational French",
      type: "teach",
      category: "Languages",
      level: "Intermediate",
      description: "Weekly speaking practice, relaxed and informal.",
      student: "Lina M.",
      availability: "Weekends",
      active: true
    },
    {
      id: 4,
      name: "Learn Spanish basics",
      type: "learn",
      category: "Languages",
      level: "Beginner",
      description: "Looking for a practice partner once a week.",
      student: "You",
      availability: "Weekends",
      active: false
    },
    {
      id: 5,
      name: "Chess basics",
      type: "teach",
      category: "Other",
      level: "Beginner",
      description: "I can teach the basic rules and strategies of chess.",
      student: "Nadia S.",
      availability: "Friday afternoons",
      active: true
    }
  ],

  // Listings belonging to the current student
  mySkills: [
    {
      id: 1,
      name: "Python for beginners",
      type: "Teach",
      category: "Technology",
      active: true
    },
    {
      id: 2,
      name: "Learn Spanish basics",
      type: "Learn",
      category: "Languages",
      active: false
    }
  ],

  // Exchange requests received and sent by the current student
  requests: [
    {
      id: 10,
      direction: "received",
      skill: "Python for beginners",
      student: "Yacine B.",
      status: "Pending",
      message: "Hi! I would love to learn the basics before my programming module starts.",
      availability: "Tuesday after 5 pm"
    },
    {
      id: 11,
      direction: "received",
      skill: "Python for beginners",
      student: "Sara T.",
      status: "Accepted",
      message: "Thanks for helping with my first project.",
      availability: "Wednesday afternoon"
    },
    {
      id: 12,
      direction: "sent",
      skill: "Conversational French",
      student: "Lina M.",
      status: "Scheduled",
      message: "",
      availability: "Saturday 14:00",
      session: "Saturday 14:00, Main library, ground floor café"
    },
    {
      id: 13,
      direction: "sent",
      skill: "Guitar lessons",
      student: "Omar R.",
      status: "Pending",
      message: "",
      availability: ""
    },
    {
      id: 14,
      direction: "sent",
      skill: "Chess basics",
      student: "Nadia S.",
      status: "Rejected",
      message: "",
      availability: ""
    }
  ],

  // Public student profile
  profiles: [
    {
      student: "Amina K.",
      description: "Computer science student. Happy to share what I know.",
      skillIds: [1, 4]
    }
  ],

  // Available categories and levels
  categories: [
    "Academic",
    "Languages",
    "Music",
    "Technology",
    "Sports",
    "Life skills",
    "Other"
  ],

  levels: [
    "Beginner",
    "Intermediate",
    "Advanced"
  ]
};