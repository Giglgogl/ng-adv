import axios from 'axios';

type PostPayload = {
  caption?: string;
  imageUrl?: string;
  tags?: string[];
  scheduled?: boolean;
};

/**
 * Publish an Instagram (container -> publish) flow using the Instagram Graph API.
 * Requires the following env vars:
 * - IG_USER_ID: the Instagram Business Account ID
 * - IG_ACCESS_TOKEN: a long-lived access token with instagram_content_publish permission
 */
export async function publishInstagramPost(payload: PostPayload) {
  const igUserId = process.env.IG_USER_ID;
  const accessToken = process.env.IG_ACCESS_TOKEN;

  if (!igUserId || !accessToken) {
    throw new Error('Missing IG_USER_ID or IG_ACCESS_TOKEN in environment');
  }

  // 1) Create media object
  const createUrl = `https://graph.facebook.com/v17.0/${igUserId}/media`;
  const caption = [payload.caption, ...(payload.tags ?? []).map((t) => `#${t}`)]
    .filter(Boolean)
    .join(' ');

  const createResp = await axios.post(createUrl, {
    image_url: payload.imageUrl,
    caption,
    access_token: accessToken,
  });

  if (!createResp.data || !createResp.data.id) {
    throw new Error('Failed to create media container');
  }

  const creationId = createResp.data.id;

  // 2) Publish
  const publishUrl = `https://graph.facebook.com/v17.0/${igUserId}/media_publish`;
  const publishResp = await axios.post(publishUrl, {
    creation_id: creationId,
    access_token: accessToken,
  });

  return publishResp.data;
}
