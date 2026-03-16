import OpenAI from 'openai';
import { config } from '../config/config';
import { withRetry } from '../utilities/utilities';

const openai = new OpenAI({ apiKey: config.openaiApiKey });

const DRY_RUN_PROMPTS = [
  'Cinematic close-up of Rust programming language logo glowing on a dark background',
  'Split screen: C++ code with red error highlights on left, clean Rust code on right',
  'Abstract visualization of memory safety: locked padlock over flowing data streams',
  'High-performance racing car engine, photorealistic, representing raw computational speed',
  'Linux kernel source code on a monitor, developer at work, dramatic lighting',
  'Modern developer workspace with multiple monitors showing Rust cargo build output',
  'Graph showing Rust adoption growth curve, clean infographic style on dark background',
];

/**
 * Parse a script into 6–8 DALL-E image prompts, one per visual scene.
 * Each prompt is self-contained and describes a single image.
 */
export async function extractScenePrompts(script: string): Promise<string[]> {
  if (config.dryRun) {
    console.log('[DRY_RUN] visualService: returning fixture scene prompts');
    return DRY_RUN_PROMPTS;
  }
  return withRetry(async () => {
    const response = await openai.chat.completions.create({
      model: 'gpt-4o',
      messages: [
        {
          role: 'system',
          content: `You are a visual director. Given a YouTube script, extract 6–8 distinct visual scenes.
For each scene, write a single DALL-E image generation prompt.
Rules:
- Each prompt must be self-contained (no references to "the previous image")
- Style: cinematic, high quality, photorealistic or illustrated as appropriate
- Return ONLY a JSON array of strings, no other text
Example: ["prompt one", "prompt two", ...]`,
        },
        {
          role: 'user',
          content: script,
        },
      ],
      max_tokens: 800,
      temperature: 0.6,
      response_format: { type: 'json_object' },
    });

    const content = response.choices[0]?.message?.content?.trim();
    if (!content) throw new Error('OpenAI returned empty scene prompts');

    // GPT returns a JSON object when response_format is json_object — extract the array
    const parsed = JSON.parse(content) as Record<string, unknown>;
    const prompts = (parsed.prompts ?? parsed.scenes ?? Object.values(parsed)[0]) as string[];

    if (!Array.isArray(prompts) || prompts.length === 0) {
      throw new Error('Could not parse scene prompts from OpenAI response');
    }

    return prompts.slice(0, 8);
  });
}