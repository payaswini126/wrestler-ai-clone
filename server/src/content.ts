/** All technique, check and workout content was written for this project (no text copied from the original app). */
export type Style = 'folkstyle' | 'freestyle' | 'greco';
export type Position = 'neutral' | 'top' | 'bottom' | 'par-terre';
export type Category = 'takedown' | 'defense' | 'escape' | 'turn' | 'throw' | 'movement';

export interface Technique {
  slug: string; name: string; styles: Style[]; position: Position; category: Category; level: 1 | 2 | 3;
  minutes: number; color: string; emoji: string; summary: string; steps: string[]; cues: string[]; mistakes: string[]; check?: CheckId;
}

export const TECHNIQUES: Technique[] = [
  { slug: 'stance-and-motion', name: 'Stance & motion', styles: ['folkstyle', 'freestyle'], position: 'neutral', category: 'movement', level: 1, minutes: 8, color: '#D6F55B', emoji: '🧍', check: 'stance',
    summary: 'The base every attack and defence starts from: knees bent, hips low, hands active, never crossing your feet.',
    steps: ['Feet a little wider than your shoulders, lead foot slightly ahead.', 'Bend at the knees until your hips sit just above knee height; keep your back flat, not rounded.', 'Elbows in, hands in front of your knees, head up with eyes on your partner\'s hips.', 'Move in short steps: step-drag, never cross or bring your feet together.'],
    cues: ['Chest over knees', 'Elbows hug ribs', 'Short steps, same height'], mistakes: ['Standing tall between attacks', 'Reaching with the arms and leaving the elbows open'] },
  { slug: 'level-change', name: 'Level change', styles: ['folkstyle', 'freestyle', 'greco'], position: 'neutral', category: 'movement', level: 1, minutes: 6, color: '#F9D65C', emoji: '⬇️', check: 'level-change',
    summary: 'Dropping your hips (not your head) so your shoulders end up level with your partner\'s waist before you shoot.',
    steps: ['From stance, sink your hips by bending the knees deeper.', 'Keep the spine angle you had in stance; the head stays up.', 'Hands stay inside, ready to grab or post.', 'Rise back to stance or explode straight into a penetration step.'],
    cues: ['Hips drop, head stays', 'Knees past toes is fine', 'Change level before you change distance'], mistakes: ['Bending at the waist and looking at the mat', 'Telegraphing with a big dip'] },
  { slug: 'penetration-step', name: 'Penetration step', styles: ['folkstyle', 'freestyle'], position: 'neutral', category: 'movement', level: 1, minutes: 8, color: '#5B7CFA', emoji: '🦵', check: 'penetration',
    summary: 'The deep step that carries your hips under your partner: lead knee to the mat, trail leg drives you through.',
    steps: ['Level change first.', 'Step the lead foot deep between your partner\'s feet.', 'Drop the lead knee to the mat, back upright and head up.', 'Bring the trail leg up and through to finish in a strong base.'],
    cues: ['Step, don\'t dive', 'Back straight, chest up', 'Trail leg drives'], mistakes: ['Reaching with the hands before the feet move', 'Landing on both knees and stopping'] },
  { slug: 'double-leg', name: 'Double leg takedown', styles: ['folkstyle', 'freestyle'], position: 'neutral', category: 'takedown', level: 2, minutes: 12, color: '#FF8A3D', emoji: '🎯',
    summary: 'A deep shot to both legs that finishes by running the pipe or cutting the corner.',
    steps: ['Set it up with a snap or fake to raise their hands.', 'Level change and penetration step deep between their feet.', 'Wrap both legs behind the knees, head tight to their side, ear on the hip.', 'Drive forward and cut the corner, or lift and turn to finish on top.'],
    cues: ['Head up, ear to hip', 'Hands lock behind knees', 'Drive through, not up'], mistakes: ['Shooting from too far away', 'Head down in the middle of their chest'] },
  { slug: 'single-leg', name: 'Single leg (high crotch finish)', styles: ['folkstyle', 'freestyle'], position: 'neutral', category: 'takedown', level: 2, minutes: 12, color: '#F7A8D8', emoji: '🦿',
    summary: 'Attack one leg, bring it up to your hip and finish by running the pipe or tripping the far leg.',
    steps: ['Fake high, step to the outside of their lead leg.', 'Drop and grab the leg behind the knee, head on the inside.', 'Stand up with the leg trapped between your thighs.', 'Run the pipe (turn the corner and drive the knee down) or trip the standing leg.'],
    cues: ['Head inside, chin over shoulder', 'Elevate the leg to your hip', 'Keep hips under you'], mistakes: ['Head on the outside where it can be crossfaced', 'Leaning back while finishing'] },
  { slug: 'snap-down', name: 'Snap down to go-behind', styles: ['folkstyle', 'freestyle', 'greco'], position: 'neutral', category: 'takedown', level: 2, minutes: 10, color: '#BDEFD5', emoji: '🖐️',
    summary: 'Pull the head and arm down fast, then circle behind as they post their hands.',
    steps: ['Collar tie on the head, other hand controls the elbow.', 'Step back and snap their head toward the mat.', 'When their hands hit the mat, block one arm and spin to the side.', 'Circle behind and finish with control of the hips.'],
    cues: ['Snap with your feet, not just arms', 'Block, then go', 'Hips stay back'], mistakes: ['Snapping while standing straight', 'Going behind before they post'] },
  { slug: 'sprawl', name: 'Sprawl & crossface', styles: ['folkstyle', 'freestyle'], position: 'neutral', category: 'defense', level: 1, minutes: 8, color: '#FF8A3D', emoji: '🛡️', check: 'sprawl',
    summary: 'Kick your legs back and drive your hips to the mat to flatten a shot, then crossface to spin behind.',
    steps: ['As they shoot, throw both legs back.', 'Hips heavy on their shoulders and head, chest low.', 'Underhook or crossface to turn their head away.', 'Circle behind for the go-behind.'],
    cues: ['Hips to the mat', 'Legs wide and back', 'Crossface turns the head'], mistakes: ['Sprawling with knees on the mat', 'Hips up, chest on their back'] },
  { slug: 'arm-drag', name: 'Arm drag', styles: ['folkstyle', 'freestyle', 'greco'], position: 'neutral', category: 'takedown', level: 2, minutes: 10, color: '#A99BF0', emoji: '💪',
    summary: 'Drag their arm across your body to open their back and get behind them.',
    steps: ['Grab their wrist with your opposite hand.', 'Reach your other hand to the back of their triceps.', 'Pull the arm across while stepping to the outside.', 'Hip in behind them and finish to the mat.'],
    cues: ['Pull and step together', 'Triceps, not elbow', 'Take the angle'], mistakes: ['Pulling without moving the feet', 'Grabbing too low on the forearm'] },
  { slug: 'stand-up', name: 'Stand-up escape', styles: ['folkstyle'], position: 'bottom', category: 'escape', level: 1, minutes: 10, color: '#D6F55B', emoji: '⬆️',
    summary: 'From the referee\'s position, post up, clear the hands and turn to face your opponent for an escape point.',
    steps: ['On the whistle, drive back into them and post your outside foot.', 'Control their hands at your waist; elbows tight.', 'Stand up with your back straight and hips away.', 'Peel the hands and turn to face them.'],
    cues: ['Hand control first', 'Back to their chest', 'Hips away, then turn'], mistakes: ['Standing before controlling the hands', 'Leaning forward so they can mat-return'] },
  { slug: 'sit-out-turn-in', name: 'Sit-out turn-in', styles: ['folkstyle'], position: 'bottom', category: 'escape', level: 2, minutes: 10, color: '#F9D65C', emoji: '🔄',
    summary: 'Shoot the legs through to a seated base, then turn in to face your opponent.',
    steps: ['Post on one hand and kick the outside leg through.', 'Sit to your hip with your back off the mat.', 'Turn your head and shoulders in toward their chest.', 'Come to your knees facing them.'],
    cues: ['Elbow tight', 'Sit to a hip, not flat', 'Head leads the turn'], mistakes: ['Sitting flat on the back', 'Reaching back with the arms'] },
  { slug: 'switch', name: 'Switch', styles: ['folkstyle'], position: 'bottom', category: 'escape', level: 3, minutes: 12, color: '#5B7CFA', emoji: '🔀',
    summary: 'Use their own arm as a lever to reverse position from bottom.',
    steps: ['Clear their wrist off your waist.', 'Sit through and reach over their arm to their inner thigh.', 'Lean back on the arm to create pressure.', 'Hip out and come up behind them.'],
    cues: ['Reach deep to the thigh', 'Lean, then hip out', 'Keep your weight on them'], mistakes: ['Reaching short to the hip', 'Not clearing the hand first'] },
  { slug: 'half-nelson', name: 'Half nelson turn', styles: ['folkstyle', 'freestyle'], position: 'top', category: 'turn', level: 1, minutes: 10, color: '#F7A8D8', emoji: '🤼',
    summary: 'Slide an arm under theirs to the back of the neck and drive them to their back.',
    steps: ['Break them down flat to the mat.', 'Slip your arm under their armpit to the back of their neck.', 'Walk your hips perpendicular, chest on their back.', 'Drive the arm up and over to put their shoulders down.'],
    cues: ['Deep under the arm', 'Hips perpendicular', 'Chest pressure'], mistakes: ['Pulling the neck instead of lifting the arm', 'Staying parallel behind them'] },
  { slug: 'tight-waist-chop', name: 'Tight waist & chop', styles: ['folkstyle'], position: 'top', category: 'turn', level: 1, minutes: 8, color: '#BDEFD5', emoji: '🪓',
    summary: 'Break your opponent down from the referee\'s position by chopping the near arm and driving across.',
    steps: ['Start in the top referee\'s position.', 'Wrap the waist tight with one arm.', 'Chop the near elbow out from under them.', 'Drive your hips forward to flatten them.'],
    cues: ['Chop and drive together', 'Head on their back', 'Stay on your toes'], mistakes: ['Chopping without hip drive', 'Kneeling flat-footed'] },
  { slug: 'gut-wrench', name: 'Gut wrench', styles: ['freestyle', 'greco'], position: 'par-terre', category: 'turn', level: 2, minutes: 12, color: '#FF8A3D', emoji: '🌀',
    summary: 'Lock around the torso and roll your partner across for exposure points.',
    steps: ['From par terre top, lock your hands around their ribs.', 'Step up and get your hips close and low.', 'Bridge and roll them over your body.', 'Re-lock and repeat for another exposure.'],
    cues: ['Tight lock high on the ribs', 'Hips under them', 'Roll through, don\'t pull'], mistakes: ['Locking too loose around the hips', 'Arching away from them'] },
  { slug: 'leg-lace', name: 'Leg lace (ankle lace)', styles: ['freestyle'], position: 'par-terre', category: 'turn', level: 3, minutes: 12, color: '#A99BF0', emoji: '🔗',
    summary: 'Trap both ankles and roll for repeated exposure points.',
    steps: ['Thread your arms around both of their ankles.', 'Lock your hands and squeeze their ankles together.', 'Drive your shoulder into the back of their legs.', 'Roll over your shoulder taking them with you.'],
    cues: ['Squeeze the ankles', 'Shoulder in the hamstring', 'Roll over your own back'], mistakes: ['Loose lock above the ankles', 'Rolling without pressure'] },
  { slug: 'body-lock-throw', name: 'Body lock throw', styles: ['greco', 'freestyle'], position: 'neutral', category: 'throw', level: 3, minutes: 12, color: '#F9D65C', emoji: '🌪️',
    summary: 'Upper-body lock that lifts and rotates your partner for a high-scoring throw.',
    steps: ['Pummel to double underhooks.', 'Lock hands behind their back, chest to chest.', 'Step in and get your hips under theirs.', 'Arch and turn to land on top.'],
    cues: ['Hips lower than theirs', 'Chest-to-chest', 'Turn as you arch'], mistakes: ['Leaning back without hip position', 'Locking around the neck'] },
  { slug: 'arm-throw', name: 'Arm throw', styles: ['greco', 'freestyle'], position: 'neutral', category: 'throw', level: 3, minutes: 12, color: '#5B7CFA', emoji: '🔃',
    summary: 'Trap the arm high on your shoulder and turn your hips under to throw.',
    steps: ['Control their arm with an overhook at the shoulder.', 'Step across and turn your back in.', 'Drop your hips under theirs.', 'Pull the arm and turn to finish on top.'],
    cues: ['Trap high on the shoulder', 'Hips under theirs', 'Turn your head toward the throw'], mistakes: ['Hips level with theirs', 'Letting the arm slide out'] },
  { slug: 'pummeling', name: 'Pummeling', styles: ['greco', 'freestyle', 'folkstyle'], position: 'neutral', category: 'movement', level: 1, minutes: 6, color: '#D6F55B', emoji: '🔁',
    summary: 'Fighting for underhooks in the clinch: the habit behind every upper-body attack.',
    steps: ['Face your partner chest to chest with one underhook each.', 'Swim your overhooked arm inside to an underhook.', 'Keep your hips close and your head on their shoulder.', 'Alternate sides for timed rounds.'],
    cues: ['Swim inside, thumb up', 'Hips close', 'Constant pressure'], mistakes: ['Hips back, arms only', 'Letting your elbow flare'] },
];

