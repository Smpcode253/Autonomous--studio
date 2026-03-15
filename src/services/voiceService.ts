import axios from 'axios';
import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';
import { config } from '../config/config';
import { ensureDir, withRetry } from '../utilities/utilities';

const ELEVENLABS_BASE = 'https://api.elevenlabs.io/v1';

/**
 * Synthesize speech from text using ElevenLabs TTS.
 * Writes an MP3 file to outputPath and returns the path.
 */
export async function synthesizeSpeech(script: string, outputPath: string): Promise<string> {
  ensureDir(path.dirname(outputPath));

  if (config.dryRun) {
    console.log('[DRY_RUN] voiceService: generating 30s silent audio fixture');
    // Generate a real silent MP3 so ffmpeg downstream has a valid file to work with
    execSync(`ffmpeg -f lavfi -i anullsrc=r=44100:cl=stereo -t 30 -q:a 9 -acodec libmp3lame "${outputPath}" -y`);
    return outputPath;
  }

  await withRetry(async () => {
    const response = await axios.post<Buffer>(
      `${ELEVENLABS_BASE}/text-to-speech/${config.elevenLabsVoiceId}`,
      {
        text: script,
        model_id: 'eleven_monolingual_v1',
        voice_settings: {
          stability: 0.5,
          similarity_boost: 0.75,
          style: 0.0,
          use_speaker_boost: true,
        },
      },
      {
        headers: {
          'xi-api-key': config.elevenLabsApiKey,
          'Content-Type': 'application/json',
          Accept: 'audio/mpeg',
        },
        responseType: 'arraybuffer',
      }
    );

    fs.writeFileSync(outputPath, response.data);
  });

  return outputPath;
}