import OpenAI from 'openai';
import axios from 'axios';
import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';
import { config } from '../config/config';
import { ensureDir, sleep, withRetry } from '../utilities/utilities';

const openai = new OpenAI({ apiKey: config.openaiApiKey });

/**
 * Generate one image per prompt using DALL-E 3 and save to outputDir.
 * Returns the list of saved file paths in the same order as the input prompts.
 * Adds a 1s delay between requests to stay within DALL-E rate limits.
 */
export async function generateImages(prompts: string[], outputDir: string): Promise<string[]> {
  ensureDir(outputDir);
  const paths: string[] = [];

  if (config.dryRun) {
    console.log(`[DRY_RUN] imageService: generating ${prompts.length} blank fixture images`);
    for (let i = 0; i < prompts.length; i++) {
      const filePath = path.join(outputDir, `scene_${String(i).padStart(2, '0')}.png`);
      // 1920x1080 solid colour image — valid PNG, no external API needed
      execSync(`ffmpeg -f lavfi -i color=c=0x1a1a2e:size=1920x1080:rate=1 -frames:v 1 "${filePath}" -y`);
      paths.push(filePath);
    }
    return paths;
  }

  for (let i = 0; i < prompts.length; i++) {
    const prompt = prompts[i];
    const filePath = path.join(outputDir, `scene_${String(i).padStart(2, '0')}.png`);

    await withRetry(async () => {
      const response = await openai.images.generate({
        model: 'dall-e-3',
        prompt,
        n: 1,
        size: '1792x1024', // 16:9 landscape
        quality: 'standard',
        response_format: 'url',
      });

      const imageUrl = response.data?.[0]?.url;
      if (!imageUrl) throw new Error(`No image URL returned for prompt ${i}`);

      const imageResponse = await axios.get<Buffer>(imageUrl, { responseType: 'arraybuffer' });
      fs.writeFileSync(filePath, imageResponse.data);
    });

    paths.push(filePath);

    // Rate limit: DALL-E 3 allows ~5 images/min on standard tier
    if (i < prompts.length - 1) await sleep(1000);
  }

  return paths;
}

/**
 * Generate a thumbnail image for the given topic.
 * Uses a bold, eye-catching style suited for YouTube thumbnails.
 */
export async function generateThumbnail(topic: string, outputPath: string): Promise<string> {
  ensureDir(path.dirname(outputPath));

  if (config.dryRun) {
    console.log('[DRY_RUN] imageService: generating blank fixture thumbnail');
    execSync(`ffmpeg -f lavfi -i color=c=0x16213e:size=1792x1024:rate=1 -frames:v 1 "${outputPath}" -y`);
    return outputPath;
  }

  await withRetry(async () => {
    const prompt = `YouTube thumbnail for a video about "${topic}". Bold, high contrast, eye-catching design. Professional quality, 16:9 aspect ratio. No text overlays.`;

    const response = await openai.images.generate({
      model: 'dall-e-3',
      prompt,
      n: 1,
      size: '1792x1024',
      quality: 'hd',
      response_format: 'url',
    });

    const imageUrl = response.data?.[0]?.url;
    if (!imageUrl) throw new Error('No thumbnail URL returned');

    const imageResponse = await axios.get<Buffer>(imageUrl, { responseType: 'arraybuffer' });
    fs.writeFileSync(outputPath, imageResponse.data);
  });

  return outputPath;
}