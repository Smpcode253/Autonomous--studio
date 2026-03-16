import ffmpeg from 'fluent-ffmpeg';
import fs from 'fs';
import path from 'path';
import { ensureDir } from '../utilities/utilities';

/**
 * Render a video by combining a sequence of images (slideshow) with an audio track.
 * Each image is displayed for an equal share of the total audio duration.
 * Output is H.264 MP4 at 1080p.
 */
export async function renderVideo(
  imagesPaths: string[],
  audioPath: string,
  outputPath: string
): Promise<string> {
  ensureDir(path.dirname(outputPath));

  // Get audio duration first so we can calculate per-image display time
  const audioDuration = await getAudioDuration(audioPath);
  const secondsPerImage = audioDuration / imagesPaths.length;

  // Write a concat file listing each image with its duration
  const concatFilePath = outputPath.replace(/\.mp4$/, '_concat.txt');
  const concatContent = imagesPaths
    .map((p) => `file '${path.resolve(p)}'\nduration ${secondsPerImage.toFixed(3)}`)
    .join('\n');
  // ffmpeg concat demuxer requires the last entry to be repeated without duration
  const lastImage = imagesPaths[imagesPaths.length - 1];
  fs.writeFileSync(concatFilePath, concatContent + `\nfile '${path.resolve(lastImage)}'`);

  return new Promise((resolve, reject) => {
    ffmpeg()
      .input(concatFilePath)
      .inputOptions(['-f concat', '-safe 0'])
      .input(audioPath)
      .videoCodec('libx264')
      .outputOptions([
        '-pix_fmt yuv420p',
        '-vf scale=1920:1080:force_original_aspect_ratio=decrease,pad=1920:1080:(ow-iw)/2:(oh-ih)/2',
        '-r 24',
        '-shortest',
        '-movflags +faststart',
      ])
      .audioCodec('aac')
      .audioBitrate('192k')
      .output(outputPath)
      .on('end', () => {
        fs.unlinkSync(concatFilePath);
        resolve(outputPath);
      })
      .on('error', (err) => {
        if (fs.existsSync(concatFilePath)) fs.unlinkSync(concatFilePath);
        reject(err);
      })
      .run();
  });
}

function getAudioDuration(audioPath: string): Promise<number> {
  return new Promise((resolve, reject) => {
    ffmpeg.ffprobe(audioPath, (err, metadata) => {
      if (err) return reject(err);
      const duration = metadata.format.duration;
      if (duration == null) return reject(new Error('Could not determine audio duration'));
      resolve(duration);
    });
  });
}