import SciFiOverlay from './components/SciFiOverlay';
import PrismatixPromo, { PrismatixSwitch } from './components/PrismatixPromo';
import { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import DesignGallery from './components/DesignGallery';
import ContrastSimulator from './components/design/ContrastSimulator';
import MeshGradientExtractor from './components/design/MeshGradientExtractor';
import OklchScaleGen from './components/design/OklchScaleGen';
import FluidClampGen from './components/design/FluidClampGen';
import ModularScaleViz from './components/design/ModularScaleViz';
import GridOverlayTool from './components/design/GridOverlayTool';
import BlobWaveMaker from './components/design/BlobWaveMaker';
import GlassNeuSandbox from './components/design/GlassNeuSandbox';
import BezierVisualizer from './components/design/BezierVisualizer';
import CropCalculator from './components/design/CropCalculator';
import ContextLorem from './components/design/ContextLorem';
import { LayoutTemplate as DzTemplate, Eye as DzEye, Blend as DzBlend, Rainbow as DzRainbow, MoveHorizontal as DzFluid, Heading as DzHeading, Grid2x2 as DzGrid, Shell as DzBlob, GlassWater as DzGlass, Spline as DzSpline, Crop as DzCrop, ScrollText as DzLorem } from 'lucide-react';
import { useNavigate } from '@tanstack/react-router';
import MusicComposer from './components/MusicComposer';
import LinuxTerminal from './components/LinuxTerminal';
import CpsTest from './components/CpsTest';
import CodeCompiler from './components/CodeCompiler';
import Decompiler from './components/Decompiler';
import LanguageTranslator from './components/LanguageTranslator';
import MusicArchives from './components/MusicArchives';
import {
  Scissors as ScissorsIcon, Bell, Moon, Sun, Mail, SunMoon, Bookmark, BookmarkCheck, Zap, Menu, X, HelpCircle, ChevronRight, LayoutGrid, Home, TrendingUp, Star,
  KeyRound, Hash, Timer, BookOpen, StickyNote,
  Braces, Binary, Regex, Palette, Paintbrush, FileText, GitCompareArrows, Type as TypeIcon,
  CaseSensitive, Radio,
  ArrowRightLeft, DollarSign, Globe, Calculator, CalendarDays,
  Wind, Eye,
  LetterText, Link2, Smile, Clock, ShieldCheck, Code, Link, Monitor,
  Square, RatioIcon, Percent, HeartPulse, Droplets, Hourglass, Dices,
  Volume2, TimerIcon, Grid3X3, Minimize2, Wifi,
  Fingerprint, Keyboard, SwatchBook, FileJson, Landmark, CircleDot, HardDrive, Lock,
  ListChecks, Wallet, CheckSquare, Type, Music, BedDouble, SmilePlus,
  TerminalSquare, Network, QrCode, Pen, BookMarked, CodeXml, BarChart3,
  Sparkles, EyeOff, TextCursorInput, UserCircle, CalendarRange, Bolt, Shuffle, MousePointer, Clapperboard,
  LogIn, LogOut, User, Cloud, Save,
  // New icons for new tools
  Shield, NotebookPen, ScanEye, KeySquare, Footprints, Coins, Target as TargetIcon,
  Trophy, Layers, PanelTopOpen, Brain, FlaskConical, Lightbulb,
  Orbit, Hexagon, Flame, Wand2, Shapes, Donut, Bug, Triangle,
  Paintbrush2, Waves, AudioLines, Activity, Shrub, Flower2, Hand,
  Ruler, GitBranch, Database, Gem, Contrast, Tags, Replace,
  SortAsc, WrapText, TextSelect, Hash as HashIcon, RotateCcw,
  Scissors, Scale, Thermometer, Utensils, Fuel, Clock3, Radio as RadioIcon,
  Heart, Smile as SmileIcon, AlignLeft, List, AudioWaveform, Bone, School, MessageCircle,
  SlidersHorizontal, EyeIcon, EyeOffIcon, Archive,
} from 'lucide-react';
import { useAuth, loginWithRedirect, logout } from 'zitejs/auth';
import { loadPreferences } from './functions/loadPreferences.functions';
import { savePreferences } from './functions/savePreferences.functions';
import { recordBookmark } from './functions/recordBookmark.functions';
import { getCommunityFavorites, type GetCommunityFavoritesOutputType } from './functions/getCommunityFavorites.functions';
import { setUsername as setUsernameApi } from './functions/setUsername.functions';
import SuggestionsPage from './components/SuggestionsPage';
import AdminPanel from './components/AdminPanel';
import DashboardWidgets from './components/DashboardWidgets';
import ClipboardCleaner from './components/ClipboardCleaner';
import NotificationBatcher from './components/NotificationBatcher';
import TabNaptime from './components/TabNaptime';
import EmailDietitian from './components/EmailDietitian';
import DarkModePreviewer from './components/DarkModePreviewer';
import LinkVault from './components/LinkVault';
import HelpPanel from './components/HelpPanel';
import CommunityHub from './components/CommunityHub';
import PasswordGenerator from './components/PasswordGenerator';
import HashGenerator from './components/HashGenerator';
import PomodoroTimer from './components/PomodoroTimer';
import GPAcalculator from './components/GPAcalculator';
import ReadingTimeEstimator from './components/ReadingTimeEstimator';
import StickyNotes from './components/StickyNotes';
import JsonFormatter from './components/JsonFormatter';
import Base64Codec from './components/Base64Codec';
import RegexTester from './components/RegexTester';
import ColorConverter from './components/ColorConverter';
import GradientGenerator from './components/GradientGenerator';
import MarkdownPreview from './components/MarkdownPreview';
import TextDiff from './components/TextDiff';
import LoremIpsum from './components/LoremIpsum';
import CaseConverter from './components/CaseConverter';
import MorseCode from './components/MorseCode';
import UnitConverter from './components/UnitConverter';
import TipCalculator from './components/TipCalculator';
import TimezoneConverter from './components/TimezoneConverter';
import NumberBaseConverter from './components/NumberBaseConverter';
import Animator from './components/Animator';
import AgeCalculator from './components/AgeCalculator';
import BreathingExercise from './components/BreathingExercise';
import EyeBreakTimer from './components/EyeBreakTimer';
import WordCounter from './components/WordCounter';
import SlugGenerator from './components/SlugGenerator';
import EmojiPicker from './components/EmojiPicker';
import CronParser from './components/CronParser';
import JwtDecoder from './components/JwtDecoder';
import HtmlEncoder from './components/HtmlEncoder';
import UrlEncoder from './components/UrlEncoder';
import ScreenResolution from './components/ScreenResolution';
import BoxShadowGenerator from './components/BoxShadowGenerator';
import AspectRatioCalc from './components/AspectRatioCalc';
import PercentageCalc from './components/PercentageCalc';
import BmiCalculator from './components/BmiCalculator';
import WaterIntake from './components/WaterIntake';
import CountdownTimer from './components/CountdownTimer';
import RandomNumberGen from './components/RandomNumberGen';
import TextToSpeech from './components/TextToSpeech';
import Stopwatch from './components/Stopwatch';
import CharacterMap from './components/CharacterMap';
import CssMinifier from './components/CssMinifier';
import IpInfo from './components/IpInfo';
import ThemeCustomizer, { useThemeConfig } from './components/ThemeCustomizer';

import UuidGenerator from './components/UuidGenerator';
import TimestampConverter from './components/TimestampConverter';
import TypingSpeedTest from './components/TypingSpeedTest';
import ColorPaletteGen from './components/ColorPaletteGen';
import CsvJsonConverter from './components/CsvJsonConverter';
import RomanNumeralConverter from './components/RomanNumeralConverter';
import DecisionMaker from './components/DecisionMaker';
import FileSizeConverter from './components/FileSizeConverter';
import EncryptionTool from './components/EncryptionTool';
import HabitTracker from './components/HabitTracker';
import ExpenseTracker from './components/ExpenseTracker';
import TodoList from './components/TodoList';
import FontPreview from './components/FontPreview';
import AmbientSounds from './components/AmbientSounds';
import SleepCalculator from './components/SleepCalculator';
import MoodTracker from './components/MoodTracker';
import MatrixRain from './components/MatrixRain';
import BinaryTranslator from './components/BinaryTranslator';
import SubnetCalculator from './components/SubnetCalculator';
import QrCodeGenerator from './components/QrCodeGenerator';
import PixelArtEditor from './components/PixelArtEditor';
import RegexLibrary from './components/RegexLibrary';
import CodeSnippets from './components/CodeSnippets';
import TextStatistics from './components/TextStatistics';
import GlitchTextGen from './components/GlitchTextGen';
import ColorBlindSim from './components/ColorBlindSim';
import TextToAsciiArt from './components/TextToAsciiArt';
import NameGenerator from './components/NameGenerator';
import DateCalculator from './components/DateCalculator';
import ElectricCostCalc from './components/ElectricCostCalc';
import RandomStringGen from './components/RandomStringGen';
import CssTextEffects from './components/CssTextEffects';
import Magic8Ball from './components/Magic8Ball';
import LavaLamp from './components/LavaLamp';
import GradientWaves from './components/GradientWaves';
import ColorMixer from './components/ColorMixer';
import DiceRoller from './components/DiceRoller';
import ParticlePlayground from './components/ParticlePlayground';
// New tools — Privacy
import PasswordStrength from './components/PasswordStrength';
import SecureNotepad from './components/SecureNotepad';
import PrivacyScorecard from './components/PrivacyScorecard';
import TwoFactorBackup from './components/TwoFactorBackup';
import DigitalFootprint from './components/DigitalFootprint';
import SecureTokenGen from './components/SecureTokenGen';
import FileHashChecker from './components/FileHashChecker';
import SteganographyTool from './components/SteganographyTool';
import PassphraseGen from './components/PassphraseGen';
import CookieCleaner from './components/CookieCleaner';
// New tools — Productivity
import MeetingCostCalc from './components/MeetingCostCalc';
import GoalTracker from './components/GoalTracker';
import FlashCards from './components/FlashCards';
import TimeBlocker from './components/TimeBlocker';
import FocusMode from './components/FocusMode';
import KanbanBoard from './components/KanbanBoard';
import JournalPrompts from './components/JournalPrompts';
import WorldClock from './components/WorldClock';
import QuickMath from './components/QuickMath';
import MarkdownNotes from './components/MarkdownNotes';
// New tools — Developer
import HttpStatusCodes from './components/HttpStatusCodes';
import GitCommandRef from './components/GitCommandRef';
import SqlFormatter from './components/SqlFormatter';
import JsMinifier from './components/JsMinifier';
import MetaTagGen from './components/MetaTagGen';
import ColorContrastChecker from './components/ColorContrastChecker';
import JsonPathFinder from './components/JsonPathFinder';
import LoremPixel from './components/LoremPixel';
import RegexReplacer from './components/RegexReplacer';
// New tools — Text
import TextReplacer from './components/TextReplacer';
import TextSorter from './components/TextSorter';
import DuplicateRemover from './components/DuplicateRemover';
import LineNumberer from './components/LineNumberer';
import TextWrapper from './components/TextWrapper';
import UnicodeInspector from './components/UnicodeInspector';
import TextTrimmer from './components/TextTrimmer';
import CaseTransformer from './components/CaseTransformer';
import TextReverser from './components/TextReverser';
import LoremGenerator from './components/LoremGenerator';
// New tools — Converters
import CompoundInterest from './components/CompoundInterest';
import BMRCalc from './components/BMRCalc';
import MultiConverter from './components/MultiConverter';
import LoanCalc from './components/LoanCalc';
import FrequencyConverter from './components/FrequencyConverter';
import FuelCostCalc from './components/FuelCostCalc';
import TimeUnitConverter from './components/TimeUnitConverter';
import DiscountCalc from './components/DiscountCalc';
import DataTransferCalc from './components/DataTransferCalc';
import CookingConverter from './components/CookingConverter';
// New tools — Wellness
import GratitudeJournal from './components/GratitudeJournal';
import MeditationTimer from './components/MeditationTimer';
import DailyAffirmations from './components/DailyAffirmations';
import HeartRateZones from './components/HeartRateZones';
import BodyFatCalc from './components/BodyFatCalc';
import StressTracker from './components/StressTracker';
import StretchReminder from './components/StretchReminder';
import HydrationCalc from './components/HydrationCalc';
import PostureCheck from './components/PostureCheck';
import WhiteNoiseGen from './components/WhiteNoiseGen';
// New tools — Creative
import Spirograph from './components/Spirograph';
import GameOfLife from './components/GameOfLife';
import FireworksShow from './components/FireworksShow';
import KaleidoscopeGen from './components/KaleidoscopeGen';
import NeonSignMaker from './components/NeonSignMaker';
import WaveformGen from './components/WaveformGen';
import AsciiDonut from './components/AsciiDonut';
import MandelbrotExplorer from './components/MandelbrotExplorer';
import RetroSnake from './components/RetroSnake';
import StringArt from './components/StringArt';

import LifepatchHelpPage from './help_page';
import OsDetector from './components/OsDetector';
import InternetTest from './components/InternetTest';

import { AnimatePresence, motion } from 'framer-motion';
import { Component, ErrorInfo, ReactNode } from 'react';

class AppErrorBoundary extends Component<{ children: ReactNode }, { error: Error | null }> {
  state: { error: Error | null } = { error: null };
  static getDerivedStateFromError(error: Error) { return { error }; }
  componentDidCatch(error: Error, info: ErrorInfo) { console.error('[LifePatch] App error:', error, info); }
  render() {
    if (this.state.error) {
      return (
        <div className="flex flex-col items-center justify-center h-screen bg-background text-center p-8 space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-destructive/10 flex items-center justify-center ring-1 ring-destructive/20">
            <Zap className="w-7 h-7 text-destructive" />
          </div>
          <p className="text-sm font-bold text-foreground">Something went wrong</p>
          <p className="text-xs text-muted-foreground max-w-sm">{this.state.error.message}</p>
          <button onClick={() => { this.setState({ error: null }); window.location.reload(); }} className="px-4 py-2 rounded-lg bg-primary text-primary-foreground text-xs font-medium hover:bg-primary/90 transition">
            Reload App
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

class ToolErrorBoundary extends Component<{ children: ReactNode; toolName: string }, { error: Error | null }> {
  state: { error: Error | null } = { error: null };
  static getDerivedStateFromError(error: Error) { return { error }; }
  componentDidCatch(error: Error, info: ErrorInfo) { console.error(`[LifePatch] Error in tool "${this.props.toolName}":`, error, info); }
  render() {
    if (this.state.error) {
      return (
        <div className="flex flex-col items-center justify-center py-16 px-4 text-center space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-destructive/10 flex items-center justify-center ring-1 ring-destructive/20">
            <X className="w-7 h-7 text-destructive" />
          </div>
          <div>
            <p className="text-sm font-bold text-foreground mb-1">Something went wrong in "{this.props.toolName}"</p>
            <p className="text-xs text-muted-foreground max-w-sm">{this.state.error.message}</p>
          </div>
          <button onClick={() => this.setState({ error: null })} className="px-4 py-2 rounded-lg bg-primary/10 text-primary text-xs font-medium hover:bg-primary/20 transition">
            Try Again
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

type Tool = { id: string; label: string; subtitle: string; icon: typeof ScissorsIcon; component: React.ComponentType };
type Category = { label: string; emoji: string; tools: Tool[] };

function ApiEndpointBuilder() {
  const [method, setMethod] = useState('GET');
  const [url, setUrl] = useState('https://api.example.com/v1/resource');
  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        <select value={method} onChange={e => setMethod(e.target.value)} className="bg-card border border-border rounded px-3 py-2 text-sm font-mono">
          {['GET','POST','PUT','PATCH','DELETE'].map(m => <option key={m}>{m}</option>)}
        </select>
        <input value={url} onChange={e => setUrl(e.target.value)} className="flex-1 bg-card border border-border rounded px-3 py-2 text-sm font-mono" placeholder="Enter URL" />
      </div>
      <button onClick={() => navigator.clipboard.writeText(`${method} ${url}`)} className="px-4 py-2 bg-primary text-primary-foreground rounded text-sm">Copy</button>
    </div>
  );
}

function ExternalLink({ href, label }: { href: string; label: string }) {
  return <a href={href} target="_blank" rel="noreferrer" className="text-primary underline">{label}</a>;
}

const CATEGORIES: Category[] = [
  {
    label: 'LifePatch Design', emoji: '🪴',
    tools: [
      { id: 'prismatix', label: 'Prismatix ✦', subtitle: 'Our new standalone design studio: builder, AI designer & templates', icon: DzTemplate, component: PrismatixPromo },
      { id: 'design-gallery', label: 'Template Gallery', subtitle: 'Animated websites, scrolling pages, buttons, 3D & liquid effects', icon: DzTemplate, component: DesignGallery },
      { id: 'contrast-apca', label: 'Contrast & Vision Sim', subtitle: 'APCA + WCAG scores with color-blind previews', icon: DzEye, component: ContrastSimulator },
      { id: 'mesh-gradient', label: 'Mesh Gradient Extractor', subtitle: 'Pull colors from an image into a draggable mesh', icon: DzBlend, component: MeshGradientExtractor },
      { id: 'oklch-scale', label: 'OKLCH Scale Generator', subtitle: '10-step perceptual color ramps for CSS & Tailwind', icon: DzRainbow, component: OklchScaleGen },
      { id: 'fluid-clamp', label: 'Fluid Clamp Generator', subtitle: 'Responsive clamp() type & spacing with live viewport', icon: DzFluid, component: FluidClampGen },
      { id: 'modular-scale', label: 'Modular Type Scale', subtitle: 'Test font pairings on golden & musical ratios', icon: DzHeading, component: ModularScaleViz },
      { id: 'grid-overlay', label: 'Grid & Golden Overlay', subtitle: 'Golden spiral, thirds & baseline grids', icon: DzGrid, component: GridOverlayTool },
      { id: 'blob-wave', label: 'Blob & Wave Maker', subtitle: 'Organic SVG blobs and layered waves', icon: DzBlob, component: BlobWaveMaker },
      { id: 'glass-neu', label: 'Glass & Neumorphism', subtitle: 'Frosted glass and soft UI with live CSS', icon: DzGlass, component: GlassNeuSandbox },
      { id: 'bezier', label: 'Easing Visualizer', subtitle: 'Drag cubic-bezier handles, preview motion', icon: DzSpline, component: BezierVisualizer },
      { id: 'crop-calc', label: 'Aspect & Crop Calculator', subtitle: 'Social & device presets with safe zones', icon: DzCrop, component: CropCalculator },
      { id: 'context-lorem', label: 'Smart Placeholder Copy', subtitle: 'Realistic pricing, product & bio copy', icon: DzLorem, component: ContextLorem },
      { id: 'color', label: 'Color Converter', subtitle: 'Convert between HEX, RGB, and HSL', icon: Palette, component: ColorConverter },
      { id: 'colorpalette', label: 'Palette Generator', subtitle: 'Generate harmonious color palettes', icon: SwatchBook, component: ColorPaletteGen },
      { id: 'colorblind', label: 'Color Blind Sim', subtitle: 'Preview colors as colorblind users see them', icon: EyeOff, component: ColorBlindSim },
      { id: 'gradient', label: 'Gradient Generator', subtitle: 'Design CSS gradients visually', icon: Paintbrush, component: GradientGenerator },
      { id: 'boxshadow', label: 'Box Shadow', subtitle: 'Visual CSS box-shadow designer', icon: Square, component: BoxShadowGenerator },
      { id: 'fontpreview', label: 'Font Preview', subtitle: 'Preview and compare fonts at any size', icon: Type, component: FontPreview },
      { id: 'colorcontrast', label: 'Color Contrast', subtitle: 'Check WCAG contrast accessibility', icon: Contrast, component: ColorContrastChecker },
      { id: 'glitch', label: 'Glitch Text', subtitle: 'Zalgo, vaporwave, upside-down & more effects', icon: Sparkles, component: GlitchTextGen },
      { id: 'texteffects', label: 'CSS Text Effects', subtitle: '146 stunning CSS text animations to copy', icon: Sparkles, component: CssTextEffects },
      { id: 'colormixer', label: 'Color Mixer', subtitle: 'Mix paint colors with subtractive blending', icon: Palette, component: ColorMixer },
      { id: 'gradientwaves', label: 'Gradient Waves', subtitle: 'Animated waves with satisfying mode', icon: Waves, component: GradientWaves },
      { id: 'neonsign', label: 'Neon Sign Maker', subtitle: 'Create glowing neon text signs', icon: Wand2, component: NeonSignMaker },
    ],
  },
  {
    label: 'Privacy & Security', emoji: '🔒',
    tools: [
      { id: 'clipboard', label: 'Clipboard Cleaner', subtitle: 'Strip tracking & UTM parameters from any URL', icon: ScissorsIcon, component: ClipboardCleaner },
      { id: 'password', label: 'Password Generator', subtitle: 'Create strong, random passwords instantly', icon: KeyRound, component: PasswordGenerator },
      { id: 'hash', label: 'Hash Generator', subtitle: 'Generate SHA-256/384/512 hashes from text', icon: Hash, component: HashGenerator },
      { id: 'encryption', label: 'Encryption Tool', subtitle: 'AES-256 encrypt and decrypt text locally', icon: Lock, component: EncryptionTool },
      { id: 'ipinfo', label: 'IP Info', subtitle: 'View your public IP address and location', icon: Wifi, component: IpInfo },
      { id: 'randomstring', label: 'Random Strings', subtitle: 'Generate cryptographic random strings & tokens', icon: Shuffle, component: RandomStringGen },
      // 10 new
      { id: 'pwstrength', label: 'Password Strength', subtitle: 'Analyze password strength in real-time', icon: Shield, component: PasswordStrength },
      { id: 'securenotepad', label: 'Secure Notepad', subtitle: 'AES-encrypted notes with password lock', icon: NotebookPen, component: SecureNotepad },
      { id: 'privacycard', label: 'Privacy Scorecard', subtitle: 'Rate and improve your digital privacy', icon: ScanEye, component: PrivacyScorecard },
      { id: '2fabackup', label: '2FA Backup Manager', subtitle: 'Store & manage 2FA backup codes safely', icon: KeySquare, component: TwoFactorBackup },
      { id: 'digitalfp', label: 'Digital Footprint', subtitle: 'See what your browser reveals about you', icon: Footprints, component: DigitalFootprint },
      { id: 'sectoken', label: 'Secure Token Gen', subtitle: 'Generate API keys, tokens & secrets', icon: Coins, component: SecureTokenGen },
      { id: 'filehash', label: 'File Hash Checker', subtitle: 'Verify file integrity with SHA/MD5 hashes', icon: HardDrive, component: FileHashChecker },
      { id: 'steg', label: 'Steganography', subtitle: 'Hide secret messages inside text', icon: EyeOff, component: SteganographyTool },
      { id: 'passphrase', label: 'Passphrase Gen', subtitle: 'Generate memorable secure passphrases', icon: BookOpen, component: PassphraseGen },
      { id: 'cookieclean', label: 'Cookie Cleaner', subtitle: 'Audit and clear browser cookies', icon: Bug, component: CookieCleaner },
    ],
  },
  {
    label: 'Productivity', emoji: '⚡',
    tools: [
      { id: 'gpacalculator', label: 'GPA calculator', subtitle: 'Calculate you grade point average', icon: School, component: GPAcalculator },
      { id: 'pomodoro', label: 'Pomodoro Timer', subtitle: 'Focus timer with sessions, goals & stats', icon: Timer, component: PomodoroTimer },
      { id: 'stopwatch', label: 'Stopwatch', subtitle: 'Precision stopwatch with lap tracking', icon: TimerIcon, component: Stopwatch },
      { id: 'countdown', label: 'Countdown Timer', subtitle: 'Count down to any date or event', icon: Hourglass, component: CountdownTimer },
      { id: 'todo', label: 'Todo List', subtitle: 'Priority-based task manager with filters', icon: CheckSquare, component: TodoList },
      { id: 'habits', label: 'Habit Tracker', subtitle: 'Track daily habits with streaks & history', icon: ListChecks, component: HabitTracker },
      { id: 'expenses', label: 'Expense Tracker', subtitle: 'Track spending by category with charts', icon: Wallet, component: ExpenseTracker },
      { id: 'notifications', label: 'Notification Batcher', subtitle: 'Schedule delivery windows & silence noise', icon: Bell, component: NotificationBatcher },
      { id: 'tabs', label: 'Tab Naptime', subtitle: 'Simulate putting idle browser tabs to sleep', icon: Moon, component: TabNaptime },
      { id: 'email', label: 'Email Dietitian', subtitle: 'Rewrite emails to be shorter and punchier', icon: Mail, component: EmailDietitian },
      { id: 'reading', label: 'Reading Time', subtitle: 'Estimate reading & speaking time for text', icon: BookOpen, component: ReadingTimeEstimator },
      { id: 'notes', label: 'Sticky Notes', subtitle: 'Quick colorful notes for your session', icon: StickyNote, component: StickyNotes },
      { id: 'vault', label: 'Link Vault', subtitle: 'Save, categorize, and track your reading list', icon: Bookmark, component: LinkVault },
      { id: 'decision', label: 'Decision Maker', subtitle: 'Spin-the-wheel random picker with history', icon: CircleDot, component: DecisionMaker },
      { id: 'typing', label: 'Typing Speed Test', subtitle: 'Test your WPM with accuracy tracking', icon: Keyboard, component: TypingSpeedTest },
      { id: 'mousegesture', label: 'Mouse Gesture', subtitle: 'Configure custom mouse gestures! (External)', icon: MousePointer, component: () => <ExternalLink href="https://mousegesture.zite.so" label="Open Mouse Gesture Tool ↗" /> },
      // 10 new
      { id: 'meetingcost', label: 'Meeting Cost Calc', subtitle: 'See how much that meeting really costs', icon: DollarSign, component: MeetingCostCalc },
      { id: 'goals', label: 'Goal Tracker', subtitle: 'Set and track goals with milestones', icon: TargetIcon, component: GoalTracker },
      { id: 'flashcards', label: 'Flash Cards', subtitle: 'Create and study flashcard decks', icon: Layers, component: FlashCards },
      { id: 'timeblocker', label: 'Time Blocker', subtitle: 'Plan your day in time blocks', icon: PanelTopOpen, component: TimeBlocker },
      { id: 'focusmode', label: 'Focus Mode', subtitle: 'Full-screen distraction-free timer', icon: Brain, component: FocusMode },
      { id: 'kanban', label: 'Kanban Board', subtitle: 'Visual task board with drag & drop', icon: LayoutGrid, component: KanbanBoard },
      { id: 'journalprompts', label: 'Journal Prompts', subtitle: 'Daily writing prompts for reflection', icon: Lightbulb, component: JournalPrompts },
      { id: 'worldclock', label: 'World Clock', subtitle: 'Track time across multiple cities', icon: Globe, component: WorldClock },
      { id: 'quickmath', label: 'Quick Math', subtitle: 'Fast mental math training game', icon: Calculator, component: QuickMath },
      { id: 'mdnotes', label: 'Markdown Notes', subtitle: 'Write notes in markdown with preview', icon: FileText, component: MarkdownNotes },
    ],
  },
  {
    label: 'Developer Tools', emoji: '🛠',
    tools: [
      { id: 'uuid', label: 'UUID Generator', subtitle: 'Generate UUIDv4 in multiple formats', icon: Fingerprint, component: UuidGenerator },
      { id: 'timestamp', label: 'Timestamp Tool', subtitle: 'Convert between Unix timestamps and dates', icon: Clock, component: TimestampConverter },
      { id: 'subnet', label: 'Subnet Calculator', subtitle: 'Calculate IP subnets, masks, and ranges', icon: Network, component: SubnetCalculator },
      { id: 'filesize', label: 'File Size Converter', subtitle: 'Convert between bytes, KB, MB, GB, TB', icon: HardDrive, component: FileSizeConverter },
      { id: 'qrcode', label: 'QR Code Generator', subtitle: 'Generate QR-style SVG patterns', icon: QrCode, component: QrCodeGenerator },
      { id: 'httpstatus', label: 'HTTP Status Codes', subtitle: 'Quick reference for all HTTP codes', icon: Globe, component: HttpStatusCodes },
      { id: 'gitref', label: 'Git Command Ref', subtitle: 'Searchable git command cheat sheet', icon: GitBranch, component: GitCommandRef },
      { id: 'metatag', label: 'Meta Tag Gen', subtitle: 'Generate SEO meta tags for web pages', icon: Tags, component: MetaTagGen },
      { id: 'apibuilder', label: 'API Endpoint Builder', subtitle: 'Build and test API endpoint URLs', icon: Globe, component: ApiEndpointBuilder },
      { id: 'lorempixel', label: 'Placeholder Images', subtitle: 'Generate placeholder image URLs', icon: Gem, component: LoremPixel },
      { id: 'os-detector', label: "OS Detector", subtitle: 'See your real OS', icon: Code, component: OsDetector },
      { id: 'internet-test', label: "Internet Speed Test", subtitle: 'Test your internet speed', icon: Wifi, component: InternetTest },
      { id: 'screenres', label: 'Screen Resolution', subtitle: 'Display screen and viewport info', icon: Monitor, component: ScreenResolution },
      { id: 'aspectratio', label: 'Aspect Ratio', subtitle: 'Calculate and scale aspect ratios', icon: RatioIcon, component: AspectRatioCalc },
    ],
  },
  {
    label: 'Coding', emoji: '💻',
    tools: [
      { id: 'code-compiler', label: 'Code Compiler', subtitle: 'Write & run code in multiple languages', icon: Code, component: CodeCompiler },
      { id: 'linux-terminal', label: 'Linux Terminal', subtitle: 'Simulated Unix terminal with filesystem', icon: TerminalSquare, component: LinuxTerminal },
      { id: 'decompiler', label: 'Decompiler', subtitle: 'Reverse-engineer binaries to C code', icon: Code, component: Decompiler },
      { id: 'json', label: 'JSON Formatter', subtitle: 'Format, prettify, or minify JSON data', icon: Braces, component: JsonFormatter },
      { id: 'jsonpath', label: 'JSON Path Finder', subtitle: 'Navigate JSON with dot notation paths', icon: FileJson, component: JsonPathFinder },
      { id: 'csvjson', label: 'CSV ↔ JSON', subtitle: 'Convert between CSV and JSON formats', icon: FileJson, component: CsvJsonConverter },
      { id: 'regex', label: 'Regex Tester', subtitle: 'Test and visualize regex pattern matches', icon: Regex, component: RegexTester },
      { id: 'regexlib', label: 'Regex Library', subtitle: 'Common regex patterns ready to copy', icon: BookMarked, component: RegexLibrary },
      { id: 'regexreplace', label: 'Regex Replacer', subtitle: 'Find & replace with regex patterns', icon: Replace, component: RegexReplacer },
      { id: 'sqlformat', label: 'SQL Formatter', subtitle: 'Format and prettify SQL queries', icon: Database, component: SqlFormatter },
      { id: 'jsminify', label: 'JS Minifier', subtitle: 'Minify JavaScript code', icon: Braces, component: JsMinifier },
      { id: 'cssminify', label: 'CSS Minifier', subtitle: 'Minify CSS code for production', icon: Minimize2, component: CssMinifier },
      { id: 'markdown', label: 'Markdown Preview', subtitle: 'Write markdown and see a live preview', icon: FileText, component: MarkdownPreview },
      { id: 'diff', label: 'Text Diff', subtitle: 'Compare two texts and see line differences', icon: GitCompareArrows, component: TextDiff },
      { id: 'cron', label: 'Cron Parser', subtitle: 'Parse and explain cron expressions', icon: Clock, component: CronParser },
      { id: 'jwt', label: 'JWT Decoder', subtitle: 'Decode and inspect JWT tokens', icon: ShieldCheck, component: JwtDecoder },
      { id: 'htmlencode', label: 'HTML Encoder', subtitle: 'Encode and decode HTML entities', icon: Code, component: HtmlEncoder },
      { id: 'urlencode', label: 'URL Encoder', subtitle: 'Encode and decode URL strings', icon: Link, component: UrlEncoder },
      { id: 'base64', label: 'Base64 Codec', subtitle: 'Encode or decode Base64 strings', icon: Binary, component: Base64Codec },
      { id: 'lorem', label: 'Lorem Ipsum', subtitle: 'Generate placeholder text for designs', icon: TypeIcon, component: LoremIpsum },
    ],
  },
  {
    label: 'Text Utilities', emoji: '✏️',
    tools: [
      { id: 'case', label: 'Case Converter', subtitle: 'Transform text to any case style', icon: CaseSensitive, component: CaseConverter },
      { id: 'morse', label: 'Morse Code', subtitle: 'Translate between text and Morse code', icon: Radio, component: MorseCode },
      { id: 'wordcount', label: 'Word Counter', subtitle: 'Count words, characters, sentences & more', icon: LetterText, component: WordCounter },
      { id: 'textstats', label: 'Text Statistics', subtitle: 'Deep text analysis with readability scores', icon: BarChart3, component: TextStatistics },
      { id: 'slug', label: 'Slug Generator', subtitle: 'Convert text to URL-friendly slugs', icon: Link2, component: SlugGenerator },
      { id: 'emoji', label: 'Emoji Picker', subtitle: 'Browse and copy emojis by category', icon: Smile, component: EmojiPicker },
      { id: 'charmap', label: 'Character Map', subtitle: 'Browse and copy special characters', icon: Grid3X3, component: CharacterMap },
      { id: 'tts', label: 'Text to Speech', subtitle: 'Read text aloud with the browser', icon: Volume2, component: TextToSpeech },
      { id: 'binary', label: 'Binary Translator', subtitle: 'Convert text to/from binary with breakdown', icon: Binary, component: BinaryTranslator },
      { id: 'namegen', label: 'Name Generator', subtitle: 'Generate usernames, gamertags & more', icon: UserCircle, component: NameGenerator },
      // 10 new
      { id: 'textreplacer', label: 'Text Replacer', subtitle: 'Bulk find & replace in text', icon: Replace, component: TextReplacer },
      { id: 'textsorter', label: 'Text Sorter', subtitle: 'Sort lines alphabetically or by length', icon: SortAsc, component: TextSorter },
      { id: 'dedupe', label: 'Duplicate Remover', subtitle: 'Remove duplicate lines from text', icon: Scissors, component: DuplicateRemover },
      { id: 'linenumber', label: 'Line Numberer', subtitle: 'Add line numbers to text', icon: List, component: LineNumberer },
      { id: 'textwrap', label: 'Text Wrapper', subtitle: 'Wrap text at specified column width', icon: WrapText, component: TextWrapper },
      { id: 'unicode', label: 'Unicode Inspector', subtitle: 'Inspect Unicode codepoints in text', icon: TextSelect, component: UnicodeInspector },
      { id: 'texttrim', label: 'Text Trimmer', subtitle: 'Trim whitespace and clean up text', icon: Minimize2, component: TextTrimmer },
      { id: 'casetransform', label: 'Case Transformer', subtitle: 'Advanced case conversion patterns', icon: CaseSensitive, component: CaseTransformer },
      { id: 'textreverse', label: 'Text Reverser', subtitle: 'Reverse text, words, or sentences', icon: RotateCcw, component: TextReverser },
      { id: 'loremgen', label: 'Lorem Generator', subtitle: 'Multi-language placeholder text gen', icon: TypeIcon, component: LoremGenerator },
    ],
  },
  {
    label: 'Converters & Calculators', emoji: '🔢',
    tools: [
      { id: 'units', label: 'Unit Converter', subtitle: 'Convert length, weight, temperature & volume', icon: ArrowRightLeft, component: UnitConverter },
      { id: 'tip', label: 'Tip Calculator', subtitle: 'Calculate tips and split bills easily', icon: DollarSign, component: TipCalculator },
      { id: 'timezone', label: 'Time Zones', subtitle: 'See current times across world time zones', icon: Globe, component: TimezoneConverter },
      { id: 'numbase', label: 'Number Base', subtitle: 'Convert between decimal, binary, octal, hex', icon: Calculator, component: NumberBaseConverter },
      { id: 'age', label: 'Age Calculator', subtitle: 'Calculate exact age and time milestones', icon: CalendarDays, component: AgeCalculator },
      { id: 'datecalc', label: 'Date Calculator', subtitle: 'Date difference, add days, business days', icon: CalendarRange, component: DateCalculator },
      { id: 'percentage', label: 'Percentage Calc', subtitle: 'Calculate percentages and % change', icon: Percent, component: PercentageCalc },
      { id: 'random', label: 'Random Numbers', subtitle: 'Generate random numbers in any range', icon: Dices, component: RandomNumberGen },
      { id: 'roman', label: 'Roman Numerals', subtitle: 'Convert between decimal and Roman numerals', icon: Landmark, component: RomanNumeralConverter },
      { id: 'electric', label: 'Electricity Cost', subtitle: 'Calculate power usage costs & CO₂ impact', icon: Bolt, component: ElectricCostCalc },
      // 10 new
      { id: 'compound', label: 'Compound Interest', subtitle: 'Calculate compound interest over time', icon: TrendingUp, component: CompoundInterest },
      { id: 'bmr', label: 'BMR Calculator', subtitle: 'Calculate basal metabolic rate', icon: Flame, component: BMRCalc },
      { id: 'multiconv', label: 'Multi Converter', subtitle: 'Convert speed, pressure, energy & more', icon: ArrowRightLeft, component: MultiConverter },
      { id: 'loancalc', label: 'Loan Calculator', subtitle: 'Monthly payments, interest & amortization', icon: DollarSign, component: LoanCalc },
      { id: 'frequency', label: 'Frequency Converter', subtitle: 'Convert Hz, kHz, MHz, GHz', icon: RadioIcon, component: FrequencyConverter },
      { id: 'fuelcost', label: 'Fuel Cost Calc', subtitle: 'Calculate trip fuel costs', icon: Fuel, component: FuelCostCalc },
      { id: 'timeunits', label: 'Time Unit Converter', subtitle: 'Convert between time units', icon: Clock3, component: TimeUnitConverter },
      { id: 'discount', label: 'Discount Calculator', subtitle: 'Calculate sale prices and savings', icon: Percent, component: DiscountCalc },
      { id: 'datatransfer', label: 'Data Transfer Calc', subtitle: 'Estimate file transfer times', icon: Wifi, component: DataTransferCalc },
      { id: 'cooking', label: 'Cooking Converter', subtitle: 'Convert cups, tablespoons, grams', icon: Utensils, component: CookingConverter },
    ],
  },
  {
    label: 'Wellness', emoji: '🌿',
    tools: [
      { id: 'darkmode', label: 'Dark Mode Sync', subtitle: 'Preview a webpage with dark mode CSS filter', icon: SunMoon, component: DarkModePreviewer },
      { id: 'breathing', label: 'Breathing Exercise', subtitle: 'Guided breathing patterns for calm & focus', icon: Wind, component: BreathingExercise },
      { id: 'eyebreak', label: 'Eye Break Timer', subtitle: '20-20-20 rule timer for screen eye strain', icon: Eye, component: EyeBreakTimer },
      { id: 'bmi', label: 'BMI Calculator', subtitle: 'Calculate your Body Mass Index', icon: HeartPulse, component: BmiCalculator },
      { id: 'water', label: 'Water Intake', subtitle: 'Track daily water consumption', icon: Droplets, component: WaterIntake },
      { id: 'sleep', label: 'Sleep Calculator', subtitle: 'Find optimal sleep & wake times by cycle', icon: BedDouble, component: SleepCalculator },
      { id: 'mood', label: 'Mood Tracker', subtitle: 'Log your mood with notes & 7-day chart', icon: SmilePlus, component: MoodTracker },
      { id: 'ambient', label: 'Ambient Sounds', subtitle: 'Mix rain, ocean, fire & forest sounds', icon: Music, component: AmbientSounds },
      // 10 new
      { id: 'gratitude', label: 'Gratitude Journal', subtitle: 'Daily gratitude entries with prompts', icon: Heart, component: GratitudeJournal },
      { id: 'meditation', label: 'Meditation Timer', subtitle: 'Guided meditation with bell sounds', icon: Flower2, component: MeditationTimer },
      { id: 'affirmations', label: 'Daily Affirmations', subtitle: 'Positive affirmations to start your day', icon: Lightbulb, component: DailyAffirmations },
      { id: 'heartrate', label: 'Heart Rate Zones', subtitle: 'Calculate training heart rate zones', icon: Activity, component: HeartRateZones },
      { id: 'bodyfat', label: 'Body Fat Calc', subtitle: 'Estimate body fat percentage', icon: Scale, component: BodyFatCalc },
      { id: 'stress', label: 'Stress Tracker', subtitle: 'Log and track stress levels over time', icon: Brain, component: StressTracker },
      { id: 'stretch', label: 'Stretch Reminder', subtitle: 'Guided desk stretches with timer', icon: Hand, component: StretchReminder },
      { id: 'hydration', label: 'Hydration Calc', subtitle: 'Calculate daily water needs', icon: Droplets, component: HydrationCalc },
      { id: 'posture', label: 'Posture Check', subtitle: 'Periodic posture reminders & tips', icon: User, component: PostureCheck },
      { id: 'whitenoise', label: 'White Noise Gen', subtitle: 'Generate white, pink, brown & blue noise', icon: AudioWaveform, component: WhiteNoiseGen },
    ],
  },
  {
    label: 'Creative & Fun', emoji: '🎨',
    tools: [
      { id: 'pixelart', label: 'Pixel Art Editor', subtitle: 'Draw pixel art with tools & export PNG', icon: Pen, component: PixelArtEditor },
      { id: 'matrix', label: 'Matrix Rain', subtitle: 'Customizable falling code animation', icon: TerminalSquare, component: MatrixRain },
      { id: 'ascii', label: 'ASCII Art', subtitle: 'Convert text to block-letter ASCII art', icon: TextCursorInput, component: TextToAsciiArt },
      { id: 'magic8ball', label: 'Magic 8-Ball', subtitle: 'Ask a question, shake for an answer', icon: CircleDot, component: Magic8Ball },
      { id: 'diceroller', label: 'Dice Roller', subtitle: 'Roll any dice combo with history', icon: Dices, component: DiceRoller },
      { id: 'lavalamp', label: 'Lava Lamp', subtitle: 'Mesmerizing blob animation with physics', icon: Zap, component: LavaLamp },
      { id: 'particles', label: 'Particle Playground', subtitle: '600 particles with shapes & custom physics', icon: Star, component: ParticlePlayground },
      { id: 'fnf', label: 'Forge-n-Fight', subtitle: 'Forge weapons and fight off monsters! (External)', icon: Sparkles, component: () => <ExternalLink href="https://forge-n-fight.zite.so" label="Open Forge-n-Fight ↗" /> },
      // 10 new
      { id: 'spirograph', label: 'Spirograph', subtitle: 'Draw hypnotic geometric spirals', icon: Orbit, component: Spirograph },
      { id: 'gameoflife', label: "Conway's Life", subtitle: 'Cellular automaton simulation', icon: Hexagon, component: GameOfLife },
      { id: 'fireworks', label: 'Fireworks Show', subtitle: 'Click anywhere for firework bursts', icon: Sparkles, component: FireworksShow },
      { id: 'kaleidoscope', label: 'Kaleidoscope', subtitle: 'Generate kaleidoscope mirror patterns', icon: Shapes, component: KaleidoscopeGen },
      { id: 'waveform', label: 'Waveform Synth', subtitle: 'Visualize audio waveforms interactively', icon: AudioLines, component: WaveformGen },
      { id: 'asciidonut', label: 'ASCII Donut', subtitle: 'Spinning 3D ASCII donut animation', icon: Donut, component: AsciiDonut },
      { id: 'mandelbrot', label: 'Mandelbrot Explorer', subtitle: 'Explore fractal patterns interactively', icon: FlaskConical, component: MandelbrotExplorer },
      { id: 'retrosnake', label: 'Retro Snake', subtitle: 'Classic snake game with themes', icon: Bug, component: RetroSnake },
      { id: 'stringart', label: 'String Art', subtitle: 'Mathematical string art generator', icon: Triangle, component: StringArt },
      { id: 'musiccreator', label: 'Music Composer', subtitle: 'Compose tracks with a timeline sequencer', icon: Music, component: MusicComposer },
      { id: 'animator', label: 'Animator', subtitle: 'Animate your own videos to brag to your friends!', icon: Clapperboard, component: Animator },
      { id: 'cps-test', label: 'CPS Test', subtitle: 'Test your clicks per second speed', icon: MousePointer, component: CpsTest },
      { id: 'translator', label: 'Translator', subtitle: 'Translate between 20+ languages offline', icon: Globe, component: LanguageTranslator },
    ],
  },
  {
    label: 'Archives', emoji: '📦',
    tools: [
      { id: 'music-archives', label: 'Music Archives', subtitle: 'Browse and listen to the LifePatch music collection', icon: Archive, component: MusicArchives },
    ],
  },
  {
    label: "Help", emoji: '❓',
    tools: [
      { id: 'help', label: "Help Panel", subtitle: 'The help page for LifePatch', icon: HelpCircle, component: LifepatchHelpPage },
    ],
  },
];

const ALL_TOOLS = CATEGORIES.flatMap((c) => c.tools);
const DESIGN_IDS = new Set(CATEGORIES[0].tools.map(t => t.id));

// Newest tools — update this list when adding tools. Last added = first in array.
const NEW_TOOL_IDS = ['design-gallery', 'oklch-scale', 'glass-neu', 'bezier', 'translator', 'cps-test', 'decompiler', 'code-compiler', 'linux-terminal'];


function usePersistedMap(key: string, initial?: Record<string, number>): [Record<string, number>, (fn: (m: Record<string, number>) => Record<string, number>) => void] {
  const [map, setMap] = useState<Record<string, number>>(() => initial ?? (() => { try { return JSON.parse(localStorage.getItem(key) || '{}'); } catch { return {}; } })());
  const update = useCallback((fn: (m: Record<string, number>) => Record<string, number>) => { setMap(prev => { const next = fn(prev); localStorage.setItem(key, JSON.stringify(next)); return next; }); }, [key]);
  return [map, update];
}

function usePersistedSet(key: string, initial?: string[]): [Set<string>, (fn: (s: Set<string>) => Set<string>) => void] {
  const [set, setSet] = useState<Set<string>>(() => initial ? new Set(initial) : (() => { try { return new Set(JSON.parse(localStorage.getItem(key) || '[]')); } catch { return new Set(); } })());
  const update = useCallback((fn: (s: Set<string>) => Set<string>) => { setSet(prev => { const next = fn(prev); localStorage.setItem(key, JSON.stringify([...next])); return next; }); }, [key]);
  return [set, update];
}

type InitialView = 'admin' | 'community' | 'suggestions' | 'library' | 'tool';
function AppInner({ initialView, toolId }: { initialView?: InitialView; toolId?: string }) {
  const params = { toolId };
  const navigate = useNavigate();
  const { user, isLoading: authLoading } = useAuth();
  const [isDark, setIsDark] = useState(() => {
    const saved = localStorage.getItem('lifepatch-theme');
    return saved ? saved === 'dark' : true;
  });
  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
    localStorage.setItem('lifepatch-theme', isDark ? 'dark' : 'light');
  }, [isDark]);

  const { config, update, reset, sidebarStyle, privacy, updatePrivacy } = useThemeConfig();
  const [usageMap, updateUsage] = usePersistedMap('lp-tool-usage');
  const [bookmarks, updateBookmarks] = usePersistedSet('lp-bookmarks');
  const [activeId, setActiveId] = useState<string | null>(initialView === 'tool' && params.toolId ? params.toolId : null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [showLibrary, setShowLibrary] = useState(initialView === 'library');
  const [showCommunity, setShowCommunity] = useState(initialView === 'community');
  const [showSuggestions, setShowSuggestions] = useState(initialView === 'suggestions');
  const [showAdmin, setShowAdmin] = useState(initialView === 'admin');
  const [displayUsername, setDisplayUsername] = useState(() => localStorage.getItem('lp-username') || '');
  const [showUsernameModal, setShowUsernameModal] = useState(false);
  const [usernameInput, setUsernameInput] = useState('');
  const [libraryFilter, setLibraryFilter] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedCats, setExpandedCats] = useState<Record<string, boolean>>({});
  const [showWidgetSettings, setShowWidgetSettings] = useState(false);

  // Dashboard widget customization
  const WIDGET_IDS = ['hero', 'signin', 'mousegestures', 'credits', 'helpbutton', 'bookmarked', 'mostused', 'newtools', 'community', 'categories', 'quickwidgets'] as const;
  type WidgetId = (typeof WIDGET_IDS)[number];
  const WIDGET_LABELS: Record<WidgetId, string> = { hero: 'Hero Banner', signin: 'Sign In CTA', mousegestures: 'Mouse Gestures', credits: 'Credits', helpbutton: 'Help & Shortcuts', bookmarked: 'Bookmarked Tools', mostused: 'Most Used', newtools: 'New Tools', community: 'Community Favorites', categories: 'Categories', quickwidgets: 'Quick Widgets' };
  const [hiddenWidgets, setHiddenWidgets] = useState<Set<WidgetId>>(() => { try { const s = localStorage.getItem('lp-hidden-widgets'); return s ? new Set(JSON.parse(s)) : new Set(); } catch { return new Set(); } });
  useEffect(() => { localStorage.setItem('lp-hidden-widgets', JSON.stringify([...hiddenWidgets])); }, [hiddenWidgets]);
  const toggleWidget = (id: WidgetId) => setHiddenWidgets(prev => { const next = new Set(prev); if (next.has(id)) next.delete(id); else next.add(id); return next; });
  const wVis = (id: WidgetId) => !hiddenWidgets.has(id);
  const [dashWidgets, setDashWidgets] = useState<{id:string;toolId:string;style:string}[]>(() => { try { const s = localStorage.getItem('lp-dash-widgets'); return s ? JSON.parse(s) : []; } catch { return []; } });
  useEffect(() => { localStorage.setItem('lp-dash-widgets', JSON.stringify(dashWidgets)); }, [dashWidgets]);
  const [cloudSynced, setCloudSynced] = useState(false);
  const saveTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  // Cloud sync — load preferences when logged in
  useEffect(() => {
    if (!user || cloudSynced) return;
    loadPreferences({ data: {} }).then(data => {
      if (data.bookmarks?.length) updateBookmarks(() => new Set(data.bookmarks));
      if (data.usageMap && Object.keys(data.usageMap).length) updateUsage(() => data.usageMap);
      if (data.username) { setDisplayUsername(data.username); localStorage.setItem('lp-username', data.username); }
      setCloudSynced(true);
    }).catch(() => setCloudSynced(true));
  }, [user, cloudSynced]);

  // Debounced auto-save
  const debouncedSave = useCallback(() => {
    if (!user) return;
    clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => {
      savePreferences({ data: { bookmarks: [...bookmarks], usageMap } }).catch(() => {});
    }, 3000);
  }, [user, bookmarks, usageMap]);

  useEffect(() => { debouncedSave(); }, [bookmarks, usageMap, debouncedSave]);

  const toggleCat = (label: string) => setExpandedCats((prev) => ({ ...prev, [label]: !prev[label] }));
  const active = activeId ? ALL_TOOLS.find((t) => t.id === activeId) ?? null : null;
  const ActiveComponent = activeId === 'helppage' ? LifepatchHelpPage : (active?.component ?? null);
  const showDashboard = !activeId && !showLibrary && !showCommunity && !showSuggestions && !showAdmin;
  const toggleBookmark = (id: string) => {
    updateBookmarks(s => { const next = new Set(s); if (next.has(id)) next.delete(id); else next.add(id); return next; });
    const wasBookmarked = bookmarks.has(id);
    if (user) {
      recordBookmark({ data: { toolId: id, action: wasBookmarked ? 'remove' : 'add' } }).then(() => {
        // Refresh community favorites after bookmark change
        getCommunityFavorites({ data: {} }).then(r => setCommunityFavs(r.favorites)).catch(() => {});
      }).catch(() => {});
    }
  };
  const topTools = useMemo(() => Object.entries(usageMap).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([id, count]) => ({ tool: ALL_TOOLS.find(t => t.id === id)!, count })).filter(x => x.tool), [usageMap]);
  const bookmarkedTools = useMemo(() => ALL_TOOLS.filter(t => bookmarks.has(t.id)), [bookmarks]);

  // Community Favorites — real data from the database
  const [communityFavs, setCommunityFavs] = useState<GetCommunityFavoritesOutputType['favorites']>([]);
  useEffect(() => {
    getCommunityFavorites({ data: {} }).then(r => setCommunityFavs(r.favorites)).catch(() => {});
  }, []);
  const communityFavorites = useMemo(() => {
    return communityFavs.map(f => {
      const tool = ALL_TOOLS.find(t => t.id === f.toolId);
      return tool ? { tool, count: f.bookmarkCount } : null;
    }).filter(Boolean) as { tool: (typeof ALL_TOOLS)[number]; count: number }[];
  }, [communityFavs]);
  const switchTool = (id: string) => { setActiveId(id); setSidebarOpen(false); setHelpOpen(false); setShowLibrary(false); setShowCommunity(false); setShowSuggestions(false); setShowAdmin(false); setSearchQuery(''); updateUsage(m => ({ ...m, [id]: (m[id] || 0) + 1 })); const cat = CATEGORIES.find((c) => c.tools.some((t) => t.id === id)); if (cat) setExpandedCats((prev) => ({ ...prev, [cat.label]: true })); navigate({ to: '/tool/$toolId', params: { toolId: id } }); };
  const goHome = () => { setActiveId(null); setShowLibrary(false); setShowCommunity(false); setShowSuggestions(false); setShowAdmin(false); setLibraryFilter(null); setSidebarOpen(false); setHelpOpen(false); navigate({ to: '/' }); };
  // Keyboard shortcuts for tool navigation
  const allToolIds = useMemo(() => CATEGORIES.flatMap(c => c.tools.map(t => t.id)), []);
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      // Don't intercept when typing in an input/textarea
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (e.target as HTMLElement)?.isContentEditable) return;
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        const idx = activeId ? allToolIds.indexOf(activeId) : -1;
        const next = e.key === 'ArrowDown'
          ? (idx + 1) % allToolIds.length
          : (idx <= 0 ? allToolIds.length - 1 : idx - 1);
        switchTool(allToolIds[next]);
      }
      if (e.key === 'Escape' && activeId) {
        goHome();
      }
      // Alt+S or Alt+E: focus search bar
      if (e.altKey && (e.key === 's' || e.key === 'e')) {
        e.preventDefault();
        document.querySelector<HTMLInputElement>('input[placeholder*="Search tools"]')?.focus();
      }
      // Alt+H: return to dashboard
      if (e.altKey && e.key === 'h') {
        e.preventDefault();
        goHome();
      }
      // Alt+Shift+P: open help page
      if (e.altKey && e.shiftKey && e.key === 'p') {
        e.preventDefault();
        setActiveId('help');
      }
      // Alt+P: toggle help panel for the current tool
      if (e.altKey && !e.shiftKey && e.key === 'p') {
        e.preventDefault();
        setHelpOpen(prev => !prev);
      }
    };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [activeId, allToolIds]);

  const filteredCategories = searchQuery ? CATEGORIES.map((c) => ({ ...c, tools: c.tools.filter((t) => t.label.toLowerCase().includes(searchQuery.toLowerCase()) || t.subtitle.toLowerCase().includes(searchQuery.toLowerCase())) })).filter((c) => c.tools.length > 0) : CATEGORIES;
  const sidebarClasses = sidebarStyle === 'glass' ? 'glass-panel border-r border-border/60' : 'bg-sidebar-background border-r border-sidebar-border';

  return (
    <div className="flex h-screen overflow-hidden bg-background scan-lines">
      {sidebarOpen && <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-30 lg:hidden" onClick={() => setSidebarOpen(false)} />}

      {/* Sidebar */}
      <aside className={`fixed lg:static inset-y-0 left-0 z-40 w-[256px] flex flex-col transition-transform duration-200 ${sidebarClasses} ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}>
        <div className="flex items-center gap-3 px-4 py-4 border-b border-sidebar-border/60">
          <button onClick={goHome} className="flex items-center gap-3 flex-1 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary/25 to-primary/5 flex items-center justify-center ring-1 ring-primary/20 pulse-ring relative shrink-0">
              <Zap className="w-4.5 h-4.5 text-primary" />
            </div>
            <div className="min-w-0">
              <span className="font-bold text-sm tracking-tight block" style={{ fontFamily: 'var(--font-display, var(--font-sans))' }}>LIFEPATCH</span>
              <p className="text-[10px] text-muted-foreground font-mono">{ALL_TOOLS.length} tools</p>
            </div>
          </button>
          <button onClick={() => setIsDark(!isDark)} className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-sidebar-accent transition" title={isDark ? 'Light mode' : 'Dark mode'}>
            {isDark ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
          </button>
        </div>

        <div className="px-3 py-2.5">
          <div className="relative">
            <input value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="Search tools… (Alt+S)"
              className="w-full rounded-lg bg-sidebar-accent/80 border border-sidebar-border/50 px-3 py-2 text-xs text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary/30 transition" />
            {searchQuery && <button onClick={() => setSearchQuery('')} className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"><X className="w-3 h-3" /></button>}
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto px-2 pb-3 space-y-0.5">
          <button onClick={goHome}
            className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-left transition-all text-xs font-medium mb-1 ${showDashboard ? 'bg-primary/12 text-primary shadow-sm shadow-primary/5' : 'text-muted-foreground hover:text-foreground hover:bg-sidebar-accent/80'}`}>
            <Home className={`w-3.5 h-3.5 shrink-0 ${showDashboard ? 'text-primary' : ''}`} /> Dashboard
          </button>

          {bookmarkedTools.length > 0 && (
            <div className="mb-1">
              <div className="flex items-center gap-2 px-2.5 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                <BookmarkCheck className="w-3 h-3" /> <span>Bookmarks</span>
              </div>
              <div className="space-y-0.5 ml-1.5 pl-2 border-l-2 border-yellow-500/20">
                {bookmarkedTools.map(tool => {
                  const Icon = tool.icon;
                  const isActive = tool.id === activeId;
                  return (
                    <button key={tool.id} onClick={() => switchTool(tool.id)}
                      className={`w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg text-left transition-all text-xs ${isActive ? 'bg-primary/12 text-primary font-medium shadow-sm shadow-primary/5' : 'text-muted-foreground hover:text-foreground hover:bg-sidebar-accent/80'}`}>
                      <Icon className={`w-3.5 h-3.5 shrink-0 ${isActive ? 'text-primary' : ''}`} />
                      <span className="truncate">{tool.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
          {filteredCategories.map((cat) => {
            const isExpanded = !!searchQuery || !!expandedCats[cat.label];
            const hasActive = activeId !== null && cat.tools.some((t) => t.id === activeId);
            return (
              <div key={cat.label}>
                <button onClick={() => toggleCat(cat.label)}
                  className={`w-full flex items-center gap-2 px-2.5 py-2 rounded-lg text-left transition-all text-[11px] font-semibold uppercase tracking-wider ${hasActive && !isExpanded ? 'text-primary' : 'text-muted-foreground hover:text-foreground hover:bg-sidebar-accent/80'}`}>
                  <ChevronRight className={`w-3 h-3 shrink-0 transition-transform duration-200 ${isExpanded ? 'rotate-90' : ''}`} />
                  <span className="text-xs leading-none">{cat.emoji}</span>
                  <span className="flex-1">{cat.label}</span>
                  <span className="text-[10px] font-mono font-normal opacity-50">{cat.tools.length}</span>
                </button>
                <AnimatePresence initial={false}>
                  {isExpanded && (
                    <motion.div key={cat.label} initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.2, ease: 'easeOut' }} className="ml-2 overflow-hidden">
                      <div className="space-y-0.5 mt-0.5 mb-1.5 border-l-2 border-primary/15 ml-1.5 pl-2">
                        {cat.tools.map((tool) => {
                          const Icon = tool.icon;
                          const isActive = tool.id === activeId;
                          return (
                            <button key={tool.id} onClick={() => switchTool(tool.id)}
                              className={`w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg text-left transition-all text-xs ${isActive ? 'bg-primary/12 text-primary font-medium shadow-sm shadow-primary/5' : 'text-muted-foreground hover:text-foreground hover:bg-sidebar-accent/80'}`}>
                              <Icon className={`w-3.5 h-3.5 shrink-0 transition-colors ${isActive ? 'text-primary' : ''}`} />
                              <span className="truncate">{tool.label}</span>
                            </button>
                          );
                        })}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </nav>

        <div className="border-t border-sidebar-border/60 px-3 py-2.5 space-y-0.5">
          {/* Auth button */}
          {authLoading ? null : user ? (
            <div className="flex items-center gap-2 px-2.5 py-1.5 text-xs text-muted-foreground">
              <Cloud className="w-3.5 h-3.5 text-green-500" />
              <span className="truncate flex-1" title={user.email}>{displayUsername || user.name || user.email}</span>
              <button onClick={() => { setUsernameInput(displayUsername); setShowUsernameModal(true); }} className="p-1 rounded hover:bg-sidebar-accent transition" title="Set username"><Pen className="w-3 h-3" /></button>
              <button onClick={() => logout()} className="p-1 rounded hover:bg-sidebar-accent transition" title="Sign out"><LogOut className="w-3 h-3" /></button>
            </div>
          ) : (
            <div className="space-y-0.5">
              <div className="flex items-center gap-2 px-2.5 py-1.5 text-xs text-muted-foreground">
                <User className="w-3.5 h-3.5" />
                <span className="truncate flex-1">{displayUsername || 'Guest'}</span>
                <span className="shrink-0 px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-600 dark:text-amber-400 text-[10px] font-medium leading-none">not signed in</span>
                <button onClick={() => { setUsernameInput(displayUsername); setShowUsernameModal(true); }} className="p-1 rounded hover:bg-sidebar-accent transition" title="Set username"><Pen className="w-3 h-3" /></button>
              </div>
              <button onClick={() => loginWithRedirect()} className="w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg text-[11px] text-muted-foreground/70 hover:text-foreground hover:bg-sidebar-accent transition">
                <LogIn className="w-3 h-3" /> <span>Sign in to sync</span>
              </button>
            </div>
          )}
          <button onClick={() => { setShowCommunity(true); setShowLibrary(false); setActiveId(null); setShowSuggestions(false); setShowAdmin(false); setSidebarOpen(false); navigate({ to: '/community' }); }}
            className={`w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg text-xs transition ${showCommunity ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:text-foreground hover:bg-sidebar-accent'}`}>
            <MessageCircle className="w-3.5 h-3.5" /> <span>Community</span>
          </button>
          <button onClick={() => { setShowSuggestions(true); setShowLibrary(false); setShowCommunity(false); setActiveId(null); setShowAdmin(false); setSidebarOpen(false); navigate({ to: '/suggestions' }); }}
            className={`w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg text-xs transition ${showSuggestions ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:text-foreground hover:bg-sidebar-accent'}`}>
            <Lightbulb className="w-3.5 h-3.5" /> <span>Suggestions</span>
          </button>
          <button onClick={() => { setShowLibrary(true); setShowCommunity(false); setShowSuggestions(false); setShowAdmin(false); setLibraryFilter(null); setSidebarOpen(false); navigate({ to: '/library' }); }}
            className={`w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg text-xs transition ${showLibrary ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:text-foreground hover:bg-sidebar-accent'}`}>
            <LayoutGrid className="w-3.5 h-3.5" /> <span>Tool Library</span>
          </button>
          <ThemeCustomizer config={config} update={update} reset={reset} privacy={privacy} updatePrivacy={updatePrivacy} />

          <button onClick={() => { setActiveId('help'); setSidebarOpen(false); }}
            className={`w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg text-xs transition ${activeId === 'help' ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:text-foreground hover:bg-sidebar-accent'}`}>
            <HelpCircle className="w-3.5 h-3.5" /> <span>How to Use</span>
          </button>
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 overflow-y-auto">
        <div className="lg:hidden flex items-center gap-3 px-5 py-4 border-b border-border sticky top-0 bg-background/80 backdrop-blur-xl z-20">
          <button onClick={() => setSidebarOpen(true)} className="p-2 -ml-2 rounded-lg hover:bg-secondary transition"><Menu className="w-5 h-5" /></button>
          <div className="flex-1 flex items-center gap-2">
            <button onClick={goHome} className="flex items-center gap-2">
              <Zap className="w-4 h-4 text-primary" />
              <span className="font-bold text-sm tracking-tight" style={{ fontFamily: 'var(--font-display, var(--font-sans))' }}>LIFEPATCH</span>
            </button>
          </div>
          <button onClick={() => setIsDark(!isDark)} className="p-2 rounded-lg text-muted-foreground hover:text-foreground transition">
            {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          </button>
          {!user && <button onClick={() => loginWithRedirect()} className="p-2 rounded-lg text-muted-foreground hover:text-foreground transition"><LogIn className="w-5 h-5" /></button>}
          <button onClick={() => setHelpOpen(!helpOpen)} className={`p-2 -mr-2 rounded-lg transition ${helpOpen ? 'text-primary' : 'text-muted-foreground'}`}>
            <HelpCircle className="w-5 h-5" />
          </button>
        </div>

        <div className={`${showLibrary || showDashboard || showCommunity || showSuggestions || showAdmin ? 'max-w-6xl' : 'max-w-3xl'} mx-auto px-5 md:px-8 py-8 md:py-12`}>
          <AnimatePresence mode="wait">
            {showDashboard ? (
              <motion.div key="dashboard" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.25, ease: 'easeOut' }}>

                {/* Customize button */}
                <div className="flex justify-end mb-2">
                  <button onClick={() => setShowWidgetSettings(!showWidgetSettings)}
                    className={`flex items-center gap-1.5 text-[10px] font-medium px-3 py-1.5 rounded-lg border transition ${showWidgetSettings ? 'border-primary/30 text-primary bg-primary/5' : 'border-border text-muted-foreground hover:text-foreground hover:border-primary/20'}`}>
                    <SlidersHorizontal className="w-3 h-3" /> Customize
                  </button>
                </div>

                {/* Widget Settings Panel */}
                <AnimatePresence>
                {showWidgetSettings && (
                  <motion.div key="widget-settings" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
                    <div className="mb-6 rounded-2xl border border-primary/20 bg-card p-5">
                      <div className="flex items-center justify-between mb-4">
                        <h3 className="text-xs font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-2"><SlidersHorizontal className="w-3.5 h-3.5" /> Show / Hide Widgets</h3>
                        <button onClick={() => setHiddenWidgets(new Set())} className="text-[10px] text-muted-foreground hover:text-foreground transition px-2 py-1 rounded-md hover:bg-muted">Show All</button>
                      </div>
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                        {WIDGET_IDS.map(wid => (
                          <button key={wid} onClick={() => toggleWidget(wid)}
                            className={`flex items-center gap-2 rounded-lg px-3 py-2.5 text-left transition ${hiddenWidgets.has(wid) ? 'bg-muted/20 opacity-50' : 'bg-muted/40'}`}>
                            {hiddenWidgets.has(wid) ? <EyeOffIcon className="w-3.5 h-3.5 text-muted-foreground shrink-0" /> : <EyeIcon className="w-3.5 h-3.5 text-primary shrink-0" />}
                            <span className={`text-xs font-medium truncate ${hiddenWidgets.has(wid) ? 'line-through text-muted-foreground' : ''}`}>{WIDGET_LABELS[wid]}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  </motion.div>
                )}
                </AnimatePresence>

                {/* Hero */}
                {wVis('hero') && (
                <div className="relative mb-10 rounded-2xl overflow-hidden border border-border">
                  <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-transparent to-accent/8" />
                  <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/4" />
                  <div className="absolute bottom-0 left-0 w-48 h-48 bg-accent/5 rounded-full blur-3xl translate-y-1/2 -translate-x-1/4" />
                  <div className="relative p-6 md:p-8">
                    <div className="flex items-center gap-4">
                      <motion.div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary/30 to-primary/5 flex items-center justify-center ring-1 ring-primary/25 pulse-ring relative shadow-lg shadow-primary/10"
                        animate={{ rotate: [0, 5, -5, 0] }} transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}>
                        <Zap className="w-7 h-7 text-primary" />
                      </motion.div>
                      <div>
                        <h1 className="text-3xl md:text-4xl font-black tracking-tighter" style={{ fontFamily: 'var(--font-display, var(--font-sans))' }}>LIFEPATCH</h1>
                        <p className="text-xs text-muted-foreground font-mono mt-0.5">{ALL_TOOLS.length} tools · {Object.values(usageMap).reduce((a, b) => a + b, 0)} total uses</p>
                      </div>
                    </div>
                    <div className="flex gap-4 mt-5 flex-wrap">
                      {[
                        { label: 'Tools', value: ALL_TOOLS.length, icon: LayoutGrid },
                        { label: 'Bookmarked', value: bookmarkedTools.length, icon: Star },
                        { label: 'Categories', value: CATEGORIES.length, icon: ChevronRight },
                      ].map(s => (
                        <div key={s.label} className="flex items-center gap-2 bg-card/60 backdrop-blur-sm rounded-xl border border-border/50 px-3 py-2">
                          <s.icon className="w-3.5 h-3.5 text-primary" />
                          <span className="text-sm font-bold tabular-nums">{s.value}</span>
                          <span className="text-[10px] text-muted-foreground">{s.label}</span>
                        </div>
                      ))}
                      {user && (
                        <div className="flex items-center gap-2 bg-card/60 backdrop-blur-sm rounded-xl border border-green-500/20 px-3 py-2">
                          <Cloud className="w-3.5 h-3.5 text-green-500" />
                          <span className="text-[10px] text-muted-foreground">Cloud synced</span>
                        </div>
                      )}
                    </div>
                    <a href="https://sites.google.com/students.wcpss.net/lifepatch/" target="_blank" rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 mt-4 px-3.5 py-2 rounded-xl bg-primary/8 border border-primary/20 hover:border-primary/40 hover:bg-primary/12 transition text-xs font-medium text-primary">
                      <Globe className="w-3.5 h-3.5" />
                      <span>Official LifePatch Site →</span>
                    </a>
                  </div>
                </div>
                )}

                {/* Sign in CTA */}
                {wVis('signin') && !user && !authLoading && (
                  <button onClick={() => loginWithRedirect()}
                    className="group flex items-center gap-4 mb-10 w-full rounded-2xl border border-primary/20 bg-gradient-to-r from-primary/8 via-primary/3 to-transparent p-5 hover:border-primary/40 hover:shadow-lg hover:shadow-primary/5 transition-all duration-300 hover:-translate-y-0.5 text-left">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center ring-1 ring-primary/25 shrink-0">
                      <LogIn className="w-6 h-6 text-primary" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-bold text-foreground">Sign in to save your data</p>
                      <p className="text-xs text-muted-foreground mt-0.5">Your bookmarks, most-used tools, and preferences sync across devices →</p>
                    </div>
                    <ChevronRight className="w-5 h-5 text-muted-foreground/40 group-hover:text-primary group-hover:translate-x-0.5 transition-all shrink-0" />
                  </button>
                )}

                <PrismatixSwitch />

                {/* Mouse Gestures shoutout */}
                {wVis('mousegestures') && (
                <a href="https://mousegesture.zite.so" target="_blank" rel="noreferrer"
                  className="group flex items-center gap-4 mb-10 rounded-2xl border border-violet-500/20 bg-gradient-to-r from-violet-500/8 via-fuchsia-500/5 to-transparent p-5 hover:border-violet-500/40 hover:shadow-lg hover:shadow-violet-500/5 transition-all duration-300 hover:-translate-y-0.5">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-violet-500/20 to-fuchsia-500/10 flex items-center justify-center ring-1 ring-violet-500/25 shrink-0 group-hover:ring-violet-500/40 transition">
                    <MousePointer className="w-6 h-6 text-violet-400 group-hover:text-violet-300 transition-colors" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-bold text-foreground">Mouse Gestures</p>
                      <span className="text-[9px] font-bold uppercase tracking-widest px-1.5 py-0.5 rounded-full bg-violet-500/15 text-violet-400 border border-violet-500/20">New</span>
                    </div>
                    <p className="text-xs text-muted-foreground mt-0.5">Configure custom mouse gestures to supercharge your browsing workflow →</p>
                  </div>
                  <ChevronRight className="w-5 h-5 text-muted-foreground/40 group-hover:text-violet-400 group-hover:translate-x-0.5 transition-all shrink-0" />
                </a>
                )}
                {/* Credits */}
                {wVis('credits') && (
                <div className="rounded-2xl border border-white/10 bg-white/5 p-5 mb-4 space-y-1">
                  <h3 className="text-sm font-bold text-foreground mb-2">Credits go to:</h3>
                  <p className="text-sm text-muted-foreground">notJonny - Creator</p>
                  <p className="text-sm text-muted-foreground">PokeGod7 - Person who helped with coding and development</p>
                </div>
                )}
                {/* help page */}
                {wVis('helpbutton') && (
                <button onClick={() => setActiveId('help')}
                  className="group flex items-center gap-4 mb-10 rounded-2xl border border-violet-500/20 bg-gradient-to-r from-violet-500/8 via-fuchsia-500/5 to-transparent p-5 hover:border-violet-500/40 hover:shadow-lg hover:shadow-violet-500/5 transition-all duration-300 hover:-translate-y-0.5">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-violet-500/20 to-fuchsia-500/10 flex items-center justify-center ring-1 ring-violet-500/25 shrink-0 group-hover:ring-violet-500/40 transition">
                    <HelpCircle className="w-6 h-6 text-violet-400 group-hover:text-violet-300 transition-colors" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-bold text-foreground">Help & Shortcuts</p>
                      <span className="text-[9px] font-bold uppercase tracking-widest px-1.5 py-0.5 rounded-full bg-violet-500/15 text-violet-400 border border-violet-500/20">Alt+P</span>
                    </div>
                    <p className="text-xs text-muted-foreground mt-0.5">View keyboard shortcuts and tips for navigating LifePatch →</p>
                  </div>
                  <ChevronRight className="w-5 h-5 text-muted-foreground/40 group-hover:text-violet-400 group-hover:translate-x-0.5 transition-all shrink-0" />
                </button>
                )}
    
                
                {/* Bookmarked */}
                {wVis('bookmarked') && bookmarkedTools.length > 0 && (
                  <div className="mb-10">
                    <h2 className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-4 flex items-center gap-2">
                      <BookmarkCheck className="w-3.5 h-3.5 text-yellow-500" /> Bookmarked
                    </h2>
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5">
                      {bookmarkedTools.map(tool => {
                        const Icon = tool.icon;
                        return (
                          <motion.button key={tool.id} onClick={() => switchTool(tool.id)} whileHover={{ y: -3 }} whileTap={{ scale: 0.97 }}
                            className="group flex items-center gap-3 rounded-xl bg-card border border-border hover:border-yellow-500/30 hover:shadow-lg hover:shadow-yellow-500/5 transition-all duration-200 p-3.5 text-left">
                            <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-yellow-500/15 to-primary/5 flex items-center justify-center shrink-0 ring-1 ring-yellow-500/20">
                              <Icon className="w-4 h-4 text-yellow-500" strokeWidth={1.8} />
                            </div>
                            <div className="min-w-0">
                              <p className="text-xs font-bold truncate">{tool.label}</p>
                              <p className="text-[10px] text-muted-foreground truncate">{tool.subtitle}</p>
                            </div>
                          </motion.button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Most used */}
                {wVis('mostused') && topTools.length > 0 && (
                  <div className="mb-10">
                    <h2 className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-4 flex items-center gap-2">
                      <TrendingUp className="w-3.5 h-3.5 text-primary" /> Most Used
                    </h2>
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5">
                      {topTools.map(({ tool, count }, idx) => {
                        const Icon = tool.icon;
                        return (
                          <motion.button key={tool.id} onClick={() => switchTool(tool.id)} whileHover={{ y: -3 }} whileTap={{ scale: 0.97 }}
                            className="group flex items-center gap-3 rounded-xl bg-card border border-border hover:border-primary/40 hover:shadow-lg hover:shadow-primary/5 transition-all duration-200 p-3.5 text-left relative overflow-hidden">
                            <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-primary/10 to-accent/5 flex items-center justify-center shrink-0 ring-1 ring-primary/15">
                              <Icon className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors" strokeWidth={1.8} />
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="text-xs font-bold truncate">{tool.label}</p>
                              <p className="text-[10px] text-muted-foreground tabular-nums">{count} uses</p>
                            </div>
                            <span className="text-[9px] font-mono text-muted-foreground/30 font-black absolute top-1.5 right-2.5">#{idx + 1}</span>
                          </motion.button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Community Favorites (real bookmark data) */}
                {wVis('community') && communityFavorites.length > 0 && (
                <div className="mb-10">
                  <h2 className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-1 flex items-center gap-2">
                    <Trophy className="w-3.5 h-3.5 text-amber-500" /> Community Favorites
                  </h2>
                  <p className="text-[10px] text-muted-foreground/60 mb-4">Most bookmarked tools by the community</p>
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5">
                    {communityFavorites.map(({ tool, count }, idx) => {
                      const Icon = tool.icon;
                      return (
                        <motion.button key={tool.id} onClick={() => switchTool(tool.id)} whileHover={{ y: -3 }} whileTap={{ scale: 0.97 }}
                          className="group flex items-center gap-3 rounded-xl bg-card border border-border hover:border-amber-500/30 hover:shadow-lg hover:shadow-amber-500/5 transition-all duration-200 p-3.5 text-left relative overflow-hidden">
                          <div className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ring-1 ${idx === 0 ? 'bg-gradient-to-br from-amber-500/20 to-yellow-500/10 ring-amber-500/30' : idx === 1 ? 'bg-gradient-to-br from-slate-400/15 to-slate-500/5 ring-slate-400/20' : idx === 2 ? 'bg-gradient-to-br from-orange-500/15 to-amber-500/5 ring-orange-500/20' : 'bg-gradient-to-br from-muted/40 to-muted/10 ring-border'}`}>
                            <Icon className={`w-4 h-4 ${idx === 0 ? 'text-amber-500' : idx === 1 ? 'text-slate-400' : idx === 2 ? 'text-orange-500' : 'text-muted-foreground'} group-hover:text-amber-500 transition-colors`} strokeWidth={1.8} />
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="text-xs font-bold truncate">{tool.label}</p>
                            <p className="text-[10px] text-muted-foreground tabular-nums">⭐ {count} {count === 1 ? 'bookmark' : 'bookmarks'}</p>
                          </div>
                          <span className="text-[9px] font-mono text-muted-foreground/30 font-black absolute top-1.5 right-2.5">#{idx + 1}</span>
                        </motion.button>
                      );
                    })}
                  </div>
                </div>
                )}

                {/* Quick Widgets */}
                {/* New Tools */}
                {wVis('newtools') && (() => {
                  const newTools = NEW_TOOL_IDS.map(id => ALL_TOOLS.find(t => t.id === id)).filter(Boolean) as typeof ALL_TOOLS;
                  return newTools.length > 0 ? (
                    <div className="mb-10">
                      <h2 className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-4 flex items-center gap-2">
                        <Sparkles className="w-3.5 h-3.5" /> Newly Added
                      </h2>
                      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
                        {newTools.map(tool => {
                          const Icon = tool.icon;
                          return (
                            <motion.button key={tool.id} onClick={() => switchTool(tool.id)} whileHover={{ y: -2 }} whileTap={{ scale: 0.97 }}
                              className="flex items-center gap-3 p-3 rounded-xl border border-primary/20 bg-primary/5 hover:border-primary/40 transition text-left">
                              <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center shrink-0"><Icon className="w-4 h-4 text-primary" /></div>
                              <div className="min-w-0">
                                <p className="text-xs font-bold truncate">{tool.label}</p>
                                <p className="text-[10px] text-muted-foreground truncate">{tool.subtitle}</p>
                              </div>
                              <span className="ml-auto shrink-0 px-1.5 py-0.5 rounded bg-primary/15 text-primary text-[9px] font-bold">NEW</span>
                            </motion.button>
                          );
                        })}
                      </div>
                    </div>
                  ) : null;
                })()}

                {wVis('quickwidgets') && (
                <div className="mb-10">
                  <DashboardWidgets activeWidgets={dashWidgets} onUpdate={setDashWidgets} onOpenTool={(id) => switchTool(id)} />
                </div>
                )}

                {/* Categories */}
                {wVis('categories') && (
                <div className="mb-10">
                  <h2 className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-4 flex items-center gap-2">
                    <LayoutGrid className="w-3.5 h-3.5" /> Categories
                  </h2>
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5">
                    {CATEGORIES.map((cat) => (
                      <motion.button key={cat.label} onClick={() => { setShowLibrary(true); setLibraryFilter(cat.label); }} whileHover={{ y: -3 }} whileTap={{ scale: 0.97 }}
                        className="rounded-xl border border-border bg-card hover:border-primary/30 hover:shadow-lg transition-all p-4 text-left group relative overflow-hidden">
                        <div className="absolute inset-0 bg-gradient-to-br from-primary/[0.03] to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                        <div className="relative">
                          <div className="flex items-center justify-between mb-3">
                            <span className="text-2xl">{cat.emoji}</span>
                            <span className="text-[10px] font-mono text-muted-foreground/40 font-bold tabular-nums">{cat.tools.length}</span>
                          </div>
                          <p className="text-xs font-bold group-hover:text-primary transition-colors">{cat.label}</p>
                          <div className="flex gap-0.5 mt-2">
                            {cat.tools.slice(0, 5).map((t, j) => { const I = t.icon; return <div key={j} className="w-5 h-5 rounded-md bg-muted/60 flex items-center justify-center"><I className="w-2.5 h-2.5 text-muted-foreground/60" /></div>; })}
                            {cat.tools.length > 5 && <div className="w-5 h-5 rounded-md bg-muted/60 flex items-center justify-center text-[8px] text-muted-foreground/50 font-bold">+{cat.tools.length - 5}</div>}
                          </div>
                        </div>
                      </motion.button>
                    ))}
                  </div>
                </div>
                )}
                {topTools.length === 0 && bookmarkedTools.length === 0 && (
                  <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.3 }}
                    className="rounded-2xl border border-border bg-gradient-to-br from-primary/5 to-transparent p-8 text-center">
                    <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-4 ring-1 ring-primary/20">
                      <Zap className="w-7 h-7 text-primary" />
                    </div>
                    <p className="text-base font-bold mb-2">Welcome to LifePatch!</p>
                    <p className="text-xs text-muted-foreground max-w-sm mx-auto leading-relaxed">Start using tools and they will show up here. Bookmark your favorites with the ★ icon for quick access.</p>
                  </motion.div>
                )}
              </motion.div>
            ) : showLibrary ? (
              <motion.div key={`library-${libraryFilter}`} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.25, ease: 'easeOut' }}>
                <div className="mb-6">
                  <div className="flex items-center gap-2 mb-1.5">
                    {libraryFilter && <button onClick={() => setLibraryFilter(null)} className="text-muted-foreground hover:text-foreground transition text-sm">← All</button>}
                    <h1 className="text-2xl md:text-3xl font-bold tracking-tight" style={{ fontFamily: 'var(--font-display, var(--font-sans))' }}>
                      {libraryFilter ? `${CATEGORIES.find(c => c.label === libraryFilter)?.emoji ?? ''} ${libraryFilter}` : 'TOOL LIBRARY'}
                    </h1>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {libraryFilter ? `${CATEGORIES.find(c => c.label === libraryFilter)?.tools.length ?? 0} tools in this category` : `Browse all ${ALL_TOOLS.length} tools`}
                  </p>
                  {libraryFilter && (
                    <div className="flex flex-wrap gap-1.5 mt-4">
                      {CATEGORIES.map(c => (
                        <button key={c.label} onClick={() => setLibraryFilter(c.label)}
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-medium border transition ${c.label === libraryFilter ? 'border-primary bg-primary/10 text-primary' : 'border-border text-muted-foreground hover:text-foreground hover:bg-muted/50'}`}>
                          {c.emoji} {c.label}
                        </button>
                      ))}
                      <button onClick={() => setLibraryFilter(null)} className="px-2.5 py-1 rounded-lg text-[11px] font-medium border border-border text-muted-foreground hover:text-foreground hover:bg-muted/50 transition">Show All</button>
                    </div>
                  )}
                </div>
                {(libraryFilter ? CATEGORIES.filter(c => c.label === libraryFilter) : CATEGORIES).map((cat) => (
                  <div key={cat.label} className="mb-10">
                    <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-4 flex items-center gap-2">
                      <span>{cat.emoji}</span> {cat.label} <span className="text-[10px] font-mono opacity-50">({cat.tools.length})</span>
                    </h2>
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
                      {cat.tools.map((tool) => {
                        const Icon = tool.icon;
                        return (
                          <button key={tool.id} onClick={() => switchTool(tool.id)}
                            className="group flex flex-col items-center rounded-xl bg-card border border-border hover:border-primary/40 hover:shadow-lg hover:shadow-primary/5 transition-all duration-200 overflow-hidden hover:-translate-y-0.5">
                            <div className="w-full aspect-square flex items-center justify-center bg-gradient-to-br from-muted/60 to-muted/10 group-hover:from-primary/10 group-hover:to-accent/5 transition-all duration-300">
                              <Icon className="w-10 h-10 text-muted-foreground group-hover:text-primary transition-colors duration-200" strokeWidth={1.5} />
                            </div>
                            <div className="w-full px-2.5 py-2.5 text-center border-t border-border">
                              <p className="text-xs font-medium text-foreground truncate">{tool.label}</p>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </motion.div>
            ) : showCommunity ? (
              <motion.div key="community" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.25, ease: 'easeOut' }}>
                <CommunityHub username={displayUsername} />
              </motion.div>
            ) : showSuggestions ? (
              <motion.div key="suggestions" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.25, ease: 'easeOut' }}>
                <SuggestionsPage username={displayUsername} />
              </motion.div>
            ) : showAdmin ? (
              <motion.div key="admin" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.25, ease: 'easeOut' }}>
                <AdminPanel />
              </motion.div>
            ) : active ? (
              <motion.div key={activeId} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.25, ease: 'easeOut' }} className="ambient-glow">
                <div className="mb-6 flex items-start justify-between gap-4 relative z-10">
                  <div>
                    <div className="flex items-center gap-2.5 mb-1">
                      <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center ring-1 ring-primary/20">
                        {(() => { const Icon = active.icon; return <Icon className="w-4.5 h-4.5 text-primary" />; })()}
                      </div>
                      <h1 className="text-2xl md:text-3xl font-bold tracking-tight">{active.label}</h1>
                      <button onClick={() => toggleBookmark(active.id)} className="p-1.5 rounded-lg hover:bg-muted transition" title={bookmarks.has(active.id) ? 'Remove bookmark' : 'Bookmark this tool'}>
                        {bookmarks.has(active.id) ? <BookmarkCheck className="w-4.5 h-4.5 text-yellow-500" /> : <Bookmark className="w-4.5 h-4.5 text-muted-foreground hover:text-yellow-500 transition-colors" />}
                      </button>
                    </div>
                    <p className="text-sm text-muted-foreground mt-1 ml-[46px]">{active.subtitle}</p>

                  </div>
                            <button onClick={() => setHelpOpen(!helpOpen)} className={`hidden lg:flex items-center gap-1.5 shrink-0 text-xs px-3 py-1.5 rounded-full border transition mt-1 ${helpOpen ? 'border-primary/40 bg-primary/10 text-primary' : 'border-border text-muted-foreground hover:text-foreground hover:border-primary/30'}`}>
        {helpOpen ? 'Hide Help' : 'Show Help'} </button>
                </div>
                {helpOpen && active.id !== 'help' && (
                  <div className="mb-6 relative z-10">
                    <HelpPanel toolId={active.id} onClose={() => setHelpOpen(false)} />
                  </div>
                )}
                <div className={DESIGN_IDS.has(activeId ?? '') ? 'lp-design rounded-[28px] border border-border p-5 md:p-8 relative z-10' : "rounded-2xl bg-card border border-border p-5 md:p-7 shadow-lg shadow-black/[0.06] dark:shadow-black/[0.25] relative z-10 hud-corners"}>
                  {DESIGN_IDS.has(activeId ?? '') && <div className="lp-design-badge">🪴 LifePatch Design</div>}
                  {ActiveComponent && <ToolErrorBoundary key={activeId} toolName={active?.label ?? 'Unknown'}><ActiveComponent /></ToolErrorBoundary>}
                </div>
              </motion.div>
            ) : null}
          </AnimatePresence>
        </div>
      </main>

      {/* Username modal */}
      {showUsernameModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm" onClick={() => setShowUsernameModal(false)}>
          <div className="bg-card border border-border rounded-2xl p-6 w-full max-w-sm shadow-2xl" onClick={e => e.stopPropagation()}>
            <h3 className="text-sm font-bold mb-1">Set Your Username</h3>
            <p className="text-xs text-muted-foreground mb-4">This name will appear on your suggestions</p>
            <input value={usernameInput} onChange={e => setUsernameInput(e.target.value)} maxLength={50}
              placeholder="Your display name"
              onKeyDown={e => {
                if (e.key === 'Enter' && usernameInput.trim()) {
                  setDisplayUsername(usernameInput.trim());
                  localStorage.setItem('lp-username', usernameInput.trim());
                  if (user) setUsernameApi({ data: { username: usernameInput.trim() } }).catch(() => {});
                  setShowUsernameModal(false);
                }
              }}
              className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary/50 transition mb-3" />
            <div className="flex gap-2 justify-end">
              <button onClick={() => setShowUsernameModal(false)} className="px-4 py-2 rounded-lg text-xs text-muted-foreground hover:text-foreground transition">Cancel</button>
              <button onClick={() => {
                if (!usernameInput.trim()) return;
                setDisplayUsername(usernameInput.trim());
                localStorage.setItem('lp-username', usernameInput.trim());
                if (user) setUsernameApi({ data: { username: usernameInput.trim() } }).catch(() => {});
                setShowUsernameModal(false);
              }} disabled={!usernameInput.trim()}
                className="px-4 py-2 rounded-lg bg-primary text-primary-foreground text-xs font-medium hover:brightness-110 disabled:opacity-40 transition">Save</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
function viewFromPath(path: string): { initialView?: InitialView; toolId?: string } {
  const m = path.match(/^\/tool\/([^/]+)/);
  if (m) return { initialView: 'tool', toolId: decodeURIComponent(m[1]) };
  const v = path.replace(/\/$/, '').slice(1);
  if (v === 'admin' || v === 'community' || v === 'suggestions' || v === 'library') return { initialView: v };
  return {};
}

export default function App({ pathname }: { pathname: string }) {
  // The app keeps one screen mounted and switches views itself; the address only picks the first view.
  const [initial] = useState(() => viewFromPath(pathname));
  return (
    <AppErrorBoundary>
      <SciFiOverlay />
      <AppInner initialView={initial.initialView} toolId={initial.toolId} />
    </AppErrorBoundary>
  );
}
