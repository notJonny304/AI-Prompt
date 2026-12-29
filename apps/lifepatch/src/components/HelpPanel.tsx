import { X, HelpCircle, Lightbulb, MousePointer, ArrowRight, Star, BookmarkCheck } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';

type HelpStep = { title: string; description: string };
type ToolHelp = { steps: HelpStep[]; tips: string[] };

const HELP_DATA: Record<string, ToolHelp> = {
  clipboard: {
    steps: [
      { title: 'Paste a URL', description: 'Copy any link and paste it into the text field — it auto-cleans on paste.' },
      { title: 'Click "Strip Trackers"', description: 'Removes 20+ known tracking parameters (UTM tags, click IDs, etc.).' },
      { title: 'Copy the clean link', description: 'Hit the copy button to grab the cleaned URL.' },
    ],
    tips: ['Try the example buttons to see it in action', 'The hash fragment (#section) is preserved'],
  },
  password: {
    steps: [
      { title: 'Set your options', description: 'Choose length and which character types to include.' },
      { title: 'Generate', description: 'Click Generate to create a cryptographically random password.' },
      { title: 'Copy it', description: 'One-click copy to your clipboard.' },
    ],
    tips: ['20+ characters with all types enabled = Strong', 'Uses the Web Crypto API for true randomness'],
  },
  hash: {
    steps: [
      { title: 'Enter text', description: 'Type or paste the text you want to hash.' },
      { title: 'Choose algorithm', description: 'Pick SHA-256, SHA-384, or SHA-512.' },
      { title: 'Generate & copy', description: 'Click Generate Hash and copy the result.' },
    ],
    tips: ['SHA-256 is the most commonly used', 'Hashes are one-way — you can\'t reverse them'],
  },
  pomodoro: {
    steps: [
      { title: 'Pick a mode', description: 'Choose Focus (25m), Short Break (5m), or Long Break (15m).' },
      { title: 'Start the timer', description: 'Click Start and focus until the timer reaches zero.' },
      { title: 'Take your break', description: 'Switch to a break mode when the focus session ends.' },
    ],
    tips: ['After 4 focus sessions, take a long break', 'The session counter tracks your completed focuses'],
  },
  notifications: {
    steps: [
      { title: 'Toggle categories', description: 'Enable/disable notification categories using the pill buttons.' },
      { title: 'Set delivery times', description: 'Click timeline cells to mark batch delivery slots.' },
      { title: 'Use presets', description: 'Try Focus, Balanced, or Frequent for quick setup.' },
    ],
    tips: ['Fewer delivery slots = more focus time', 'Click Reset to clear all slots'],
  },
  tabs: {
    steps: [
      { title: 'Adjust timeout', description: 'Drag the slider or use quick presets (30s, 1m, 5m, 10m).' },
      { title: 'Watch tabs sleep', description: 'Tabs idle longer than the timeout dim and show "Asleep".' },
      { title: 'Check RAM savings', description: 'The counter shows estimated memory freed.' },
    ],
    tips: ['Use "Sleep All" to put every tab to sleep instantly', 'Real extensions like The Great Suspender use similar logic'],
  },
  email: {
    steps: [
      { title: 'Paste your email', description: 'Enter your draft or click "Try Sample" for demo text.' },
      { title: 'Click "Trim It"', description: 'Scans for 30+ filler words and removes them.' },
      { title: 'Copy the result', description: 'Use the Copy button on the concise version.' },
    ],
    tips: ['15–25% reduction is typical', 'Review the result — some filler is intentional for tone'],
  },
  reading: {
    steps: [
      { title: 'Paste text', description: 'Enter any text to analyze.' },
      { title: 'See the stats', description: 'Word count, character count, sentences, and paragraphs.' },
      { title: 'Check times', description: 'Reading time (238 wpm) and speaking time (150 wpm).' },
    ],
    tips: ['Based on average adult reading speed of 238 words per minute'],
  },
  notes: {
    steps: [
      { title: 'Add notes', description: 'Click the + button to create a new sticky note.' },
      { title: 'Edit by clicking', description: 'Click any note to start editing, click away to save.' },
      { title: 'Delete', description: 'Hover over a note and click the X to remove it.' },
    ],
    tips: ['Notes persist during your browser session', 'Each note gets a unique color'],
  },
  vault: {
    steps: [
      { title: 'Add a link', description: 'Paste a URL, pick a category, and hit Save (or Enter).' },
      { title: 'Manage your list', description: 'Mark links as read or delete them from the table.' },
      { title: 'Search & filter', description: 'Use the search bar and category pills to narrow your list.' },
    ],
    tips: ['Use "Clear Read" to bulk-remove checked items', 'Press Enter for quick save'],
  },
  json: {
    steps: [
      { title: 'Paste JSON', description: 'Enter raw JSON data into the text area.' },
      { title: 'Format or Minify', description: 'Click Format to prettify or Minify to compress.' },
      { title: 'Copy output', description: 'Copy the formatted result with one click.' },
    ],
    tips: ['Choose 2 or 4 spaces for indent', 'Invalid JSON shows a clear error message'],
  },
  base64: {
    steps: [
      { title: 'Choose mode', description: 'Switch between Encode and Decode.' },
      { title: 'Enter input', description: 'Paste plain text to encode, or Base64 to decode.' },
      { title: 'Convert & copy', description: 'Click the action button and copy the result.' },
    ],
    tips: ['Handles Unicode text correctly', 'Useful for data URIs and API payloads'],
  },
  regex: {
    steps: [
      { title: 'Enter pattern', description: 'Type your regex in the pattern field.' },
      { title: 'Set flags', description: 'Toggle global, case-insensitive, or multiline flags.' },
      { title: 'Test against text', description: 'Enter test text and see matches highlighted in green.' },
    ],
    tips: ['Invalid patterns show a clear error', 'Match count updates in real-time'],
  },
  color: {
    steps: [
      { title: 'Pick a color', description: 'Use the color picker or type a hex value.' },
      { title: 'See all formats', description: 'HEX, RGB, and HSL are shown simultaneously.' },
      { title: 'Copy any format', description: 'Click the copy button next to any format.' },
    ],
    tips: ['Drag the color picker for live updates'],
  },
  gradient: {
    steps: [
      { title: 'Choose colors', description: 'Pick start and end colors with the color pickers.' },
      { title: 'Adjust settings', description: 'Switch linear/radial and set the angle.' },
      { title: 'Copy CSS', description: 'Click Copy CSS to grab the gradient code.' },
    ],
    tips: ['Click the shuffle button for random gradients', 'The CSS output is ready to paste into your stylesheet'],
  },
  markdown: {
    steps: [
      { title: 'Write markdown', description: 'Type or paste markdown in the left panel.' },
      { title: 'See preview', description: 'The right panel shows a live rendered preview.' },
    ],
    tips: ['Supports headings, bold, italic, lists, blockquotes, and code'],
  },
  diff: {
    steps: [
      { title: 'Paste original', description: 'Enter the original text in the left panel.' },
      { title: 'Paste modified', description: 'Enter the changed text in the right panel.' },
      { title: 'See differences', description: 'Changed, added, and removed lines are color-coded.' },
    ],
    tips: ['Red = removed, green = added, yellow = changed'],
  },
  lorem: {
    steps: [
      { title: 'Set options', description: 'Choose number of paragraphs and words per paragraph.' },
      { title: 'Generate', description: 'Click Generate for random Lorem Ipsum text.' },
      { title: 'Copy', description: 'Copy the generated text with one click.' },
    ],
    tips: ['Great for filling design mockups and prototypes'],
  },
  case: {
    steps: [
      { title: 'Enter text', description: 'Type or paste the text you want to transform.' },
      { title: 'Pick a style', description: 'Choose from 8 case styles (UPPER, lower, Title, camelCase, etc.).' },
      { title: 'Copy result', description: 'Copy the converted text.' },
    ],
    tips: ['Includes fun aLtErNaTiNg case too'],
  },
  morse: {
    steps: [
      { title: 'Choose direction', description: 'Switch between Text → Morse or Morse → Text.' },
      { title: 'Enter input', description: 'Type plain text or Morse code (dots and dashes).' },
      { title: 'Copy output', description: 'The translation updates live — copy when ready.' },
    ],
    tips: ['Use spaces between Morse letters and / between words'],
  },
  units: {
    steps: [
      { title: 'Pick a category', description: 'Choose Length, Weight, Temperature, or Volume.' },
      { title: 'Select units', description: 'Pick your source and target units from the dropdowns.' },
      { title: 'Enter value', description: 'Type a number and see the conversion instantly.' },
    ],
    tips: ['Click the swap button to reverse the conversion', 'Temperature uses proper formulas, not simple multiplication'],
  },
  tip: {
    steps: [
      { title: 'Enter bill', description: 'Type your bill amount.' },
      { title: 'Set tip %', description: 'Use presets or the slider to choose a tip percentage.' },
      { title: 'Split the bill', description: 'Drag the people slider to see per-person amounts.' },
    ],
    tips: ['18% is the standard US tip', 'Split handles any group size from 1–20'],
  },
  timezone: {
    steps: [
      { title: 'Select your zone', description: 'Pick your current timezone from the dropdown.' },
      { title: 'Compare times', description: 'All world zones update in real-time with day/night indicators.' },
    ],
    tips: ['☀️ = daytime (7am–8pm), 🌙 = nighttime', 'Your selected zone is highlighted in green'],
  },
  numbase: {
    steps: [
      { title: 'Choose input base', description: 'Select Decimal, Binary, Octal, or Hexadecimal.' },
      { title: 'Enter number', description: 'Type a number in the selected base.' },
      { title: 'See all bases', description: 'All four base conversions appear instantly.' },
    ],
    tips: ['Copy any format individually', 'Hex output is uppercase'],
  },
  age: {
    steps: [
      { title: 'Enter birthday', description: 'Pick your date of birth.' },
      { title: 'See your age', description: 'Exact age in years, months, and days.' },
      { title: 'Explore stats', description: 'Total days, weeks, months, hours, and next birthday countdown.' },
    ],
    tips: ['Great for milestone tracking', 'Works for any past date'],
  },
  darkmode: {
    steps: [
      { title: 'View original', description: 'The left panel shows a bright mock webpage.' },
      { title: 'Flip the toggle', description: 'Apply a CSS invert + hue-rotate filter for dark mode.' },
      { title: 'Tune with sliders', description: 'Adjust brightness and contrast to customize.' },
    ],
    tips: ['The CSS filter code is shown at the bottom — copy it for your own projects'],
  },
  breathing: {
    steps: [
      { title: 'Choose a pattern', description: 'Pick Box Breathing, 4-7-8 Relax, or Calm Breath.' },
      { title: 'Press Start', description: 'Follow the expanding/contracting circle and text prompts.' },
      { title: 'Breathe with it', description: 'Inhale, hold, exhale following the countdown.' },
    ],
    tips: ['Box Breathing is used by Navy SEALs for stress relief', '4-7-8 is great for falling asleep'],
  },
  eyebreak: {
    steps: [
      { title: 'Start the timer', description: 'A 20-minute countdown begins.' },
      { title: 'Take a break', description: 'When it hits zero, look at something 20 feet away for 20 seconds.' },
      { title: 'Repeat', description: 'The timer auto-resets for continuous protection.' },
    ],
    tips: ['The 20-20-20 rule is recommended by eye doctors', 'Track how many breaks you take per session'],
  },
  wordcount: {
    steps: [
      { title: 'Enter text', description: 'Type or paste your text into the input area.' },
      { title: 'View stats', description: 'Words, characters, sentences, paragraphs, and estimated reading/speaking times update live.' },
      { title: 'Copy any stat', description: 'Click any stat card to copy its value.' },
    ],
    tips: ['Average reading speed is ~238 wpm', 'Great for checking essay or blog post length'],
  },
  slug: {
    steps: [
      { title: 'Enter text', description: 'Type a title or phrase you want to slugify.' },
      { title: 'Pick separator', description: 'Choose between dash, underscore, or dot.' },
      { title: 'Copy the slug', description: 'Click copy to grab the URL-friendly slug.' },
    ],
    tips: ['Accented characters are automatically normalized', 'Great for blog post URLs and file names'],
  },
  emoji: {
    steps: [
      { title: 'Browse categories', description: 'Click a category tab to browse emojis by group.' },
      { title: 'Search', description: 'Use the search bar to filter across all categories.' },
      { title: 'Click to copy', description: 'Click any emoji to copy it to your clipboard.' },
    ],
    tips: ['Search shows emojis from all categories at once', 'Works great for quickly grabbing emojis for messages'],
  },
  cron: {
    steps: [
      { title: 'Enter expression', description: 'Type a 5-field cron expression or use a preset.' },
      { title: 'Read the meaning', description: 'A human-readable description appears below.' },
      { title: 'See the breakdown', description: 'Each field is shown individually with its label.' },
    ],
    tips: ['Standard cron has 5 fields: minute, hour, day, month, day-of-week', 'Use */ for intervals like "every 5 minutes"'],
  },
  jwt: {
    steps: [
      { title: 'Paste a JWT', description: 'Paste a JSON Web Token into the text area.' },
      { title: 'View decoded parts', description: 'The header and payload are shown as formatted JSON.' },
      { title: 'Copy sections', description: 'Click copy on any section to grab it.' },
    ],
    tips: ['JWTs have 3 parts: header, payload, signature', 'Expiration time is shown if present in the payload'],
  },
  htmlencode: {
    steps: [
      { title: 'Choose mode', description: 'Select Encode or Decode.' },
      { title: 'Enter text', description: 'Paste HTML or encoded text.' },
      { title: 'Copy result', description: 'Click the copy button to grab the output.' },
    ],
    tips: ['Encodes <, >, &, quotes, and apostrophes', 'Useful for safely displaying user input in HTML'],
  },
  urlencode: {
    steps: [
      { title: 'Choose mode', description: 'Select Encode or Decode.' },
      { title: 'Enter text', description: 'Paste a URL string or encoded text.' },
      { title: 'Copy result', description: 'Click the copy button to grab the output.' },
    ],
    tips: ['Uses encodeURIComponent for full encoding', 'Handles spaces, special chars, and Unicode'],
  },
  screenres: {
    steps: [
      { title: 'View your info', description: 'Screen resolution, viewport size, and device details are shown automatically.' },
      { title: 'Resize to test', description: 'Resize your browser window and watch the viewport values update live.' },
      { title: 'Click to copy', description: 'Click any row to copy its value.' },
    ],
    tips: ['Effective resolution = screen × device pixel ratio', 'Great for responsive design testing'],
  },
  boxshadow: {
    steps: [
      { title: 'Adjust sliders', description: 'Use the sliders to set offset, blur, spread, and opacity.' },
      { title: 'Preview live', description: 'The preview box shows your shadow in real-time.' },
      { title: 'Copy CSS', description: 'Click copy to grab the box-shadow CSS property.' },
    ],
    tips: ['Toggle Inset for inner shadows', 'Change the color for colored shadow effects'],
  },
  cssminify: {
    steps: [
      { title: 'Paste CSS', description: 'Paste your CSS code into the input area.' },
      { title: 'View minified', description: 'The minified output appears below with size savings.' },
      { title: 'Copy result', description: 'Click copy to grab the minified CSS.' },
    ],
    tips: ['Removes comments, whitespace, and trailing semicolons', 'Shows percentage reduction in file size'],
  },
  aspectratio: {
    steps: [
      { title: 'Enter dimensions', description: 'Type width and height or use a preset.' },
      { title: 'See the ratio', description: 'The simplified aspect ratio is shown visually.' },
      { title: 'Scale it', description: 'Enter a new width or height to calculate the matching dimension.' },
    ],
    tips: ['Common ratios: 16:9 (widescreen), 4:3 (classic), 1:1 (square)', 'Great for image resizing and video dimensions'],
  },
  percentage: {
    steps: [
      { title: 'Pick a calculation', description: 'Three modes: "X% of Y", "X is what % of Y", and "% change".' },
      { title: 'Enter values', description: 'Type numbers into the input fields.' },
      { title: 'Read the result', description: 'The answer updates instantly as you type.' },
    ],
    tips: ['Percentage change shows + or - with color coding', 'Results are auto-formatted with up to 4 decimal places'],
  },
  bmi: {
    steps: [
      { title: 'Choose units', description: 'Pick Metric (kg/cm) or Imperial (lb/ft).' },
      { title: 'Enter measurements', description: 'Type your weight and height.' },
      { title: 'View your BMI', description: 'Your BMI and category are shown with a visual scale.' },
    ],
    tips: ['BMI is a screening tool, not a diagnostic measure', 'Normal BMI range is 18.5–24.9'],
  },
  water: {
    steps: [
      { title: 'Set your goal', description: 'Adjust the daily cup goal with + and – buttons.' },
      { title: 'Log each cup', description: 'Click "Add Cup" each time you drink a cup of water.' },
      { title: 'Track progress', description: 'Watch the glass fill up as you reach your goal.' },
    ],
    tips: ['1 cup = ~250 ml', 'The progress bar shows individual cups at the bottom'],
  },
  countdown: {
    steps: [
      { title: 'Set a date', description: 'Pick a target date using the date input or a preset.' },
      { title: 'Name your event', description: 'Optionally add a label for what you\'re counting down to.' },
      { title: 'Watch it tick', description: 'Days, hours, minutes, and seconds update in real-time.' },
    ],
    tips: ['Past dates show how long ago they were', 'Try the presets for quick countdowns'],
  },
  random: {
    steps: [
      { title: 'Set range', description: 'Enter minimum and maximum values.' },
      { title: 'Set count', description: 'Choose how many random numbers to generate.' },
      { title: 'Generate', description: 'Click Generate and copy the results.' },
    ],
    tips: ['Enable "Unique" to prevent duplicate numbers', 'Great for lottery picks, random selection, and games'],
  },
  tts: {
    steps: [
      { title: 'Enter text', description: 'Type or paste text to be read aloud.' },
      { title: 'Choose a voice', description: 'Pick from available system voices.' },
      { title: 'Adjust & play', description: 'Set speed and pitch, then click Speak.' },
    ],
    tips: ['Available voices depend on your browser and OS', 'Use the Pause and Stop buttons for control'],
  },
  stopwatch: {
    steps: [
      { title: 'Start timing', description: 'Click Start to begin the stopwatch.' },
      { title: 'Record laps', description: 'Click the flag button to record lap times while running.' },
      { title: 'Pause or reset', description: 'Pause to hold, Reset to start over.' },
    ],
    tips: ['Lap times show the delta from the previous lap', 'Precision down to centiseconds (1/100th of a second)'],
  },
  charmap: {
    steps: [
      { title: 'Pick a group', description: 'Browse characters by category: arrows, math, currency, Greek, etc.' },
      { title: 'Click to copy', description: 'Click any character to copy it to your clipboard.' },
      { title: 'See the code point', description: 'Hover to see the Unicode code point, shown on copy.' },
    ],
    tips: ['Great for finding symbols not on your keyboard', 'Code points are shown in U+XXXX format'],
  },
  ipinfo: {
    steps: [
      { title: 'View your info', description: 'Your public IP address and location details load automatically.' },
      { title: 'Click to copy', description: 'Click any row to copy its value.' },
      { title: 'Refresh', description: 'Click Refresh to re-fetch your current IP info.' },
    ],
    tips: ['IP geolocation is approximate', 'Your ISP and timezone are also shown when available'],
  },
  //Help page for particles
  particle: {
    steps: [
      { title: 'Customize', description: 'Choose the type of particle you want to view, and change the color of each particle too.' },
      { title: 'Interact', description: 'Hover your mouse over the particles to watch them spread out, or click the screen for particles to attract.' },
      { title: 'Enjoy', description: 'Sit back and enjoy the particle show!' },
    ],
    tips: ['For more customization features, change the shape of the particle by clicking the button saying "Auto" next to the words "Particle Shape". You can toggle custom physics by clicking the custom physics button under the Particle Colors customizer. You can even change the mouse sensitivity by using the mouse sensitivity slider.'],
  },
  '2fabackup': {
    steps: [
      { title: 'Add a service', description: 'Enter the service name and paste your 2FA backup codes.' },
      { title: 'Store securely', description: 'Codes are saved locally in your browser with encryption.' },
      { title: 'Retrieve when needed', description: 'Search or browse your saved codes when you need them.' },
    ],
    tips: ['Keep a physical copy of backup codes too', 'Codes are stored locally — clearing browser data removes them'],
  },
  affirmations: {
    steps: [
      { title: 'Open the tool', description: 'A new daily affirmation is shown each time you visit.' },
      { title: 'Refresh', description: 'Click the refresh button to get a different affirmation.' },
      { title: 'Save favorites', description: 'Bookmark affirmations that resonate with you.' },
    ],
    tips: ['Read your affirmation aloud for maximum impact', 'Visit daily to build a positive mindset habit'],
  },
  ambient: {
    steps: [
      { title: 'Pick a sound', description: 'Choose from rain, forest, ocean, café, and more ambient soundscapes.' },
      { title: 'Adjust volume', description: 'Use the volume slider to set the perfect level.' },
      { title: 'Mix sounds', description: 'Layer multiple sounds together for a custom atmosphere.' },
    ],
    tips: ['Great for focus sessions alongside the Pomodoro timer', 'Sounds play in your browser — no downloads needed'],
  },
  animator: {
    steps: [
      { title: 'Create frames', description: 'Draw on the canvas to create individual animation frames.' },
      { title: 'Add more frames', description: 'Click "Add Frame" to create the next frame in your sequence.' },
      { title: 'Play it back', description: 'Hit Play to see your frames animate in sequence.' },
    ],
    tips: ['Use onion skinning to see the previous frame while drawing', 'More frames = smoother animation'],
  },
  apibuilder: {
    steps: [
      { title: 'Choose method', description: 'Select GET, POST, PUT, PATCH, or DELETE.' },
      { title: 'Enter the URL', description: 'Type the API endpoint URL you want to call.' },
      { title: 'Copy the request', description: 'Copy the formatted request for use in your code.' },
    ],
    tips: ['Use this to quickly prototype API calls', 'Pair with the JSON Formatter to inspect responses'],
  },
  ascii: {
    steps: [
      { title: 'Type your text', description: 'Enter any text you want to convert to ASCII art.' },
      { title: 'Choose a font', description: 'Pick from different ASCII art styles and fonts.' },
      { title: 'Copy the result', description: 'Copy the generated ASCII art to use anywhere.' },
    ],
    tips: ['Shorter text works best for readability', 'Great for README files and terminal banners'],
  },
  asciidonut: {
    steps: [
      { title: 'Watch it spin', description: 'A 3D donut rendered entirely in ASCII characters rotates on screen.' },
      { title: 'Adjust speed', description: 'Use controls to change the rotation speed.' },
      { title: 'Enjoy the math', description: 'This is a real-time 3D projection using trigonometry!' },
    ],
    tips: ['Based on the famous "donut.c" algorithm', 'Try resizing your window for different effects'],
  },
  binary: {
    steps: [
      { title: 'Enter text or binary', description: 'Type text to convert to binary, or paste binary to decode.' },
      { title: 'Choose direction', description: 'Select Text → Binary or Binary → Text.' },
      { title: 'Copy the result', description: 'One-click copy of the converted output.' },
    ],
    tips: ['Each character becomes 8 binary digits', 'Spaces between byte groups improve readability'],
  },
  bmr: {
    steps: [
      { title: 'Enter your stats', description: 'Input your age, weight, height, and gender.' },
      { title: 'Calculate', description: 'Click Calculate to see your Basal Metabolic Rate.' },
      { title: 'View results', description: 'See daily calorie needs for different activity levels.' },
    ],
    tips: ['BMR is calories burned at complete rest', 'Multiply by activity factor for total daily needs'],
  },
  bodyfat: {
    steps: [
      { title: 'Enter measurements', description: 'Input your body measurements as prompted.' },
      { title: 'Select method', description: 'Choose the calculation formula to use.' },
      { title: 'View estimate', description: 'See your estimated body fat percentage and category.' },
    ],
    tips: ['Navy method needs neck, waist, and hip measurements', 'For best accuracy, measure in the morning'],
  },
  casetransform: {
    steps: [
      { title: 'Paste your text', description: 'Enter the text you want to transform.' },
      { title: 'Pick a case', description: 'Choose camelCase, snake_case, kebab-case, PascalCase, etc.' },
      { title: 'Copy the result', description: 'Copy the transformed text to your clipboard.' },
    ],
    tips: ['Great for converting between coding naming conventions', 'Works on multi-word strings automatically'],
  },
  'code-compiler': {
    steps: [
      { title: 'Choose a language', description: 'Select from the available programming languages.' },
      { title: 'Write your code', description: 'Type or paste code into the editor.' },
      { title: 'Run it', description: 'Click Run to compile and execute your code.' },
    ],
    tips: ['Supports multiple languages in one tool', 'Output appears below the editor'],
  },
  colorblind: {
    steps: [
      { title: 'Enter a color', description: 'Pick or type a color value to simulate.' },
      { title: 'View simulations', description: 'See how the color appears under different types of color blindness.' },
      { title: 'Check accessibility', description: 'Use this to ensure your designs are accessible.' },
    ],
    tips: ['About 8% of men have some form of color blindness', 'Test your UI colors here before shipping'],
  },
  colorcontrast: {
    steps: [
      { title: 'Set foreground color', description: 'Pick or enter your text color.' },
      { title: 'Set background color', description: 'Pick or enter your background color.' },
      { title: 'Check the ratio', description: 'See the WCAG contrast ratio and pass/fail status.' },
    ],
    tips: ['WCAG AA requires 4.5:1 for normal text', 'Large text (18px+) only needs 3:1'],
  },
  colormixer: {
    steps: [
      { title: 'Pick two colors', description: 'Select the colors you want to mix together.' },
      { title: 'Adjust ratio', description: 'Use the slider to control the blend percentage.' },
      { title: 'Copy the result', description: 'Copy the mixed color value.' },
    ],
    tips: ['Mixing complementary colors creates neutral tones', 'Try mixing with white or black for tints and shades'],
  },
  colorpalette: {
    steps: [
      { title: 'Pick a base color', description: 'Choose your starting color.' },
      { title: 'Select harmony type', description: 'Choose complementary, analogous, triadic, etc.' },
      { title: 'Export the palette', description: 'Copy individual colors or the full palette.' },
    ],
    tips: ['Analogous palettes feel calm and harmonious', 'Complementary palettes create high contrast'],
  },
  compound: {
    steps: [
      { title: 'Enter principal', description: 'Type your initial investment amount.' },
      { title: 'Set rate & time', description: 'Enter interest rate and time period.' },
      { title: 'Calculate', description: 'See your total with compound interest applied.' },
    ],
    tips: ['Monthly compounding grows faster than annual', 'The earlier you start, the more powerful compounding is'],
  },
  cookieclean: {
    steps: [
      { title: 'Scan cookies', description: 'Click Scan to detect cookies stored by your browser.' },
      { title: 'Review results', description: 'See which cookies are present and their purposes.' },
      { title: 'Clear them', description: 'Remove unwanted cookies with one click.' },
    ],
    tips: ['Third-party cookies are often used for tracking', 'Some cookies are needed for sites to function'],
  },
  cooking: {
    steps: [
      { title: 'Enter a value', description: 'Type the amount you want to convert.' },
      { title: 'Select units', description: 'Choose from cups, tablespoons, teaspoons, ml, grams, etc.' },
      { title: 'Get the result', description: 'See the converted measurement instantly.' },
    ],
    tips: ['1 cup = 16 tablespoons = 48 teaspoons', 'Weight-based measurements are more accurate for baking'],
  },
  'cps-test': {
    steps: [
      { title: 'Click Start', description: 'Begin the test when you are ready.' },
      { title: 'Click as fast as you can', description: 'Click the target area rapidly until time runs out.' },
      { title: 'See your score', description: 'View your clicks per second (CPS) result.' },
    ],
    tips: ['Average CPS is 6-8 for most people', 'Try jitter clicking or butterfly clicking for higher scores'],
  },
  csvjson: {
    steps: [
      { title: 'Paste your data', description: 'Enter CSV or JSON data into the input field.' },
      { title: 'Choose direction', description: 'Select CSV → JSON or JSON → CSV conversion.' },
      { title: 'Copy the output', description: 'Copy the converted data to use elsewhere.' },
    ],
    tips: ['First row of CSV is used as JSON keys', 'Handles quoted fields with commas inside them'],
  },
  datatransfer: {
    steps: [
      { title: 'Enter file size', description: 'Type the size of the data to transfer.' },
      { title: 'Set your speed', description: 'Enter your connection speed (Mbps, Gbps, etc.).' },
      { title: 'See the estimate', description: 'View the estimated transfer time.' },
    ],
    tips: ['Remember: 1 byte = 8 bits', 'Real speeds are often lower than advertised'],
  },
  datecalc: {
    steps: [
      { title: 'Enter dates', description: 'Pick or type the dates you want to calculate between.' },
      { title: 'Choose operation', description: 'Find the difference, or add/subtract days from a date.' },
      { title: 'View the result', description: 'See the result in days, weeks, months, or years.' },
    ],
    tips: ['Great for counting down to events', 'Accounts for leap years automatically'],
  },
  decision: {
    steps: [
      { title: 'Add your options', description: 'Enter the choices you are deciding between.' },
      { title: 'Spin or randomize', description: 'Let the tool pick a random option for you.' },
      { title: 'Go with it', description: 'Trust the result and make your decision!' },
    ],
    tips: ['Add at least 2 options', 'If you feel disappointed by the result, that tells you what you really want'],
  },
  decompiler: {
    steps: [
      { title: 'Paste compiled code', description: 'Enter the code you want to decompile or analyze.' },
      { title: 'Select format', description: 'Choose the input format or language.' },
      { title: 'View the output', description: 'See the decompiled or analyzed result.' },
    ],
    tips: ['Works best with minified JavaScript', 'Pair with the Code Compiler for a full workflow'],
  },
  dedupe: {
    steps: [
      { title: 'Paste your text', description: 'Enter text with duplicate lines.' },
      { title: 'Click Remove Duplicates', description: 'The tool removes all repeated lines.' },
      { title: 'Copy the clean result', description: 'Copy the deduplicated text.' },
    ],
    tips: ['Works line-by-line by default', 'Case-sensitive — "Hello" and "hello" are treated as different'],
  },
  diceroller: {
    steps: [
      { title: 'Choose dice type', description: 'Select d4, d6, d8, d10, d12, or d20.' },
      { title: 'Set quantity', description: 'Choose how many dice to roll at once.' },
      { title: 'Roll!', description: 'Click Roll and see your results with totals.' },
    ],
    tips: ['Perfect for tabletop RPGs', 'History keeps track of your previous rolls'],
  },
  digitalfp: {
    steps: [
      { title: 'Open the tool', description: 'Your browser fingerprint is analyzed automatically.' },
      { title: 'Review your data', description: 'See what information your browser reveals.' },
      { title: 'Learn to protect yourself', description: 'Read the tips on reducing your digital footprint.' },
    ],
    tips: ['Blocked by Privacy settings if enabled', 'Even without cookies, browsers can be uniquely identified'],
  },
  discount: {
    steps: [
      { title: 'Enter original price', description: 'Type the item price before discount.' },
      { title: 'Enter discount %', description: 'Type the discount percentage.' },
      { title: 'See final price', description: 'View the discounted price and how much you save.' },
    ],
    tips: ['Stack discounts by calculating one after another', 'Works for sales tax calculations in reverse too'],
  },
  electric: {
    steps: [
      { title: 'Enter wattage', description: 'Type the power consumption of your device in watts.' },
      { title: 'Set usage hours', description: 'Enter how many hours per day you use it.' },
      { title: 'See the cost', description: 'View daily, monthly, and yearly electricity costs.' },
    ],
    tips: ['Check the label on your device for wattage', 'LED bulbs use about 10W vs 60W for incandescent'],
  },
  encryption: {
    steps: [
      { title: 'Enter your text', description: 'Type or paste the message you want to encrypt.' },
      { title: 'Set a password', description: 'Choose a strong password for encryption.' },
      { title: 'Encrypt or decrypt', description: 'Click Encrypt to secure it, or Decrypt to reveal it.' },
    ],
    tips: ['Uses AES-256 encryption — military grade', 'Never share your password alongside the encrypted text'],
  },
  expenses: {
    steps: [
      { title: 'Add an expense', description: 'Enter the name, amount, and category.' },
      { title: 'View by category', description: 'See spending breakdown by category.' },
      { title: 'Track over time', description: 'Monitor your monthly spending trends.' },
    ],
    tips: ['Categorize consistently for better insights', 'Data is stored locally in your browser'],
  },
  filehash: {
    steps: [
      { title: 'Select a file', description: 'Choose a file from your device to hash.' },
      { title: 'Pick algorithm', description: 'Choose MD5, SHA-1, SHA-256, or SHA-512.' },
      { title: 'Compare hashes', description: 'Paste an expected hash to verify file integrity.' },
    ],
    tips: ['Use SHA-256 for security-critical verification', 'File never leaves your browser — hashed locally'],
  },
  filesize: {
    steps: [
      { title: 'Enter a size', description: 'Type a file size value.' },
      { title: 'Select units', description: 'Choose between bytes, KB, MB, GB, TB, etc.' },
      { title: 'See conversions', description: 'View the size in all other units simultaneously.' },
    ],
    tips: ['1 GB = 1024 MB (binary) or 1000 MB (decimal)', 'Storage manufacturers use decimal, OS uses binary'],
  },
  fireworks: {
    steps: [
      { title: 'Click anywhere', description: 'Click on the canvas to launch fireworks.' },
      { title: 'Watch the show', description: 'Enjoy colorful particle explosions!' },
      { title: 'Try auto mode', description: 'Enable auto-launch for a continuous display.' },
    ],
    tips: ['Different click positions create different trajectories', 'Great for celebrations!'],
  },
  flashcards: {
    steps: [
      { title: 'Create a deck', description: 'Add cards with a front (question) and back (answer).' },
      { title: 'Study', description: 'Flip cards to test your knowledge.' },
      { title: 'Track progress', description: 'Mark cards as known or needs-review.' },
    ],
    tips: ['Spaced repetition helps long-term memory', 'Keep cards simple — one concept per card'],
  },
  fnf: {
    steps: [
      { title: 'Pick a song', description: 'Select which CSS text effect to preview.' },
      { title: 'Customize', description: 'Adjust animation speed, colors, and text.' },
      { title: 'Copy CSS', description: 'Copy the generated CSS code to use in your project.' },
    ],
    tips: ['Works with any font', 'Combine effects for unique results'],
  },
  focusmode: {
    steps: [
      { title: 'Set a task', description: 'Enter what you want to focus on.' },
      { title: 'Start focus session', description: 'Begin your distraction-free work period.' },
      { title: 'Complete the session', description: 'Work until the timer ends or you finish.' },
    ],
    tips: ['Remove phone from sight during focus sessions', 'Pair with Ambient Sounds for deeper focus'],
  },
  fontpreview: {
    steps: [
      { title: 'Type sample text', description: 'Enter the text you want to preview in different fonts.' },
      { title: 'Browse fonts', description: 'Scroll through available fonts to compare.' },
      { title: 'Adjust size', description: 'Change font size and weight to see variations.' },
    ],
    tips: ['Great for picking fonts for design projects', 'Compare serif vs sans-serif for readability'],
  },
  frequency: {
    steps: [
      { title: 'Enter a frequency', description: 'Type a value in Hz, kHz, MHz, or GHz.' },
      { title: 'See conversions', description: 'View the frequency in all other units.' },
      { title: 'Copy the result', description: 'Copy any converted value.' },
    ],
    tips: ['Human hearing range: 20 Hz to 20,000 Hz', 'WiFi runs at 2.4 GHz or 5 GHz'],
  },
  fuelcost: {
    steps: [
      { title: 'Enter distance', description: 'Type how far you plan to drive.' },
      { title: 'Enter fuel efficiency', description: 'Input your car MPG or L/100km.' },
      { title: 'Set fuel price', description: 'Enter the current price per gallon/liter.' },
    ],
    tips: ['Highway driving is usually more fuel efficient', 'Electric vehicles can use this with kWh/mile'],
  },
  gameoflife: {
    steps: [
      { title: 'Set initial pattern', description: 'Click cells to create a starting configuration.' },
      { title: 'Press Play', description: 'Watch the cells evolve according to Conway\'s rules.' },
      { title: 'Try presets', description: 'Load classic patterns like Glider, Pulsar, or Gosper Gun.' },
    ],
    tips: ['A cell with 2-3 neighbors survives, 3 neighbors creates new life', 'Some patterns are infinite!'],
  },
  gitref: {
    steps: [
      { title: 'Browse commands', description: 'Scroll through commonly used Git commands.' },
      { title: 'Search', description: 'Use the search bar to find a specific command.' },
      { title: 'Copy the command', description: 'Click to copy any command to your clipboard.' },
    ],
    tips: ['Covers branching, merging, rebasing, and more', 'Great for quick reference during development'],
  },
  glitch: {
    steps: [
      { title: 'Enter your text', description: 'Type the text you want to glitch.' },
      { title: 'Adjust intensity', description: 'Control how much distortion to apply.' },
      { title: 'Copy the result', description: 'Copy the glitched text to use in messages or posts.' },
    ],
    tips: ['Uses Unicode combining characters', 'Some platforms may not display all glitch characters'],
  },
  goals: {
    steps: [
      { title: 'Create a goal', description: 'Define what you want to achieve and set a deadline.' },
      { title: 'Break it down', description: 'Add milestones or sub-tasks to track progress.' },
      { title: 'Update progress', description: 'Check off milestones as you complete them.' },
    ],
    tips: ['SMART goals work best: Specific, Measurable, Achievable, Relevant, Time-bound'],
  },
  gpacalculator: {
    steps: [
      { title: 'Add your courses', description: 'Enter each course name, grade, and credit hours.' },
      { title: 'Calculate GPA', description: 'Click Calculate to see your weighted GPA.' },
      { title: 'Plan ahead', description: 'Add future courses to predict your GPA.' },
    ],
    tips: ['A = 4.0, B = 3.0, C = 2.0 on standard scale', 'Credit hours weight the calculation'],
  },
  gradientwaves: {
    steps: [
      { title: 'Watch the waves', description: 'Animated gradient waves flow across the screen.' },
      { title: 'Customize colors', description: 'Change the gradient colors to your liking.' },
      { title: 'Adjust speed', description: 'Control the animation speed.' },
    ],
    tips: ['Great as a screensaver or background', 'Relaxing to watch during breaks'],
  },
  gratitude: {
    steps: [
      { title: 'Write an entry', description: 'Type something you are grateful for today.' },
      { title: 'Save it', description: 'Click Save to add it to your gratitude journal.' },
      { title: 'Review past entries', description: 'Scroll through your gratitude history.' },
    ],
    tips: ['Writing 3 things daily improves happiness', 'Be specific — "my friend\'s encouragement" beats "friends"'],
  },
  habits: {
    steps: [
      { title: 'Add a habit', description: 'Create a habit you want to track daily.' },
      { title: 'Check it off', description: 'Mark the habit as done each day.' },
      { title: 'Build streaks', description: 'Watch your consistency streak grow over time.' },
    ],
    tips: ['Start with just 1-2 habits', 'A streak of 66 days makes a habit automatic on average'],
  },
  heartrate: {
    steps: [
      { title: 'Enter your age', description: 'Type your age to calculate heart rate zones.' },
      { title: 'Enter resting HR', description: 'Optionally add your resting heart rate for accuracy.' },
      { title: 'View zones', description: 'See your fat burn, cardio, and peak heart rate zones.' },
    ],
    tips: ['Zone 2 (60-70% max HR) is best for fat burning', 'Max HR ≈ 220 minus your age'],
  },
  httpstatus: {
    steps: [
      { title: 'Browse codes', description: 'Scroll through HTTP status codes organized by category.' },
      { title: 'Search', description: 'Type a code number or keyword to find it.' },
      { title: 'Read the description', description: 'See what each status code means and when it is used.' },
    ],
    tips: ['200 = OK, 404 = Not Found, 500 = Server Error', 'Great reference for web development'],
  },
  hydration: {
    steps: [
      { title: 'Enter your weight', description: 'Type your body weight.' },
      { title: 'Set activity level', description: 'Choose how active you are daily.' },
      { title: 'See your target', description: 'View your recommended daily water intake.' },
    ],
    tips: ['General rule: drink half your body weight (lbs) in ounces', 'Increase intake in hot weather or during exercise'],
  },
  'internet-test': {
    steps: [
      { title: 'Click Start Test', description: 'Begin measuring your internet connection speed.' },
      { title: 'Wait for results', description: 'The test measures download, upload, and latency.' },
      { title: 'Review speeds', description: 'Compare your results to your ISP\'s advertised speeds.' },
    ],
    tips: ['Close other tabs for more accurate results', 'Test at different times of day — speeds vary'],
  },
  journalprompts: {
    steps: [
      { title: 'Get a prompt', description: 'A journaling prompt is displayed for you.' },
      { title: 'Write your response', description: 'Use the prompt as inspiration to write.' },
      { title: 'Get a new prompt', description: 'Click for another prompt when ready.' },
    ],
    tips: ['Write for at least 5 minutes without stopping', 'There are no wrong answers — just write freely'],
  },
  jsminify: {
    steps: [
      { title: 'Paste your JavaScript', description: 'Enter the JS code you want to minify.' },
      { title: 'Click Minify', description: 'The tool removes whitespace, comments, and shortens code.' },
      { title: 'Copy the result', description: 'Copy the minified code for production use.' },
    ],
    tips: ['Minification can reduce file size by 30-60%', 'Always keep the original source code!'],
  },
  jsonpath: {
    steps: [
      { title: 'Paste JSON data', description: 'Enter your JSON document.' },
      { title: 'Write a JSONPath query', description: 'Type a JSONPath expression like $.store.book[0].title.' },
      { title: 'See matched results', description: 'View the elements that match your query.' },
    ],
    tips: ['$ represents the root object', 'Use [*] to match all elements in an array'],
  },
  kaleidoscope: {
    steps: [
      { title: 'Move your mouse', description: 'Draw on the canvas to create symmetrical patterns.' },
      { title: 'Adjust symmetry', description: 'Change the number of mirror segments.' },
      { title: 'Change colors', description: 'Pick new colors for your kaleidoscope art.' },
    ],
    tips: ['Higher segment count = more intricate patterns', 'Slow movements create smoother designs'],
  },
  kanban: {
    steps: [
      { title: 'Create cards', description: 'Add task cards to the To Do column.' },
      { title: 'Drag between columns', description: 'Move cards to In Progress or Done as you work.' },
      { title: 'Organize your workflow', description: 'Use columns to visualize your work pipeline.' },
    ],
    tips: ['Limit work-in-progress for better focus', 'Works great for personal project management'],
  },
  lavalamp: {
    steps: [
      { title: 'Watch the blobs', description: 'Colorful blobs rise and fall like a real lava lamp.' },
      { title: 'Change colors', description: 'Pick different color schemes for the blobs.' },
      { title: 'Relax', description: 'Use it as a calming visual during breaks.' },
    ],
    tips: ['Different color combos create different moods', 'Pairs well with Ambient Sounds'],
  },
  linenumber: {
    steps: [
      { title: 'Paste your text', description: 'Enter multi-line text that needs line numbers.' },
      { title: 'Number the lines', description: 'Line numbers are added automatically.' },
      { title: 'Copy the result', description: 'Copy the numbered text.' },
    ],
    tips: ['Great for code reviews and references', 'Choose your starting number and padding'],
  },
  'linux-terminal': {
    steps: [
      { title: 'Type a command', description: 'Enter Linux commands like ls, cd, cat, echo, etc.' },
      { title: 'Press Enter', description: 'Execute the command and see the output.' },
      { title: 'Explore the filesystem', description: 'Navigate directories and create files in the simulated environment.' },
    ],
    tips: ['Type "help" to see available commands', 'This is a simulation — no real system access'],
  },
  loancalc: {
    steps: [
      { title: 'Enter loan amount', description: 'Type the total loan principal.' },
      { title: 'Set interest rate & term', description: 'Enter the annual rate and loan duration.' },
      { title: 'See payments', description: 'View monthly payment, total interest, and amortization.' },
    ],
    tips: ['Even 0.5% rate difference adds up significantly', 'Extra payments save thousands in interest'],
  },
  loremgen: {
    steps: [
      { title: 'Choose amount', description: 'Select how many paragraphs, sentences, or words to generate.' },
      { title: 'Generate', description: 'Click Generate to create placeholder text.' },
      { title: 'Copy the text', description: 'Copy the lorem ipsum for your designs.' },
    ],
    tips: ['Used by designers since the 1500s', 'Helps focus on layout without readable content distracting'],
  },
  lorempixel: {
    steps: [
      { title: 'Set dimensions', description: 'Choose the width and height for placeholder images.' },
      { title: 'Pick a category', description: 'Select a theme like nature, food, people, etc.' },
      { title: 'Get the image URL', description: 'Copy the URL to use as a placeholder in your designs.' },
    ],
    tips: ['Great for mockups and wireframes', 'Images change on each load for variety'],
  },
  magic8ball: {
    steps: [
      { title: 'Think of a question', description: 'Focus on a yes/no question in your mind.' },
      { title: 'Shake the ball', description: 'Click or shake to get your answer.' },
      { title: 'Read the response', description: 'The Magic 8-Ball reveals its wisdom!' },
    ],
    tips: ['Classic responses include "It is certain" and "Ask again later"', 'For entertainment only!'],
  },
  mandelbrot: {
    steps: [
      { title: 'View the fractal', description: 'The Mandelbrot set is rendered on screen.' },
      { title: 'Zoom in', description: 'Click or scroll to zoom into any area.' },
      { title: 'Explore infinity', description: 'The fractal has infinite detail — keep zooming!' },
    ],
    tips: ['The boundary is infinitely complex', 'Different color schemes reveal different patterns'],
  },
  matrix: {
    steps: [
      { title: 'Watch the rain', description: 'Green characters fall like in The Matrix.' },
      { title: 'Customize', description: 'Change speed, color, and character density.' },
      { title: 'Go full screen', description: 'Maximize for the full effect.' },
    ],
    tips: ['The characters are Japanese katakana mixed with Latin letters', 'Classic hacker aesthetic!'],
  },
  mdnotes: {
    steps: [
      { title: 'Write in Markdown', description: 'Use Markdown syntax for headers, bold, lists, etc.' },
      { title: 'See live preview', description: 'Your formatted text appears in real-time.' },
      { title: 'Save your notes', description: 'Notes are saved locally in your browser.' },
    ],
    tips: ['Use ## for headers, **bold**, *italic*', 'Great for quick documentation'],
  },
  meditation: {
    steps: [
      { title: 'Set duration', description: 'Choose how long you want to meditate.' },
      { title: 'Start the session', description: 'Press Start and follow the breathing guide.' },
      { title: 'Stay present', description: 'Focus on your breath until the bell rings.' },
    ],
    tips: ['Start with just 5 minutes', 'Consistency matters more than duration'],
  },
  meetingcost: {
    steps: [
      { title: 'Enter attendees', description: 'Set the number of people in the meeting.' },
      { title: 'Set average salary', description: 'Enter the average hourly rate of attendees.' },
      { title: 'Watch the cost tick', description: 'See the meeting cost accumulate in real-time.' },
    ],
    tips: ['A 1-hour meeting with 10 people at $50/hr costs $500', 'Use this to justify shorter meetings!'],
  },
  metatag: {
    steps: [
      { title: 'Enter page info', description: 'Fill in title, description, and URL.' },
      { title: 'Preview', description: 'See how it looks on Google, Twitter, and Facebook.' },
      { title: 'Copy the tags', description: 'Copy the generated HTML meta tags.' },
    ],
    tips: ['Keep titles under 60 characters', 'Descriptions should be 150-160 characters'],
  },
  mood: {
    steps: [
      { title: 'Select your mood', description: 'Pick an emoji that represents how you feel.' },
      { title: 'Add a note', description: 'Optionally write about why you feel this way.' },
      { title: 'Track patterns', description: 'Review your mood history over time.' },
    ],
    tips: ['Log your mood at the same time each day', 'Patterns help identify what affects your wellbeing'],
  },
  mousegesture: {
    steps: [
      { title: 'Enable gestures', description: 'Turn on mouse gesture recognition.' },
      { title: 'Draw a gesture', description: 'Hold and drag the mouse in a pattern.' },
      { title: 'See the result', description: 'The tool recognizes your gesture pattern.' },
    ],
    tips: ['Common gestures: L-shape, circle, zigzag', 'Practice makes gesture recognition faster'],
  },
  multiconv: {
    steps: [
      { title: 'Enter a value', description: 'Type the number you want to convert.' },
      { title: 'Select category', description: 'Choose length, weight, temperature, volume, etc.' },
      { title: 'See all conversions', description: 'View the value in every unit of that category.' },
    ],
    tips: ['Covers dozens of unit types', 'Great all-in-one converter for quick lookups'],
  },
  'music-archives': {
    steps: [
      { title: 'Browse the collection', description: 'Scroll through available music tracks.' },
      { title: 'Preview a song', description: 'Click the play button to listen via Google Drive.' },
      { title: 'Open in Drive', description: 'Click the external link icon to view the file in Google Drive.' },
    ],
    tips: ['Songs are hosted on Google Drive', 'Close one preview before opening another for best playback'],
  },
  musiccreator: {
    steps: [
      { title: 'Select an instrument', description: 'Choose from piano, synth, drums, and more.' },
      { title: 'Play or compose', description: 'Use keyboard keys or click to play notes.' },
      { title: 'Record and playback', description: 'Record your composition and play it back.' },
    ],
    tips: ['Use the keyboard for faster playing', 'Layer instruments for richer compositions'],
  },
  namegen: {
    steps: [
      { title: 'Choose a type', description: 'Select the kind of name you need (person, business, fantasy, etc.).' },
      { title: 'Generate names', description: 'Click Generate to get random name suggestions.' },
      { title: 'Copy your favorite', description: 'Click any name to copy it.' },
    ],
    tips: ['Generate multiple times for more variety', 'Great for creative writing and brainstorming'],
  },
  neonsign: {
    steps: [
      { title: 'Type your text', description: 'Enter the text for your neon sign.' },
      { title: 'Choose a color', description: 'Pick the neon glow color.' },
      { title: 'Preview and copy', description: 'See the neon effect and copy the CSS.' },
    ],
    tips: ['Works best with short phrases', 'The glow effect uses CSS text-shadow'],
  },
  'os-detector': {
    steps: [
      { title: 'Open the tool', description: 'Your operating system is detected automatically.' },
      { title: 'View details', description: 'See your OS, browser, and platform information.' },
      { title: 'Copy the info', description: 'Copy system details for bug reports or support.' },
    ],
    tips: ['Blocked by Privacy settings if device info blocking is enabled', 'Uses the browser user-agent string'],
  },
  particles: {
    steps: [
      { title: 'Customize', description: 'Choose particle type, color, and behavior.' },
      { title: 'Interact', description: 'Move your mouse to influence the particles.' },
      { title: 'Enjoy', description: 'Watch the mesmerizing particle display.' },
    ],
    tips: ['Change particle shape and enable custom physics for more effects', 'Adjust mouse sensitivity with the slider'],
  },
  passphrase: {
    steps: [
      { title: 'Set word count', description: 'Choose how many words in your passphrase (4-8 recommended).' },
      { title: 'Generate', description: 'Click Generate to create a random passphrase.' },
      { title: 'Copy and use', description: 'Copy the passphrase for your accounts.' },
    ],
    tips: ['4+ random words is very secure and easy to remember', '"correct horse battery staple" — XKCD was right'],
  },
  pixelart: {
    steps: [
      { title: 'Set canvas size', description: 'Choose a grid size for your pixel art.' },
      { title: 'Pick colors and draw', description: 'Select colors and click cells to paint.' },
      { title: 'Export your art', description: 'Save or copy your pixel art creation.' },
    ],
    tips: ['Start small (16x16) for easier designs', 'Use the fill tool for backgrounds'],
  },
  posture: {
    steps: [
      { title: 'Set reminder interval', description: 'Choose how often to get posture reminders.' },
      { title: 'Start the timer', description: 'Begin receiving periodic posture check notifications.' },
      { title: 'Follow the prompt', description: 'Sit up straight, roll shoulders back, and adjust your screen.' },
    ],
    tips: ['Set reminders every 30 minutes', 'Your monitor should be at eye level'],
  },
  privacycard: {
    steps: [
      { title: 'Answer the questions', description: 'Rate your privacy practices across categories.' },
      { title: 'View your score', description: 'See your overall privacy scorecard.' },
      { title: 'Improve', description: 'Follow the suggestions to boost your privacy score.' },
    ],
    tips: ['Focus on the lowest-scoring areas first', 'Even small changes make a big difference'],
  },
  pwstrength: {
    steps: [
      { title: 'Enter a password', description: 'Type the password you want to test.' },
      { title: 'See the analysis', description: 'View strength meter, score, and time to crack.' },
      { title: 'Follow suggestions', description: 'Improve based on the feedback given.' },
    ],
    tips: ['Length matters more than complexity', '12+ characters with mixed types is strong'],
  },
  qrcode: {
    steps: [
      { title: 'Enter content', description: 'Type a URL, text, or any data to encode.' },
      { title: 'Generate QR code', description: 'A QR code is generated instantly.' },
      { title: 'Download or copy', description: 'Save the QR code image for use anywhere.' },
    ],
    tips: ['QR codes work with URLs, text, WiFi credentials, and more', 'Larger content = denser QR code'],
  },
  quickmath: {
    steps: [
      { title: 'Get a problem', description: 'A random math problem is presented.' },
      { title: 'Type your answer', description: 'Enter the solution as fast as you can.' },
      { title: 'Track your score', description: 'See your speed and accuracy stats.' },
    ],
    tips: ['Practice daily to improve mental math', 'Start with easier difficulty and work up'],
  },
  randomstring: {
    steps: [
      { title: 'Set length', description: 'Choose the string length you need.' },
      { title: 'Pick character types', description: 'Select uppercase, lowercase, numbers, symbols.' },
      { title: 'Generate and copy', description: 'Click Generate and copy the random string.' },
    ],
    tips: ['Uses cryptographic randomness', 'Great for API keys and test data'],
  },
  regexlib: {
    steps: [
      { title: 'Browse patterns', description: 'Search through a library of common regex patterns.' },
      { title: 'Find what you need', description: 'Email, phone, URL, date — common patterns are covered.' },
      { title: 'Copy the regex', description: 'Copy any pattern to use in your code.' },
    ],
    tips: ['Each pattern includes an explanation', 'Test patterns in the Regex Tester tool'],
  },
  regexreplace: {
    steps: [
      { title: 'Enter your text', description: 'Paste the text you want to modify.' },
      { title: 'Write a regex pattern', description: 'Enter the pattern to match.' },
      { title: 'Set replacement', description: 'Type what to replace matches with.' },
    ],
    tips: ['Use capture groups $1, $2 for dynamic replacements', 'Enable global flag to replace all matches'],
  },
  retrosnake: {
    steps: [
      { title: 'Start the game', description: 'Press Start or a direction key to begin.' },
      { title: 'Eat the food', description: 'Guide the snake to the food to grow longer.' },
      { title: 'Avoid walls and yourself', description: 'Game over if you hit a wall or your own tail.' },
    ],
    tips: ['Use arrow keys to control direction', 'Plan ahead — the snake gets faster as it grows'],
  },
  roman: {
    steps: [
      { title: 'Enter a number', description: 'Type a regular number or Roman numeral.' },
      { title: 'Convert', description: 'See the conversion between Arabic and Roman numerals.' },
      { title: 'Copy the result', description: 'Copy the converted numeral.' },
    ],
    tips: ['Roman numerals go up to 3999 (MMMCMXCIX)', 'I=1, V=5, X=10, L=50, C=100, D=500, M=1000'],
  },
  sectoken: {
    steps: [
      { title: 'Choose token type', description: 'Select API key, UUID, JWT-like, or custom format.' },
      { title: 'Set parameters', description: 'Adjust length and character set.' },
      { title: 'Generate and copy', description: 'Create the token and copy it.' },
    ],
    tips: ['Use different tokens for different services', 'Never commit tokens to public repositories'],
  },
  securenotepad: {
    steps: [
      { title: 'Set a password', description: 'Choose a password to encrypt your notes.' },
      { title: 'Write your note', description: 'Type sensitive information securely.' },
      { title: 'Lock it', description: 'Save and encrypt your note with AES-256.' },
    ],
    tips: ['Losing the password means losing the note', 'Notes are stored encrypted in your browser'],
  },
  sleep: {
    steps: [
      { title: 'Enter wake-up time', description: 'Set when you need to wake up.' },
      { title: 'See recommended bedtimes', description: 'View optimal sleep times based on 90-minute cycles.' },
      { title: 'Pick your bedtime', description: 'Choose a bedtime that gives you enough full cycles.' },
    ],
    tips: ['Each sleep cycle is about 90 minutes', 'Waking between cycles feels more refreshing'],
  },
  spirograph: {
    steps: [
      { title: 'Adjust the gears', description: 'Change inner and outer radius settings.' },
      { title: 'Set the pen position', description: 'Move the drawing point to create different patterns.' },
      { title: 'Watch it draw', description: 'See the spirograph pattern emerge in real-time.' },
    ],
    tips: ['Small changes in ratios create very different patterns', 'Change colors mid-draw for rainbow effects'],
  },
  sqlformat: {
    steps: [
      { title: 'Paste SQL', description: 'Enter your SQL query.' },
      { title: 'Click Format', description: 'The tool formats it with proper indentation and casing.' },
      { title: 'Copy the result', description: 'Copy the clean, readable SQL.' },
    ],
    tips: ['Uppercases keywords (SELECT, FROM, WHERE) by default', 'Makes complex queries much easier to read'],
  },
  steg: {
    steps: [
      { title: 'Enter cover text', description: 'Type the visible text that will carry the hidden message.' },
      { title: 'Enter secret message', description: 'Type the message you want to hide.' },
      { title: 'Encode or decode', description: 'Hide the message in the text, or extract a hidden one.' },
    ],
    tips: ['Uses zero-width characters invisible to the human eye', 'The cover text looks completely normal'],
  },
  stress: {
    steps: [
      { title: 'Rate your stress', description: 'Log your current stress level on a scale.' },
      { title: 'Add notes', description: 'Write what is causing stress.' },
      { title: 'Track patterns', description: 'Review your stress history to identify triggers.' },
    ],
    tips: ['Log at consistent times for better patterns', 'Pair with Breathing Exercise for stress relief'],
  },
  stretch: {
    steps: [
      { title: 'Set interval', description: 'Choose how often to get stretch reminders.' },
      { title: 'Follow along', description: 'When reminded, follow the suggested stretches.' },
      { title: 'Stay consistent', description: 'Regular stretching prevents stiffness and pain.' },
    ],
    tips: ['Every 30-60 minutes is ideal', 'Focus on neck, shoulders, wrists, and back'],
  },
  stringart: {
    steps: [
      { title: 'Set the shape', description: 'Choose the base shape and number of pins.' },
      { title: 'Adjust parameters', description: 'Change string pattern, density, and colors.' },
      { title: 'Watch the art form', description: 'See the string art pattern generated in real-time.' },
    ],
    tips: ['Higher pin counts create smoother curves', 'Try different shapes for unique patterns'],
  },
  subnet: {
    steps: [
      { title: 'Enter IP address', description: 'Type an IP address and subnet mask (CIDR notation).' },
      { title: 'Calculate', description: 'Click Calculate to see subnet details.' },
      { title: 'View results', description: 'See network address, broadcast, host range, and count.' },
    ],
    tips: ['/24 = 256 addresses (254 usable hosts)', 'Essential for network administration'],
  },
  texteffects: {
    steps: [
      { title: 'Enter your text', description: 'Type the text you want to style.' },
      { title: 'Choose an effect', description: 'Pick from glow, gradient, shadow, 3D, and more.' },
      { title: 'Copy the CSS', description: 'Copy the generated CSS for your project.' },
    ],
    tips: ['Preview updates in real-time', 'Combine with custom fonts for better results'],
  },
  textreplacer: {
    steps: [
      { title: 'Paste your text', description: 'Enter the text you want to modify.' },
      { title: 'Set find and replace', description: 'Enter what to find and what to replace it with.' },
      { title: 'Apply and copy', description: 'Click Replace All and copy the result.' },
    ],
    tips: ['Supports case-sensitive and whole-word matching', 'Preview changes before applying'],
  },
  textreverse: {
    steps: [
      { title: 'Enter your text', description: 'Type or paste text to reverse.' },
      { title: 'Choose mode', description: 'Reverse characters, words, or lines.' },
      { title: 'Copy the result', description: 'Copy the reversed text.' },
    ],
    tips: ['Reversing words keeps word order but flips each word', 'Fun for creating mirror text'],
  },
  textsorter: {
    steps: [
      { title: 'Paste your lines', description: 'Enter multi-line text to sort.' },
      { title: 'Choose sort order', description: 'Select ascending, descending, or random.' },
      { title: 'Copy sorted text', description: 'Copy the sorted result.' },
    ],
    tips: ['Great for alphabetizing lists', 'Supports numeric and case-insensitive sorting'],
  },
  textstats: {
    steps: [
      { title: 'Enter your text', description: 'Paste or type any text.' },
      { title: 'View statistics', description: 'See character count, word count, sentence count, and more.' },
      { title: 'Check readability', description: 'View reading level and estimated read time.' },
    ],
    tips: ['Useful for essays and content writing', 'Aim for 8th grade reading level for general audiences'],
  },
  texttrim: {
    steps: [
      { title: 'Paste your text', description: 'Enter text with extra whitespace.' },
      { title: 'Choose trim options', description: 'Trim leading, trailing, or extra internal spaces.' },
      { title: 'Copy clean text', description: 'Copy the trimmed result.' },
    ],
    tips: ['Also removes extra blank lines', 'Great for cleaning up copied text'],
  },
  textwrap: {
    steps: [
      { title: 'Enter your text', description: 'Paste long text that needs wrapping.' },
      { title: 'Set line width', description: 'Choose the maximum characters per line.' },
      { title: 'Copy wrapped text', description: 'Copy the word-wrapped result.' },
    ],
    tips: ['Standard terminal width is 80 characters', 'Useful for README files and plain text documents'],
  },
  timeblocker: {
    steps: [
      { title: 'Create time blocks', description: 'Add blocks for your tasks and activities.' },
      { title: 'Assign durations', description: 'Set start and end times for each block.' },
      { title: 'Follow your schedule', description: 'Work through your time-blocked day.' },
    ],
    tips: ['Block similar tasks together', 'Include buffer time between blocks'],
  },
  timestamp: {
    steps: [
      { title: 'Enter a timestamp', description: 'Paste a Unix timestamp or pick a date.' },
      { title: 'Convert', description: 'See the timestamp in human-readable format and vice versa.' },
      { title: 'Copy the result', description: 'Copy either format.' },
    ],
    tips: ['Current Unix timestamp changes every second', 'Unix epoch: January 1, 1970 00:00:00 UTC'],
  },
  timeunits: {
    steps: [
      { title: 'Enter a time value', description: 'Type a number in any time unit.' },
      { title: 'Select the unit', description: 'Choose seconds, minutes, hours, days, weeks, etc.' },
      { title: 'See all conversions', description: 'View the value in every other time unit.' },
    ],
    tips: ['1 year ≈ 31.5 million seconds', 'Useful for project planning and estimation'],
  },
  todo: {
    steps: [
      { title: 'Add a task', description: 'Type your task and press Enter or click Add.' },
      { title: 'Set priority', description: 'Mark tasks as high, medium, or low priority.' },
      { title: 'Complete and filter', description: 'Check off done tasks and filter by status.' },
    ],
    tips: ['Eat the frog — do the hardest task first', 'Keep your list under 10 items for focus'],
  },
  translator: {
    steps: [
      { title: 'Enter text', description: 'Type or paste the text you want to translate.' },
      { title: 'Select languages', description: 'Choose the source and target languages.' },
      { title: 'Translate', description: 'Click Translate and copy the result.' },
    ],
    tips: ['Shorter sentences translate more accurately', 'Double-check translations for important content'],
  },
  typing: {
    steps: [
      { title: 'Start the test', description: 'Begin typing the displayed text as fast and accurately as you can.' },
      { title: 'Keep going', description: 'Type until the timer ends or the passage is complete.' },
      { title: 'See your results', description: 'View your WPM (words per minute) and accuracy.' },
    ],
    tips: ['Average typing speed is 40 WPM', 'Focus on accuracy first — speed follows'],
  },
  unicode: {
    steps: [
      { title: 'Enter text or code point', description: 'Type a character or paste a Unicode code point.' },
      { title: 'Inspect', description: 'See the character name, code point, UTF-8 bytes, and block.' },
      { title: 'Copy details', description: 'Copy any piece of information about the character.' },
    ],
    tips: ['Unicode has over 150,000 characters', 'Use U+ prefix for code points (e.g., U+0041 = A)'],
  },
  uuid: {
    steps: [
      { title: 'Click Generate', description: 'A new UUID v4 is created instantly.' },
      { title: 'Generate more', description: 'Click again for as many UUIDs as you need.' },
      { title: 'Copy', description: 'Click to copy any UUID to your clipboard.' },
    ],
    tips: ['UUID v4 uses random generation — collisions are virtually impossible', 'Used for database IDs, session tokens, and more'],
  },
  waveform: {
    steps: [
      { title: 'Choose waveform type', description: 'Select sine, square, triangle, or sawtooth wave.' },
      { title: 'Set frequency', description: 'Adjust the frequency in Hz.' },
      { title: 'Play the sound', description: 'Listen to the waveform and see it visualized.' },
    ],
    tips: ['Sine waves are pure tones', 'Square waves sound buzzy — used in chiptune music'],
  },
  whitenoise: {
    steps: [
      { title: 'Choose a noise type', description: 'Select white, pink, or brown noise.' },
      { title: 'Adjust volume', description: 'Set the volume to a comfortable level.' },
      { title: 'Use for focus or sleep', description: 'Let the noise mask distractions.' },
    ],
    tips: ['Pink noise is often preferred for sleep', 'Brown noise has deeper, more rumbling tones'],
  },
  worldclock: {
    steps: [
      { title: 'Add time zones', description: 'Search and add cities or time zones to display.' },
      { title: 'Compare times', description: 'See the current time across all your selected zones.' },
      { title: 'Plan meetings', description: 'Find overlapping hours for international scheduling.' },
    ],
    tips: ['UTC is the universal reference time', 'Some zones have 30 or 45-minute offsets'],
  },
};

