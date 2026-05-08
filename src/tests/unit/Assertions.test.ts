import {
  validateEmbedding,
  assertMessageInvariants,
  assertSearchQuery,
  assertThreadStructure,
  assertUserPermission,
  assertChannelAccess,
  devAssert
} from '../../utils/Assertions';
import { Message } from '../../models/Message';

describe('Assertions Unit Tests', () => {
  let assertSpy: jest.SpyInstance;

  beforeEach(() => {
    // Mock console.assert to throw an error so we can test it with expect().toThrow()
    assertSpy = jest.spyOn(console, 'assert').mockImplementation((condition, msg) => {
      if (!condition) {
        throw new Error(msg as string);
      }
    });
  });

  afterEach(() => {
    assertSpy.mockRestore();
  });

  describe('validateEmbedding', () => {
    it('should allow null embedding', () => {
      expect(() => validateEmbedding(null)).not.toThrow();
    });

    it('should throw if embedding is not 1536 dimensions', () => {
      expect(() => validateEmbedding([1, 2, 3])).toThrow('Invalid embedding dimension');
    });

    it('should throw if embedding contains invalid values', () => {
      const badEmbedding = new Array(1536).fill(0);
      badEmbedding[0] = NaN;
      expect(() => validateEmbedding(badEmbedding)).toThrow('Embedding contains invalid values');
    });

    it('should throw if embedding values are out of range', () => {
      const badEmbedding = new Array(1536).fill(0);
      badEmbedding[0] = 100;
      expect(() => validateEmbedding(badEmbedding)).toThrow('Embedding values out of expected range');
    });

    it('should not throw for a valid 1536 dimension embedding', () => {
      const goodEmbedding = new Array(1536).fill(0.5);
      expect(() => validateEmbedding(goodEmbedding)).not.toThrow();
    });
  });

  describe('assertMessageInvariants', () => {
    it('should throw if message ID is empty', () => {
      const msg = new Message('', 'content', new Date(), 'user1', 'channel1');
      expect(() => assertMessageInvariants(msg)).toThrow('Message ID must be non-empty');
    });

    it('should throw if content is empty', () => {
      const msg = new Message('msg1', '', new Date(), 'user1', 'channel1');
      expect(() => assertMessageInvariants(msg)).toThrow('Message content must be non-empty');
    });

    it('should throw if threadId is empty when provided', () => {
      const msg = new Message('msg1', 'content', new Date(), 'user1', 'channel1', '   ');
      expect(() => assertMessageInvariants(msg)).toThrow('Thread ID must be non-empty if present');
    });

    it('should throw if embedding has wrong dimensions', () => {
      const msg = new Message('msg1', 'content', new Date(), 'user1', 'channel1', null, [1]);
      expect(() => assertMessageInvariants(msg)).toThrow('Embedding must be exactly 1536 dimensions');
    });

    it('should not throw for a fully valid message', () => {
      const msg = new Message('msg1', 'content', new Date(), 'user1', 'channel1');
      expect(() => assertMessageInvariants(msg)).not.toThrow();
    });
  });

  describe('assertSearchQuery', () => {
    it('should throw if query is not a string', () => {
      expect(() => assertSearchQuery(123 as any)).toThrow('Search query must be a string');
    });

    it('should throw if query is empty', () => {
      expect(() => assertSearchQuery('')).toThrow('Search query must be non-empty');
    });

    it('should throw if query is too long', () => {
      expect(() => assertSearchQuery('a'.repeat(1001))).toThrow('Search query too long');
    });

    it('should not throw for valid queries', () => {
      expect(() => assertSearchQuery('hello world')).not.toThrow();
    });
  });

  describe('assertThreadStructure', () => {
    it('should throw if parent message is null', () => {
      const reply = new Message('reply1', 'content', new Date(), 'user1', 'channel1', 'thread1');
      expect(() => assertThreadStructure('thread1', null, reply)).toThrow('Parent message not found');
    });

    it('should throw if reply channel does not match parent channel', () => {
      const parent = new Message('parent1', 'content', new Date(), 'user1', 'channel1');
      const reply = new Message('reply1', 'content', new Date(), 'user1', 'channel2', 'parent1');
      expect(() => assertThreadStructure('parent1', parent, reply)).toThrow('Reply channel (channel2) must match parent channel (channel1)');
    });

    it('should throw if reply timestamp is older than parent', () => {
      const parent = new Message('parent1', 'content', new Date('2023-01-02'), 'user1', 'channel1');
      const reply = new Message('reply1', 'content', new Date('2023-01-01'), 'user1', 'channel1', 'parent1');
      expect(() => assertThreadStructure('parent1', parent, reply)).toThrow('Reply timestamp must be after or equal to parent');
    });

    it('should not throw for a valid thread structure', () => {
      const parent = new Message('parent1', 'content', new Date('2023-01-01'), 'user1', 'channel1');
      const reply = new Message('reply1', 'content', new Date('2023-01-02'), 'user1', 'channel1', 'parent1');
      expect(() => assertThreadStructure('parent1', parent, reply)).not.toThrow();
    });
  });

  describe('assertUserPermission', () => {
    it('should throw if user ID is empty', () => {
      expect(() => assertUserPermission('', 'perm', true)).toThrow('User ID must be non-empty');
    });

    it('should throw if permission is empty', () => {
      expect(() => assertUserPermission('user1', '', true)).toThrow('Permission must be non-empty');
    });

    it('should throw if user lacks permission', () => {
      expect(() => assertUserPermission('user1', 'perm', false)).toThrow('User user1 does not have permission');
    });

    it('should not throw if valid', () => {
      expect(() => assertUserPermission('user1', 'perm', true)).not.toThrow();
    });
  });

  describe('assertChannelAccess', () => {
    it('should throw if user lacks channel access', () => {
      expect(() => assertChannelAccess('user1', 'channel1', false)).toThrow('User user1 does not have access to channel');
    });

    it('should not throw if user has access', () => {
      expect(() => assertChannelAccess('user1', 'channel1', true)).not.toThrow();
    });
  });

  describe('devAssert', () => {
    const originalEnv = process.env.NODE_ENV;

    afterEach(() => {
      process.env.NODE_ENV = originalEnv;
    });

    it('should throw when condition is false and not in production', () => {
      process.env.NODE_ENV = 'development';
      expect(() => devAssert(false, 'dev error')).toThrow('dev error');
    });

    it('should not throw when in production', () => {
      process.env.NODE_ENV = 'production';
      expect(() => devAssert(false, 'dev error')).not.toThrow();
    });
  });
});
