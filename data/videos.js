/* ═══════════════════════════════════════════════════════
   MATH MODULE 3 · THE LESSON VIDEOS (Marcos 11/16: "start planning to upgrade the hints for MM3 to the type of videos
   that were done for MM4"). 7 short animated videos in Ava's voice (videos/chNN/, made with Papermorph in
   math-module-3-videos/), one per kind of question, in HIS lesson words and HIS bar model (the smaller number always
   the top box). Each works the SAME KIND of problem with OTHER numbers (tools/check_videos.js: no real test pair, no
   pair of any site question of that kind), then shows the mistake kids make on it.
   Where they are (as in MM4, his picks 11/13):
     · Warm-Up: each 👀 Watch card IS the video; watched to the end before the steps. The Pre-Warm-Up keeps its own
       read-aloud dots-in-groups examples (Marcos 11/16: "more kids would see them in warm up").
     · Practice A, Practice B and the "try one like it" after a Practice B miss: 🎬 Show me beside every hint, and
       🎬 Watch how after a wrong answer. Never on their own. The Review and the Test have none.
═══════════════════════════════════════════════════════ */
window.MM3_VIDEOS = {
  version: '368da2e3',      // goes on every video address: a new number when a video changes (tools/sync_videos.js sets it)
  titles: {
    1: 'Find the bigger amount', 2: 'Read the bar model', 3: 'Find the smaller amount', 4: 'How many times as many',
    5: 'True or false', 6: 'Pick the equation', 7: 'Two steps: how many more',
  },
  // the Warm-Up's 👀 Watch cards, by their title (the same in every version; video.js skips the Pre-Warm-Up's)
  watch: {
    'Times as many: using multiplication to compare': 1, 'Read the bar model': 2, 'Find the smaller amount': 3,
    'How many times as many?': 4, 'True or false?': 5, 'Pick the equation': 6,
    'Two steps: how many more?': 7,
  },
  // each of the 17 spots (the same kind of question at the same spot in Practice A, Practice B and their twins) → its video
  spot: { 1: 1, 2: 6, 3: 1, 4: 3, 5: 1, 6: 5, 7: 5, 8: 5, 9: 6, 10: 7, 11: 4, 12: 1, 13: 3, 14: 6, 15: 6, 16: 6, 17: 3 },
};
