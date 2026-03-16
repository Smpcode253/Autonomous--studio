import ffmpeg from 'fluent-ffmpeg';
import path from 'path';
import { config } from '../config/config';
import { ensureDir } from '../utilities/utilities';

/**
 * Normalize voice audio and optionally layer background music.
 * Returns the path to the processed audio file.
 */
export async function mixAudio(voicePath: string, outputPath: string): Promise<string> {
  ensureDir(path.dirname(outputPath));

  return new Promise((resolve, reject) => {
    const bgMusic = config.backgroundMusicPath;

    if (bgMusic) {
      // Mix voice (full volume) with background music (ducked to 15%)
      ffmpeg()
        .input(voicePath)
        .input(bgMusic)
        .complexFilter([
          '[0:a]volume=1.0[voice]',
          '[1:a]volume=0.15,aloop=loop=-1:size=2e+09[bg]',
          '[voice][bg]amix=inputs=2:duration=first:dropout_transition=2[out]',
        ])
        .outputOptions(['-map [out]', '-ac 2', '-ar 44100'])
        .audioCodec('libmp3lame')
        .audioBitrate('192k')
        .output(outputPath)
        .on('end', () => resolve(outputPath))
        .on('error', reject)
        .run();
    } else {
      // Normalize voice audio only
      ffmpeg()
        .input(voicePath)
        .audioFilters('loudnorm=I=-16:TP=-1.5:LRA=11')
        .audioCodec('libmp3lame')
        .audioBitrate('192k')
        .output(outputPath)
        .on('end', () => resolve(outputPath))
        .on('error', reject)
        .run();
    }
  });
}