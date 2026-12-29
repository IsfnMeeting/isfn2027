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
    halls: ["Fiesta Hall", "Big Hall - Half 1", "Big Hall - Half 2", "Tarshish Large Hall", "Coral Hall", "Tarshish Hall"],
    plenaryHall: "TBD"
  },

  // Plenary speakers' affiliations. Source: "brain2026 - updated 23.11.pdf". Josselyn: not in source (TBD).
  plenaryAffiliations: {
    "Prof. Itzhak Fried, MD, PhD, FACS": "Reichman University",
    "Prof. Michelle Monje-Deisseroth": "Stanford Medicine",
    "Prof. David Anderson": "Tianqiao and Chrissy Chen Institute for Neuroscience"
  },

  posterSessions: [
    { day: "sun", label: "Sunday, January 10", time: "TBD", place: "TBD" },
    { day: "mon", label: "Monday, January 11", time: "TBD", place: "TBD" }
  ],

  sections: [
    { title: "Registration", text: "TBD" },
    { title: "Accommodation", text: "TBD" },
    { title: "Getting to Eilat", text: "TBD" },
    // Source: "Information for sponsoring companies - ISFN 2027.pdf" (parking on conference days, Dan Eilat Hotel)
    { title: "Parking", text: "Parking at the Dan Eilat Hotel on conference days:\n• Hotel parking, first come, first served\n• Additional parking nearby in blue-and-white zones\n• Free parking across from the hotel in the gray parking spaces" },
    { title: "Wi-Fi", text: "TBD" },
    { title: "Food", text: "TBD" }
  ],

  contact: { email: "", website: "" }   // TBD
};
