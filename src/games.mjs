// Every game: text for its page and its cover art. All of it is original to rompzone.
export const games = [
  {
    slug: 'canal-dash', name: 'Canal Dash', kind: 'Runner', players: '1 player',
    line: 'Race your kayak down three lanes. Jump, duck and dodge.',
    controls: [['Swipe', 'Change lane, jump or duck'], ['Left and Right', 'Change lane'], ['Up or Space', 'Jump'], ['Down', 'Duck']],
    about: [
      'The current is fast and it only gets faster. Your kayak runs down a canal with three lanes, and something is in the way almost all the time. Jump over logs, duck under striped barriers and steer around rocks.',
      'You score for distance, and each golden float adds five points. Floats always sit in a clear lane, so they also show you a safe way through. There is never a wall of three rocks, so every row can be passed.',
    ],
    tips: ['Look at the row after the next one. The nearest row should already be decided.', 'You can duck straight out of a jump to get back down early.', 'The middle lane gives you two ways out. Go back to it when you can.'],
    art: '<path d="M0 0h400v120H0z" fill="#f2a56b"/><circle cx="292" cy="92" r="38" fill="#ffe3b0"/><path d="M0 120h400v180H0z" fill="#3f6b57"/><path d="M172 120h56l190 180H-18z" fill="#27798c"/><path d="m262 212 16-58 36-10 28 68z" fill="#5d6f80"/><rect x="84" y="172" width="86" height="20" rx="10" fill="#8a5434"/><rect x="186" y="192" width="28" height="48" rx="12" fill="#17324d"/><circle cx="200" cy="180" r="14" fill="#f0c29b"/><path d="M185 178a15 15 0 0 1 30 0z" fill="#d94f45"/><path d="m152 238 96-22" stroke="#fff" stroke-width="7" stroke-linecap="round"/><ellipse cx="200" cy="250" rx="31" ry="18" fill="#ffd166"/>', bg: '#f2a56b',
  },
  {
    slug: 'dune-rider', name: 'Dune Rider', kind: 'Driving', players: '1 player',
    line: 'Drive the dunes, catch some air and land on your wheels.',
    controls: [['Hold the right side', 'Gas'], ['Hold the left side', 'Brake'], ['Right or Up', 'Gas'], ['Left or Down', 'Brake']],
    about: [
      'Take a small buggy across desert hills that grow taller the further you go. Gas pushes you forward and the brake slows you down. In the air the same two controls turn the buggy, so you can level out before you land.',
      'Gas tips the nose up in the air, and the brake tips it down. Land with the wheels close to the sand and you drive on. Land badly and the run is over. A full flip is worth 50 points. Fuel runs down all the time, so pick up the green cans.',
    ],
    tips: ['Let go of the gas near the top of a hill if you do not want a big jump.', 'Match the buggy to the slope you will land on, not to flat ground.', 'Only try a flip from a tall hill at full speed. Small jumps are too short.'],
    art: '<circle cx="312" cy="70" r="40" fill="#ffd9a0"/><path d="M0 210q90-90 190-30t210-50v170H0z" fill="#7d4a72"/><path d="M0 200q70-10 130 30t130 20 140-60v110H0z" fill="#e39a52"/><g transform="translate(180 170) rotate(-16)"><path d="m-62-20 10-32h40l18-28h24l6 30 30 10v20z" fill="#7be0b5"/><circle cx="-18" cy="-70" r="16" fill="#fff"/><circle cx="-38" cy="-12" r="21" fill="#17324d"/><circle cx="42" cy="-12" r="21" fill="#17324d"/><circle cx="-38" cy="-12" r="8" fill="#fff"/><circle cx="42" cy="-12" r="8" fill="#fff"/></g>', bg: '#5a3a6e',
  },
  {
    slug: 'bumper-buoys', name: 'Bumper Buoys', kind: 'Action', players: '1 or 2 players',
    line: 'Bump your rival off the raft before you fall in.',
    controls: [['Drag', 'Move, against the computer'], ['WASD', 'Move yellow'], ['Arrow keys', 'Move red with two players'], ['M', 'Change one or two players']],
    about: [
      'Two buoys, one round raft and no railings. Build up speed, hit the other buoy and push it into the water. The raft shrinks during each round, so nobody can hide for long.',
      'Against the computer you play until you have lost three rounds, and it gets stronger each time you win one. With two players you share a keyboard, and the first to win five rounds takes the match. Tap the button above the raft before you move to switch.',
    ],
    tips: ['Speed matters more than position. A long run-up hits much harder.', 'Stay near the middle and let your rival do the travelling.', 'If someone charges at you near the edge, step aside. They may not be able to stop.'],
    art: '<circle cx="200" cy="162" r="118" fill="#a86a3d"/><circle cx="200" cy="150" r="118" fill="#e2b47c"/><circle cx="152" cy="150" r="42" fill="#ffd166"/><circle cx="152" cy="150" r="27" fill="none" stroke="#fff" stroke-width="9"/><circle cx="262" cy="132" r="42" fill="#ff7a6b"/><circle cx="262" cy="132" r="27" fill="none" stroke="#fff" stroke-width="9"/><path d="m204 88 4-28M222 82l16-22M188 88l-10-26" stroke="#17324d" stroke-width="8" stroke-linecap="round"/>', bg: '#1f6f8b',
  },
  {
    slug: 'kiln-drop', name: 'Kiln Drop', kind: 'Merge', players: '1 player',
    line: 'Drop matching pots together and fire a bigger one.',
    controls: [['Tap or click a column', 'Drop the pot'], ['Left and Right', 'Choose a column'], ['Space or Down', 'Drop the pot']],
    about: [
      'Pots come out of the kiln one at a time, each with a number. Drop one next to or on top of a pot with the same number and they join into the next number up. Touch two or three matching pots at once and the new pot climbs further.',
      'When pots join, the ones above them fall, and that can set off another match. Bigger pots are worth far more points. There is no timer, so take as long as you like, but the game ends when any column reaches the dashed line.',
    ],
    tips: ['Keep your biggest pot in a corner and build down towards it.', 'The next pot is shown at the top right. Plan two drops at a time.', 'Low pots under high ones are hard to reach, so clear them early.'],
    art: '<g transform="translate(32 0)"><g fill="#ffd166"><rect x="26" y="196" width="60" height="14" rx="6"/><path d="M14 210h84v44q0 26-26 26H40q-26 0-26-26z"/></g><g fill="#ffd166"><rect x="26" y="56" width="60" height="14" rx="6"/><path d="M14 70h84v44q0 26-26 26H40q-26 0-26-26z"/></g><g fill="#ff7a6b"><rect x="138" y="196" width="60" height="14" rx="6"/><path d="M126 210h84v44q0 26-26 26h-32q-26 0-26-26z"/></g><g fill="#7be0b5"><rect x="250" y="196" width="60" height="14" rx="6"/><path d="M238 210h84v44q0 26-26 26h-32q-26 0-26-26z"/></g><path d="M56 150v30m-14-12 14 14 14-14" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/></g>', bg: '#623c50',
  },
  {
    slug: 'orbit-hop', name: 'Orbit Hop', kind: 'Arcade', players: '1 player',
    line: 'Let go at the right moment and swing to the next planet.',
    controls: [['Tap or click', 'Leave the ring'], ['Space', 'Leave the ring']],
    about: [
      'Your ship circles a planet on a thin ring. Let go and it flies off in a straight line, in whatever direction it was heading. If that line crosses the ring of another planet, you are caught and start circling again.',
      'Each planet only holds for a few seconds. The coloured ring around it shows how long is left, and it empties faster the further you travel. Every planet you climb is worth one point, and if you skip one, you get the points for both.',
    ],
    tips: ['Watch where the ship is pointing, not where it is. It leaves along the ring, not away from the planet.', 'You do not need to jump on the first lap. Use one lap to find the angle, and go on the next.', 'You will often circle the other way after landing, so check the direction before you jump again.'],
    art: '<circle cx="120" cy="205" r="72" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="4"/><circle cx="120" cy="205" r="36" fill="#ffd166"/><circle cx="294" cy="92" r="58" fill="none" stroke="#7be0b5" stroke-width="7"/><circle cx="294" cy="92" r="27" fill="#ff7a6b"/><path d="M130 134 240 112" stroke="#fff" stroke-width="5" stroke-dasharray="3 14" stroke-linecap="round"/><circle cx="238" cy="112" r="12" fill="#fff"/>', bg: '#3b2f73',
  },
  {
    slug: 'lantern-drift', name: 'Lantern Drift', kind: 'Arcade', players: '1 player',
    line: 'Keep the flame alive and float past the storm clouds.',
    controls: [['Hold tap or click', 'Rise'], ['Hold Space or Up', 'Rise'], ['Let go', 'Sink']],
    about: [
      'A paper lantern is drifting over a lake at night. Hold to feed the flame and rise, let go to sink. Clouds will blow the lantern out, and so will the water below.',
      'Rising burns the flame, shown at the top left. When it is empty you can only sink, so collect the glowing sparks on the way to fill it again. The wind picks up as you go, and later clouds start to move up and down.',
    ],
    tips: ['Short presses keep you level and use much less flame than one long press.', 'Stay near the middle. It leaves you room to go over or under the next cloud.', 'Skip a spark if a cloud is close behind it. Another one always comes.'],
    art: '<path d="M0 300V230L90 165l75 60 95-85 140 100v60z" fill="#1d4163"/><circle cx="165" cy="130" r="88" fill="#ffd166" opacity=".3"/><rect x="133" y="82" width="64" height="82" rx="20" fill="#ff7a6b"/><ellipse cx="165" cy="126" rx="13" ry="24" fill="#ffd166"/><g fill="#a9bccd"><circle cx="315" cy="88" r="34"/><circle cx="288" cy="100" r="25"/><circle cx="345" cy="100" r="25"/></g><circle cx="262" cy="205" r="11" fill="#ffd166"/>', bg: '#12304c',
  },
  {
    slug: 'mirror-beam', name: 'Mirror Beam', kind: 'Puzzle', players: '1 player',
    line: 'Flip the mirrors and steer the light into the gem.',
    controls: [['Tap or click a mirror', 'Flip it'], ['Arrow keys', 'Choose a square'], ['Space or Enter', 'Flip the mirror']],
    about: [
      'A lamp on the left shines a beam across the board. Every mirror turns the light by a quarter turn, and each tap flips a mirror the other way. Send the beam into the purple gem to light it up.',
      'You start with 45 seconds, and every gem adds nine more. Boards begin with two mirrors to solve and grow to seven. Each board is made fresh when you reach it and always has a solution, but some mirrors are only there to mislead you.',
    ],
    tips: ['Work backwards. Look at which mirrors share a row or column with the gem.', 'Only mirrors the beam touches matter right now. Leave the rest alone.', 'If the beam leaves the board, the last mirror it touched is a good first flip.'],
    art: '<path d="M0 220H130V80H270V190H330" fill="none" stroke="#ffd166" stroke-opacity=".35" stroke-width="24" stroke-linejoin="round"/><path d="M0 220H130V80H270V190H330" fill="none" stroke="#ffd166" stroke-width="8" stroke-linejoin="round"/><g stroke="#fff" stroke-width="11" stroke-linecap="round"><path d="m102 248 56-56M102 108l56-56M242 52l56 56M242 162l56 56"/></g><path d="m348 145 30 45-30 45-30-45z" fill="#e3d6ff"/>', bg: '#205a72',
  },
  {
    slug: 'frost-paths', name: 'Frost Paths', kind: 'Puzzle', players: '1 player',
    line: 'Slide the fox across the ice and get it home.',
    controls: [['Swipe or drag', 'Slide that way'], ['Arrow keys or WASD', 'Slide that way']],
    about: [
      'The ice is so smooth that the fox cannot stop halfway. Once it moves, it slides until a rock or the edge of the lake stops it. Plan the stops so the fox ends up at its den.',
      'The best route shows the fewest slides that can solve the board, and you get five more than that. If you run out, you lose a heart and try the same board again. Three lost hearts end the game. Every board is checked by the game before you see it, so there is always a way home.',
    ],
    tips: ['Start at the den and ask which squares lead into it. Then find a way to one of those.', 'The edge of the lake is as useful as any rock.', 'The fox stops at the den even when it could slide past, so you only need to cross it.'],
    art: '<path d="M0 0h400v300H0z" fill="#cfe8f3"/><path d="M0 0h100v100H0zM200 0h100v100H200zM100 100h100v100H100zM300 100h100v100H300zM0 200h100v100H0zM200 200h100v100H200z" fill="#e6f5fb"/><path d="M175 150H300" stroke="#8fc0d6" stroke-width="10" stroke-dasharray="20 16"/><path d="m68 98 32 21h22l32-21-5 60-38 38-38-38z" fill="#e5603f"/><g fill="#17324d"><circle cx="95" cy="142" r="6"/><circle cx="127" cy="142" r="6"/><circle cx="111" cy="186" r="8"/><path d="M300 200v-40a42 42 0 0 1 84 0v40z"/></g><circle cx="342" cy="170" r="19" fill="#ffd166"/><rect x="212" y="215" width="76" height="70" rx="20" fill="#4a6a85"/>', bg: '#cfe8f3',
  },
  {
    slug: 'meadow-duel', name: 'Meadow Duel', kind: 'Strategy', players: '1 or 2 players',
    line: 'Plant seeds and grow the biggest patch in the meadow.',
    controls: [['Tap or click a square', 'Plant a seed'], ['Arrow keys, then Space', 'Choose and plant'], ['M', 'Change one or two players']],
    about: [
      'Two gardeners share one meadow, Sun and Berry. You take turns planting on empty squares. When the meadow is full, only the largest joined patch of each gardener counts, and the bigger one wins.',
      'Squares join up, down, left and right, not diagonally. Four rocks fall in different places each game, so no two meadows are the same. Play against the computer, or tap the button above the board before the first seed to share the screen with a friend.',
    ],
    tips: ['One big patch beats several small ones, so stay connected.', 'A seed that joins two of your patches is worth more than one that adds a single square.', 'Look at your rival first. Blocking the square between two patches can win the game.'],
    art: '<g fill="#2d6b58"><rect x="58" y="22" width="68" height="68" rx="13"/><rect x="274" y="22" width="68" height="68" rx="13"/><rect x="58" y="210" width="68" height="68" rx="13"/></g><g fill="#ffd166"><rect x="130" y="22" width="68" height="68" rx="13"/><rect x="130" y="116" width="68" height="68" rx="13"/><rect x="58" y="116" width="68" height="68" rx="13"/></g><g fill="#ff7a6b"><rect x="202" y="116" width="68" height="68" rx="13"/><rect x="274" y="116" width="68" height="68" rx="13"/><rect x="202" y="210" width="68" height="68" rx="13"/></g><rect x="274" y="210" width="68" height="68" rx="13" fill="#6d8791"/><g fill="#17324d"><circle cx="164" cy="56" r="13"/><circle cx="164" cy="150" r="13"/><circle cx="92" cy="150" r="13"/><path d="m236 134 16 16-16 16-16-16zM308 134l16 16-16 16-16-16zM236 228l16 16-16 16-16-16z"/></g>', bg: '#174238',
  },
  {
    slug: 'comet-keeper', name: 'Comet Keeper', kind: 'Arcade', players: '1 player',
    line: 'Guard your moon from comets, but let the seeds land.',
    controls: [['Move or drag', 'Aim the shield'], ['Left and Right', 'Turn the shield']],
    about: [
      'Your small moon has one curved shield, and comets are coming from every side. Turn the shield to meet each comet before it lands. A blocked comet is worth one point.',
      'Not everything in the sky is dangerous. Square golden seeds are worth three points, but only if they reach the moon, so you have to move the shield out of their way. You can take three hits, and the sky gets busier the longer you last.',
    ],
    tips: ['Deal with whatever is closest first, not whatever you noticed first.', 'Blocking a seed costs nothing but the points. When in doubt, stop the comet.', 'Rest the shield between two comets so you have less distance to turn.'],
    art: '<circle cx="200" cy="160" r="56" fill="#dfe7ee"/><g fill="#b4c3d0"><circle cx="182" cy="146" r="11"/><circle cx="218" cy="170" r="15"/><circle cx="188" cy="190" r="7"/></g><path d="M212 58a103 103 0 0 1 90 90" fill="none" stroke="#7be0b5" stroke-width="16" stroke-linecap="round"/><path d="m300 60 58-48" stroke="#ff7a6b" stroke-opacity=".55" stroke-width="16" stroke-linecap="round"/><circle cx="298" cy="62" r="19" fill="#ff7a6b"/><path d="m66 218 24 24-24 24-24-24z" fill="#ffd166"/>', bg: '#432a57',
  },
  {
    slug: 'rule-flip', name: 'Rule Flip', kind: 'Reaction', players: '1 player',
    line: 'Sort the cards fast. The rule will not stay the same.',
    controls: [['Tap the left or right half', 'Sort the card'], ['Left and Right', 'Sort the card']],
    about: [
      'Each card shows one shape. It is a circle or a square, filled or outlined, big or small. The words at the top tell you what goes left and what goes right, and only that one feature matters.',
      'After a few cards the rule changes, and the thing you were ignoring may be all that counts. You get an extra second when that happens. The timer gets shorter as your score grows, and three mistakes end the run.',
    ],
    tips: ['Colour never matters. It is only there to distract you.', 'Say the left word to yourself, and send everything else right.', 'When you see "New rule!", read before you move. The extra second is there for that.'],
    art: '<path d="M0 0h200v300H0z" fill="#b8453a"/><rect x="112" y="52" width="176" height="196" rx="24" fill="#fff"/><circle cx="200" cy="150" r="56" fill="#ffd166" stroke="#17324d" stroke-width="10"/><g fill="none" stroke="#fff" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"><path d="M76 150H28m20-22-22 22 22 22M324 150h48m-20-22 22 22-22 22"/></g>', bg: '#1f6f63',
  },
  {
    slug: 'echo-garden', name: 'Echo Garden', kind: 'Memory', players: '1 player',
    line: 'Remember the tune of the flowers, forwards and backwards.',
    controls: [['Tap or click a flower', 'Play its note'], ['1, 2, 3, 4', 'Play that flower']],
    about: [
      'Four flowers each have their own note, number and shape. They light up one after another, and you repeat what you heard. Every round adds one more note to the tune.',
      'Every third round the moon comes out and the garden turns purple. In a moon round you play the tune backwards, starting with the last note. The game needs no sound, because the flowers light up as they sing, but the notes do help.',
    ],
    tips: ['Turn the notes into a number, like 3 1 4, and say it quietly.', 'Split long tunes into groups of three or four.', 'Before round 3, 6 or 9, listen for the ending. You will need it first.'],
    art: '<g fill="#ffd166"><circle cx="105" cy="64" r="28"/><circle cx="142" cy="92" r="28"/><circle cx="128" cy="136" r="28"/><circle cx="82" cy="136" r="28"/><circle cx="68" cy="92" r="28"/></g><circle cx="105" cy="104" r="24" fill="#17324d"/><g fill="#b79cff"><circle cx="290" cy="148" r="34"/><circle cx="332" cy="190" r="34"/><circle cx="290" cy="232" r="34"/><circle cx="248" cy="190" r="34"/></g><circle cx="290" cy="190" r="26" fill="#fff"/><path d="M105 172v128M290 268v32" stroke="#7be0b5" stroke-width="10"/><path d="M176 70q26 24 0 52M204 52q44 42 0 88" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round"/>', bg: '#1c5a49',
  },
]
