/* =====================================================================
   Card settings. Most things can be changed on the card itself with the Edit button;
   this file sets the starting content and the few things the editor cannot (videos).
   Change the text, theme, photos, song and wishes, save, and refresh index.html.

   PHOTOS / VIDEO / AUDIO
   - Put your files in the assets/ folder and write the path, e.g. "assets/photos/1.jpg"
   - Leave src as "" to show a friendly placeholder instead
   - Leave videoSrc / video2Src / songUrl+songAudio empty to hide that page
   ===================================================================== */
const CARD_CONFIG = {
  theme: "blush",              // "blush" (soft pink & lavender) or "midnight" (dark rose)

  // ---- Page 1: Welcome ----
  greeting: "Happy Birthday",  // change to "Happy Anniversary", "Congratulations", ...
  year: "2026",
  recipientName: "Your Friend",
  heroSubtitle: "Every petal, every page and every little surprise here was made just for you.",
  openButton: "Open your gift 🎁",
  senderName: "Me",
  signOff: "With love,",

  // ---- Page 2: Cake (blow the candles → message appears) ----
  cakeTitle: "Make a Wish",
  cakeSub: "Tap the candles — or the button — to blow them out",
  candleCount: 5,
  blowButton: "Blow the candles 💨",
  cakeMessageTitle: "Happy Birthday! 🎂",
  cakeMessage: "Close your eyes and make a wish… 💫",
  cakeWish: "Wishing you a year full of joy, laughter and everything your heart hopes for. Thank you for being such a wonderful part of my life.",

  // ---- Page 3: Polaroid camera (one photo developed per tap, any number) ----
  cameraTitle: "Our Polaroids",
  cameraSub: "Tap the camera to develop each memory",
  cameraPhotos: [
    { src: "", caption: "The day we first met — I'm so glad I did. 😊" },
    { src: "", caption: "Laughing until it hurt. Best moments ever. 😂" },
    { src: "", caption: "Our little adventures are my favourite memories. ✨" }
  ],

  // ---- Page 4: Tilted gallery wall (up to 6; tap a photo to enlarge) ----
  galleryTitle: "Our Scrapbook",
  gallerySub: "Tap a photo to see it bigger",
  gallery: [
    // label = short text under the photo (optional), caption = full text when enlarged
    { src: "", label: "Good times 🎶", caption: "Some days are just made better with you around." },
    { src: "", caption: "Quiet walks, loud laughs 🌿" },
    { src: "", label: "Cozy moments ☕", caption: "Little moments like this are the ones I treasure most." },
    { src: "", caption: "Twinning! 🌸" },
    { src: "", label: "Silly us 🐰", caption: "Only with you can I be this silly." },
    { src: "", label: "Adventure 🏔️", caption: "Wherever we go, it's always a good time." }
  ],

  // ---- Page 5: Full-screen video (optional — leave videoSrc "" to hide) ----
  videoSrc: "",                // e.g. "assets/video/hello.mp4"
  videoCaption: "Ready for a little surprise?",   // shown before the video ("" = just a ▶ button)
  videoOptions: ["Yes! 💕", "Of course 😘"],      // buttons that start the video

  // ---- Page 6: Music (optional — leave BOTH empty to hide) ----
  musicTitle: "Our Song",
  playPrompt: "Play our song ♫",
  songName: "Your Song Title",
  songUrl: "",                 // paste a Spotify TRACK link
  songAudio: "",               // or a local file: "assets/audio/song.mp3" (plays right on the page)
  discPhoto: "",               // photo on the spinning record

  // ---- Page 7: Flip-card wishes (up to 6; remove them all to hide) ----
  wishesTitle: "Six Wishes",
  wishesSub: "Tap each card to flip it",
  wishes: [
    { icon: "🌟", text: "May this year bring you everything your heart quietly hopes for." },
    { icon: "🌸", text: "Countless new memories, each one sweeter than the last." },
    { icon: "💕", text: "May you always feel loved, even on the quiet days." },
    { icon: "☕", text: "May every heavy thought melt away and leave you light and rested." },
    { icon: "🎉", text: "More laughter, more adventures, more reasons to celebrate." },
    { icon: "✨", text: "May the magic of today follow you all year long." }
  ],
  wishesDoneTitle: "All the wishes are yours 💗",
  wishesDoneSub: "every single one comes with all my love",

  // ---- Page 8: Second video (optional — leave "" to hide) ----
  video2Src: "",               // e.g. "assets/video/surprise.mp4" (landscape video)
  video2Caption: "One more surprise…",
  video2Options: ["Show me!", "Yeahh"],

  // ---- Page 9: Heart tree (tap the little heart and the tree blooms) ----
  treeHint: "Tap the little heart 💗",
  treeTitle: "Our Little Tree",
  treeMessage: "Every heart on this tree is a reason you're special to me.",

  // ---- Page 10: Finale (tap anywhere to send hearts) ----
  finaleTitle: "Forever Grateful",
  finaleMessage: "Thank you for being you. Tap anywhere on the screen as many times as you like.",
  finaleHint: "Tap anywhere 💗",
  finaleWord: "yay!",                              // text that pops up on each tap
  finaleEmojis: ["💗", "🎉", "💖", "✨", "💕", "🎈"],   // emojis that fly up on each tap
  finaleCounter: ["love sent 💗", "loves sent 💗"],   // singular / plural counter text
  replayButton: "Read it again ↺"
};
