const axios = require('axios');
const { publishInstagramPost } = require('./instagram');

jest.mock('axios');

describe('publishInstagramPost', () => {
  const OLD_ENV = process.env;

  beforeEach(() => {
    jest.resetModules();
    process.env = { ...OLD_ENV };
    axios.post.mockReset();
  });

  afterAll(() => {
    process.env = OLD_ENV;
  });

  test('publishes a post successfully (happy path)', async () => {
    process.env.IG_USER_ID = '12345';
    process.env.IG_ACCESS_TOKEN = 'token';

    axios.post
      .mockResolvedValueOnce({ data: { id: 'creation123' } })
      .mockResolvedValueOnce({ data: { id: 'published456', status: 'PUBLISHED' } });

    const payload = { caption: 'Hello', imageUrl: 'https://example.com/img.jpg', tags: ['a', 'b'] };
    const res = await publishInstagramPost(payload);

    expect(res).toEqual({ id: 'published456', status: 'PUBLISHED' });
    expect(axios.post).toHaveBeenCalledTimes(2);
    expect(axios.post.mock.calls[0][0]).toContain('/12345/media');
    expect(axios.post.mock.calls[1][0]).toContain('/12345/media_publish');
  });

  test('throws when env vars are missing', async () => {
    delete process.env.IG_USER_ID;
    delete process.env.IG_ACCESS_TOKEN;

    await expect(publishInstagramPost({})).rejects.toThrow(
      'Missing IG_USER_ID or IG_ACCESS_TOKEN in environment'
    );
  });

  test('throws when create response lacks an id', async () => {
    process.env.IG_USER_ID = '12345';
    process.env.IG_ACCESS_TOKEN = 'token';

    axios.post.mockResolvedValueOnce({ data: {} });

    await expect(publishInstagramPost({})).rejects.toThrow('Failed to create media container');
  });
});
