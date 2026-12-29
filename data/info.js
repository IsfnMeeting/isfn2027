/* General meeting information - edited by hand.
   Anything not confirmed is marked TBD (listed in OPEN_ITEMS.md). Never guess. */
window.INFO = {
  name: "ISFN 2027 Annual Meeting",
  edition: "The 32nd ISFN Annual Meeting",
  society: "Israel Society for Neuroscience",
  dates: "January 10–12, 2027",
  city: "Eilat",
  preliminary: true,   // remove only when Shahaf says the program is final

  // Source: sponsor invitation PDF ("Dan Hotel | Queen Of Sheba Hotel, Eilat")
  venue: {
    name: "Dan Eilat Hotel and Queen of Sheba Hotel, Eilat",
    address: "TBD",
    maps: [
      { label: "Dan Eilat Hotel", url: "https://www.google.com/maps/search/?api=1&query=Dan+Eilat+Hotel" },
      { label: "Queen of Sheba Hotel", url: "https://www.google.com/maps/search/?api=1&query=Queen+of+Sheba+Hotel+Eilat" }
    ],
    // All session halls are at the Dan Eilat (Shahaf 29.12); poster hall = Queen of Sheba (KLD program)
    hallsHotel: "Dan Eilat Hotel",
    halls: ["Fiesta Hall", "Big Hall - Half 1", "Big Hall - Half 2", "Tarshish Large Hall", "Coral Hall", "Tarshish Hall"],
    plenaryHall: "Big Hall (both halves combined)"   // all plenary lectures: Shahaf 29.12
  },

  // Plenary speakers' affiliations. Source: "brain2026 - updated 23.11.pdf". Josselyn: not in source (TBD).
  plenaryAffiliations: {
    "Prof. Itzhak Fried, MD, PhD, FACS": "Reichman University",
    "Prof. Michelle Monje-Deisseroth": "Stanford Medicine",
    "Prof. David Anderson": "Tianqiao and Chrissy Chen Institute for Neuroscience"
  },

  posterSessions: [
    { day: "sun", label: "Sunday, January 10", time: "20:30–22:30", place: "Queen of Sheba Hotel" },
    { day: "mon", label: "Monday, January 11", time: "20:30–22:30", place: "Queen of Sheba Hotel" }
  ],

  // Evening events, shown in the Program next to the generated items.
  // Source: KLD program (23.11 + 21.12 versions), via the mail window 29.12.
  // Dinner: "19:00-20:30 at each person's own hotel" - placed on Sun + Mon (the two poster evenings): confirm.
  events: [
    { day: "sun", start: "19:00", end: "20:30", kind: "event", label: "Dinner", title: "Dinner", note: "At your own hotel" },
    { day: "sun", start: "20:30", end: "22:30", kind: "poster", label: "Posters", title: "Beer and Poster – poster session A", place: "Queen of Sheba Hotel" },
    { day: "mon", start: "19:00", end: "19:30", kind: "event", label: "Regular and emeritus members only", title: "ISFN General Assembly Business Meeting", place: "Tarshish A" },   // time + title: Shahaf 29.12
    { day: "mon", start: "19:00", end: "20:30", kind: "event", label: "Dinner", title: "Dinner", note: "At your own hotel" },
    { day: "mon", start: "20:30", end: "22:30", kind: "poster", label: "Posters", title: "Beer and Poster – poster session B", place: "Queen of Sheba Hotel" },
    { day: "mon", start: "22:30", end: "24:30", kind: "event", label: "Party", title: "DJ party", place: "Fiesta Hall, Dan Eilat" }
  ],

  sections: [
    // Source: KLD program / past mails, via the mail window 29.12
    { title: "Registration", text: "Registration is through the conference registration system.", link: "https://isfn27.forms-wizard.biz/users/new", linkText: "Register" },
    { title: "Accommodation", text: "The conference hotels are the Dan Eilat and the Queen of Sheba. Both are fully booked." },
    { title: "Getting to Eilat", text: "Flight seats are offered through the registration form (outbound flight at 08:00). Very few return seats are left.\nBuses: TBD" },
    // Source: "Information for sponsoring companies - ISFN 2027.pdf" (parking on conference days, Dan Eilat Hotel)
    { title: "Parking", text: "Parking at the Dan Eilat Hotel on conference days:\n• Hotel parking, first come, first served\n• Additional parking nearby in blue-and-white zones\n• Free parking across from the hotel in the gray parking spaces" },
    { title: "Wi-Fi", text: "TBD" },
    { title: "Food", text: "TBD" }
  ],

  // Registration questions (KLD). General contact / website: TBD
  contact: { email: "isfn2027@kldltd.com", emailLabel: "Registration questions (KLD)", website: "" }
};