// Fallback for tools without specific help
const DEFAULT_HELP: ToolHelp = {
  steps: [
    { title: 'Enter your input', description: 'Use the input fields at the top of the tool.' },
    { title: 'Take action', description: 'Click the primary button to process your input.' },
    { title: 'Use the result', description: 'Copy, download, or use the output as needed.' },
  ],
  tips: ['Most tools work entirely in your browser — no data is sent anywhere'],
};

export default function HelpPanel({ toolId, onClose }: { toolId: string; onClose: () => void }) {
  const help = HELP_DATA[toolId] || DEFAULT_HELP;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 8 }}
        className="rounded-xl bg-muted/80 border border-border p-5 space-y-5 backdrop-blur-sm"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-primary">
            <HelpCircle className="w-4 h-4" />
            <span className="text-sm font-semibold">How to use this tool</span>
          </div>
          <button onClick={onClose} className="p-1 rounded-md hover:bg-secondary transition text-muted-foreground hover:text-foreground">
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="space-y-3">
          {help.steps.map((step, i) => (
            <div key={i} className="flex gap-3">
              <div className="shrink-0 w-7 h-7 rounded-lg bg-primary/10 text-primary flex items-center justify-center text-xs font-bold">{i + 1}</div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-foreground">{step.title}</p>
                <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">{step.description}</p>
              </div>
            </div>
          ))}
        </div>
        <div className="space-y-1.5 pt-2 border-t border-border">
          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
            <Lightbulb className="w-3 h-3 text-primary" /> Tips
          </p>
          {help.tips.map((tip, i) => (
            <p key={i} className="text-xs text-muted-foreground leading-relaxed pl-5 relative before:content-['•'] before:absolute before:left-1.5 before:text-primary/60">{tip}</p>
          ))}
        </div>
        <div className="space-y-2 pt-2 border-t border-border">
          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
            <BookmarkCheck className="w-3 h-3 text-yellow-500" /> Bookmarking
          </p>
          <div className="flex gap-3 items-start">
            <div className="shrink-0 mt-0.5">
              <Star className="w-4 h-4 text-yellow-500" />
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Click the <strong className="text-foreground">★ star icon</strong> in the top-right corner of any tool to bookmark it. Bookmarked tools appear in the <strong className="text-foreground">sidebar</strong> under Bookmarks and on your <strong className="text-foreground">Dashboard</strong> for quick access. Click the star again to remove it.
            </p>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