/* ---------- Form check: side-view keypoints and rules ---------- */
export type CheckId = 'stance' | 'level-change' | 'penetration' | 'sprawl';
export type Metric = 'knee' | 'hip' | 'torso' | 'headOverKnee' | 'hipHeight';
export interface Rule { metric: Metric; label: string; ideal: [number, number]; ok: [number, number]; unit: string; weight: number; low: string; high: string; good: string }
export interface Check { id: CheckId; name: string; emoji: string; color: string; brief: string; rules: Rule[]; drills: string[]; demo: Record<KP, [number, number]>; sample: Record<KP, [number, number]> }
export type KP = 'head' | 'shoulder' | 'hip' | 'knee' | 'ankle';

export const CHECKS: Check[] = [
  { id: 'stance', name: 'Neutral stance', emoji: '🧍', color: '#D6F55B', brief: 'Side view, standing in your stance. Mark head, shoulder, hip, knee and ankle of your lead side.', drills: ['stance-and-motion', 'pummeling', 'level-change'],
    sample: { head: [0.5, 0.14], shoulder: [0.49, 0.25], hip: [0.45, 0.5], knee: [0.5, 0.7], ankle: [0.47, 0.9] },
    demo: { head: [0.52, 0.2], shoulder: [0.5, 0.31], hip: [0.42, 0.52], knee: [0.53, 0.69], ankle: [0.47, 0.9] },
    rules: [
      { metric: 'knee', label: 'Knee bend', ideal: [105, 140], ok: [95, 155], unit: '°', weight: 3, low: 'Knees are very deep: you will be slow to move. Rise a little.', high: 'Legs are too straight. Bend your knees until your hips sit just above knee height.', good: 'Knee bend is in the athletic range.' },
      { metric: 'hip', label: 'Hip hinge', ideal: [85, 130], ok: [70, 150], unit: '°', weight: 2, low: 'You are folded at the waist. Bring your chest up.', high: 'Upright torso: lean your chest over your knees.', good: 'Good hinge: chest over knees.' },
      { metric: 'torso', label: 'Back angle (from vertical)', ideal: [20, 45], ok: [10, 60], unit: '°', weight: 2, low: 'Too upright: easy to snap or shoot on.', high: 'Leaning too far forward: easy to snap down.', good: 'Back angle is solid.' },
      { metric: 'headOverKnee', label: 'Head ahead of knee', ideal: [-0.05, 0.12], ok: [-0.12, 0.2], unit: 'len', weight: 1, low: 'Head is behind your knees: you are sitting back.', high: 'Head is far past your knees: you are reaching.', good: 'Head stacked over your knees.' },
      { metric: 'hipHeight', label: 'Hip height', ideal: [0.74, 0.88], ok: [0.66, 0.95], unit: '%', weight: 2, low: 'Hips are very low for a stance.', high: 'Hips are high. Sink your level.', good: 'Hip height is game-ready.' },
    ] },
  { id: 'level-change', name: 'Level change', emoji: '⬇️', color: '#F9D65C', brief: 'Pause the clip at the lowest point of your level change, just before you step.', drills: ['level-change', 'penetration-step', 'double-leg'],
    sample: { head: [0.62, 0.4], shoulder: [0.57, 0.45], hip: [0.42, 0.55], knee: [0.5, 0.72], ankle: [0.46, 0.9] },
    demo: { head: [0.56, 0.32], shoulder: [0.52, 0.41], hip: [0.41, 0.6], knee: [0.56, 0.72], ankle: [0.47, 0.9] },
    rules: [
      { metric: 'knee', label: 'Knee bend', ideal: [75, 105], ok: [65, 120], unit: '°', weight: 3, low: 'You are almost sitting: keep some spring.', high: 'Not low enough. Drop your hips, not your head.', good: 'Deep, springy knee bend.' },
      { metric: 'torso', label: 'Back angle (from vertical)', ideal: [25, 50], ok: [15, 62], unit: '°', weight: 3, low: 'Upright: fine, as long as the hips dropped.', high: 'You bent at the waist instead of the knees.', good: 'Spine angle held through the drop.' },
      { metric: 'hip', label: 'Hip hinge', ideal: [70, 115], ok: [55, 130], unit: '°', weight: 1, low: 'Very folded: your head will drop.', high: 'Hips did not hinge at all.', good: 'Hips hinged nicely.' },
      { metric: 'hipHeight', label: 'Hip height', ideal: [0.6, 0.74], ok: [0.5, 0.84], unit: '%', weight: 2, low: 'Hips almost on your heels.', high: 'Hips still at stance height: change levels more.', good: 'Hips well below stance height.' },
    ] },
  { id: 'penetration', name: 'Penetration step', emoji: '🦵', color: '#5B7CFA', brief: 'Pause when the lead knee touches the mat. Mark the lead leg (knee on the mat, ankle behind it).', drills: ['penetration-step', 'double-leg', 'single-leg'],
    sample: { head: [0.7, 0.5], shoulder: [0.63, 0.55], hip: [0.47, 0.64], knee: [0.58, 0.88], ankle: [0.4, 0.9] },
    demo: { head: [0.58, 0.36], shoulder: [0.55, 0.46], hip: [0.47, 0.64], knee: [0.58, 0.88], ankle: [0.4, 0.9] },
    rules: [
      { metric: 'torso', label: 'Back angle (from vertical)', ideal: [5, 35], ok: [0, 50], unit: '°', weight: 3, low: 'Leaning back: drive forward through them.', high: 'Diving forward: keep your chest up as the knee drops.', good: 'Upright, strong back.' },
      { metric: 'knee', label: 'Lead knee angle', ideal: [55, 100], ok: [40, 120], unit: '°', weight: 2, low: 'Very tight knee: step deeper.', high: 'Leg is open: get the knee under your hips.', good: 'Knee under the hips.' },
      { metric: 'headOverKnee', label: 'Head over knee', ideal: [-0.08, 0.1], ok: [-0.16, 0.18], unit: 'len', weight: 2, low: 'Head behind the knee: you are falling back.', high: 'Head way past the knee: you are lunging.', good: 'Head stacked over the lead knee.' },
      { metric: 'hipHeight', label: 'Hip height', ideal: [0.42, 0.62], ok: [0.32, 0.72], unit: '%', weight: 1, low: 'Hips sank to your heels.', high: 'Hips stayed high: step deeper.', good: 'Hips low and through.' },
    ] },
  { id: 'sprawl', name: 'Sprawl', emoji: '🛡️', color: '#FF8A3D', brief: 'Pause at the bottom of the sprawl. Mark head, shoulder, hip, knee and ankle from the side.', drills: ['sprawl', 'snap-down', 'stance-and-motion'],
    sample: { head: [0.72, 0.66], shoulder: [0.63, 0.68], hip: [0.45, 0.62], knee: [0.3, 0.78], ankle: [0.16, 0.88] },
    demo: { head: [0.72, 0.62], shoulder: [0.64, 0.66], hip: [0.45, 0.76], knee: [0.3, 0.82], ankle: [0.16, 0.88] },
    rules: [
      { metric: 'torso', label: 'Body line (from vertical)', ideal: [65, 90], ok: [55, 100], unit: '°', weight: 3, low: 'Too upright: kick your legs back further.', high: 'Body line is past flat, check your marks.', good: 'Long, flat sprawl.' },
      { metric: 'hip', label: 'Hip extension', ideal: [150, 185], ok: [135, 190], unit: '°', weight: 3, low: 'Hips are piked up: drive them to the mat.', high: 'Hips over-arched, fine if comfortable.', good: 'Hips heavy and extended.' },
      { metric: 'knee', label: 'Leg extension', ideal: [145, 185], ok: [125, 190], unit: '°', weight: 2, low: 'Knees bent: kick the legs straight back.', high: 'Legs fully straight.', good: 'Legs long and back.' },
      { metric: 'hipHeight', label: 'Hip height', ideal: [0, 0.3], ok: [0, 0.45], unit: '%', weight: 2, low: 'Hips flat on the mat.', high: 'Hips too high: sink them onto their shoulders.', good: 'Hips low and heavy.' },
    ] },
];

