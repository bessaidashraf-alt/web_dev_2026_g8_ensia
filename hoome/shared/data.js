const UNIPEDIA_DATA = {
  currentUser: {
    firstName: "Ahmed",
    fullName: "Ahmed Benali",
    initials: "AB",
    block: "Block B",
    room: "Room 204"
  },

  // Admin accounts (front-end demo only; replaced by the database later)
  admins: [
    { name: "Unipedia Team", email: "admin@ensia.edu.dz", password: "admin12345" }
  ],
  // Where a successful admin sign-in goes. Change this ONE line once the admin dashboard exists.
  adminDashboardUrl: "../adminDashboard/adminDashboard.html",

  fixitReports: [
    {
      id: "FX-101",
      title: "Leaking bathroom sink faucet",
      location: "Block B · Room 204",
      status: "In Progress",
      date: "Today, 09:30"
    }
  ],
  moneyRequests: [
    {
      id: "MN-204",
      title: "BaridiMob to Cash (3,000 DA)",
      note: "Heading to campus post office ATM at 16:00",
      amount: 3000,
      status: "Pending"
    }
  ],
  skillsExchanges: [
    {
      id: "SK-309",
      title: "C++ Recursion & Pointers Prep",
      partner: "Yasmine K. (Block A)",
      schedule: "Tomorrow · 18:00"
    }
  ]
};