/* =========================================================
   Unipedia - Centralized Dynamic Data (js/data.js)
   Stores all dynamic data used across Admin and Fix It pages:
   - Logged-in user profiles & notifications
   - Platform summary statistics
   - User accounts list (Dashboard & Users management)
   - Maintenance reports & history (Staff Queue & Details)
   - Filter & role options
========================================================= */

const UNIPEDIA_DATA = {
  /* =========================================
     1. Current Session Profiles
  ========================================= */
  currentUsers: {
    admin: {
      initials: "AU",
      name: "Admin Unipedia",
      roleLabel: "Platform admin",
      email: "admin@unipedia.dz"
    },
    staff: {
      initials: "NC",
      name: "Nadia Cherif",
      roleLabel: "Maintenance staff",
      email: "n.cherif@residence.dz"
    }
  },

  /* =========================================
     2. Notifications
  ========================================= */
  notifications: {
    admin: [
      {
        id: "N-01",
        text: "New student account registered: Meriem Saadi",
        time: "Today",
        unread: true
      },
      {
        id: "N-02",
        text: "3 accounts are waiting for administrative review",
        time: "Yesterday",
        unread: true
      }
    ],
    staff: [
      {
        id: "N-101",
        text: "High urgency report R-1043: No hot water on 3rd floor",
        time: "Oct 25",
        unread: true
      },
      {
        id: "N-102",
        text: "New report R-1044 submitted for Block B - 214",
        time: "Oct 25",
        unread: true
      }
    ]
  },

  /* =========================================
     3. Admin Dashboard Summary Statistics
  ========================================= */
  dashboardStats: {
    studentAccounts: 412,
    maintenanceStaff: 6,
    openFixItReports: 23,
    pendingReviews: 3,
    totalUsersCount: 421
  },

  /* =========================================
     4. Users Data (Dashboard & Users Page)
  ========================================= */
  users: [
    {
      id: "U-101",
      name: "Meriem Saadi",
      email: "meriem.saadi@univ.dz",
      role: "Student",
      status: "Active",
      joined: "Oct 25",
      joinedRelative: "Today",
      isNewest: true
    },
    {
      id: "U-102",
      name: "Rafik Bouzid",
      email: "rafik.b@univ.dz",
      role: "Student",
      status: "Active",
      joined: "Oct 24",
      joinedRelative: "Yesterday",
      isNewest: true
    },
    {
      id: "U-103",
      name: "Nadia Cherif",
      email: "n.cherif@residence.dz",
      role: "Staff",
      status: "Active",
      joined: "Oct 20",
      joinedRelative: "Oct 20",
      isNewest: true
    },
    {
      id: "U-104",
      name: "Karim Haddad",
      email: "k.haddad@residence.dz",
      role: "Staff",
      status: "Active",
      joined: "Oct 12",
      joinedRelative: "Oct 12",
      isNewest: false
    },
    {
      id: "U-105",
      name: "Hamza Larbi",
      email: "h.larbi@univ.dz",
      role: "Student",
      status: "Disabled",
      joined: "Oct 18",
      joinedRelative: "Oct 18",
      isNewest: true
    },
    {
      id: "U-106",
      name: "Ahmed Benali",
      email: "ahmed.benali@univ.dz",
      role: "Student",
      status: "Active",
      joined: "Sep 30",
      joinedRelative: "Sep 30",
      isNewest: false
    },
    {
      id: "U-107",
      name: "Admin Unipedia",
      email: "admin@unipedia.dz",
      role: "Admin",
      status: "Active",
      joined: "Sep 01",
      joinedRelative: "Sep 01",
      isNewest: false
    }
  ],

  /* =========================================
     5. Fix It Maintenance Reports Data
  ========================================= */
  reports: [
    {
      id: "R-1044",
      title: "Water heater makes noise",
      building: "Block B",
      location: "B - 214",
      fullLocation: "Block B, Room 214",
      category: "Appliances",
      urgency: "Low",
      submitted: "Oct 25",
      status: "New",
      lastUpdate: "-",
      student: "Ahmed Benali",
      description: "The water heater makes a strange noise.",
      appointment: "",
      appointmentNote: "Not scheduled yet",
      notes: "",
      history: [
        {
          status: "New",
          note: "Report submitted",
          date: "Oct 25",
          author: "Ahmed Benali"
        }
      ]
    },
    {
      id: "R-1043",
      title: "No hot water on 3rd floor",
      building: "Block A",
      location: "A - 3rd fl.",
      fullLocation: "Block A, 3rd floor",
      category: "Plumbing",
      urgency: "High",
      submitted: "Oct 25",
      status: "New",
      lastUpdate: "-",
      student: "Meriem Saadi",
      description: "There is no hot water on the third floor.",
      appointment: "",
      appointmentNote: "Not scheduled yet",
      notes: "",
      history: [
        {
          status: "New",
          note: "Report submitted",
          date: "Oct 25",
          author: "Meriem Saadi"
        }
      ]
    },
    {
      id: "R-1042",
      title: "Leaking tap in bathroom",
      building: "Block B",
      location: "B - 214",
      fullLocation: "Block B, Room 214",
      category: "Plumbing",
      urgency: "High",
      submitted: "Oct 23",
      status: "In progress",
      lastUpdate: "Oct 24",
      student: "Ahmed Benali",
      description:
        "The tap in the bathroom drips all day and water pools on the floor. It started three days ago.",
      appointment: "2026-10-26T10:00",
      appointmentNote: "Oct 26, 2026, 10:00 - 11:00 (booked by the student)",
      notes: "Plumber scheduled.",
      history: [
        {
          status: "In progress",
          note: "Plumber scheduled",
          date: "Oct 24, 09:10",
          author: "Nadia Cherif"
        },
        {
          status: "Under review",
          note: "Report reviewed",
          date: "Oct 23, 10:40",
          author: "Nadia Cherif"
        },
        {
          status: "New",
          note: "Report submitted",
          date: "Oct 23, 08:15",
          author: "Ahmed Benali"
        }
      ]
    },
    {
      id: "R-1040",
      title: "Corridor light flickering",
      building: "Block C",
      location: "C - 1st fl.",
      fullLocation: "Block C, 1st floor",
      category: "Electrical",
      urgency: "Medium",
      submitted: "Oct 22",
      status: "Under review",
      lastUpdate: "Oct 23",
      student: "Rafik Bouzid",
      description: "The corridor light keeps flickering.",
      appointment: "",
      appointmentNote: "Not scheduled yet",
      notes: "",
      history: [
        {
          status: "Under review",
          note: "Report reviewed",
          date: "Oct 23",
          author: "Nadia Cherif"
        },
        {
          status: "New",
          note: "Report submitted",
          date: "Oct 22",
          author: "Rafik Bouzid"
        }
      ]
    },
    {
      id: "R-1038",
      title: "Broken desk lamp",
      building: "Block B",
      location: "B - 214",
      fullLocation: "Block B, Room 214",
      category: "Electrical",
      urgency: "Low",
      submitted: "Oct 20",
      status: "Under review",
      lastUpdate: "Oct 21",
      student: "Meriem Saadi",
      description: "The desk lamp is broken.",
      appointment: "",
      appointmentNote: "Not scheduled yet",
      notes: "",
      history: [
        {
          status: "Under review",
          note: "Report reviewed",
          date: "Oct 21",
          author: "Nadia Cherif"
        },
        {
          status: "New",
          note: "Report submitted",
          date: "Oct 20",
          author: "Meriem Saadi"
        }
      ]
    },
    {
      id: "R-1031",
      title: "Window will not close",
      building: "Block B",
      location: "B - 214",
      fullLocation: "Block B, Room 214",
      category: "Room & Building",
      urgency: "Medium",
      submitted: "Oct 14",
      status: "Resolved",
      lastUpdate: "Oct 18",
      student: "Ahmed Benali",
      description: "The room window cannot be closed properly.",
      appointment: "",
      appointmentNote: "Completed",
      notes: "Window repaired.",
      history: [
        {
          status: "Resolved",
          note: "Window repaired",
          date: "Oct 18",
          author: "Nadia Cherif"
        },
        {
          status: "In progress",
          note: "Repair started",
          date: "Oct 16",
          author: "Nadia Cherif"
        },
        {
          status: "New",
          note: "Report submitted",
          date: "Oct 14",
          author: "Ahmed Benali"
        }
      ]
    }
  ],

  /* =========================================
     6. Filter & Select Options
  ========================================= */
  options: {
    userRoles: ["Student", "Staff", "Admin"],
    userStatuses: ["Active", "Disabled"],
    reportStatuses: [
      "New",
      "Under review",
      "In progress",
      "Waiting for student",
      "Resolved"
    ],
    reportCategories: [
      "Plumbing",
      "Electrical",
      "Appliances",
      "Room & Building",
      "Other"
    ],
    reportUrgencies: ["Low", "Medium", "High"],
    buildings: ["Block A", "Block B", "Block C"]
  }
};