/* ---------- Strength & conditioning blocks ---------- */
export interface Workout { id: string; name: string; focus: 'strength' | 'conditioning' | 'mobility' | 'power'; minutes: number; color: string; emoji: string; items: { name: string; dose: string }[]; intervals?: { work: number; rest: number; rounds: number } }
export const WORKOUTS: Workout[] = [
  { id: 'mat-circuit', name: 'Mat circuit', focus: 'conditioning', minutes: 14, color: '#FF8A3D', emoji: '🔥', intervals: { work: 40, rest: 20, rounds: 12 }, items: [{ name: 'Sprawls', dose: '40 s' }, { name: 'Penetration steps (alt.)', dose: '40 s' }, { name: 'Sit-outs', dose: '40 s' }, { name: 'Stand-ups', dose: '40 s' }] },
  { id: 'period-sim', name: 'Period simulator', focus: 'conditioning', minutes: 12, color: '#F7A8D8', emoji: '⏱️', intervals: { work: 120, rest: 30, rounds: 3 }, items: [{ name: 'Hard shadow wrestling', dose: '2 min' }, { name: 'Shots on the whistle', dose: 'every 15 s' }, { name: 'Recover in stance', dose: '30 s' }] },
  { id: 'grip-pull', name: 'Grip & pull', focus: 'strength', minutes: 25, color: '#5B7CFA', emoji: '🧗', items: [{ name: 'Towel pull-ups', dose: '4 × 6' }, { name: 'Inverted rows', dose: '3 × 12' }, { name: 'Farmer carry', dose: '4 × 30 m' }, { name: 'Wrist roller', dose: '3 rounds' }] },
  { id: 'lower-strength', name: 'Lower-body strength', focus: 'strength', minutes: 30, color: '#D6F55B', emoji: '🏋️', items: [{ name: 'Goblet squat', dose: '4 × 8' }, { name: 'Split squat', dose: '3 × 8 / leg' }, { name: 'Romanian deadlift', dose: '3 × 10' }, { name: 'Bear crawl', dose: '3 × 20 m' }] },
  { id: 'neck-core', name: 'Neck & core armour', focus: 'strength', minutes: 15, color: '#A99BF0', emoji: '🪨', items: [{ name: 'Front & back bridges', dose: '3 × 30 s' }, { name: 'Hollow hold', dose: '3 × 30 s' }, { name: 'Side plank', dose: '3 × 30 s / side' }, { name: 'Partner neck isometrics', dose: '3 × 10 s each way' }] },
  { id: 'explosive', name: 'Explosive shots', focus: 'power', minutes: 18, color: '#F9D65C', emoji: '⚡', items: [{ name: 'Broad jumps', dose: '4 × 4' }, { name: 'Med-ball slams', dose: '4 × 6' }, { name: 'Sprint shots (5 m)', dose: '6 reps' }, { name: 'Lateral bounds', dose: '3 × 6 / side' }] },
  { id: 'mobility', name: 'Hips & shoulders flow', focus: 'mobility', minutes: 12, color: '#BDEFD5', emoji: '🧘', items: [{ name: '90/90 hip switches', dose: '2 × 10' }, { name: 'Deep squat hold', dose: '2 × 45 s' }, { name: 'Thread the needle', dose: '2 × 8 / side' }, { name: 'Neck circles', dose: '1 min' }] },
];

export const PHASES = { offseason: { label: 'Off-season', sc: ['lower-strength', 'grip-pull', 'explosive', 'neck-core'], live: 2 }, preseason: { label: 'Pre-season', sc: ['explosive', 'mat-circuit', 'grip-pull', 'neck-core'], live: 4 }, inseason: { label: 'In-season', sc: ['mat-circuit', 'period-sim', 'mobility', 'neck-core'], live: 5 } } as const;
export type Phase = keyof typeof PHASES;
