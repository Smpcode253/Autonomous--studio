import { google } from 'googleapis';
import fs from 'fs';
import { config } from '../config/config';
import { withRetry } from '../utilities/utilities';

const DRY_RUN_VIDEO_ID = 'dry-run-no-upload';

function getOAuth2Client() {
  const oauth2Client = new google.auth.OAuth2(
    config.youtube.clientId,
    config.youtube.clientSecret
  );
  oauth2Client.setCredentials({ refresh_token: config.youtube.refreshToken });
  return oauth2Client;
}

/**
 * Upload a video to YouTube and set its thumbnail.
 * Returns the YouTube video ID.
 */
export async function uploadVideo(
  videoPath: string,
  thumbnailPath: string,
  title: string,
  description: string
): Promise<string> {
  if (config.dryRun) {
    console.log(`[DRY_RUN] youtubeService: skipping upload for "${title}"`);
    console.log(`[DRY_RUN] video file: ${videoPath}`);
    console.log(`[DRY_RUN] thumbnail file: ${thumbnailPath}`);
    return DRY_RUN_VIDEO_ID;
  }

  const auth = getOAuth2Client();
  const youtube = google.youtube({ version: 'v3', auth });

  const videoId = await withRetry(async () => {
    const response = await youtube.videos.insert({
      part: ['snippet', 'status'],
      requestBody: {
        snippet: {
          title,
          description,
          tags: [config.niche, 'autonomous', 'AI generated'],
          categoryId: '28', // Science & Technology
          defaultLanguage: 'en',
        },
        status: {
          privacyStatus: 'public',
          selfDeclaredMadeForKids: false,
        },
      },
      media: {
        body: fs.createReadStream(videoPath),
      },
    });

    const id = response.data.id;
    if (!id) throw new Error('YouTube upload returned no video ID');
    return id;
  });

  // Set thumbnail (separate API call — failures here don't fail the upload)
  try {
    await withRetry(async () => {
      await youtube.thumbnails.set({
        videoId,
        media: {
          body: fs.createReadStream(thumbnailPath),
        },
      });
    });
  } catch (err) {
    console.warn(`Thumbnail upload failed for video ${videoId}:`, err);
  }

  return videoId;
}