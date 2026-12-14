/* ============================================================
   BEAUMAPLES.COM — EVERYTHING YOU EDIT LIVES IN THIS FILE.

   Add a link    → copy one { ... } block, paste it, change the text.
   Remove a link → delete its { ... } block (or add  hidden: true ).
   Reorder       → move the block up or down.

   Keep the commas between blocks. Images go in the /images folder.
   ============================================================ */

window.SITE = {

  /* ---------- WHO YOU ARE ----------
     roles: the tag under your name cycles through these, one at a time.
     Add, remove or reorder freely. One role = no cycling.            */
  profile: {
    name: "Beau Maples",
    photo: "images/beau-profile-400.jpg",
    roles: [
      "Entrepreneur",
      "Operator",
      "Christian",
      "Family man",
      "Born again",
      "Brand builder",
      "Content engineer",
      "Photographer",
      "Podcaster",
      "Outdoorsman",
    ],
    lines: [],          // optional bio lines under the tag, e.g. ["I build brands"]
  },

  /* ---------- OPTIONAL EXTRAS (currently off) ----------
     ticker:  scrolling strip of words, e.g. ["Jesus", "Family", "Hard work"]
     hobbies: emoji bubbles, e.g. [{ emoji: "🦌", label: "Hunting" }]        */
  ticker: [],
  hobbies: [],

  /* ---------- SOCIAL ICONS ----------
     icon: any brand name from simpleicons.org (instagram, tiktok,
     youtube, discord, x, facebook, spotify, linkedin, twitch ...)
     or "email". Icons in the /icons folder load from this site;
     any other name is fetched from simpleicons.org.              */
  socials: [
    { icon: "instagram", label: "Instagram", url: "https://instagram.com/ibeaumaples" },
    { icon: "tiktok",    label: "TikTok",    url: "https://tiktok.com/@beaumaples" },
    { icon: "youtube",   label: "YouTube",   url: "https://youtube.com/beaumaples" },
    { icon: "discord",   label: "Discord",   url: "https://discord.gg/disciplineovermotivation" },
    { icon: "email",     label: "Email",     url: "mailto:realbeaumaples@gmail.com" },
  ],

  /* Anonymous usage counts go to your private Google Sheet ("beaumaples.com analytics").
     Delete the address to switch counting off. Add ?notrack to the page address once on
     your own phone and computer so your own visits aren't counted.                       */
  analytics: {
    url: "https://script.google.com/macros/s/AKfycbw-2LT-Tp6fMViZvyoaPJMlIRn0HgWIitedQxjdE8EmdLv57c6R09LpUF6F81f2eki-/exec",
  },

  /* Seconds between automatic slides of the business cards (0 = never auto-slide). */
  carouselSeconds: 5,

  /* ---------- BUSINESSES (big showcase cards) ----------
     image is optional. Without one, the card shows `mark` (big letters).
     Leave url empty and the card shows "Coming soon" instead of a button. */
  businesses: [
    {
      name: "Beauography",
      kind: "Media company",
      blurb: "Social media, content and creator programs for brands nationwide.",
      url: "https://www.beauography.com/",
      image: "images/beauography.jpg",
      cta: "See the work",
    },
    {
      name: "Discipline Over Motivation",
      kind: "Clothing brand",
      blurb: "Apparel for people who show up whether they feel like it or not.",
      url: "https://discipline-over-motivation.com/",
      image: "images/dom-collection.jpg",
      cta: "Shop the brand",
    },
    {
      name: "Creatorship",
      kind: "Growth agency",
      blurb: "Creatorship runs creator partnerships for brands from start to finish.",
      url: "https://creatorship.app/",
      image: "images/creatorship.jpg",
      cta: "Learn more",
    },
  ],

  /* ---------- LINKS ----------
     tag:   small label — Drop, Podcast, Affiliate, Store, Event, Video ... anything.
     image: thumbnail (optional). Or images: [..] + flashSeconds to rotate several photos.
     date:  for events, e.g. "2027-03-14" — shows a date block instead of a thumbnail.
     video: a YouTube video ID — uses the video's own thumbnail with a play button.
     featured: true — makes the card large, with the photo across the top.                */
  links: [
    {
      title: "Latest Mesh Pants Drop",
      text: "We have completely revolutionized the clothing industry with an all new product.",
      url: "https://discipline-over-motivation.com/",
      images: [                       // rotates through these; add or remove photos freely
        "images/mesh-pants-hero.jpg?v=9",
        "images/mesh-pants-5.jpg",
        "images/mesh-pants-2.jpg",
        "images/mesh-pants-6.jpg",
        "images/mesh-pants-3.jpg?v=15",
        "images/mesh-pants-4.jpg?v=16",
      ],
      flashSeconds: 3,
      tag: "Clothing Brand",
      featured: true,
    },
    {
      title: "A Name Worth Saving",
      text: "My personal podcast capturing my story, experiences, lessons, and celebrations along the way.",
      url: "https://www.youtube.com/playlist?list=PLZGctUMZKePo",
      image: "images/name-worth-saving.jpg",
      tag: "Personal Podcast",
    },
    {
      title: "DOM Podcast",
      text: "The Official Discipline Over Motivation. We talk about the brand, the mission, the wins, and the losses.",
      url: "https://www.youtube.com/@disciplineovermotivationco",
      image: "images/dom-logo.jpg",
      tag: "Clothing Brand Podcast",
    },
    {
      title: "My Amazon Store",
      text: "The gear and tools I actually use to train, build my businesses, and stay disciplined.",
      url: "https://www.amazon.com/shop/beaumaples",
      image: "images/amazon.jpg",
      tag: "Affiliate Link",
    },
    {
      title: "Nose Strips",
      text: "I saw the ads before too... I use Intake Breathing Nose Strips + Mouth Tape to enhance my quality of life.",
      url: "https://intakebreathing.superfiliate.com/BEAU",
      image: "images/nose-strips.jpg",
      tag: "Affiliate Link",
    },

    /* ---- EXAMPLES — delete `hidden: true` to switch one on ----
    {
      title: "Pop-up Shop — Downtown",
      text: "Come hang, try on the new drop.",
      url: "https://example.com/tickets",
      date: "2027-03-14",
      tag: "Event",
    },
    {
      title: "Watch: How I Built DOM",
      text: "The full story in 12 minutes.",
      url: "https://www.youtube.com/watch?v=VIDEO_ID",
      video: "VIDEO_ID",
      tag: "Video",
    },
    */
  ],

  /* ---------- "DOSE OF JESUS" POP-UP ----------
     Shows once per visit after `delaySeconds`. The cross in the top
     corner reopens it with a new verse. Add as many verses as you like
     (these are King James; swap in whichever translation you prefer).  */
  verse: {
    enabled: true,
    delaySeconds: 3,
    heading: "Here's a dose of Jesus:",
    verses: [
      { text: "I can do all things through Christ which strengtheneth me.", ref: "Philippians 4:13" },
      { text: "Commit thy works unto the LORD, and thy thoughts shall be established.", ref: "Proverbs 16:3" },
      { text: "But seek ye first the kingdom of God, and his righteousness; and all these things shall be added unto you.", ref: "Matthew 6:33" },
      { text: "Iron sharpeneth iron; so a man sharpeneth the countenance of his friend.", ref: "Proverbs 27:17" },
      { text: "For God hath not given us the spirit of fear; but of power, and of love, and of a sound mind.", ref: "2 Timothy 1:7" },
      { text: "And let us not be weary in well doing: for in due season we shall reap, if we faint not.", ref: "Galatians 6:9" },
      { text: "As for me and my house, we will serve the LORD.", ref: "Joshua 24:15" },
      { text: "The soul of the sluggard desireth, and hath nothing: but the soul of the diligent shall be made fat.", ref: "Proverbs 13:4" },
      { text: "I am come that they might have life, and that they might have it more abundantly.", ref: "John 10:10" },
    ],
  },

  footer: "",   // optional line of text at the very bottom

  /* Shown in small print at the bottom. Keep this while the page has affiliate links
     (the FTC requires a disclosure, and Amazon requires that exact sentence).        */
  disclosure: "Some links on this page are affiliate links, so I may earn a commission if you buy through them. As an Amazon Associate I earn from qualifying purchases.",
};
