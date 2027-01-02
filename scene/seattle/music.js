/* ---------- the music of the street (kit/sound.js): a light swing by day, and something slower after dark ---------- */
music(
  {
    bpm: 80,
    swing: 0.58,
    keys: 'keys',
    lead: 'vibes',
    loud: 1,
    chords: 'Fmaj9 Dm9 Gm9 Csus Am7 Dm9 Bbmaj9 Bbm6 Fmaj9 Em7/A7 Dm9 G13 Gm9 C9 Fmaj9 Bbmaj9/Csus',
    comp: [
      [1, 0.45, 1],
      [2.5, 0.3, 0.7],
      [3, 0.45, 0.9],
    ],
    bass: [
      [0, 1.2, 1],
      [2, 1.2, 0.8],
    ],
    brush: [
      [1, 0, 1],
      [1.5, 0, 0.4],
      [3, 0, 1],
      [3.5, 0, 0.5],
    ],
    melody: [
      'r:1 A4:.5 C5:.5 E5:1.5 D5:.5 C5:1 A4:1 r:2 r:.5 Bb4:.5 D5:.5 F5:.5 A5:1 G5:1 G5:2.5 r:1.5',
      'r:1 E5:.5 G5:.5 C6:1 B5:.5 G5:.5 A5:2 F5:1 r:1 r:.5 D5:.5 F5:1 A5:.5 C6:1.5 Db6:1 Bb5:1 G5:2',
      'A5:1.5 G5:.5 E5:1 C5:1 B4:.5 D5:.5 G5:1 C#5:1 E5:1 F5:2.5 E5:.5 D5:1 r:.5 B4:.5 E5:1 D5:2',
      'Bb4:1 D5:1 F5:1.5 A5:.5 G5:1 E5:.5 D5:.5 C5:2 A4:3 r:1 r:4',
    ],
  },
  () => (NIGHT.on ? 0 : 1),
);
music(
  {
    bpm: 66,
    keys: 'felt',
    lead: 'glass',
    loud: 0.95,
    chords: 'Dmaj9 Bm9 Gmaj9 Asus F#m7 Bm9 Em9 Asus Gmaj9 F#m7 Em9 Dmaj9 Bm9 Gmaj9 Em9 Asus',
    comp: [
      [0, 2.6, 0.9],
      [1.5, 1, 0.45],
      [2.5, 1.4, 0.6],
    ],
    bass: [
      [0, 2.4, 1],
      [2.5, 1.4, 0.6],
    ],
    brush: [
      [1, 0, 0.5],
      [3, 0, 0.5],
    ],
    melody: [
      'r:2 F#5:1 A5:1 C#6:3 r:1 r:2 B5:.5 A5:.5 F#5:1 E5:3 r:1',
      'r:1 E5:1 A5:1 C#6:1 D6:2.5 r:1.5 r:4 r:1 B4:.5 E5:.5 F#5:2',
      'r:8 r:1 G5:1 B5:1 E6:1 C#6:2 A5:2',
      'r:2 D5:1 F#5:1 B5:3 r:1 r:8',
    ],
  },
  () => (NIGHT.on ? 1 : 0),
);
