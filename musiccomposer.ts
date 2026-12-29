// Define musical notes and scale types
type Note = 'C' | 'D' | 'E' | 'F' | 'G' | 'A' | 'B';
type Duration = '4n' | '8n' | '2n';

interface MusicalNote {
  pitch: string;
  duration: Duration;
}

export class MusicComposer {
  private scale: string[] = ['C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4', 'C5'];

  constructor(rootNote: string = 'C4') {
    // You could adjust scale based on rootNote here
  }

  // Generate a random melody of specified length
  public composeMelody(noteCount: number): MusicalNote[] {
    const durations: Duration[] = ['4n', '8n', '2n'];
    const melody: MusicalNote[] = [];

    for (let i = 0; i < noteCount; i++) {
      const randomPitchIndex = Math.floor(Math.random() * this.scale.length);
      const randomDurationIndex = Math.floor(Math.random() * durations.length);

      melody.push({
        pitch: this.scale[randomPitchIndex],
        duration: durations[randomDurationIndex],
      });
    }

    return melody;
  }
}

// Example usage:
const composer = new MusicComposer();
const mySong = composer.composeMelody(8);
console.log('Generated Composition:', mySong);
