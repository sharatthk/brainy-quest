// Scratch Studio: original lessons and quizzes that teach every block category of Scratch, the free block
// coding language made by the MIT Media Lab. Same unit format as js/coding/content.js (see the add-content
// skill), plus an optional `blocks` field on any question: a script in the format of js/scratch/blocks.js,
// drawn as Scratch-style blocks under the prompt.
import { script } from './blocks.js';

// Each section ends with a "Make it in Scratch" challenge to build in the real Scratch editor: a goal, the
// blocks to use (shown as loose blocks, not the finished script), and a hint.
const C = (title, goal, blocks, hint) => ({ title, goal, blocks, hint });

export const SCRATCH_SECTIONS = [
  { id: 'start', title: 'Getting Started', emoji: '🚀', challenge: C('Say hello', 'Make the cat say hello when you click the green flag, then say your name.',
    ['events when green flag clicked', 'looks say [Hello!] for (2) seconds'], 'Snap two say blocks under the green flag hat. Type your name in the second one.') },
  { id: 'motion', title: 'Motion Blocks', emoji: '🏃', challenge: C('Pace the stage', 'Make a sprite walk back and forth across the stage forever, without turning upside down.',
    ['control forever', 'motion move (10) steps', 'motion if on edge, bounce', 'motion set rotation style [left-right v]'], 'Set the rotation style once at the start, then put move and bounce inside forever.') },
  { id: 'looks', title: 'Looks & Sound', emoji: '🎭', challenge: C('Dance party', 'Make a sprite dance: switch costumes, change color and play music at the same time.',
    ['looks next costume', 'looks change [color v] effect by (25)', 'sound start sound [Dance Around v]', 'control wait (0.3) seconds'], 'Use two scripts under the green flag: one loops the music, one loops the costume and color changes.') },
  { id: 'events', title: 'Events', emoji: '🚩', challenge: C('Two sprites talk', 'Make two sprites have a short chat that takes turns, using a message.',
    ['events broadcast [your turn v]', 'events when I receive [your turn v]', 'looks say [Hi there!] for (2) seconds'], 'The first sprite speaks, then broadcasts. The second sprite answers in a "when I receive" script.') },
  { id: 'control', title: 'Control', emoji: '🔁', challenge: C('Snowfall', 'Make it snow: one snowflake sprite makes clones that fall from random places.',
    ['control create clone of [myself v]', 'control when I start as a clone', 'motion go to x: (pick random (-240) to (240) :: operators) y: (180)', 'motion change y by (-5)', 'control delete this clone'], 'Hide the original snowflake. Each clone falls in a repeat until it touches the edge, then deletes itself.') },
  { id: 'sensing', title: 'Sensing', emoji: '👀', challenge: C('Chase the mouse', 'Make a sprite follow your mouse and say "Got you!" when it touches the mouse pointer.',
    ['motion point towards [mouse-pointer v]', 'motion move (5) steps', 'control if <touching [mouse-pointer v]? :: sensing> then', 'looks say [Got you!] for (1) seconds'], 'Put point towards, move and the if block inside a forever loop.') },
  { id: 'operators', title: 'Operators', emoji: '🔢', challenge: C('Math quiz bot', 'Make a sprite ask a random addition question and say if the answer is right.',
    ['sensing ask [What is 3 + 4?] and wait', 'operators pick random (1) to (10)', 'control if <(answer :: sensing) = (7)> then', 'looks say [Correct!] for (2) seconds'], 'Store two random numbers in variables, use join to build the question, then compare answer with their sum.') },
  { id: 'data', title: 'Variables, Lists & My Blocks', emoji: '📦', challenge: C('Click counter', 'Make a score that goes up by 1 each time you click a sprite, and a My Block that celebrates every 10 clicks.',
    ['variables set [score v] to (0)', 'variables change [score v] by (1)', 'myblocks define celebrate', 'control if <((score :: variables) mod (10) :: operators) = (0)> then'], 'Set the score to 0 on the green flag. In "when this sprite clicked", change the score, then check mod 10.') },
  { id: 'extensions', title: 'Pen & Extensions', emoji: '🖊️', challenge: C('Rainbow flower', 'Use the Pen to draw a flower of colorful circles that turn around the middle.',
    ['pen pen down', 'pen change pen [color v] by (10)', 'control repeat (36)', 'motion turn right (10) degrees'], 'Draw one circle with repeat 36 (move, turn 10), then turn a little and draw the next circle in a new color.') },
  { id: 'projects', title: 'Making Projects', emoji: '🎮', challenge: C('Catch the apples', 'Make a game: move a bowl with the arrow keys, catch falling apples for points, and win at 10.',
    ['control if <key [left arrow v] pressed? :: sensing> then', 'control if <touching [Bowl v]? :: sensing> then', 'variables change [score v] by (1)', 'events broadcast [you win v]'], 'Build one part at a time: the bowl first, then one falling apple, then the score, then the win screen.') },
];

const U = (id, section, title, emoji, lessons, questions) => ({ id, section, title, emoji, lessons, questions });
const L = (title, body) => ({ title, body });
const S = (...lines) => script(lines);

