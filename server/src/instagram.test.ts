import axios from 'axios';
import { publishInstagramPost } from './instagram';

jest.mock('axios');
const mockedAxios = axios as jest.Mocked<typeof axios>;

describe('publishInstagramPost', () => {
  const OLD_ENV = process.env;

  beforeEach(() => {
    jest.resetModules();
    process.env = { ...OLD_ENV };
    mockedAxios.post.mockReset();
  });

  afterAll(() => {
    process.env = OLD_ENV;
  });

  it('publishes a post successfully (happy path)', async () => {
    process.env.IG_USER_ID = '12345';
    process.env.IG_ACCESS_TOKEN = 'token';

    // First call: create container -> returns id
    // Second call: publish -> returns published data
    mockedAxios.post
      .mockResolvedValueOnce({ data: { id: 'creation123' } })
      .mockResolvedValueOnce({ data: { id: 'published456', status: 'PUBLISHED' } });

    const payload = { caption: 'Hello', imageUrl: 'https://example.com/img.jpg', tags: ['a', 'b'] };
    const res = await publishInstagramPost(payload as any);

    expect(res).toEqual({ id: 'published456', status: 'PUBLISHED' });
    expect(mockedAxios.post).toHaveBeenCalledTimes(2);
    expect(mockedAxios.post.mock.calls[0][0]).toContain('/12345/media');
    expect(mockedAxios.post.mock.calls[1][0]).toContain('/12345/media_publish');
  });

  it('throws when env vars are missing', async () => {
    delete process.env.IG_USER_ID;
    delete process.env.IG_ACCESS_TOKEN;

    await expect(publishInstagramPost({} as any)).rejects.toThrow(
      'Missing IG_USER_ID or IG_ACCESS_TOKEN in environment'
    );
  });

  it('throws when create response lacks an id', async () => {
    process.env.IG_USER_ID = '12345';
    process.env.IG_ACCESS_TOKEN = 'token';

    mockedAxios.post.mockResolvedValueOnce({ data: {} });

    await expect(publishInstagramPost({} as any)).rejects.toThrow('Failed to create media container');
  });
});
