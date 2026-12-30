// Every game: text for its page and its medal scores. All of it is original to rompzone.
// Hand-picked rows on the home page.
export const lists = {
  lead: 'canal-dash',
  picks: ['canal-dash', 'quilt-fit', 'tidy-twister', 'dune-rider', 'pudding-putt', 'ribbon-eel', 'kiln-drop', 'honey-works', 'snow-courier', 'orbit-hop'],
  newer: ['tidy-twister', 'pudding-putt', 'puffin-pucks', 'pebble-tilt'],
}

export const games = [
  {
    slug: 'canal-dash', deep: true, name: 'Canal Dash', medals: [60, 150, 300], kind: 'Action', players: '1 player', tags: 'runner endless kayak',
    line: 'Race your kayak down three lanes. Jump, duck and dodge.',
    controls: [['Swipe', 'Change lane, jump or duck'], ['Left and Right', 'Change lane'], ['Up or Space', 'Jump'], ['Down', 'Duck']],
    about: [
      'The current is fast and it only gets faster. Your kayak runs down a canal with three lanes, and something is in the way almost all the time. Jump over logs, duck under striped barriers and steer around rocks.',
      'You score for distance, and each golden star adds five points or more: long streaks raise it to ten. Later on you can pick up a bubble, which saves you from one crash, and a magnet, which pulls in every star for eight seconds. There is never a wall of three rocks, so every row can be passed.',
    ],
    tips: ['Look at the row after the next one. The nearest row should already be decided.', 'You can duck straight out of a jump to get back down early.', 'The middle lane gives you two ways out. Go back to it when you can.'],
  },
  {
    slug: 'cabbage-watch', deep: true, fresh: true, levels: true, name: 'Cabbage Watch', medals: [60, 180, 450], kind: 'Strategy', players: '1 player', tags: 'tower defense defence garden plants waves upgrade',
    line: 'Plant a garden that fights back and save your cabbages.',
    controls: [['Tap a plant, then the grass', 'Plant it'], ['Tap a planted one', 'Upgrade or sell it'], ['Arrow keys, then Space', 'Choose a square, plant or upgrade'], ['1, 2, 3, 4', 'Choose a plant'], ['M', 'Start the next wave'], ['L', 'Sell']],
    about: [
      'Hungry pests march along the garden path towards your cabbages. Plant helpers on the grass beside it. Pea pots shoot fast, mint slows a whole group, pumpkins hit everything near where they land, and bees find their way through hard shells.',
      'Every pest you stop pays coins and a point, and each cleared wave pays five points more. Upgrade a plant twice to make it much stronger. Every fifth wave brings a big slug, which costs three cabbages if it gets through. There are three gardens, and waves keep coming until your cabbages are gone.',
    ],
    tips: ['Plant at corners, where pests stay in reach for longer.', 'One mint beside two pea pots does more than three pea pots.', 'Blue beetles have shells. Use bees or pumpkins on them.'],
  },
  {
    slug: 'drumbeetle', fresh: true, levels: true, name: 'Drumbeetle', medals: [150, 800, 4000], kind: 'Action', players: '1 player', tags: 'rhythm music runner one button beat drum',
    line: 'Run on the beat. Every drum you hit plays the tune.',
    controls: [['Tap on a red drum', 'Hop over the thorns'], ['Hold on a blue drum', 'Fly over the water'], ['Space or Up', 'The same, tap or hold']],
    about: [
      'A small beetle runs to a drum and bass beat, and one button does everything. Tap as you reach a red mushroom drum to bounce over the thorns. Hold on a blue one to fly over the water, and let go at the far side.',
      'Taps right on the beat are worth three points, and near ones are worth one. A long chain multiplies them up to four times. The band speeds up every few bars, and a missed drum costs a heart. A white ring closes in on each drum, so you can also play with the sound off.',
    ],
    tips: ['Listen for the kick drum. The mushrooms land with it, or halfway between.', 'Do not tap wildly. A stray tap breaks your chain.', 'Watch the drum under the ring and not the beetle.'],
  },
  {
    slug: 'word-trellis', fresh: true, daily: true, name: 'Word Trellis', medals: [4, 7, 9], kind: 'Puzzle', players: '1 player', tags: 'daily word words letters spelling five letter vocabulary',
    line: 'Three tangled word grids every day, the same for everyone.',
    controls: [['Drag a letter up or down', 'Swap it with another in its column'], ['Tap two letters in one column', 'Swap them'], ['Arrow keys, then Space', 'Choose and swap'], ['M', 'Hint, costs a star']],
    about: [
      'Each row of the trellis hides a five-letter word, but the letters have slipped up and down their columns. Swap two letters in the same column until every row reads as a word. The blue first letters are always right.',
      'There are three grids a day, with three, four and five words. Finish one in the fewest swaps for three stars. A few more swaps earn two, and a hint costs one. Everyone gets the same words, and new ones arrive at midnight UTC.',
    ],
    tips: ['Start with the row that has the rarest first letter.', 'Look for common endings such as -er, -ch and -st in the last two columns.', 'Work words out in your head before you swap, because every swap counts.'],
  },
  {
    slug: 'past-paws', fresh: true, name: 'Past Paws', medals: [12, 24, 36], kind: 'Puzzle', players: '1 player', tags: 'time loop platformer platform jump fox ghost clone',
    line: 'Every run you make plays again beside you. Team up with yourself.',
    controls: [['Buttons on the board', 'Run, jump and start a new run'], ['Left and Right', 'Run'], ['Up or Space', 'Jump'], ['M', 'New run'], ['L', 'Start the room over'], ['1 and 2', 'Previous and next room']],
    about: [
      'Guide a little fox to the glowing burrow. Doors and bridges only work while someone stands on the plate of the same colour, and you are alone. So stand there, press New run, and watch your past self do it again while you go on.',
      'Past selves repeat every step you took, then wait where they stopped. You can even stand on their heads. There are twelve rooms, and each gives up to three stars for using few runs. Your stars are saved on this device.',
    ],
    tips: ['A past self can press two plates if you visit both in the same run.', 'The bar at the top shows how long a run can last.', 'Stand close to a high wall before you start a new run, then climb on yourself.'],
  },
  {
    slug: 'marmalade-drift', deep: true, fresh: true, levels: true, name: 'Marmalade Drift', medals: [600, 1100, 1500], kind: 'Driving', players: '1 player', tags: 'drift racing race car cars ghost lap time trial 3d',
    line: 'Slide a toy car round the breakfast table and race your own ghost.',
    controls: [['Hold the left or right half', 'Steer'], ['Hold both halves', 'Brake'], ['Left and Right', 'Steer'], ['Down or Space', 'Brake'], ['1, 2, 3', 'Choose a track before the start']],
    about: [
      'Your toy car speeds up by itself, so all you do is steer. Hold a turn and the back slides out. The longer you slide, the bigger the boost when you let go. Pats of butter make the road slippery, which is good for long slides and bad for careless ones.',
      'A run is three laps. You earn points for sliding along the road and for quick laps. Your best lap on each track comes back as a clear blue ghost car to chase. Ghosts are saved on this device, one for each track and difficulty.',
    ],
    tips: ['Start turning before the bend, because the car keeps sliding.', 'Let go as the road straightens, so the boost points the right way.', 'The crumbs beyond the kerb are slow. A tidy bend beats a wild one.'],
  },
  {
    slug: 'acorn-storm', deep: true, fresh: true, levels: true, name: 'Acorn Storm', medals: [60, 250, 650], kind: 'Action', players: '1 player', tags: 'survival survive upgrades waves squirrel three minutes auto shooter',
    line: 'Outlast three minutes of angry clouds with upgrades you choose.',
    controls: [['Drag anywhere', 'Run'], ['Arrow keys or WASD', 'Run'], ['Tap a card, or 1, 2, 3', 'Choose an upgrade']],
    about: [
      'A storm of grumpy clouds is after a small squirrel. All you do is run, because acorns throw themselves at the nearest cloud. Clouds drop yellow sparks, and enough sparks let you choose one of three random upgrades.',
      'There are nine upgrades with five levels each, so every run turns out differently. Thunderheads arrive after 55, 110 and 155 seconds. Last three minutes to beat the storm and earn a bonus for each heart you have left.',
    ],
    tips: ['Run in wide circles, so the clouds bunch up behind you.', 'Early on, more acorns and faster throws help most.', 'Do not get stuck in a corner of the fence.'],
  },
  {
    slug: 'tidy-twister', deep: true, name: 'Tidy Twister', medals: [1000, 3500, 8000], kind: 'Action', players: '1 player', tags: 'tornado wind grow collect town 3d',
    line: 'Be the wind. Sweep up a whole town and grow.',
    controls: [['Point or drag', 'Move the twister'], ['Arrow keys', 'Move the twister']],
    about: [
      'You are a small and very tidy tornado. Start with flowers and boxes. Every thing you lift makes you grow, and a bigger twister can lift bigger things: chairs, trees, cars, houses and in the end the clock towers.',
      'You have 75 seconds. Keep lifting without a break to build a chain, which multiplies your points up to five times. Clocks add six seconds, and lightning bolts give you a burst of speed.',
    ],
    tips: ['Stay on flowers and boxes until size 2. Bigger things will not move yet.', 'Plan a path with no gaps, because a chain is worth more than one big house.', 'Save a lightning bolt for when you are big.'],
  },
  {
    slug: 'pudding-putt', deep: true, name: 'Pudding Putt', medals: [22, 32, 45], kind: 'Sports', players: '1 player', tags: 'mini golf putt dessert 3d',
    line: 'Nine holes of mini golf on a dessert table.',
    controls: [['Drag back, then let go', 'Hit the ball'], ['Arrow keys', 'Aim and set power'], ['Space', 'Hit the ball']],
    about: [
      'Play nine holes across a cake. Chocolate walls block the way, cherry bumpers kick the ball, syrup slows it down and blue arrows push it along. Pink wafers slide from side to side, so wait for the gap.',
      'Fewer strokes score more. A hole in one is worth ten points and par is worth five. After eight strokes you move on. Holes can be flipped left to right, so no two rounds are quite the same.',
    ],
    tips: ['The dots show direction and power. Red means full power.', 'A ball that is too fast jumps over the cup.', 'Use the candy cane edges for bank shots.'],
  },
  {
    slug: 'puffin-pucks', deep: true, name: 'Puffin Pucks', medals: [3, 6, 10], kind: 'Sports', players: '1 or 2 players', tags: 'air hockey two player ice 3d',
    line: 'Fast ice hockey for two puffins and one puck. Sometimes two.',
    controls: [['Drag', 'Move your puffin'], ['WASD or arrows', 'Move against the computer'], ['Two players', 'WASD against arrows, or one half each on a touch screen'], ['M', 'Change players before the start']],
    about: [
      'Slide your puffin into the puck and send it through the far goal. Against the computer, keep scoring until red has scored three times. Red gets quicker with every goal you score. Keep the puck for seven seconds and it goes to the other side.',
      'Prizes appear on the middle line and go to the puck that hits them. A star adds a second puck. A weight makes the last puffin to touch the puck much bigger for eight seconds. With a friend, the first to five goals wins.',
    ],
    tips: ['Move into the puck for a hard shot. Standing still only blocks it.', 'Bounce shots off the side wall are hard to stop.', 'Go back to your goal after every shot.'],
  },
  {
    slug: 'pebble-tilt', deep: true, name: 'Pebble Tilt', medals: [25, 60, 110], kind: 'Puzzle', players: '1 player', tags: 'marble maze tilt labyrinth 3d',
    line: 'Tilt the board and roll your pebble home.',
    controls: [['Drag', 'Tilt the board'], ['Arrow keys', 'Tilt the board']],
    about: [
      'Tilt the wooden board to roll the pebble through the maze to the green flag. Every maze is new, and they get bigger as you go. Each one you solve is worth ten points and gives you more time.',
      'Holes only sit in dead ends, so the right path is always safe. Falling in costs four seconds and sends you back to the start. Stars also sit in dead ends. Each is worth three points and three seconds.',
    ],
    tips: ['Small tilts are easier to stop than big ones.', 'Let the walls catch the pebble at corners.', 'Look for the flag first, then trace the path back.'],
  },
  {
    slug: 'dune-rider', deep: true, name: 'Dune Rider', medals: [100, 300, 700], kind: 'Driving', players: '1 player', tags: 'car hill racing buggy',
    line: 'Drive the dunes, catch some air and land on your wheels.',
    controls: [['Hold the right side', 'Gas'], ['Hold the left side', 'Brake'], ['Right or Up', 'Gas'], ['Left or Down', 'Brake']],
    about: [
      'Take a small buggy across desert hills that grow taller the further you go. Gas pushes you forward and the brake slows you down. In the air the same two controls turn the buggy, so you can level out before you land.',
      'Gas tips the nose up in the air, and the brake tips it down. Land with the wheels close to the sand and you drive on. Land badly and the run is over. A full flip is worth 50 points. Fuel runs down all the time, so pick up the green cans.',
    ],
    tips: ['Let go of the gas near the top of a hill if you do not want a big jump.', 'Match the buggy to the slope you will land on, not to flat ground.', 'Only try a flip from a tall hill at full speed. Small jumps are too short.'],
  },
  {
    slug: 'bumper-buoys', deep: true, name: 'Bumper Buoys', medals: [2, 5, 9], kind: 'Action', players: '1 or 2 players', tags: 'two player multiplayer',
    line: 'Bump your rival off the raft before you fall in.',
    controls: [['Drag', 'Move, against the computer'], ['WASD', 'Move yellow'], ['Arrow keys', 'Move red with two players'], ['M', 'Change one or two players']],
    about: [
      'Two buoys, one round raft and no railings. Build up speed, hit the other buoy and push it into the water. The raft shrinks during each round, so nobody can hide for long.',
      'Rounds move between an open raft, one with a post in the middle and one with a spinning bar. Gifts make you heavy, make you fast or freeze your rival. Against the computer you play until you have lost three rounds, and it gets stronger each time you win one. With two players you share a keyboard, and the first to win five rounds takes the match. Tap the button above the raft before you move to switch.',
    ],
    tips: ['Speed matters more than position. A long run-up hits much harder.', 'Stay near the middle and let your rival do the travelling.', 'If someone charges at you near the edge, step aside. They may not be able to stop.'],
  },
  {
    slug: 'kiln-drop', name: 'Kiln Drop', medals: [200, 800, 2500], kind: 'Puzzle', players: '1 player', tags: 'merge numbers',
    line: 'Drop matching pots together and fire a bigger one.',
    controls: [['Tap or click a column', 'Drop the pot'], ['Left and Right', 'Choose a column'], ['Space or Down', 'Drop the pot']],
    about: [
      'Pots come out of the kiln one at a time, each with a number. Drop one next to or on top of a pot with the same number and they join into the next number up. Touch two or three matching pots at once and the new pot climbs further.',
      'When pots join, the ones above them fall, and that can set off another match. Bigger pots are worth far more points. There is no timer, so take as long as you like, but the game ends when any column reaches the dashed line.',
    ],
    tips: ['Keep your biggest pot in a corner and build down towards it.', 'The next pot is shown at the top right. Plan two drops at a time.', 'Low pots under high ones are hard to reach, so clear them early.'],
  },
  {
    slug: 'frog-volley', deep: true, name: 'Frog Volley', medals: [2, 5, 10], kind: 'Sports', players: '1 or 2 players', tags: 'volleyball ball two player multiplayer jump',
    line: 'Two frogs, one net and a ball that must not land.',
    controls: [['Drag', 'Move, against the computer'], ['Drag up high', 'Jump'], ['A, D and W', 'Move and jump, yellow'], ['Arrow keys', 'Move and jump, red with two players'], ['M', 'Change one or two players']],
    about: [
      'Each frog guards its own half of the pond. The ball bounces off your head, and where it hits decides where it goes. If it lands on your side, or you touch it four times in a row, the other frog gets the point.',
      'Against the computer, you score as many points as you can before it wins five. It moves faster as you get better. With two players on one keyboard, the first to five wins.',
    ],
    tips: ['Stand a little behind the ball to send it forwards.', 'Jumping into the ball makes it fly faster and higher.', 'A shot off the side wall is hard to read. Use it when the other frog waits by the net.'],
  },
  {
    slug: 'quilt-fit', name: 'Quilt Fit', medals: [80, 250, 600], kind: 'Puzzle', players: '1 player', tags: 'blocks grid shapes rows',
    line: 'Fit the patches together and finish whole rows.',
    controls: [['Drag a patch', 'Place it'], ['Tap a patch', 'Turn it'], ['1, 2, 3', 'Choose a patch, press again to turn'], ['Arrow keys, then Space', 'Move and place']],
    about: [
      'Three patches wait under the board. Drag them onto the quilt in any order. When a whole row or column is full, it is sewn up and cleared, which leaves space for more.',
      'You can turn every patch by tapping it, so there is nearly always one more option. Each square is worth a point, and lines are worth much more when you clear several at once. The game ends when no patch fits in any direction.',
    ],
    tips: ['Try turning a patch before you decide it does not fit.', 'Two lines at once score four times as much as one.', 'Fill from the edges, and keep the middle open for big patches.'],
  },
  {
    slug: 'rope-rumble', name: 'Rope Rumble', medals: [2, 5, 10], kind: 'Action', players: '1 or 2 players', tags: 'tug of war two player multiplayer timing party',
    line: 'Pull at the right moment and win the tug of war.',
    controls: [['Tap or Space', 'Pull, against the computer'], ['Left side or A', 'Pull for yellow'], ['Right side or L', 'Pull for red'], ['M', 'Change one or two players']],
    about: [
      'Two teams, one rope and a mud puddle in the middle. A marker runs along the bar, and everyone gets one pull each time it crosses. Pull while it is in the green for a strong heave. Pull outside the green and your team slips.',
      'The closer you are to the white line, the harder the pull. Against the computer you play until you lose a round, and it gets sharper as you win. Two players can share one phone, one thumb on each side.',
    ],
    tips: ['One good pull beats a quick one. You only get one try each pass.', 'The green moves after every pass, so find it before the marker does.', 'Skipping a pass costs nothing. Slipping does.'],
  },
  {
    slug: 'teacup-tower', deep: true, name: 'Teacup Tower', medals: [8, 20, 40], kind: 'Action', players: '1 player', tags: 'stack balance tower one button',
    line: 'Stack the teacups and keep the tower in balance.',
    controls: [['Tap or click', 'Drop the cup'], ['Space', 'Drop the cup']],
    about: [
      'A cup swings from side to side above the table. Drop it on the pile and the next one appears. A cup that lands dead centre on the one below is a perfect drop and scores two points. Three perfect drops in a row make a golden cup, which adds five points and straightens the tower.',
      'Every cup keeps the spot where it landed, and the whole tower feels the weight. The balance dot shows how close it is to tipping. If you drift to one side, place the next cup a little to the other.',
    ],
    tips: ['Watch the dot, not only the top cup.', 'A deliberate small miss can save a leaning tower.', 'The hook slows down at both ends of its swing, so time your drop from there.'],
  },
  {
    slug: 'snow-courier', deep: true, name: 'Snow Courier', medals: [12, 35, 80], kind: 'Driving', players: '1 player', tags: 'sled ski slalom downhill endless',
    line: 'Steer your sled through the gates and miss the trees.',
    controls: [['Point or drag', 'Steer that way'], ['Left and Right', 'Steer']],
    about: [
      'The parcels have to get down the mountain today. Your sled runs by itself, and you steer it between pairs of flags. A gate is worth one point, and up to four when you pass many in a row. Parcels add a point, and blue ramps send you flying over the trees for two more.',
      'Miss three gates and the run is over. Hit a tree and it is over at once. The hill gets faster and the gates get narrower, but there is always a clear line from one gate to the next. Now and then a heart gives you one miss back.',
    ],
    tips: ['Look one gate ahead, and line up for it before you reach this one.', 'The sled takes a moment to turn, so steer early.', 'When a tree is close, give up the gate. A heart is cheaper than the run.'],
  },
  {
    slug: 'puddle-curl', deep: true, name: 'Puddle Curl', medals: [1, 3, 5], kind: 'Sports', players: '1 or 2 players', tags: 'curling ice stones aim two player multiplayer',
    line: 'Slide your stones to the middle and knock theirs away.',
    controls: [['Pull back, then let go', 'Slide a stone'], ['Arrow keys', 'Aim and set power'], ['Hold while it slides', 'Sweep the ice, so the stone goes further'], ['Space', 'Slide the stone, then hold to sweep'], ['M', 'Change one or two players']],
    about: [
      'Yellow and red take turns to slide three stones each across a frozen puddle. When all six have stopped, only the side with the closest stone scores. It gets a point for every stone nearer to the middle than the best rival stone, and one more for a bullseye.',
      'Stones bump each other, so the last one can change everything. A match is three rounds. Two players can pass one phone back and forth, or play on one computer. Stones that stop before the red line are taken away.',
    ],
    tips: ['A gentle stone in front can guard a good one behind it.', 'Hit a rival stone straight on and yours will often stay in its place.', 'Going last is an advantage. Save your best aim for it.'],
  },
  {
    slug: 'firefly-jar', name: 'Firefly Jar', medals: [15, 40, 90], kind: 'Action', players: '1 player', tags: 'tap reaction bugs catch',
    line: 'Catch the glowing fireflies and leave the wasps alone.',
    controls: [['Tap or click', 'Catch'], ['Arrow keys, then Space', 'Move the net and catch']],
    about: [
      'Fireflies drift through the tall grass at night. Each one has a ring that shows how long it will stay. Catch it before the ring runs out, or it flies away and takes one of your three hearts.',
      'Wasps drift around too. They are striped and pointed, with no glow and no ring, and catching one costs a heart. Leave them alone and they go away by themselves.',
    ],
    tips: ['Fast blinking means a firefly is about to leave.', 'Wait half a second when a wasp crosses in front of a firefly.', 'Work across the field in one direction and you will move less.'],
  },
  {
    slug: 'garden-flow', name: 'Garden Flow', medals: [2, 5, 9], kind: 'Puzzle', players: '1 player', tags: 'pipes water connect logic',
    line: 'Turn the pipes and bring water to every flower.',
    controls: [['Tap or click a pipe', 'Turn it'], ['Arrow keys', 'Choose a pipe'], ['Space or Enter', 'Turn the pipe']],
    about: [
      'Water starts at the red tap in the middle. Turn the pipes until it reaches every square of the garden. Squares turn green as soon as they are watered, so you can always see how far you have come.',
      'Each garden you finish adds time to the clock, and bigger gardens add more. They grow from four squares across to seven. Every garden is built from a finished layout and then mixed up, so it can always be solved.',
    ],
    tips: ['Start at the edges and corners, where most pipes only fit one way.', 'A flower has one opening. It must point at a neighbour, never at a wall.', 'Two flowers never feed each other, so do not point one at the other.'],
  },
  {
    slug: 'switch-yard', name: 'Switch Yard', medals: [10, 30, 60], kind: 'Puzzle', players: '1 player', tags: 'trains tracks sorting railway',
    line: 'Set the switches and send every train to its station.',
    controls: [['Tap or click a switch', 'Change its direction'], ['1, 2, 3', 'Change that switch']],
    about: [
      'Trains roll in from the left, each with the letter of its station. Three switches decide where they go. The bright rails show the way that is set right now.',
      'A train takes the direction a switch shows at the moment it gets there, so you can change it right behind one train and just ahead of the next. The yard gets busier and faster. Three trains at the wrong station end your shift.',
    ],
    tips: ['The first switch picks the top or bottom half. A and B are up, C and D are down.', 'Set the far switch early and the near one last.', 'With two trains close together, look at the front one first.'],
  },
  {
    slug: 'sum-trail', name: 'Sum Trail', medals: [12, 35, 70], kind: 'Brain', players: '1 player', tags: 'numbers maths adding quick',
    line: 'Draw a trail of numbers that adds up to the target.',
    controls: [['Drag across numbers', 'Draw a trail'], ['Arrow keys', 'Move and add numbers'], ['Space', 'Start or finish the trail']],
    about: [
      'You get a target number and a board of digits. Drag through neighbours, up, down or sideways, until your trail adds up to the target exactly. Let go to hand it in.',
      'A trail scores one point for each number in it, so a long way round is worth more than a short one. Every target you hit adds five seconds. The game always picks a target that can be made on the board in front of you.',
    ],
    tips: ['Big numbers get you close, and ones and twos finish the job.', 'Drag back over your trail to undo the last number.', 'When time is short, take any trail that works. When it is not, look for a longer one.'],
  },
  {
    slug: 'button-box', name: 'Button Box', medals: [8, 20, 40], kind: 'Brain', players: '1 player', tags: 'memory pairs cards matching',
    line: 'Turn the squares over and match the odd buttons.',
    controls: [['Tap or click a square', 'Turn it over'], ['Arrow keys', 'Choose a square'], ['Space or Enter', 'Turn it over']],
    about: [
      'A sewing box full of odd buttons: stars, moons, drops and more. Turn two squares over at a time and look for a pair. Pairs stay open, and the rest close again.',
      'You have a set number of tries for each box, and every try you save becomes an extra point when the box is done. Boxes grow from six pairs to ten. Every button has its own shape, so you never have to rely on colour.',
    ],
    tips: ['Open a new square first. If you know its partner, you can finish the pair in the same try.', 'Name the buttons to yourself as you see them.', 'Go row by row and not at random. Places are easier to remember that way.'],
  },
  {
    slug: 'daily-paths', deep: true, daily: true, name: 'Daily Paths', medals: [4, 7, 9], kind: 'Puzzle', players: '1 player', tags: 'daily ice fox logic challenge',
    line: 'Three new ice puzzles every day, the same for everyone.',
    controls: [['Swipe or drag', 'Slide that way'], ['Arrow keys or WASD', 'Slide that way'], ['Space', 'Start the board over']],
    about: [
      'Every day there are three new boards, and everyone in the world gets the same ones. Slide the fox to its den in as few moves as you can. It keeps going until a rock or the edge stops it, just like in Frost Paths.',
      'Match the best route to earn three stars on a board. One or two extra slides earn two stars, and any finish earns one. That makes nine stars a perfect day. There is no limit on slides or time, and you can play the day again for a better result. New boards arrive at midnight UTC.',
    ],
    tips: ['Look before you slide. The count starts with your first move.', 'If you go wrong, start the board over. It sets the count back to zero.', 'Share your stars with a friend. They will have exactly the same boards.'],
  },
  {
    slug: 'lake-laps', deep: true, name: 'Lake Laps', medals: [1, 3, 5], kind: 'Driving', players: '1 or 2 players', tags: 'racing boat race two player multiplayer',
    line: 'Race three laps around the lake, alone or with a friend.',
    controls: [['Hold left or right side', 'Steer, against the computer'], ['A and D', 'Steer yellow'], ['Left and Right', 'Steer red with two players'], ['M', 'Change one or two players']],
    about: [
      'Your boat drives itself. All you do is steer, but the water is slippery and the boat keeps sliding after you turn. Stay off the sand, because it slows you to a crawl.',
      'Against the computer you race until you lose. You race against three rivals, and every win brings a lake with a new shape and faster boats. Gold rings give a short burst of speed. Crates hold a longer one, or drop a whirlpool that spins whoever hits it. With two players you share a keyboard for a single race of three laps.',
    ],
    tips: ['Start turning before the bend. The boat needs a moment to follow.', 'Short taps hold a smoother line than long presses.', 'The inside of the lake is shorter, but the sand there costs more than it saves.'],
  },
  {
    slug: 'hoop-harbour', deep: true, name: 'Hoop Harbour', medals: [4, 12, 30], kind: 'Sports', players: '1 player', tags: 'basketball ball throw',
    line: 'Pull back, let go and drop the ball through the ring.',
    controls: [['Drag back, then let go', 'Throw'], ['Arrow keys', 'Aim and set power'], ['Space', 'Throw']],
    about: [
      'A ring hangs from a crane at the end of the pier. Pull the ball back like a sling, watch the dots to judge the throw, and let go. The ball has to fall through the ring from above.',
      'A shot that touches the rim is worth one point. A clean shot is worth two, and each clean shot in a row adds one more, up to five. The ring moves after every basket, and later it swings while you aim. Three misses end the game.',
    ],
    tips: ['High throws are easier. The ball drops straight down into the ring.', 'The dots only show the start of the throw, so picture the rest of the curve.', 'You can bounce the ball off the sides when the ring is near a wall.'],
  },
  {
    slug: 'orbit-hop', deep: true, name: 'Orbit Hop', medals: [6, 15, 35], kind: 'Action', players: '1 player', tags: 'space arcade one button',
    line: 'Let go at the right moment and swing to the next planet.',
    controls: [['Tap or click', 'Leave the ring'], ['Space', 'Leave the ring']],
    about: [
      'Your ship circles a planet on a thin ring. Let go and it flies off in a straight line, in whatever direction it was heading. If that line crosses the ring of another planet, you are caught and start circling again.',
      'Each planet only holds for a few seconds. The coloured ring around it shows how long is left, and it empties faster the further you travel. Every planet you climb is worth one point, and if you skip one, you get the points for both.',
    ],
    tips: ['Watch where the ship is pointing, not where it is. It leaves along the ring, not away from the planet.', 'You do not need to jump on the first lap. Use one lap to find the angle, and go on the next.', 'You will often circle the other way after landing, so check the direction before you jump again.'],
  },
  {
    slug: 'lantern-drift', name: 'Lantern Drift', medals: [60, 150, 300], kind: 'Action', players: '1 player', tags: 'flying arcade one button',
    line: 'Keep the flame alive and float past the storm clouds.',
    controls: [['Hold tap or click', 'Rise'], ['Hold Space or Up', 'Rise'], ['Let go', 'Sink']],
    about: [
      'A paper lantern is drifting over a lake at night. Hold to feed the flame and rise, let go to sink. Clouds will blow the lantern out, and so will the water below.',
      'Rising burns the flame, shown at the top left. When it is empty you can only sink, so collect the glowing sparks on the way to fill it again. The wind picks up as you go, and later clouds start to move up and down.',
    ],
    tips: ['Short presses keep you level and use much less flame than one long press.', 'Stay near the middle. It leaves you room to go over or under the next cloud.', 'Skip a spark if a cloud is close behind it. Another one always comes.'],
  },
  {
    slug: 'mirror-beam', name: 'Mirror Beam', medals: [4, 10, 18], kind: 'Puzzle', players: '1 player', tags: 'light logic',
    line: 'Flip the mirrors and steer the light into the gem.',
    controls: [['Tap or click a mirror', 'Flip it'], ['Arrow keys', 'Choose a square'], ['Space or Enter', 'Flip the mirror']],
    about: [
      'A lamp on the left shines a beam across the board. Every mirror turns the light by a quarter turn, and each tap flips a mirror the other way. Send the beam into the purple gem to light it up.',
      'You start with 45 seconds, and every gem adds nine more. Boards begin with two mirrors to solve and grow to seven. Each board is made fresh when you reach it and always has a solution, but some mirrors are only there to mislead you.',
    ],
    tips: ['Work backwards. Look at which mirrors share a row or column with the gem.', 'Only mirrors the beam touches matter right now. Leave the rest alone.', 'If the beam leaves the board, the last mirror it touched is a good first flip.'],
  },
  {
    slug: 'frost-paths', deep: true, name: 'Frost Paths', medals: [3, 8, 14], kind: 'Puzzle', players: '1 player', tags: 'ice sliding fox logic',
    line: 'Slide the fox across the ice and get it home.',
    controls: [['Swipe or drag', 'Slide that way'], ['Arrow keys or WASD', 'Slide that way']],
    about: [
      'The ice is so smooth that the fox cannot stop halfway. Once it moves, it slides until a rock or the edge of the lake stops it. Plan the stops so the fox ends up at its den.',
      'The best route shows the fewest slides that can solve the board, and you get five more than that. If you run out, you lose a heart and try the same board again. Three lost hearts end the game. Every board is checked by the game before you see it, so there is always a way home.',
    ],
    tips: ['Start at the den and ask which squares lead into it. Then find a way to one of those.', 'The edge of the lake is as useful as any rock.', 'The fox stops at the den even when it could slide past, so you only need to cross it.'],
  },
  {
    slug: 'meadow-duel', deep: true, name: 'Meadow Duel', medals: [9, 12, 15], kind: 'Brain', players: '1 or 2 players', tags: 'strategy board two player multiplayer',
    line: 'Plant seeds and grow the biggest patch in the meadow.',
    controls: [['Tap or click a square', 'Plant a seed'], ['Arrow keys, then Space', 'Choose and plant'], ['M', 'Change one or two players']],
    about: [
      'Two gardeners share one meadow, Sun and Berry. You take turns planting on empty squares. When the meadow is full, only the largest joined patch of each gardener counts, and the bigger one wins.',
      'Squares join up, down, left and right, not diagonally. Four rocks fall in different places each game, so no two meadows are the same. Play against the computer, or tap the button above the board before the first seed to share the screen with a friend.',
    ],
    tips: ['One big patch beats several small ones, so stay connected.', 'A seed that joins two of your patches is worth more than one that adds a single square.', 'Look at your rival first. Blocking the square between two patches can win the game.'],
  },
  {
    slug: 'comet-keeper', deep: true, name: 'Comet Keeper', medals: [15, 40, 80], kind: 'Action', players: '1 player', tags: 'space arcade shield',
    line: 'Guard your moon from comets, but let the seeds land.',
    controls: [['Move or drag', 'Aim the shield'], ['Left and Right', 'Turn the shield']],
    about: [
      'Your small moon has one curved shield, and comets are coming from every side. Turn the shield to meet each comet before it lands. A blocked comet is worth one point.',
      'Not everything in the sky is dangerous. Square golden seeds are worth three points, but only if they reach the moon, so you have to move the shield out of their way. You can take three hits, and the sky gets busier the longer you last.',
    ],
    tips: ['Deal with whatever is closest first, not whatever you noticed first.', 'Blocking a seed costs nothing but the points. When in doubt, stop the comet.', 'Rest the shield between two comets so you have less distance to turn.'],
  },
  {
    slug: 'rule-flip', name: 'Rule Flip', medals: [12, 30, 55], kind: 'Brain', players: '1 player', tags: 'reaction speed cards',
    line: 'Sort the cards fast. The rule will not stay the same.',
    controls: [['Tap the left or right half', 'Sort the card'], ['Left and Right', 'Sort the card']],
    about: [
      'Each card shows one shape. It is a circle or a square, filled or outlined, big or small. The words at the top tell you what goes left and what goes right, and only that one feature matters.',
      'After a few cards the rule changes, and the thing you were ignoring may be all that counts. You get an extra second when that happens. The timer gets shorter as your score grows, and three mistakes end the run.',
    ],
    tips: ['Colour never matters. It is only there to distract you.', 'Say the left word to yourself, and send everything else right.', 'When you see "New rule!", read before you move. The extra second is there for that.'],
  },
  {
    slug: 'echo-garden', name: 'Echo Garden', medals: [4, 8, 12], kind: 'Brain', players: '1 player', tags: 'memory music',
    line: 'Remember the tune of the flowers, forwards and backwards.',
    controls: [['Tap or click a flower', 'Play its note'], ['1, 2, 3, 4', 'Play that flower']],
    about: [
      'Four flowers each have their own note, number and shape. They light up one after another, and you repeat what you heard. Every round adds one more note to the tune.',
      'Every third round the moon comes out and the garden turns purple. In a moon round you play the tune backwards, starting with the last note. The game needs no sound, because the flowers light up as they sing, but the notes do help.',
    ],
    tips: ['Turn the notes into a number, like 3 1 4, and say it quietly.', 'Split long tunes into groups of three or four.', 'Before round 3, 6 or 9, listen for the ending. You will need it first.'],
  },
  {
    slug: 'honey-works', name: 'Honey Works', medals: [1000, 100000, 10000000], kind: 'Idle', players: '1 player', tags: 'clicker tycoon incremental bees',
    line: 'Tap the hive, hire some bees and grow a honey empire.',
    controls: [['Tap or click the hive', 'Collect honey'], ['Tap or click a row', 'Buy it'], ['Up and Down, then Space', 'Choose and use']],
    about: [
      'It starts with one hive and your own two hands. Tap to collect honey, then spend it on worker bees, flower beds and whole orchards that make honey for you. Rows turn white when you can afford them.',
      'Each thing you buy makes the next one of its kind cost a little more, so the best choice keeps changing. Your farm is saved on this device, and it is waiting when you come back. The bees rest while the game is paused or closed, so there is never a reason to leave it running.',
    ],
    tips: ['Buy two or three worker bees before your first better jar.', 'Compare what a row costs with what it makes in a second.', 'The first of a new kind is nearly always worth saving up for.'],
  },
  {
    slug: 'spring-goat', deep: true, name: 'Spring Goat', medals: [80, 250, 450], kind: 'Action', players: '1 player', tags: 'jump platform climb endless',
    line: 'Bounce up the mountain before the mist gets you.',
    controls: [['Point or drag', 'Move that way'], ['Left and Right', 'Move']],
    about: [
      'This goat never stops bouncing. You move it left and right, and it jumps by itself every time it lands. Climb from ledge to ledge while the mist rises from below.',
      'Green ledges are solid. Cracked brown ones fall after one bounce, purple ones slide from side to side, and red mushrooms throw you much higher. The mist speeds up over time, so do not wait around for the perfect jump.',
    ],
    tips: ['You pass through ledges on the way up and only land on the way down.', 'Aim for the ledge after next. The bounce is higher than it looks.', 'On a cracked ledge, choose your next one before you land.'],
  },
  {
    slug: 'bell-bouncer', name: 'Bell Bouncer', medals: [6, 20, 45], kind: 'Puzzle', players: '1 player', tags: 'aim shoot ricochet trick shot physics',
    line: 'Bank your shots off the bumpers and ring every bell.',
    controls: [['Drag to aim, then let go', 'Shoot'], ['Left and Right', 'Aim'], ['Space', 'Shoot']],
    about: [
      'You have one small cannon and only a few balls. Balls bounce off the walls and the round green bumpers, and they ring every bell they pass. Ring them all to move on.',
      'Each bell is worth a point, and every ball you have left at the end of a level is worth two. Levels are made as you play, and the game tests each one first, so there is always a way to clear it with two balls to spare. The game ends when you run out of balls with bells still silent.',
    ],
    tips: ['The dots show the first part of the path, often including the first bounce.', 'Go for the hardest bell first, while you still have balls to try again.', 'A slow curve of bounces along a wall can ring three or four bells in one shot.'],
  },
  {
    slug: 'ribbon-eel', name: 'Ribbon Eel', medals: [15, 50, 120], kind: 'Action', players: '1 player', tags: 'snake fish sea arcade loop',
    line: 'Swim a loop around the fish and catch them all at once.',
    controls: [['Point or drag', 'Swim that way'], ['Left and Right', 'Turn']],
    about: [
      'The eel leaves a glowing ribbon behind it. Cross your own ribbon to close a loop, and every fish inside is caught. One fish is worth one point, two are worth four, three are worth nine, and so on.',
      'You are always running out of air, and each fish gives a little back. Jellyfish cost you air if you bump into them, and even more if you catch one in a loop. Then the fish in that loop are lost as well, so check what is inside before you close it.',
    ],
    tips: ['One loop around four fish beats four loops around one fish.', 'The ribbon fades from the tail, so very wide loops need a tight finish.', 'When air is low, take any small loop you can get.'],
  },
]