export const SCRATCH_UNITS = [
  // ---------------- Getting Started ----------------
  U('sc-intro', 'start', 'What Is Scratch?', '🐱', [
    L('Coding with blocks', `<p><b>Scratch</b> is a free coding language from the <b>MIT Media Lab</b>. You snap <b>blocks</b> together like puzzle pieces instead of typing.</p><p>Make games, stories, animations, music and art at scratch.mit.edu or in the Scratch app.</p>${S('events when green flag clicked', 'looks say [Hello!] for (2) seconds')}<p class="tip">Blocks only fit in ways that make sense, so there are no typing mistakes!</p>`),
    L('Sprites and the stage', `<p>A <b>sprite</b> is a character or object that does things, like the orange cat that every new project starts with.</p><p>The <b>stage</b> is the background area where sprites move and act. Its pictures are called <b>backdrops</b>.</p><p>A <b>script</b> is a stack of blocks joined together. Each sprite has its own scripts, and the stage can have scripts too.</p>`),
    L('The Scratch editor', `<ul><li><b>Block palette</b> (left): all blocks, in colored <b>categories</b> like Motion (blue) and Looks (purple).</li><li><b>Code area</b> (middle): snap blocks into scripts.</li><li><b>Stage</b> (top right): where your project runs.</li><li><b>Sprite pane</b> (bottom right): pick or add sprites and backdrops.</li></ul><p>The <b>green flag</b> starts a project; the red <b>stop sign</b> stops it.</p><p class="tip">A block's color tells you its category.</p>`),
  ], [
    { t: 'mc', q: 'How do you write code in Scratch?', c: ['Snap blocks together', 'Type long lines of text', 'Draw a flowchart only', 'Talk to the computer'], a: 'Snap blocks together', e: 'Scratch uses blocks that snap together like puzzle pieces.' },
    { t: 'mc', q: 'Who made Scratch?', c: ['The MIT Media Lab', 'A video game company', 'A phone maker', 'A movie studio'], a: 'The MIT Media Lab', e: 'Scratch was made by the Lifelong Kindergarten group at the MIT Media Lab, and it is free.' },
    { t: 'mc', q: 'What is a sprite?', c: ['A character or object that does things', 'The background picture', 'A kind of sound', 'A block color'], a: 'A character or object that does things', e: 'Sprites are the characters and objects in a project. Each one has its own scripts.' },
    { t: 'mc', q: 'What do we call a stack of blocks joined together?', c: ['A script', 'A backdrop', 'A costume', 'A stage'], a: 'A script', e: 'Blocks snapped together make a script.' },
    { t: 'mc', q: 'Where in the editor do you drag blocks to build scripts?', c: ['The code area', 'The stage', 'The sprite pane', 'The menu bar'], a: 'The code area', e: 'The code area in the middle is where scripts are built.' },
    { t: 'mc', q: 'What does clicking the green flag usually do?', c: ['Starts the project', 'Deletes the sprite', 'Saves the project', 'Stops every sound'], a: 'Starts the project', e: 'Scripts that start with "when green flag clicked" run when you click the flag.' },
    { t: 'order', q: 'Build a script that says Hello! when the green flag is clicked, then says Bye!', a: ['events when green flag clicked', 'looks say [Hello!] for (2) seconds', 'looks say [Bye!] for (2) seconds'], e: 'The hat block goes on top, then blocks run from top to bottom.' },
    { t: 'fill', q: 'Finish the sentence.', s: 'The pictures on the stage are called ___.', a: ['backdrops', 'backdrop'], e: 'The stage shows backdrops; sprites have costumes.' },
    { t: 'mc', q: 'Why does every block category have its own color?', c: ['So you can find blocks quickly', 'To make the project run faster', 'Colors change what the block does', 'Only blue blocks work'], a: 'So you can find blocks quickly', e: 'Motion is blue, Looks is purple and so on, so the color shows where a block lives.' },
    { t: 'mc', q: 'What is the stage?', c: ['The area where sprites move', 'The list of all the blocks', 'The tab where you add sounds', 'One picture of a sprite'], a: 'The area where sprites move', e: 'Sprites move and act on the stage, at the top right of the editor.' },
    { t: 'mc', q: 'What does the red stop sign do?', c: ['Stops the project', 'Deletes the project', 'Makes every sprite red', 'Goes back one step'], a: 'Stops the project', e: 'The green flag starts a project and the red stop sign stops it.' },
    { t: 'mc', q: 'What does this sprite say first?', blocks: ['events when green flag clicked', 'looks say [One] for (1) seconds', 'looks say [Two] for (1) seconds'], c: ['One', 'Two', 'Both together', 'Nothing'], a: 'One', e: 'Blocks run from top to bottom, so it says One and then Two.' },
  ]),

  U('sc-sprites', 'start', 'Sprites, Costumes & Backdrops', '🎨', [
    L('Adding sprites', `<p>Use the <b>Choose a Sprite</b> button to add a sprite. You can:</p><ul><li>pick one from the sprite library,</li><li><b>paint</b> your own,</li><li><b>upload</b> a picture,</li><li>or let Scratch surprise you.</li></ul><p>Click a sprite in the sprite pane to see and edit <b>its</b> scripts.</p>`),
    L('Costumes', `<p>A <b>costume</b> is one picture of a sprite. A sprite can have many costumes, like a cat with legs in different places.</p><p>Switching quickly between costumes makes an <b>animation</b>, like a flip book.</p><p>The <b>Costumes tab</b> opens the paint editor, where you can draw, fill colors, add text and change shapes.</p>`),
    L('Backdrops and sounds', `<p>The stage has <b>backdrops</b> instead of costumes: a forest, a beach, space or one you paint.</p><p>The <b>Sounds tab</b> holds a sprite's sounds. You can pick from the library, record your own voice, or upload a sound.</p><p class="tip">Code tab, Costumes tab, Sounds tab: the three tabs at the top of the editor.</p>`),
  ], [
    { t: 'mc', q: 'What is a costume?', c: ['One picture of a sprite', 'A sound a sprite makes', 'A script that runs first', 'The stage background'], a: 'One picture of a sprite', e: 'Each costume is a different picture of the same sprite.' },
    { t: 'mc', q: 'How can you make a sprite look like it is walking?', c: ['Switch between costumes quickly', 'Change the backdrop once', 'Make the sprite bigger', 'Record a sound'], a: 'Switch between costumes quickly', e: 'Changing costumes quickly makes an animation, like a flip book.' },
    { t: 'mc', q: 'The stage has backdrops. What does a sprite have instead?', c: ['Costumes', 'Backdrops too', 'Layers', 'Tabs'], a: 'Costumes', e: 'Sprites have costumes; the stage has backdrops.' },
    { t: 'mc', q: 'Which tab lets you record your own voice?', c: ['Sounds', 'Costumes', 'Code', 'Backdrops'], a: 'Sounds', e: 'The Sounds tab can record, pick or upload sounds.' },
    { t: 'mc', q: 'Which of these is NOT a way to add a sprite?', c: ['Type its name in the code area', 'Paint your own', 'Pick from the library', 'Upload a picture'], a: 'Type its name in the code area', e: 'Sprites come from the library, painting, uploading or a surprise pick.' },
    { t: 'mc', q: 'You click the dog sprite in the sprite pane. Whose scripts do you see?', c: ['The dog’s', 'Every sprite’s', 'Only the stage’s', 'Nobody’s'], a: 'The dog’s', e: 'The code area shows the scripts of the sprite you selected.' },
    { t: 'fill', q: 'Finish the sentence.', s: 'You draw a new costume in the ___ editor.', a: ['paint'], e: 'The paint editor in the Costumes tab lets you draw.' },
    { t: 'mc', q: 'Which tab do you open to draw a new picture for a sprite?', c: ['Costumes', 'Code', 'Sounds', 'None of them'], a: 'Costumes', e: 'The Costumes tab opens the paint editor, where you can draw.' },
    { t: 'mc', q: 'Your story happens on a beach. What do you change?', c: ['The backdrop', 'The costume', 'The sound', 'The script'], a: 'The backdrop', e: 'The backdrop is the picture on the stage, so pick a beach backdrop.' },
    { t: 'mc', q: 'How many costumes can one sprite have?', c: ['Many', 'Only one', 'Exactly two', 'None'], a: 'Many', e: 'A sprite can have many costumes, like a cat with legs in different places.' },
    { t: 'mc', q: 'Which tab do you open to snap blocks together?', c: ['Code', 'Costumes', 'Sounds', 'None of them'], a: 'Code', e: 'The Code tab has the blocks and the scripts you build with them.' },
    { t: 'fill', q: 'Finish the sentence.', s: 'Costumes that change quickly make an ___, like a flip book.', a: ['animation'], e: 'Switching quickly from picture to picture makes an animation.' },
  ]),

  U('sc-stage', 'start', 'The Stage and x, y', '📍', [
    L('A grid on the stage', `<p>The stage is <b>480</b> steps wide and <b>360</b> steps tall. Every spot has two numbers: <b>x</b> and <b>y</b>.</p><ul><li><b>x</b> goes left and right: from <b>-240</b> (left edge) to <b>240</b> (right edge).</li><li><b>y</b> goes up and down: from <b>-180</b> (bottom) to <b>180</b> (top).</li></ul><p>The very middle is <b>x: 0, y: 0</b>.</p>`),
    L('Reading x and y', `<p>Bigger <b>x</b> means further right. Bigger <b>y</b> means higher up.</p><ul><li>x: 100, y: 0 is to the right of the middle.</li><li>x: 0, y: -150 is near the bottom.</li><li>x: -200, y: 150 is near the top left corner.</li></ul><p class="tip">Move your mouse over the stage in the editor and look under it: Scratch shows the x and y of the mouse.</p>`),
  ], [
    { t: 'mc', q: 'Where is x: 0, y: 0?', c: ['The middle of the stage', 'The top left corner', 'The bottom left corner', 'The right edge'], a: 'The middle of the stage', e: '(0, 0) is the center of the stage.' },
    { t: 'mc', q: 'What is the x of the right edge of the stage?', c: ['240', '180', '360', '480'], a: '240', e: 'x goes from -240 on the left to 240 on the right.' },
    { t: 'mc', q: 'What is the y of the top of the stage?', c: ['180', '240', '360', '-180'], a: '180', e: 'y goes from -180 at the bottom to 180 at the top.' },
    { t: 'mc', q: 'A sprite goes from x: 0 to x: 100. Which way did it move?', c: ['Right', 'Left', 'Up', 'Down'], a: 'Right', e: 'Bigger x is further right.' },
    { t: 'mc', q: 'A sprite goes from y: 50 to y: -50. Which way did it move?', c: ['Down', 'Up', 'Left', 'Right'], a: 'Down', e: 'Smaller y is lower down.' },
    { t: 'mc', q: 'Which spot is near the top left corner?', c: ['x: -200, y: 150', 'x: 200, y: 150', 'x: -200, y: -150', 'x: 200, y: -150'], a: 'x: -200, y: 150', e: 'Negative x is left and positive y is up.' },
    { t: 'mc', q: 'How wide is the Scratch stage?', c: ['480 steps', '360 steps', '240 steps', '100 steps'], a: '480 steps', e: 'From -240 to 240 is 480 steps wide; it is 360 steps tall.' },
    { t: 'fill', q: 'Finish the sentence.', s: 'The number that goes up and down is called ___.', a: ['y'], e: 'x is left and right; y is up and down.' },
    { t: 'mc', q: 'What is the x of the left edge of the stage?', c: ['-240', '-180', '0', '240'], a: '-240', e: 'x goes from -240 on the left to 240 on the right.' },
    { t: 'mc', q: 'Which sprite is the highest up?', c: ['The one at y: 100', 'The one at y: 20', 'The one at y: 0', 'The one at y: -150'], a: 'The one at y: 100', e: 'Bigger y means higher up, and 100 is the biggest y here.' },
    { t: 'mc', q: 'A sprite is at x: 150, y: 0. Where is it?', c: ['Right of the middle', 'Left of the middle', 'Above the middle', 'Below the middle'], a: 'Right of the middle', e: 'x is 150, so it is to the right. y is 0, so it is not higher or lower.' },
    { t: 'fill', q: 'Finish the sentence.', s: 'The very middle of the stage is x: 0, y: ___.', a: ['0', 'zero'], e: 'In the very middle, x and y are both 0.' },
  ]),

  // ---------------- Motion ----------------
  U('sc-move', 'motion', 'Move and Turn', '↪️', [
    L('Move', `<p>The <b>Motion</b> blocks are blue. The most used one is:</p>${S('motion move (10) steps')}<p>It moves the sprite forward 10 steps <b>in the direction it is facing</b>. A negative number like -10 moves it backward.</p>`),
    L('Turn', `${S('motion turn right (15) degrees', 'motion turn left (15) degrees')}<p>Turn blocks spin the sprite. A full turn all the way around is <b>360</b> degrees, so a quarter turn is <b>90</b>.</p>`),
    L('Directions', `<p>Every sprite has a <b>direction</b>:</p><ul><li><b>90</b> = right (the start)</li><li><b>0</b> = up</li><li><b>180</b> = down</li><li><b>-90</b> = left</li></ul>${S('motion point in direction (90)', 'motion point towards [mouse-pointer v]')}<p class="tip">"point towards mouse-pointer" makes a sprite face your mouse, great for games.</p>`),
  ], [
    { t: 'mc', q: 'What does this block do?', blocks: ['motion move (10) steps'], c: ['Moves the sprite forward 10 steps', 'Moves the sprite to x: 10', 'Turns the sprite 10 degrees', 'Waits 10 seconds'], a: 'Moves the sprite forward 10 steps', e: '"move" goes forward in the direction the sprite is facing.' },
    { t: 'mc', q: 'Which direction number means facing up?', c: ['0', '90', '180', '-90'], a: '0', e: '0 is up, 90 right, 180 down, -90 left.' },
    { t: 'mc', q: 'Which direction number means facing left?', c: ['-90', '90', '0', '180'], a: '-90', e: '-90 is left.' },
    { t: 'mc', q: 'How many degrees is a full turn all the way around?', c: ['360', '90', '180', '100'], a: '360', e: 'A full circle is 360 degrees.' },
    { t: 'mc', q: 'A sprite faces right (90). It runs this block. Which way does it face now?', blocks: ['motion turn right (90) degrees'], c: ['Down', 'Up', 'Left', 'Right'], a: 'Down', e: 'Turning right a quarter turn from facing right points it down (180).' },
    { t: 'mc', q: 'What happens with a negative number?', blocks: ['motion move (-10) steps'], c: ['The sprite moves backward', 'Nothing at all', 'The sprite turns around', 'The project stops'], a: 'The sprite moves backward', e: 'Negative steps move the other way.' },
    { t: 'mc', q: 'Which block makes a sprite face your mouse?', c: ['point towards mouse-pointer', 'move 10 steps', 'turn right 15 degrees', 'go to x: 0 y: 0'], a: 'point towards mouse-pointer', e: '"point towards" turns the sprite to face something.' },
    { t: 'order', q: 'Make the sprite face right, then walk 50 steps, then turn around.', a: ['events when green flag clicked', 'motion point in direction (90)', 'motion move (50) steps', 'motion turn right (180) degrees'], e: 'Point first, then move, then a half turn (180 degrees) turns it around.' },
    { t: 'fill', q: 'Finish the sentence.', s: 'Motion blocks are colored ___.', a: ['blue'], e: 'Motion blocks are blue.' },
  ]),

  U('sc-goto', 'motion', 'Go To and Glide', '🛷', [
    L('Jumping to a spot', `${S('motion go to x: (0) y: (0)', 'motion go to [random position v]')}<p><b>go to</b> jumps the sprite to a place instantly. It can go to an x and y, a random position, the mouse pointer or another sprite.</p>`),
    L('Gliding', `${S('motion glide (1) secs to x: (100) y: (50)')}<p><b>glide</b> slides smoothly to a place, taking the number of seconds you choose. It looks like the sprite is traveling.</p><p class="tip">go to = jump. glide = slide.</p>`),
    L('Changing x and y', `${S('motion change x by (10)', 'motion set y to (0)')}<ul><li><b>change x by 10</b> moves 10 to the right (no matter which way the sprite faces).</li><li><b>change y by -10</b> moves 10 down.</li><li><b>set x to</b> and <b>set y to</b> put the sprite exactly there.</li></ul>${S('looks say (x position :: motion)')}<p><b>x position</b>, <b>y position</b> and <b>direction</b> are <b>reporters</b>: they hold a value you can use in other blocks.</p>`),
  ], [
    { t: 'mc', q: 'What is the difference between "go to" and "glide"?', c: ['go to jumps, glide slides over time', 'glide jumps, go to slides', 'They do exactly the same thing', 'go to only works on the stage'], a: 'go to jumps, glide slides over time', e: '"glide" takes the seconds you give it; "go to" is instant.' },
    { t: 'mc', q: 'A sprite is at x: 50. It runs this block. What is x now?', blocks: ['motion change x by (20)'], c: ['70', '20', '30', '50'], a: '70', e: 'change x by 20 adds 20: 50 + 20 = 70.' },
    { t: 'mc', q: 'A sprite is at y: 30. It runs this block. What is y now?', blocks: ['motion set y to (-100)'], c: ['-100', '-70', '30', '130'], a: '-100', e: '"set" puts it exactly at -100, no adding.' },
    { t: 'mc', q: 'Which block moves a sprite down by 10?', c: ['change y by -10', 'change y by 10', 'change x by -10', 'set x to 10'], a: 'change y by -10', e: 'Smaller y is lower, so add -10 to y.' },
    { t: 'mc', q: 'How long does this glide take?', blocks: ['motion glide (3) secs to x: (0) y: (0)'], c: ['3 seconds', '0 seconds', '1 second', 'It is instant'], a: '3 seconds', e: 'The first number is how many seconds the slide takes.' },
    { t: 'mc', q: 'What is "x position"?', c: ['A reporter that holds the sprite’s x', 'A block that moves the sprite', 'A sound effect', 'A kind of backdrop'], a: 'A reporter that holds the sprite’s x', e: 'Round reporter blocks hold values like x position.' },
    { t: 'mc', q: 'Which block puts a sprite somewhere surprising each time?', c: ['go to random position', 'go to x: 0 y: 0', 'change x by 10', 'point in direction 90'], a: 'go to random position', e: 'The random position option picks a new spot each time.' },
    { t: 'order', q: 'Start in the middle, then glide to the right edge, then jump back to the middle.', a: ['events when green flag clicked', 'motion go to x: (0) y: (0)', 'motion glide (2) secs to x: (240) y: (0)', 'motion set x to (0)'], e: 'go to puts it in the middle, glide slides right, set x to 0 jumps back.' },
    { t: 'fill', q: 'Finish the block that moves a sprite right without turning it.', s: 'change ___ by 10', a: ['x'], e: 'Changing x moves left or right.' },
  ]),

  U('sc-bounce', 'motion', 'Edges and Rotation Style', '🏓', [
    L('Bouncing off the edge', `<p>A sprite that keeps moving will hit the edge of the stage. This block turns it around:</p>${S('events when green flag clicked', 'control forever', '  motion move (10) steps', '  motion if on edge, bounce')}<p>Now the sprite moves back and forth forever.</p><p class="tip">Trick: sprite upside down after a bounce? Set its rotation style to left-right.</p>`),
    L('Rotation style', `<p>When a bouncing sprite turns around, it may end up <b>upside down</b>. Fix it with:</p>${S('motion set rotation style [left-right v]')}<ul><li><b>left-right</b>: only faces left or right, never upside down.</li><li><b>don't rotate</b>: never turns its picture.</li><li><b>all around</b>: turns freely (the start setting).</li></ul>`),
  ], [
    { t: 'mc', q: 'What does "if on edge, bounce" do?', c: ['Turns the sprite around when it touches the edge', 'Makes the sprite jump up high when it moves', 'Stops the whole project when it reaches the edge', 'Hides the sprite as soon as it gets to the edge'], a: 'Turns the sprite around when it touches the edge', e: 'It bounces the sprite back when it reaches an edge.' },
    { t: 'mc', q: 'Your fish swims upside down after bouncing. Which rotation style fixes it?', c: ['left-right', 'all around', 'upside down', 'random'], a: 'left-right', e: '"left-right" only flips the sprite to face left or right.' },
    { t: 'mc', q: 'What will this sprite do?', blocks: ['events when green flag clicked', 'control forever', '  motion move (10) steps', '  motion if on edge, bounce'], c: ['Move back and forth forever', 'Move one time, then stop forever', 'Spin around and around in place', 'Stay still in the middle of the stage'], a: 'Move back and forth forever', e: 'The forever loop keeps moving it, and it bounces at each edge.' },
    { t: 'mc', q: 'Which rotation style keeps the picture from ever turning?', c: ['don’t rotate', 'left-right', 'all around', 'bounce'], a: 'don’t rotate', e: '"don’t rotate" keeps the costume the same way up.' },
    { t: 'mc', q: 'What is the starting rotation style of a new sprite?', c: ['all around', 'left-right', 'don’t rotate', 'none'], a: 'all around', e: 'Sprites start with "all around".' },
    { t: 'mc', q: 'What happens if you remove the bounce block from the script above?', c: ['The sprite goes to the edge and gets stuck there', 'The sprite still bounces off the edge anyway', 'The sprite turns into a ball and rolls', 'The script will not run at all anymore'], a: 'The sprite goes to the edge and gets stuck there', e: 'Without bounce it keeps trying to move past the edge.' },
    { t: 'fill', q: 'Finish the sentence.', s: 'A sprite that keeps moving needs a ___ loop.', a: ['forever', 'repeat'], e: 'A forever (or repeat) loop runs the move block again and again.' },
  ]),

  // ---------------- Looks & Sound ----------------
  U('sc-say', 'looks', 'Say and Think', '💬', [
    L('Speech bubbles', `<p><b>Looks</b> blocks are purple. These make speech and thought bubbles:</p>${S('looks say [Hello!] for (2) seconds', 'looks think [Hmm...] for (2) seconds')}<p>The "for 2 seconds" blocks show the bubble, wait, then hide it before the next block runs.</p>`),
    L('Bubbles that stay', `${S('looks say [Hi!]', 'looks think [Pizza?]')}<p>Without "for ... seconds", the bubble stays until the sprite says something else. To clear it, use an empty say block.</p><p class="tip">Make two sprites talk by having one wait while the other speaks.</p>`),
  ], [
    { t: 'mc', q: 'What color are Looks blocks?', c: ['Purple', 'Blue', 'Yellow', 'Green'], a: 'Purple', e: 'Looks blocks are purple.' },
    { t: 'mc', q: 'What does this block show?', blocks: ['looks think [Hmm...] for (2) seconds'], c: ['A thought bubble for 2 seconds', 'A speech bubble that stays forever', 'Text painted onto the backdrop', 'A sound that plays for 2 seconds'], a: 'A thought bubble for 2 seconds', e: '"think" makes a cloud bubble; "for 2 seconds" hides it after 2 seconds.' },
    { t: 'mc', q: 'How long does this bubble stay?', blocks: ['looks say [Hi!]'], c: ['Until the sprite says something else', 'Exactly 1 second, then it goes', 'Exactly 2 seconds, then it goes', 'It never shows up on the stage'], a: 'Until the sprite says something else', e: 'Without a time, the bubble stays.' },
    { t: 'mc', q: 'Which block makes a speech bubble that goes away by itself?', c: ['say Hello! for 2 seconds', 'say Hello! (with no time)', 'think Hmm... (with no time)', 'show (then the sprite appears)'], a: 'say Hello! for 2 seconds', e: 'The timed version hides the bubble after the time.' },
    { t: 'mc', q: 'What does this sprite do?', blocks: ['events when green flag clicked', 'looks say [Hi!] for (2) seconds', 'looks say [Bye!] for (2) seconds'], c: ['Says Hi! then Bye!', 'Says Bye! then Hi!', 'Says both at once', 'Says only Bye!'], a: 'Says Hi! then Bye!', e: 'Blocks run from top to bottom, one after another.' },
    { t: 'mc', q: 'How do you clear a bubble that stays?', c: ['Use a say block with nothing in it', 'Click the green flag two times', 'Delete the sprite and add it again', 'Change the backdrop to a new one'], a: 'Use a say block with nothing in it', e: 'An empty say removes the bubble.' },
    { t: 'order', q: 'Make the sprite think first, then say the answer.', a: ['events when this sprite clicked', 'looks think [Hmm...] for (2) seconds', 'looks say [I know!] for (2) seconds'], e: 'The hat starts it, the thought comes first, then the speech.' },
    { t: 'fill', q: 'Finish the sentence.', s: 'A cloud-shaped bubble comes from the ___ block.', a: ['think'], e: '"think" shows a thought cloud; "say" shows a speech bubble.' },
  ]),

  U('sc-costumes', 'looks', 'Costumes and Animation', '🎞️', [
    L('Switching costumes', `${S('looks switch costume to [costume2 v]', 'looks next costume')}<p><b>switch costume to</b> picks one costume by name. <b>next costume</b> goes to the next one in the list, and after the last it starts again at the first.</p>`),
    L('A walking animation', `${S('events when green flag clicked', 'control forever', '  motion move (10) steps', '  looks next costume', '  control wait (0.2) seconds')}<p>Next costume, wait, next costume, wait... the legs move as the sprite walks.</p><p class="tip">Without the <b>wait</b>, costumes switch so fast you can not see them change.</p>`),
    L('Backdrops', `${S('looks switch backdrop to [beach v]', 'looks next backdrop')}<p>Backdrops switch the same way. Changing the backdrop is like changing the scene in a play. The reporter <b>costume number</b> tells you which costume is showing.</p>`),
  ], [
    { t: 'mc', q: 'A sprite has 2 costumes and is wearing costume 2. What happens after "next costume"?', c: ['It goes back to costume 1', 'It stays on costume 2', 'It disappears', 'It makes costume 3'], a: 'It goes back to costume 1', e: 'After the last costume, next costume starts again at the first.' },
    { t: 'mc', q: 'Why is there a wait block in this animation?', blocks: ['control forever', '  looks next costume', '  control wait (0.2) seconds'], c: ['So you can see each costume', 'To stop the project', 'To make a sound', 'To change the backdrop'], a: 'So you can see each costume', e: 'Without waiting, costumes change too fast to see.' },
    { t: 'mc', q: 'Which block changes the scene behind the sprites?', c: ['switch backdrop to', 'switch costume to', 'next costume', 'change size by'], a: 'switch backdrop to', e: 'Backdrops belong to the stage, so switching the backdrop changes the scene.' },
    { t: 'mc', q: 'Which reporter tells you which costume is showing?', c: ['costume number', 'backdrop number', 'x position', 'size'], a: 'costume number', e: 'The costume number reporter holds the number of the current costume.' },
    { t: 'mc', q: 'What does this script make?', blocks: ['events when green flag clicked', 'control forever', '  motion move (10) steps', '  looks next costume', '  control wait (0.2) seconds'], c: ['A walking animation', 'A top that spins in place', 'A sound that loops', 'A drawing with the pen'], a: 'A walking animation', e: 'Moving while switching costumes looks like walking.' },
    { t: 'mc', q: 'You want the sprite in its "jump" costume. Which block?', c: ['switch costume to jump', 'next costume', 'next backdrop', 'go to front layer'], a: 'switch costume to jump', e: '"switch costume to" picks one costume by name.' },
    { t: 'order', q: 'Build a walking animation that never stops.', a: ['events when green flag clicked', 'control forever', '  motion move (10) steps', '  looks next costume', '  control wait (0.2) seconds'], e: 'Inside forever: move, switch costume, wait so you can see it.' },
    { t: 'fill', q: 'Finish the sentence.', s: 'Showing costumes one after another quickly makes an ___.', a: ['animation'], e: 'Like a flip book, quick costume changes make animation.' },
  ]),

  U('sc-size', 'looks', 'Size, Effects and Layers', '✨', [
    L('Size', `${S('looks change size by (10)', 'looks set size to (100) %')}<p>Size is a percent. <b>100%</b> is normal size, <b>50%</b> is half size and <b>200%</b> is double.</p><p class="tip">Trick: 100% is normal size. 50% is half, 200% is double.</p>`),
    L('Graphic effects', `${S('looks change [color v] effect by (25)', 'looks set [ghost v] effect to (50)', 'looks clear graphic effects')}<p>Effects change how a sprite looks: <b>color</b>, <b>fisheye</b>, <b>whirl</b>, <b>pixelate</b>, <b>mosaic</b>, <b>brightness</b> and <b>ghost</b> (see-through). Ghost 100 is invisible.</p>`),
    L('Show, hide and layers', `${S('looks hide', 'looks show', 'looks go to [front v] layer', 'looks go [forward v] (1) layers')}<p><b>hide</b> and <b>show</b> make a sprite disappear and come back. When sprites overlap, <b>layers</b> decide which one is in front.</p>`),
  ], [
    { t: 'mc', q: 'A sprite is at size 100%. What does it look like at 50%?', c: ['Half as big', 'Twice as big', 'The same size', 'Invisible'], a: 'Half as big', e: '50% is half of normal size.' },
    { t: 'mc', q: 'A sprite at size 100% runs this block twice. What size is it now?', blocks: ['looks change size by (10)'], c: ['120%', '110%', '100%', '200%'], a: '120%', e: '100 + 10 + 10 = 120.' },
    { t: 'mc', q: 'Which effect makes a sprite see-through?', c: ['ghost', 'whirl', 'fisheye', 'pixelate'], a: 'ghost', e: 'The ghost effect makes it see-through; at 100 it is invisible.' },
    { t: 'mc', q: 'Which block undoes every effect?', c: ['clear graphic effects', 'set size to 100%', 'show', 'next costume'], a: 'clear graphic effects', e: '"clear graphic effects" sets every effect back to 0.' },
    { t: 'mc', q: 'Two sprites overlap. How do you put the cat in front?', c: ['go to front layer', 'change size by 10', 'show', 'next backdrop'], a: 'go to front layer', e: 'Layers decide which sprite is drawn on top.' },
    { t: 'mc', q: 'What does this script do?', blocks: ['events when this sprite clicked', 'looks hide', 'control wait (1) seconds', 'looks show'], c: ['Disappears for 1 second when clicked', 'Gets bigger when clicked', 'Says hide when clicked', 'Moves 1 step when clicked'], a: 'Disappears for 1 second when clicked', e: 'Hide, wait 1 second, then show again.' },
    { t: 'mc', q: 'Which effect changes a sprite’s colors like a rainbow?', c: ['color', 'brightness', 'mosaic', 'ghost'], a: 'color', e: 'Changing the color effect shifts the colors.' },
    { t: 'fill', q: 'Finish the sentence.', s: 'Normal size is ___ percent.', a: ['100'], e: '100% is normal size.' },
  ]),

  U('sc-sound', 'looks', 'Playing Sounds and Music', '🎵', [
    L('Sound blocks', `<p><b>Sound</b> blocks are pink.</p>${S('sound play sound [Meow v] until done', 'sound start sound [Meow v]', 'sound stop all sounds')}<p><b>play sound until done</b> waits for the sound to finish before the next block. <b>start sound</b> begins the sound and goes straight on.</p><p class="tip">Trick: "start sound" moves right on; "play sound until done" waits for the end.</p>`),
    L('Volume and pitch', `${S('sound change volume by (-10)', 'sound set volume to (100) %', 'sound change [pitch v] effect by (10)')}<p>Volume is how loud. The <b>pitch</b> effect makes a sound higher or lower, like a squeaky or deep voice.</p>`),
    L('The Music extension', `<p>Click the <b>Add Extension</b> button at the bottom left to add <b>Music</b>. It gives you instruments and drums:</p>${S('music play drum [(1) Snare Drum v] for (0.25) beats', 'music play note (60) for (0.5) beats', 'music set instrument to [(1) Piano v]', 'music set tempo to (60)')}<p>Note <b>60</b> is middle C. Tempo is how fast the beats go.</p>`),
  ], [
    { t: 'mc', q: 'What is the difference between these two blocks?', blocks: ['sound play sound [Meow v] until done', 'sound start sound [Meow v]'], c: ['The first waits for the sound to end; the second does not', 'The second waits; the first does not', 'They are exactly the same', 'Only the first makes sound'], a: 'The first waits for the sound to end; the second does not', e: '"until done" waits; "start sound" keeps going right away.' },
    { t: 'mc', q: 'What color are Sound blocks?', c: ['Pink', 'Blue', 'Orange', 'Green'], a: 'Pink', e: 'Sound blocks are pink (magenta).' },
    { t: 'mc', q: 'Which block makes a voice sound squeaky?', c: ['change pitch effect by 50', 'change volume by -10', 'stop all sounds', 'set tempo to 60'], a: 'change pitch effect by 50', e: 'Raising the pitch effect makes sounds higher.' },
    { t: 'mc', q: 'How do you get drum and note blocks?', c: ['Add the Music extension', 'Paint them', 'Record your voice', 'Use the Looks category'], a: 'Add the Music extension', e: 'Music is an extension added with the button at the bottom left.' },
    { t: 'mc', q: 'What does "set tempo" change?', c: ['How fast the beats go', 'How loud the sound is', 'Which drum plays', 'The sprite’s size'], a: 'How fast the beats go', e: 'Tempo is the speed of the beats.' },
    { t: 'mc', q: 'Your music must stop when the cat is clicked. Which block?', c: ['stop all sounds', 'start sound Meow', 'change volume by 10', 'play note 60'], a: 'stop all sounds', e: '"stop all sounds" silences everything.' },
    { t: 'mc', q: 'What does this do to the volume?', blocks: ['sound change volume by (-10)'], c: ['Makes it quieter', 'Makes it louder', 'Mutes it forever', 'Changes the pitch'], a: 'Makes it quieter', e: 'A negative change lowers the volume.' },
    { t: 'fill', q: 'Finish the sentence.', s: 'In the Music extension, note 60 is middle ___.', a: ['C'], e: 'Note 60 is middle C.' },
  ]),

  // ---------------- Events ----------------
  U('sc-events', 'events', 'When Things Happen', '🚩', [
    L('Hat blocks', `<p><b>Events</b> blocks are yellow. The ones with a rounded top are <b>hat blocks</b>: they sit on top of a script and start it when something happens.</p>${S('events when green flag clicked', 'events when [space v] key pressed', 'events when this sprite clicked')}<p class="tip">A script with no hat block never starts by itself.</p>`),
    L('More starters', `${S('events when backdrop switches to [beach v]', 'events when [loudness v] > (10)')}<ul><li><b>when backdrop switches to</b> starts a script when the scene changes.</li><li><b>when loudness &gt; 10</b> starts when the microphone hears a loud sound. It can also watch the <b>timer</b>.</li></ul><p>One sprite can have many scripts, each with its own hat, all running at the same time.</p>`),
  ], [
    { t: 'mc', q: 'What is a hat block?', c: ['A block that starts a script when something happens', 'A block that ends a script', 'A block that changes costumes', 'A block that makes a sound'], a: 'A block that starts a script when something happens', e: 'Hat blocks have a rounded top and start scripts.' },
    { t: 'mc', q: 'Which block starts a script when you press the space bar?', c: ['when space key pressed', 'when green flag clicked', 'when this sprite clicked', 'when backdrop switches to'], a: 'when space key pressed', e: 'Pick the key in the dropdown of "when key pressed".' },
    { t: 'mc', q: 'This script has no hat block. When does it run by itself?', blocks: ['motion move (10) steps', 'looks say [Hi!]'], c: ['Never', 'When the green flag is clicked', 'All the time', 'When the sprite is clicked'], a: 'Never', e: 'Without a hat block, a script only runs if you click it.' },
    { t: 'mc', q: 'What color are Events blocks?', c: ['Yellow', 'Purple', 'Blue', 'Pink'], a: 'Yellow', e: 'Events blocks are yellow.' },
    { t: 'mc', q: 'Which hat block uses the microphone?', c: ['when loudness > 10', 'when this sprite clicked', 'when green flag clicked', 'when space key pressed'], a: 'when loudness > 10', e: 'Loudness comes from the microphone.' },
    { t: 'mc', q: 'A sprite has two scripts, each starting with "when green flag clicked". What happens on the flag?', c: ['Both scripts run at the same time', 'Only the top one runs', 'Neither runs', 'They take turns forever'], a: 'Both scripts run at the same time', e: 'Every script with that hat starts together.' },
    { t: 'mc', q: 'Which hat starts a script when the scene changes to "castle"?', c: ['when backdrop switches to castle', 'when castle key pressed', 'when this sprite clicked', 'switch backdrop to castle'], a: 'when backdrop switches to castle', e: '"switch backdrop to" changes it; "when backdrop switches to" reacts to it.' },
    { t: 'order', q: 'When the space key is pressed, jump up, then come back down.', a: ['events when [space v] key pressed', 'motion change y by (50)', 'control wait (0.3) seconds', 'motion change y by (-50)'], e: 'Up by 50, a short wait, then down by 50.' },
    { t: 'fill', q: 'Finish the hat block.', s: 'when this sprite ___', a: ['clicked'], e: '"when this sprite clicked" runs when you click the sprite.' },
  ]),

  U('sc-broadcast', 'events', 'Broadcast Messages', '📣', [
    L('Sending messages', `<p>Sprites can talk to each other with <b>messages</b>. One sprite <b>broadcasts</b> a message, and every sprite (and the stage) can react to it.</p>${S('events broadcast [game over v]', 'events when I receive [game over v]', 'looks say [Bye!]')}<p>You name the message yourself, like "game over" or "next level".</p>`),
    L('Broadcast and wait', `${S('events broadcast [start v] and wait')}<p><b>broadcast and wait</b> sends the message, then waits until every script that received it has finished, before going on.</p><p class="tip">Broadcasts are how you change levels, tell everyone the game is over, or start the next part of a story.</p>`),
  ], [
    { t: 'mc', q: 'What does "broadcast" do?', c: ['Sends a message to all sprites and the stage', 'Plays a sound very loudly for everyone', 'Moves every sprite to the same spot', 'Saves the project and shares it online'], a: 'Sends a message to all sprites and the stage', e: 'Everyone can hear a broadcast.' },
    { t: 'mc', q: 'Which block reacts to a message?', c: ['when I receive', 'broadcast message1', 'say Hello!', 'wait 1 seconds'], a: 'when I receive', e: '"when I receive" is a hat block that runs when its message is sent.' },
    { t: 'mc', q: 'The cat broadcasts "dance". The dog has a "when I receive dance" script. What happens?', c: ['The dog’s script runs', 'Nothing happens', 'The cat’s costume changes', 'The project stops'], a: 'The dog’s script runs', e: 'Any sprite with "when I receive dance" starts that script.' },
    { t: 'mc', q: 'How is "broadcast and wait" different from "broadcast"?', c: ['It waits until the receiving scripts finish', 'It sends the same message two times', 'It waits 1 second before it sends', 'It only works when the stage sends it'], a: 'It waits until the receiving scripts finish', e: '"and wait" pauses the sender until everyone is done.' },
    { t: 'mc', q: 'Who names a message like "next level"?', c: ['You do', 'Scratch picks it', 'The stage does', 'It must be "message1"'], a: 'You do', e: 'You can make a new message with any name.' },
    { t: 'mc', q: 'Your game ends when the player loses. What is a good way to tell every sprite?', c: ['broadcast game over', 'say game over', 'hide', 'play sound Meow'], a: 'broadcast game over', e: 'Broadcasting reaches every sprite at once.' },
    { t: 'order', q: 'The cat says Game over, then tells every sprite with a message, then stops everything.', a: ['looks say [Game over] for (2) seconds', 'events broadcast [game over v] and wait', 'control stop [all v]'], e: 'Stop all must be last, or nothing after it would run.' },
    { t: 'fill', q: 'Finish the hat block.', s: 'when I ___ [game over]', a: ['receive'], e: '"when I receive" reacts to a broadcast.' },
  ]),

  // ---------------- Control ----------------
  U('sc-loops', 'control', 'Wait, Repeat and Forever', '🔁', [
    L('Wait', `<p><b>Control</b> blocks are orange.</p>${S('control wait (1) seconds')}<p>Scratch runs blocks very fast. <b>wait</b> pauses the script so people can see what happens.</p>`),
    L('Repeat', `${S('control repeat (4)', '  motion move (100) steps', '  motion turn right (90) degrees')}<p>A <b>loop</b> runs the blocks inside it again and again. <b>repeat 4</b> runs them 4 times. Moving and turning 90 degrees four times walks around a square.</p>`),
    L('Forever', `${S('events when green flag clicked', 'control forever', '  motion turn right (15) degrees')}<p><b>forever</b> never stops on its own (only the stop sign stops it). It has no bump at the bottom, because nothing can come after it.</p><p class="tip">Use repeat when you know how many times. Use forever for things that should always happen, like checking for keys.</p>`),
  ], [
    { t: 'mc', q: 'How many times does the sprite move?', blocks: ['control repeat (5)', '  motion move (10) steps'], c: ['5', '10', '50', '1'], a: '5', e: 'repeat 5 runs the move block 5 times.' },
    { t: 'mc', q: 'How many steps does the sprite move in total?', blocks: ['control repeat (3)', '  motion move (10) steps'], c: ['30', '10', '13', '3'], a: '30', e: '3 times 10 steps = 30 steps.' },
    { t: 'mc', q: 'What shape does this draw (with the pen down)?', blocks: ['control repeat (4)', '  motion move (100) steps', '  motion turn right (90) degrees'], c: ['A square', 'A triangle', 'A circle', 'A straight line'], a: 'A square', e: 'Four equal sides with 90 degree turns make a square.' },
    { t: 'mc', q: 'Why can no block snap under "forever"?', c: ['Forever never ends, so nothing would run after it', 'It is too heavy', 'Forever is a hat block', 'It only works in the stage'], a: 'Forever never ends, so nothing would run after it', e: 'Blocks after forever could never run, so it has no bottom bump.' },
    { t: 'mc', q: 'What color are Control blocks?', c: ['Orange', 'Purple', 'Green', 'Pink'], a: 'Orange', e: 'Control blocks are orange.' },
    { t: 'mc', q: 'Why add a wait block in this script?', blocks: ['looks switch costume to [happy v]', 'control wait (1) seconds', 'looks switch costume to [sad v]'], c: ['So you can see the happy costume', 'So it runs faster', 'So the sound plays', 'Wait blocks are needed in every script'], a: 'So you can see the happy costume', e: 'Without the wait, it would switch to sad too fast to see happy.' },
    { t: 'mc', q: 'Which loop should check for arrow keys during a whole game?', c: ['forever', 'repeat 2', 'wait 1 seconds', 'stop all'], a: 'forever', e: 'Keys must be checked all the time, so use forever.' },
    { t: 'order', q: 'Draw a square: build the loop.', a: ['pen pen down', 'control repeat (4)', '  motion move (100) steps', '  motion turn right (90) degrees'], e: 'Pen down first, then repeat 4 times: move, then turn 90.' },
    { t: 'fill', q: 'Finish the sentence.', s: 'A block that runs other blocks again and again is called a ___.', a: ['loop'], e: 'repeat and forever are loops.' },
  ]),

  U('sc-if', 'control', 'If, Then, Else', '🔀', [
    L('If then', `${S('control if <touching [edge v]? :: sensing> then', '  looks say [Ouch!] for (1) seconds')}<p><b>if then</b> asks a yes or no question. The blocks inside run <b>only if</b> the answer is yes (true).</p><p>The question goes in the pointed slot. Pointed blocks are <b>boolean</b> blocks: they are true or false.</p>`),
    L('If then else', `${S('control if <(score :: variables) > (10)> then', '  looks say [You win!]', 'control else', '  looks say [Try again]')}<p><b>if then else</b> has two parts: the top runs if true, the bottom (else) runs if false. Exactly one part runs.</p>`),
    L('Waiting for something', `${S('control wait until <key [space v] pressed? :: sensing>', 'control repeat until <touching [edge v]? :: sensing>', '  motion move (5) steps')}<p><b>wait until</b> pauses until the answer becomes true. <b>repeat until</b> loops until the answer becomes true, then stops looping.</p><p class="tip">An if block checks only once. Put it inside forever to keep checking.</p>`),
  ], [
    { t: 'mc', q: 'When do the blocks inside "if then" run?', c: ['Only when the condition is true', 'Always', 'Only when it is false', 'Twice'], a: 'Only when the condition is true', e: '"if" runs its inside only when the answer is yes.' },
    { t: 'mc', q: 'The score is 15. What does the sprite say?', blocks: ['control if <(score :: variables) > (10)> then', '  looks say [You win!]', 'control else', '  looks say [Try again]'], c: ['You win!', 'Try again', 'Both', 'Nothing'], a: 'You win!', e: '15 > 10 is true, so the top part runs.' },
    { t: 'mc', q: 'The score is 4. What does the sprite say?', blocks: ['control if <(score :: variables) > (10)> then', '  looks say [You win!]', 'control else', '  looks say [Try again]'], c: ['Try again', 'You win!', 'Both', 'Nothing'], a: 'Try again', e: '4 > 10 is false, so the else part runs.' },
    { t: 'mc', q: 'What shape are true-or-false (boolean) blocks?', c: ['Pointed at both ends', 'Round', 'Rectangle with a notch', 'Rounded on top like a hat'], a: 'Pointed at both ends', e: 'Boolean blocks have pointed ends and fit pointed slots.' },
    { t: 'mc', q: 'This if is not in a loop. How many times does it check?', blocks: ['events when green flag clicked', 'control if <touching [edge v]? :: sensing> then', '  looks say [Edge!]'], c: ['Once', 'Forever', 'Ten times', 'Never'], a: 'Once', e: 'Put an if inside forever to keep checking.' },
    { t: 'mc', q: 'What does this do?', blocks: ['control repeat until <touching [edge v]? :: sensing>', '  motion move (5) steps'], c: ['Moves until it touches the edge, then stops', 'Moves forever and never stops', 'Never moves from its spot', 'Moves 5 steps one time only'], a: 'Moves until it touches the edge, then stops', e: 'repeat until loops until the condition becomes true.' },
    { t: 'mc', q: 'Which block pauses until the space key is pressed?', c: ['wait until key space pressed?', 'wait 1 seconds', 'forever', 'if key space pressed? then'], a: 'wait until key space pressed?', e: '"wait until" pauses until its condition is true.' },
    { t: 'order', q: 'Keep checking: if the sprite touches the edge, say Ouch!', a: ['events when green flag clicked', 'control forever', '  control if <touching [edge v]? :: sensing> then', '    looks say [Ouch!] for (1) seconds'], e: 'The if goes inside forever so it keeps checking.' },
    { t: 'fill', q: 'Finish the sentence.', s: 'In if then else, the ___ part runs when the condition is false.', a: ['else'], e: 'The else part is for false.' },
  ]),

  U('sc-clones', 'control', 'Stop and Clones', '👯', [
    L('Stopping', `${S('control stop [all v]')}<p><b>stop</b> can stop <b>all</b> (the whole project, like the stop sign), <b>this script</b>, or <b>other scripts in sprite</b>.</p>`),
    L('Clones', `<p>A <b>clone</b> is a copy of a sprite made while the project runs, like many raindrops from one raindrop sprite.</p>${S('events when green flag clicked', 'control create clone of [myself v]')}${S('control when I start as a clone', 'motion go to [random position v]', 'control wait (1) seconds', 'control delete this clone')}<ul><li><b>create clone of myself</b> makes a copy.</li><li><b>when I start as a clone</b> is the hat block for scripts that clones run.</li><li><b>delete this clone</b> removes a clone when it is done.</li></ul><p class="tip">Delete clones you no longer need: Scratch allows about 300 at a time.</p>`),
  ], [
    { t: 'mc', q: 'What is a clone?', c: ['A copy of a sprite made while the project runs', 'A new backdrop for the stage', 'A saved copy of the whole project', 'A sound effect that repeats'], a: 'A copy of a sprite made while the project runs', e: 'Clones are temporary copies of a sprite.' },
    { t: 'mc', q: 'Which hat block do clones use to start their scripts?', c: ['when I start as a clone', 'when green flag clicked', 'when I receive', 'create clone of myself'], a: 'when I start as a clone', e: 'That hat runs in each new clone.' },
    { t: 'mc', q: 'How many clones does this make?', blocks: ['control repeat (5)', '  control create clone of [myself v]'], c: ['5', '1', '10', '0'], a: '5', e: 'The loop runs "create clone" 5 times.' },
    { t: 'mc', q: 'Why use "delete this clone"?', c: ['To remove clones you no longer need', 'To delete the original sprite', 'To erase pen drawings', 'To stop all sounds'], a: 'To remove clones you no longer need', e: 'Too many clones slow things down, and there is a limit.' },
    { t: 'mc', q: 'Which block works like clicking the red stop sign?', c: ['stop all', 'stop this script', 'wait 1 seconds', 'hide'], a: 'stop all', e: '"stop all" stops the whole project.' },
    { t: 'mc', q: 'A good use for clones is...', c: ['Lots of falling raindrops', 'Changing the backdrop', 'Asking a question', 'Making the stage bigger'], a: 'Lots of falling raindrops', e: 'One raindrop sprite can make many clones.' },
    { t: 'order', q: 'Each new clone goes somewhere random, waits, then disappears.', a: ['control when I start as a clone', 'motion go to [random position v]', 'control wait (1) seconds', 'control delete this clone'], e: 'delete this clone has no bottom bump, so it is always last.' },
    { t: 'fill', q: 'Finish the block.', s: 'stop this ___', a: ['script'], e: '"stop this script" stops only the script it is in.' },
  ]),

  // ---------------- Sensing ----------------
  U('sc-touching', 'sensing', 'Touching, Keys and the Mouse', '🎯', [
    L('Touching', `<p><b>Sensing</b> blocks are light blue. They let sprites notice things.</p>${S('control if <touching [Apple v]? :: sensing> then', '  sound start sound [Chomp v]')}<p><b>touching ...?</b> checks the mouse-pointer, the edge or another sprite. <b>touching color</b> checks if the sprite touches a color, great for walls or lava.</p><p class="tip">Trick: put touching inside if, inside forever, so it keeps checking.</p>`),
    L('Keys and the mouse', `${S('control forever', '  control if <key [right arrow v] pressed? :: sensing> then', '    motion change x by (10)')}<p><b>key pressed?</b> is true while a key is held down. <b>mouse down?</b> is true while the mouse button is pressed. <b>mouse x</b> and <b>mouse y</b> report where the mouse is.</p><p><b>distance to</b> reports how far away the mouse or another sprite is.</p>`),
  ], [
    { t: 'mc', q: 'What color are Sensing blocks?', c: ['Light blue', 'Orange', 'Purple', 'Pink'], a: 'Light blue', e: 'Sensing blocks are light blue.' },
    { t: 'mc', q: 'Which block checks if the cat touches the apple?', c: ['touching Apple?', 'distance to Apple', 'go to Apple', 'key Apple pressed?'], a: 'touching Apple?', e: '"touching ...?" is true when the sprites overlap.' },
    { t: 'mc', q: 'What does this script do while you hold the right arrow?', blocks: ['control forever', '  control if <key [right arrow v] pressed? :: sensing> then', '    motion change x by (10)'], c: ['Moves the sprite right', 'Moves the sprite up', 'Turns the sprite', 'Nothing'], a: 'Moves the sprite right', e: 'While the key is held, x keeps going up by 10.' },
    { t: 'mc', q: 'Your maze has red lava. Which block checks for it?', c: ['touching color red?', 'touching edge?', 'mouse down?', 'color effect'], a: 'touching color red?', e: '"touching color" checks for a color on the stage.' },
    { t: 'mc', q: 'Which reporter tells you how far the mouse is?', c: ['distance to mouse-pointer', 'mouse down?', 'mouse x position', 'timer reporter'], a: 'distance to mouse-pointer', e: '"distance to" reports how many steps away it is.' },
    { t: 'mc', q: 'What does "mouse down?" check?', c: ['If the mouse button is pressed', 'If the mouse is at the bottom', 'If the mouse moved down', 'If the mouse is unplugged'], a: 'If the mouse button is pressed', e: 'It is true while the button is held.' },
    { t: 'mc', q: 'Why is the "if" inside "forever" in the arrow-key script?', c: ['So it keeps checking the key all the time', 'So it checks the key only one time', 'Because an if block needs a hat on it', 'To make the sprite move much faster'], a: 'So it keeps checking the key all the time', e: 'A lone if checks once; forever repeats the check.' },
    { t: 'fill', q: 'Finish the block.', s: 'key [space] ___?', a: ['pressed'], e: '"key space pressed?" is true while space is held.' },
  ]),

  U('sc-ask', 'sensing', 'Ask, Answer and the Timer', '❓', [
    L('Asking questions', `${S('sensing ask [What is your name?] and wait', 'looks say (join [Hi ] (answer :: sensing) :: operators) for (2) seconds')}<p><b>ask and wait</b> shows a question and a box to type in. What the player types goes into the <b>answer</b> reporter.</p><p class="tip">Trick: answer only keeps the last reply. Save it in a variable to keep it.</p>`),
    L('The timer', `${S('sensing reset timer', 'control wait until <(timer :: sensing) > (10)>', 'looks say [Time is up!]')}<p>The <b>timer</b> counts seconds since the project started or since <b>reset timer</b>. It is handy for games with a time limit.</p>`),
    L('More sensing reporters', `<ul><li><b>loudness</b>: how loud the microphone hears (0 to 100).</li><li><b>current year</b> (or month, day, hour, minute...).</li><li><b>days since 2000</b>.</li><li><b>username</b>: the name of the Scratch user.</li><li><b>[x position] of [Cat]</b>: read another sprite's x, costume, size and more.</li></ul>`),
  ], [
    { t: 'mc', q: 'Where does what the player types go?', blocks: ['sensing ask [What is your name?] and wait'], c: ['Into the answer reporter', 'Into the timer reporter', 'Into a new costume', 'It is thrown away'], a: 'Into the answer reporter', e: 'The answer block holds what was typed.' },
    { t: 'mc', q: 'The player types Mia. What does the sprite say?', blocks: ['sensing ask [What is your name?] and wait', 'looks say (join [Hi ] (answer :: sensing) :: operators)'], c: ['Hi Mia', 'Hi answer', 'Mia Hi', 'What is your name?'], a: 'Hi Mia', e: 'join puts "Hi " and the answer together.' },
    { t: 'mc', q: 'What does the timer count?', c: ['Seconds since it started', 'How many sprites are in the project', 'The score you have in the game', 'How many times you clicked'], a: 'Seconds since it started', e: 'The timer counts seconds since the project started or the timer was reset.' },
    { t: 'mc', q: 'When does the sprite say "Time is up!"?', blocks: ['sensing reset timer', 'control wait until <(timer :: sensing) > (10)>', 'looks say [Time is up!]'], c: ['After about 10 seconds', 'Right away, with no wait', 'After 1 second', 'Never, it waits forever'], a: 'After about 10 seconds', e: 'It waits until the timer is more than 10.' },
    { t: 'mc', q: 'Which reporter uses the microphone?', c: ['loudness', 'username', 'timer', 'answer'], a: 'loudness', e: 'loudness measures sound from the microphone.' },
    { t: 'mc', q: 'How can the dog find out the cat’s x position?', c: ['x position of Cat', 'touching Cat?', 'answer', 'go to Cat'], a: 'x position of Cat', e: 'The "of" block reads values from another sprite.' },
    { t: 'mc', q: 'Which block would make a birthday countdown know this year?', c: ['current year', 'timer', 'loudness', 'mouse x'], a: 'current year', e: '"current" can report the year, month, day and time.' },
    { t: 'order', q: 'Ask for a name, then greet the player.', a: ['events when green flag clicked', 'sensing ask [What is your name?] and wait', 'looks say (join [Hi ] (answer :: sensing) :: operators) for (2) seconds'], e: 'You must ask before answer holds the name.' },
    { t: 'fill', q: 'Finish the sentence.', s: 'After "ask and wait", the typed text is in the ___ block.', a: ['answer'], e: 'It goes into answer.' },
  ]),

  // ---------------- Operators ----------------
  U('sc-math', 'operators', 'Math Blocks', '🧮', [
    L('Arithmetic', `<p><b>Operators</b> blocks are green. They do math and work with text.</p>${S('looks say ((3) + (4) :: operators)')}<p>There are blocks for <b>+</b>, <b>-</b>, <b>*</b> (times) and <b>/</b> (divide). You can put one inside another, like (2 + 3) * 4.</p>`),
    L('Random numbers', `${S('motion go to x: (pick random (-240) to (240) :: operators) y: (0)')}<p><b>pick random 1 to 10</b> gives a different number each time, great for dice and surprises. With whole numbers it picks whole numbers; with a decimal like 1.0 it can pick decimals.</p>`),
    L('More math', `<ul><li><b>mod</b>: the remainder after dividing. 7 mod 3 = 1.</li><li><b>round</b>: to the nearest whole number. round 2.6 = 3.</li><li><b>[abs] of</b>: also sqrt, floor, ceiling, sin, cos and more.</li></ul><p class="tip">A number mod 2 is 0 for even numbers and 1 for odd ones.</p>`),
  ], [
    { t: 'mc', q: 'What does the sprite say?', blocks: ['looks say ((3) + (4) :: operators)'], c: ['7', '34', '3 + 4', '12'], a: '7', e: '3 + 4 = 7.' },
    { t: 'mc', q: 'Which symbol means times in Scratch?', c: ['*', 'x', '/', '+'], a: '*', e: 'The * block multiplies.' },
    { t: 'mc', q: 'What does the sprite say?', blocks: ['looks say (((2) + (3) :: operators) * (4) :: operators)'], c: ['20', '14', '9', '24'], a: '20', e: 'The inner block runs first: 2 + 3 = 5, then 5 * 4 = 20.' },
    { t: 'mc', q: 'What is 7 mod 3?', c: ['1', '2', '3', '0'], a: '1', e: '7 divided by 3 is 2 with remainder 1.' },
    { t: 'mc', q: 'What is round 2.6?', c: ['3', '2', '2.6', '0'], a: '3', e: '2.6 is closer to 3.' },
    { t: 'mc', q: 'How would you roll a dice in Scratch?', c: ['pick random 1 to 6', 'round 6.5', '6 mod 1', 'join 1 and 6'], a: 'pick random 1 to 6', e: 'pick random gives a different number from 1 to 6 each time.' },
    { t: 'mc', q: 'A number mod 2 is 0. What do you know?', c: ['It is even', 'It is odd', 'It is negative', 'It is zero'], a: 'It is even', e: 'Even numbers divide by 2 with no remainder.' },
    { t: 'fill', q: 'Finish the sentence.', s: 'Operators blocks are colored ___.', a: ['green'], e: 'Operators blocks are green.' },
  ]),

  U('sc-logic', 'operators', 'Compare, And, Or, Not', '⚖️', [
    L('Comparing', `${S('control if <(score :: variables) = (10)> then', '  looks say [Level up!]')}<p><b>&gt;</b> (greater than), <b>&lt;</b> (less than) and <b>=</b> (equals) compare two values and give <b>true</b> or <b>false</b>. Scratch does not care about capital letters: "Cat" = "cat" is true.</p>`),
    L('And, or, not', `<ul><li><b>and</b>: true only if <b>both</b> sides are true.</li><li><b>or</b>: true if <b>at least one</b> side is true.</li><li><b>not</b>: flips true to false and false to true.</li></ul>${S('control if <<touching [Key v]? :: sensing> and <touching [Door v]? :: sensing>> then', '  looks switch backdrop to [next room v]')}<p class="tip">Trick: and needs both to be true. or needs just one.</p>`),
  ], [
    { t: 'mc', q: 'Is this true or false?', blocks: ['control if <(5) > (3)> then'], c: ['True', 'False'], a: 'True', e: '5 is greater than 3.' },
    { t: 'mc', q: 'Is "Cat" = "cat" true in Scratch?', c: ['True', 'False'], a: 'True', e: 'Scratch ignores capital letters when comparing.' },
    { t: 'mc', q: 'When is "A and B" true?', c: ['When both are true', 'When one is true', 'When both are false', 'Always'], a: 'When both are true', e: '"and" needs both sides true.' },
    { t: 'mc', q: 'When is "A or B" true?', c: ['When at least one is true', 'Only when both are true', 'Only when both are false', 'Never'], a: 'When at least one is true', e: '"or" needs just one side true.' },
    { t: 'mc', q: 'What is "not true"?', c: ['False', 'True', '0', 'Nothing'], a: 'False', e: '"not" flips the answer.' },
    { t: 'mc', q: 'The player has the key but is not at the door. Does the backdrop change?', blocks: ['control if <<touching [Key v]? :: sensing> and <touching [Door v]? :: sensing>> then', '  looks switch backdrop to [next room v]'], c: ['No', 'Yes'], a: 'No', e: 'With "and", both must be true.' },
    { t: 'mc', q: 'Which block is true when the score is under 5?', c: ['score < 5', 'score > 5', 'score = 5', 'not score < 5'], a: 'score < 5', e: '< means less than.' },
    { t: 'fill', q: 'Finish the sentence.', s: 'Compare blocks give true or ___.', a: ['false'], e: 'They are boolean: true or false.' },
  ]),

  U('sc-text', 'operators', 'Working with Text', '🔤', [
    L('Join', `${S('looks say (join [apple] [banana] :: operators)')}<p><b>join</b> sticks two pieces of text together: "apple" and "banana" make "applebanana". Add a space inside the text if you want one: "Hi " + "Sam" = "Hi Sam".</p>`),
    L('Letters and length', `<ul><li><b>letter 1 of apple</b> = a</li><li><b>length of apple</b> = 5</li><li><b>apple contains a?</b> = true</li></ul>${S('looks say (letter (1) of [world] :: operators)')}<p class="tip">These blocks work on numbers too: length of 2024 is 4.</p>`),
  ], [
    { t: 'mc', q: 'What does the sprite say?', blocks: ['looks say (join [sun] [flower] :: operators)'], c: ['sunflower', 'sun flower', 'flowersun', 'sun'], a: 'sunflower', e: 'join puts the two pieces together with no space.' },
    { t: 'mc', q: 'What does the sprite say?', blocks: ['looks say (letter (1) of [world] :: operators)'], c: ['w', 'd', 'world', '1'], a: 'w', e: 'Letter 1 is the first letter.' },
    { t: 'mc', q: 'What does the sprite say?', blocks: ['looks say (length of [Scratch] :: operators)'], c: ['7', '6', '8', 'Scratch'], a: '7', e: 'S-c-r-a-t-c-h has 7 letters.' },
    { t: 'mc', q: 'Is "banana contains nan?" true?', c: ['True', 'False'], a: 'True', e: 'b-a-NAN-a has "nan" inside it.' },
    { t: 'mc', q: 'How do you make "Hi Sam" with join?', c: ['join "Hi " "Sam" (space after Hi)', 'join "Hi" "Sam"', 'join "Sam" "Hi"', 'letter 1 of "Hi Sam"'], a: 'join "Hi " "Sam" (space after Hi)', e: 'join adds no spaces, so put the space inside the text.' },
    { t: 'mc', q: 'What is the length of 2024?', c: ['4', '2024', '1', '24'], a: '4', e: 'It has 4 digits.' },
    { t: 'mc', q: 'What does the sprite say?', blocks: ['looks say (letter (3) of [cat] :: operators)'], c: ['t', 'c', 'a', '3'], a: 't', e: 'Letter 3 of c-a-t is t.' },
    { t: 'fill', q: 'Finish the sentence.', s: 'The ___ block sticks two pieces of text together.', a: ['join'], e: 'join combines text.' },
  ]),

  // ---------------- Variables, Lists & My Blocks ----------------
  U('sc-vars', 'data', 'Variables', '📦', [
    L('What is a variable?', `<p>A <b>variable</b> is a box with a name that holds a value, like <b>score</b>, <b>lives</b> or <b>speed</b>. The value can change while the project runs.</p><p>Click <b>Make a Variable</b> in the orange <b>Variables</b> category and give it a name.</p>`),
    L('Set and change', `${S('events when green flag clicked', 'variables set [score v] to (0)', 'control forever', '  control if <touching [Coin v]? :: sensing> then', '    variables change [score v] by (1)')}<ul><li><b>set</b> puts in a new value (start the score at 0).</li><li><b>change by</b> adds to the value (add 1 point).</li><li><b>show variable</b> and <b>hide variable</b> show or hide its box on the stage.</li></ul>`),
    L('For all sprites or just one', `<p>When you make a variable you choose:</p><ul><li><b>For all sprites</b>: every sprite can use it (like score).</li><li><b>For this sprite only</b>: each sprite (and each clone) has its own (like a clone's speed).</li></ul><p class="tip">Always set variables at the start, or old values stay from last time.</p>`),
  ], [
    { t: 'mc', q: 'What is a variable?', c: ['A named box that holds a value', 'A kind of sprite', 'A sound', 'A backdrop'], a: 'A named box that holds a value', e: 'Variables store values like score.' },
    { t: 'mc', q: 'What is the score now?', blocks: ['variables set [score v] to (5)', 'variables change [score v] by (2)'], c: ['7', '5', '2', '52'], a: '7', e: 'Set to 5, then add 2: 7.' },
    { t: 'mc', q: 'What is the score now?', blocks: ['variables set [score v] to (5)', 'variables set [score v] to (2)'], c: ['2', '7', '5', '3'], a: '2', e: '"set" replaces the old value, so the score is now 2.' },
    { t: 'mc', q: 'What is "lives" now?', blocks: ['variables set [lives v] to (3)', 'variables change [lives v] by (-1)'], c: ['2', '4', '3', '-1'], a: '2', e: 'Lives starts at 3, and changing by -1 takes one away: 3 − 1 = 2.' },
    { t: 'mc', q: 'Why set the score to 0 when the green flag is clicked?', c: ['So each game starts fresh', 'To make it count faster', 'Because variables need a hat', 'To hide the score'], a: 'So each game starts fresh', e: 'Otherwise the old score would stay from last time.' },
    { t: 'mc', q: 'Which variable should every sprite share?', c: ['score (for all sprites)', 'my speed (this sprite only)', 'each clone’s color', 'none of them'], a: 'score (for all sprites)', e: 'A score that everyone changes should be for all sprites.' },
    { t: 'mc', q: 'What color are Variables blocks?', c: ['Orange', 'Blue', 'Green', 'Purple'], a: 'Orange', e: 'Variables blocks are a darker orange than Control.' },
    { t: 'order', q: 'Each time the sprite is clicked, add a point, then show the score.', a: ['events when this sprite clicked', 'variables change [score v] by (1)', 'looks say (score :: variables) for (1) seconds'], e: 'Change the score first, then show the new value.' },
    { t: 'fill', q: 'Finish the block that adds one point.', s: '___ [score] by 1', a: ['change'], e: '"change score by 1" adds 1.' },
  ]),

  U('sc-lists', 'data', 'Lists', '📋', [
    L('What is a list?', `<p>A <b>list</b> holds many values in order, like a shopping list or a high score table. Click <b>Make a List</b> in the Variables category.</p>${S('lists delete all of [fruits v]', 'lists add [apple] to [fruits v]', 'lists add [pear] to [fruits v]')}<p>Now the list is: 1 apple, 2 pear.</p>`),
    L('Using list items', `<ul><li><b>item 2 of fruits</b> = pear</li><li><b>length of fruits</b> = 2</li><li><b>fruits contains apple?</b> = true</li><li><b>item # of pear in fruits</b> = 2</li></ul>${S('lists insert [kiwi] at (1) of [fruits v]', 'lists replace item (2) of [fruits v] with [plum]', 'lists delete (1) of [fruits v]')}<p class="tip">Lists count from 1, so item 1 is the first one.</p>`),
  ], [
    { t: 'mc', q: 'What is a list?', c: ['Many values kept in order', 'One number', 'A sprite’s costumes', 'A hat block'], a: 'Many values kept in order', e: 'Lists store many items in order.' },
    { t: 'mc', q: 'The list is: apple, pear, plum. What is item 2?', c: ['pear', 'apple', 'plum', '2'], a: 'pear', e: 'Item 2 is the second one.' },
    { t: 'mc', q: 'The list is: apple, pear, plum. What is its length?', c: ['3', '2', '13', '1'], a: '3', e: 'There are 3 items.' },
    { t: 'mc', q: 'How long is the list after this script?', blocks: ['lists delete all of [fruits v]', 'lists add [apple] to [fruits v]', 'lists add [pear] to [fruits v]', 'lists add [fig] to [fruits v]'], c: ['3', '0', '1', '4'], a: '3', e: 'It starts empty, then 3 items are added.' },
    { t: 'mc', q: 'The list is: apple, pear. After "insert kiwi at 1", what is item 1?', c: ['kiwi', 'apple', 'pear', 'nothing'], a: 'kiwi', e: 'insert at 1 puts kiwi first and moves the others down.' },
    { t: 'mc', q: 'Where does "add thing to list" put the new item?', c: ['At the end', 'At the start', 'In the middle', 'It replaces item 1'], a: 'At the end', e: '"add" always puts it at the end.' },
    { t: 'mc', q: 'Which block checks if "pear" is in the list?', c: ['fruits contains pear?', 'item 1 of fruits', 'length of fruits', 'delete 1 of fruits'], a: 'fruits contains pear?', e: '"contains" is true when the item is in the list.' },
    { t: 'order', q: 'Empty the list, add two fruits, then say how many there are.', a: ['lists delete all of [fruits v]', 'lists add [apple] to [fruits v]', 'lists add [pear] to [fruits v]', 'looks say (length of [fruits v] :: lists)'], e: 'Empty it first, add the items, then the length is 2.' },
    { t: 'fill', q: 'Finish the sentence.', s: 'In Scratch, the first item of a list is item ___.', a: ['1', 'one'], e: 'Lists count from 1.' },
  ]),

  U('sc-myblocks', 'data', 'My Blocks', '🧱', [
    L('Make your own block', `<p>In the pink <b>My Blocks</b> category, click <b>Make a Block</b> to invent a new block. A <b>define</b> hat appears: snap under it what your block should do.</p>${S('myblocks define jump', 'motion change y by (50)', 'control wait (0.3) seconds', 'motion change y by (-50)')}<p>Now <b>jump</b> works like any other block. This keeps scripts short and easy to read.</p>`),
    L('Inputs', `${S('myblocks define draw square (size)', 'control repeat (4)', '  motion move (size :: myblocks) steps', '  motion turn right (90) degrees')}<p>Blocks can have <b>inputs</b> (numbers or text, or true/false). Then <b>draw square 50</b> and <b>draw square 100</b> draw different sizes with the same code.</p><p class="tip">Tick <b>run without screen refresh</b> to make a drawing block finish instantly.</p>`),
  ], [
    { t: 'mc', q: 'Why make your own block?', c: ['To reuse code and keep scripts short', 'To change the backdrop', 'To make a new sprite', 'Because Scratch has no loops'], a: 'To reuse code and keep scripts short', e: 'A My Block can be used again and again.' },
    { t: 'mc', q: 'Which hat block holds the code of your new block?', c: ['define', 'when green flag clicked', 'when I receive', 'when I start as a clone'], a: 'define', e: 'The define hat says what your block does.' },
    { t: 'mc', q: 'What is an input of a block?', c: ['A value you give it, like a size', 'The color of the block', 'A sound the block plays', 'A sprite the block makes'], a: 'A value you give it, like a size', e: 'Inputs let one block work with different values.' },
    { t: 'mc', q: 'With the define above, what does "draw square 100" draw?', blocks: ['myblocks define draw square (size)', 'control repeat (4)', '  motion move (size :: myblocks) steps', '  motion turn right (90) degrees'], c: ['A square with sides of 100 steps', 'A square with sides of 4 steps', 'A triangle', 'A line of 100 steps'], a: 'A square with sides of 100 steps', e: 'size becomes 100, so each side is 100 steps.' },
    { t: 'mc', q: 'What does "run without screen refresh" do?', c: ['Makes the block finish instantly', 'Hides the sprite while it runs', 'Stops the project right away', 'Clears all the pen drawings'], a: 'Makes the block finish instantly', e: 'The screen updates only when the block is done.' },
    { t: 'mc', q: 'What color is the My Blocks category?', c: ['Pink', 'Blue', 'Yellow', 'Green'], a: 'Pink', e: 'My Blocks are pink (a lighter pink than Sound).' },
    { t: 'order', q: 'Define a jump block: up, wait, down.', a: ['myblocks define jump', 'motion change y by (50)', 'control wait (0.3) seconds', 'motion change y by (-50)'], e: 'The define hat goes on top of what the block does.' },
    { t: 'fill', q: 'Finish the sentence.', s: 'You find Make a Block in the ___ Blocks category.', a: ['My'], e: 'It is in My Blocks.' },
  ]),

  // ---------------- Pen & Extensions ----------------
  U('sc-pen', 'extensions', 'Drawing with Pen', '🖊️', [
    L('The Pen extension', `<p>Add the <b>Pen</b> extension with the button at the bottom left. Now sprites can draw as they move.</p>${S('pen erase all', 'pen pen down', 'motion move (100) steps', 'pen pen up')}<p><b>pen down</b> starts drawing a line wherever the sprite goes. <b>pen up</b> stops. <b>erase all</b> clears every drawing.</p>`),
    L('Color, size and stamp', `${S('pen set pen [color v] to (50)', 'pen set pen size to (5)', 'pen stamp')}<p>You can change the pen's <b>color</b> and <b>size</b>. <b>stamp</b> prints a picture of the sprite onto the stage.</p>`),
    L('Drawing shapes', `${S('pen pen down', 'control repeat (6)', '  motion move (60) steps', '  motion turn right (60) degrees')}<p>To draw a shape with <b>n</b> sides, repeat n times and turn <b>360 / n</b> degrees. A hexagon has 6 sides: 360 / 6 = 60.</p><p class="tip">Repeat many times with small turns, like repeat 36, turn 10, to draw a circle.</p>`),
  ], [
    { t: 'mc', q: 'Which block makes a sprite start drawing?', c: ['pen down', 'pen up', 'erase all', 'stamp'], a: 'pen down', e: '"pen down" draws a line as the sprite moves.' },
    { t: 'mc', q: 'Which block clears all the drawings?', c: ['erase all', 'pen up', 'clear graphic effects', 'hide'], a: 'erase all', e: '"erase all" wipes the pen drawings.' },
    { t: 'mc', q: 'What shape does this draw?', blocks: ['pen pen down', 'control repeat (3)', '  motion move (100) steps', '  motion turn right (120) degrees'], c: ['A triangle', 'A square', 'A hexagon', 'A circle'], a: 'A triangle', e: '3 sides and 360 / 3 = 120 degree turns make a triangle.' },
    { t: 'mc', q: 'How many degrees should you turn to draw a pentagon (5 sides)?', c: ['72', '90', '60', '50'], a: '72', e: '360 / 5 = 72.' },
    { t: 'mc', q: 'What does "stamp" do?', c: ['Prints a picture of the sprite on the stage', 'Plays a loud stomping sound', 'Deletes the sprite from the stage', 'Makes a clone that can move'], a: 'Prints a picture of the sprite on the stage', e: 'stamp leaves a copy of the sprite’s picture.' },
    { t: 'mc', q: 'How do you get the pen blocks?', c: ['Add the Pen extension', 'They are in Looks', 'Paint a pen costume', 'Make a variable'], a: 'Add the Pen extension', e: 'Pen is an extension.' },
    { t: 'mc', q: 'The sprite moves 100 steps after "pen up". What is drawn?', c: ['Nothing', 'A line of 100 steps', 'A dot', 'A square'], a: 'Nothing', e: 'With the pen up, moving does not draw.' },
    { t: 'order', q: 'Clear the stage, then draw one line, then stop drawing.', a: ['pen erase all', 'pen pen down', 'motion move (100) steps', 'pen pen up'], e: 'Erase first, pen down before moving, pen up at the end.' },
    { t: 'fill', q: 'Finish the sentence.', s: 'To draw a shape with n sides, turn 360 divided by ___ degrees each time.', a: ['n'], e: 'The turns add up to 360 degrees.' },
  ]),

  U('sc-extensions', 'extensions', 'More Extensions', '🧰', [
    L('Extensions add new blocks', `<p>The <b>Add Extension</b> button (bottom left) adds extra block categories:</p><ul><li><b>Music</b>: drums and instrument notes.</li><li><b>Pen</b>: drawing.</li><li><b>Video Sensing</b>: uses the camera to sense movement.</li><li><b>Text to Speech</b>: sprites speak out loud.</li><li><b>Translate</b>: change text into other languages.</li></ul><p class="tip">Trick: find them with the blue button at the bottom left.</p>`),
    L('Speaking and translating', `${S('extension speak (translate [hello] to [Spanish v] :: extension)')}<p>This says "hola" out loud! Text to Speech can also change the voice, like a giant or a kitten.</p><p>There are also extensions for hardware, like <b>micro:bit</b>, <b>Makey Makey</b> and <b>LEGO</b> robots, so your code can control things in the real world.</p>`),
  ], [
    { t: 'mc', q: 'Where do you add extensions?', c: ['The Add Extension button at the bottom left', 'In the Costumes tab, at the top', 'By clicking on the stage', 'By clicking the green flag'], a: 'The Add Extension button at the bottom left', e: 'That button opens the extension library.' },
    { t: 'mc', q: 'Which extension lets a sprite speak out loud?', c: ['Text to Speech', 'Pen', 'Music', 'Video Sensing'], a: 'Text to Speech', e: 'Text to Speech reads text aloud.' },
    { t: 'mc', q: 'Which extension uses the camera?', c: ['Video Sensing', 'Translate', 'Pen', 'Music'], a: 'Video Sensing', e: 'Video Sensing watches for movement on the camera.' },
    { t: 'mc', q: 'What does this say out loud?', blocks: ['extension speak (translate [hello] to [Spanish v] :: extension)'], c: ['hola', 'hello', 'bonjour', 'nothing'], a: 'hola', e: 'Translate turns "hello" into Spanish, then Text to Speech says it.' },
    { t: 'mc', q: 'Which extension lets Scratch control a real circuit board?', c: ['micro:bit', 'Pen', 'Translate', 'Text to Speech'], a: 'micro:bit', e: 'Hardware extensions like micro:bit connect to real devices.' },
    { t: 'mc', q: 'Which extension draws lines?', c: ['Pen', 'Music', 'Video Sensing', 'Translate'], a: 'Pen', e: 'Pen lets sprites draw.' },
    { t: 'fill', q: 'Finish the sentence.', s: 'The ___ extension turns text into other languages.', a: ['Translate'], e: 'Translate changes text into another language.' },
  ]),

  // ---------------- Making Projects ----------------
  U('sc-game', 'projects', 'Making a Game', '🎮', [
    L('Plan first', `<p>Before coding, plan your game:</p><ul><li>Who is the <b>player</b> and how do they move?</li><li>What is the <b>goal</b> (catch apples, reach the door)?</li><li>How do you <b>score</b> or <b>lose</b>?</li></ul><p>Then build one small part at a time and test it.</p><p class="tip">Trick: make it work first, then make it pretty.</p>`),
    L('Player and score', `${S('events when green flag clicked', 'variables set [score v] to (0)', 'control forever', '  control if <key [left arrow v] pressed? :: sensing> then', '    motion change x by (-10)', '  control if <key [right arrow v] pressed? :: sensing> then', '    motion change x by (10)')}<p>The arrow keys move the player. Another sprite (an apple) falls and, when touching the player, changes the score by 1 and jumps back to the top.</p>`),
    L('Winning and losing', `${S('control wait until <(score :: variables) = (10)>', 'events broadcast [you win v]', 'control stop [all v]')}<p>Use <b>lives</b> or a <b>timer</b> to make it a challenge, a <b>broadcast</b> to show a win or game over screen, and a new backdrop for each level.</p>`),
  ], [
    { t: 'mc', q: 'What should you do before you start coding a game?', c: ['Plan the player, goal and score', 'Paint every costume perfectly', 'Share it online', 'Add 100 sprites'], a: 'Plan the player, goal and score', e: 'A plan makes building easier.' },
    { t: 'mc', q: 'Which block moves the player left when the left arrow is held?', c: ['change x by -10', 'change x by 10', 'change y by 10', 'turn left 15 degrees'], a: 'change x by -10', e: 'Smaller x is further left.' },
    { t: 'mc', q: 'The apple touches the player. What should happen to the score?', c: ['change score by 1', 'set score to 0', 'hide variable score', 'nothing'], a: 'change score by 1', e: 'Catching the apple adds a point.' },
    { t: 'mc', q: 'When does this script say you win?', blocks: ['control wait until <(score :: variables) = (10)>', 'events broadcast [you win v]'], c: ['When the score reaches 10', 'Right away', 'After 10 seconds', 'Never'], a: 'When the score reaches 10', e: 'It waits until score = 10, then broadcasts.' },
    { t: 'mc', q: 'What is a good way to build a game?', c: ['One small part at a time, testing as you go', 'Everything at once, test at the end', 'Copy random blocks', 'Never test'], a: 'One small part at a time, testing as you go', e: 'Small steps make bugs easy to find.' },
    { t: 'mc', q: 'Which makes a game harder?', c: ['A timer or limited lives', 'More points per apple', 'A bigger player', 'Removing the goal'], a: 'A timer or limited lives', e: 'Time limits and lives add challenge.' },
    { t: 'order', q: 'Start a game: reset the score, then move with the arrow key forever.', a: ['events when green flag clicked', 'variables set [score v] to (0)', 'control forever', '  control if <key [right arrow v] pressed? :: sensing> then', '    motion change x by (10)'], e: 'Set the score once at the start, then check the key forever.' },
    { t: 'fill', q: 'Finish the sentence.', s: 'A new ___ can show each new level of a game.', a: ['backdrop'], e: 'Switching the backdrop changes the scene.' },
  ]),

  U('sc-debug', 'projects', 'Finding and Fixing Bugs', '🐞', [
    L('What is a bug?', `<p>A <b>bug</b> is a mistake that makes a project do something you did not expect. Finding and fixing it is called <b>debugging</b>. Every coder makes bugs!</p><ul><li>Click a single block or script to run just that part.</li><li>Tick a variable to watch its value on the stage.</li><li>Add a <b>say</b> block to show a value while it runs.</li></ul>`),
    L('Common Scratch bugs', `<ul><li>A script has <b>no hat block</b>, so it never starts.</li><li>Blocks are in the <b>wrong order</b>.</li><li>An animation has <b>no wait</b>, so it is too fast to see.</li><li>A variable was <b>never set</b> at the start.</li><li>An <b>if</b> is not inside <b>forever</b>, so it checks only once.</li><li>The code is on the <b>wrong sprite</b>.</li></ul><p class="tip">Trick: change one thing, then test.</p>`),
  ], [
    { t: 'mc', q: 'What is a bug?', c: ['A mistake that makes a project act wrong', 'A sprite that looks like an insect', 'A sound effect', 'A kind of extension'], a: 'A mistake that makes a project act wrong', e: 'Bugs are mistakes in code.' },
    { t: 'mc', q: 'Nothing happens when you click the green flag. What might be missing?', blocks: ['motion move (10) steps', 'looks say [Hi!]'], c: ['The "when green flag clicked" hat', 'A costume for the sprite to wear', 'A backdrop for the stage to show', 'A sound for the sprite to play'], a: 'The "when green flag clicked" hat', e: 'Without the hat, the flag does not start the script.' },
    { t: 'mc', q: 'Your score keeps last game’s points. What is the bug?', c: ['The score is never set to 0 at the start', 'The score number got too big to show', 'The sprite is hidden behind the backdrop', 'The backdrop is the wrong one for the game'], a: 'The score is never set to 0 at the start', e: 'Set variables when the green flag is clicked.' },
    { t: 'mc', q: 'The costume change is too fast to see. What should you add?', c: ['A wait block', 'A second sprite', 'A louder sound', 'A bigger size'], a: 'A wait block', e: 'wait slows it down so you can see.' },
    { t: 'mc', q: 'How can you see a variable’s value while the project runs?', c: ['Tick its box to show it on the stage', 'Delete it and make it again', 'Rename the sprite that uses it', 'Change the backdrop to see it'], a: 'Tick its box to show it on the stage', e: 'A shown variable displays its value live.' },
    { t: 'mc', q: 'The sprite says "Edge!" only once, even when it touches the edge later. Why?', blocks: ['events when green flag clicked', 'control if <touching [edge v]? :: sensing> then', '  looks say [Edge!]'], c: ['The if is not inside forever', 'The say block is broken', 'The edge is hidden', 'There is no backdrop'], a: 'The if is not inside forever', e: 'Without a loop, the if checks only once.' },
    { t: 'fill', q: 'Finish the sentence.', s: 'Finding and fixing mistakes is called ___.', a: ['debugging'], e: 'That is debugging.' },
  ]),

  U('sc-share', 'projects', 'Sharing and Remixing', '🌍', [
    L('Saving and sharing', `<p>Save often! With an online Scratch account your project saves to the cloud; you can also <b>save to your computer</b> as a file.</p><p>When it is ready, click <b>Share</b> so others can see and play it. Add <b>instructions</b> (how to play) and <b>notes and credits</b> (who helped, what you used).</p><p><i>Instructions: use the arrow keys to catch apples. Credits: music by Sam.</i></p>`),
    L('Remixing', `<p>A <b>remix</b> is your own version of someone else's shared project. Scratch keeps a link to the original, and it is kind to say thank you in your credits.</p><p>Example: you remix a cat game and add a dog level. Credits: <i>Thanks to Mia for the cat game!</i></p>`),
    L('Being a good Scratcher', `<ul><li>Be kind and respectful in comments.</li><li>Keep personal information private: no real full name, address, phone number or school.</li><li>Give credit when you use others' work.</li><li>Help others learn.</li></ul><p class="tip">Ask a grown-up before making an account or sharing online.</p>`),
  ], [
    { t: 'mc', q: 'What is a remix?', c: ['Your own version of someone else’s project', 'A project that is broken', 'A block in the Music extension', 'A sprite that was deleted'], a: 'Your own version of someone else’s project', e: 'Remixes build on shared projects.' },
    { t: 'mc', q: 'Where do you say who helped and what you used?', c: ['Notes and credits', 'The backdrop', 'A costume name', 'The timer'], a: 'Notes and credits', e: 'Credits thank the people whose work you used.' },
    { t: 'mc', q: 'Which is OK to share in a Scratch comment?', c: ['"Cool game! I love the music."', 'Your home address', 'Your phone number', 'Your full name and school'], a: '"Cool game! I love the music."', e: 'Be kind and keep personal information private.' },
    { t: 'mc', q: 'What should "Instructions" on a shared project say?', c: ['How to play', 'Your password', 'Your address', 'Nothing'], a: 'How to play', e: 'Instructions tell players what to do.' },
    { t: 'mc', q: 'Why save often?', c: ['So you do not lose your work', 'To make the sprite move', 'To get more costumes', 'Saving deletes bugs'], a: 'So you do not lose your work', e: 'Saving protects your work.' },
    { t: 'mc', q: 'Before making a Scratch account, you should...', c: ['Ask a grown-up', 'Share your password', 'Post your address', 'Skip the rules'], a: 'Ask a grown-up', e: 'Always check with a grown-up before going online.' },
    { t: 'fill', q: 'Finish the sentence.', s: 'Click ___ to let other people play your project.', a: ['Share'], e: 'The Share button makes it public.' },
  ]),
];
