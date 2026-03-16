import OpenAI from 'openai';
import { config } from '../config/config';
import { withRetry } from '../utilities/utilities';

const openai = new OpenAI({ apiKey: config.openaiApiKey });

const DRY_RUN_SCRIPT = `Did you know that Rust is now the most loved programming language for nine years running?
Today we're diving into why Rust is rapidly replacing C++ in systems programming — from operating systems to game engines.

First, let's talk about memory safety. C++ gives you full control over memory, but that power comes with a cost.
Buffer overflows, use-after-free bugs, and data races have plagued C++ codebases for decades.
Rust eliminates entire classes of these bugs at compile time through its ownership system — no garbage collector required.

Second, performance. Rust matches C++ benchmark for benchmark in most workloads.
Mozilla, Microsoft, Google, and Amazon have all adopted Rust for performance-critical components.
The Linux kernel itself now accepts Rust code alongside C.

Third, developer experience. Rust's compiler errors are famously helpful.
The toolchain — cargo, rustfmt, clippy — is miles ahead of the fragmented C++ ecosystem.

So should you learn Rust? If you're building anything where performance and reliability both matter — yes.
The ecosystem is maturing fast and the job market is following.

If you found this useful, subscribe for more deep dives into systems programming and modern languages.`;

/**
 * Generate a 3–5 minute YouTube script for the given topic.
 * Structure: hook → body (3 sections) → call-to-action.
 * Returns plain narration text only — no stage directions or markdown.
 */
export async function generateScript(topic: string): Promise<string> {
  if (config.dryRun) {
    console.log('[DRY_RUN] scriptService: returning fixture script');
    return DRY_RUN_SCRIPT;
  }
  return withRetry(async () => {
    const response = await openai.chat.completions.create({
      model: 'gpt-4o',
      messages: [
        {
          role: 'system',
          content: `You are a professional YouTube scriptwriter. Write engaging, conversational scripts optimized for retention.
Rules:
- Write only the spoken narration — no stage directions, no [MUSIC], no markdown headers
- Open with a strong hook in the first 15 seconds
- Structure: hook, 3 main sections, call-to-action
- Target length: 500–700 words (3–5 minutes at average speaking pace)
- Tone: informative but conversational`,
        },
        {
          role: 'user',
          content: `Write a YouTube script about: "${topic}"`,
        },
      ],
      max_tokens: 1200,
      temperature: 0.7,
    });

    const script = response.choices[0]?.message?.content?.trim();
    if (!script) throw new Error('OpenAI returned empty script');
    return script;
  });
}