import { MessageService } from '../../services/MessageService';
import { Message } from '../../models/Message';
import { SearchService } from '../../search/SearchService';
import { AccessControl } from '../../auth/AccessControl';

describe('MessageService Unit Tests', () => {
  let messageService: MessageService;

  beforeEach(() => {
    messageService = new MessageService();
    messageService.addValidUser('user1');
    messageService.addValidChannel('channel1');
  });

  // 3.1 TEST CASES 1 - 10 (BASIC JUNIT) - Fully Deep Partition & Boundary Testing
  describe('3.1 TEST CASES 1 - 10 (BASIC JUNIT)', () => {
    // Partition 1: Content length (Boundary Value Analysis)
    it('TEST CASE 1: should fail when message content is exactly 0 characters (Empty)', () => {
      expect(() => {
        new Message('msg1', '', new Date(), 'user1', 'channel1');
      }).toThrow('Message content must be non-empty');
    });

    it('TEST CASE 2: should succeed when message content is exactly 1 character (Short Boundary)', () => {
      const msg = new Message('msg2', 'A', new Date(), 'user1', 'channel1');
      messageService.addMessage(msg);
      expect(messageService.getMessage('msg2')).toBeDefined();
    });

    it('TEST CASE 3: should succeed when message content is exactly 10000 characters (Long Boundary)', () => {
      const longContent = 'x'.repeat(10000);
      const msg = new Message('msg3', longContent, new Date(), 'user1', 'channel1');
      messageService.addMessage(msg);
      expect(messageService.getMessage('msg3')).toBeDefined();
    });

    it('TEST CASE 4: should fail when message content is exactly 10001 characters (Exceeds Max Boundary)', () => {
      const tooLongContent = 'x'.repeat(10001);
      const msg = new Message('msg4', 'temp', new Date(), 'user1', 'channel1');
      // Override using casting for testing the service partition logic as constructor allows it
      Object.defineProperty(msg, '_content', { value: tooLongContent });
      expect(() => {
        messageService.addMessage(msg);
      }).toThrow('Message content exceeds maximum length');
    });

    // Partition 2: User validity
    it('TEST CASE 5: should fail when user ID is non-existent in the system', () => {
      const msg = new Message('msg5', 'Hello', new Date(), 'user999', 'channel1');
      expect(() => {
        messageService.addMessage(msg);
      }).toThrow('Invalid user ID: user999');
    });

    // Partition 3: Channel validity
    it('TEST CASE 6: should fail when channel ID is non-existent in the system', () => {
      const msg = new Message('msg6', 'Hello', new Date(), 'user1', 'channel999');
      expect(() => {
        messageService.addMessage(msg);
      }).toThrow('Invalid channel ID: channel999');
    });

    // Partition 4: Thread relationship
    it('TEST CASE 7: should succeed with a valid thread reply to an existing parent message', () => {
      const parent = new Message('msg7_parent', 'Question?', new Date(), 'user1', 'channel1');
      messageService.addMessage(parent);
      
      const reply = new Message('msg7_reply', 'Answer', new Date(), 'user1', 'channel1', 'msg7_parent');
      messageService.addMessage(reply);
      
      const thread = messageService.buildThread('msg7_parent');
      expect(thread?.replies.length).toBe(1);
      expect(thread?.replies[0].message.id).toBe('msg7_reply');
    });

    it('TEST CASE 8: should fail when thread ID references a non-existent message', () => {
      const msg = new Message('msg8', 'Reply', new Date(), 'user1', 'channel1', 'nonexistent_parent');
      expect(() => {
        messageService.addMessage(msg);
      }).toThrow('Parent message not found for thread ID: nonexistent_parent');
    });

    // Partition 5: Embedding dimensionality
    it('TEST CASE 9: should succeed when embedding is exactly 1536 dimensions (Valid)', () => {
      const validEmbedding = new Array(1536).fill(0.1);
      const msg = new Message('msg9', 'Hello', new Date(), 'user1', 'channel1', null, validEmbedding);
      messageService.addMessage(msg);
      expect(messageService.getMessage('msg9')?.embedding?.length).toBe(1536);
    });

    it('TEST CASE 10: should fail when embedding is not exactly 1536 dimensions (Invalid)', () => {
      expect(() => {
        new Message('msg10', 'Hello', new Date(), 'user1', 'channel1', null, [1, 2, 3]); // Only 3 dimensions
      }).toThrow('Embedding must be exactly 1536 dimensions');
    });
  });

  // 3.2 TEST CASE 11 - 12 (STUB TESTING)
  describe('3.2 TEST CASE 11 - 12 (STUB TESTING)', () => {
    let accessControlStub: Partial<AccessControl>;
    
    beforeEach(() => {
      accessControlStub = {
        requirePermission: jest.fn(),
        canReadChannel: jest.fn()
      };
      messageService.setAccessControl(accessControlStub as AccessControl);
    });

    it('TEST CASE 11: should handle AccessControl stub denying permission', () => {
      // Stub throwing an error when requiring permission
      (accessControlStub.requirePermission as jest.Mock).mockImplementation(() => {
        throw new Error("Access denied: User user2 does not have permission 'message:write'");
      });
      
      const msg = new Message('stub1', 'Hello', new Date(), 'user1', 'channel1');
      expect(() => {
        messageService.addMessageWithPermission('user2', msg);
      }).toThrow("Access denied: User user2 does not have permission 'message:write'");
    });

    it('TEST CASE 12: should handle AccessControl stub denying channel access', () => {
      // Stub requiring permission succeeds, but canReadChannel returns false
      (accessControlStub.requirePermission as jest.Mock).mockImplementation(() => {});
      (accessControlStub.canReadChannel as jest.Mock).mockReturnValue(false);
      
      const msg = new Message('stub2', 'Hello', new Date(), 'user1', 'channel1');
      expect(() => {
        messageService.addMessageWithPermission('user1', msg);
      }).toThrow('User user1 does not have access to channel channel1');
    });
  });

  // 3.3 TEST CASE 13 - 15 (MOCK TESTING)
  describe('3.3 TEST CASE 13 - 15 (MOCK TESTING)', () => {
    let searchServiceMock: SearchService;
    let accessControlMock: AccessControl;

    beforeEach(() => {
      searchServiceMock = new SearchService();
      searchServiceMock.addMessage = jest.fn(); // Mocking the addMessage behavior
      messageService.setSearchService(searchServiceMock);
      
      accessControlMock = new AccessControl();
      accessControlMock.requirePermission = jest.fn();
      accessControlMock.canReadChannel = jest.fn().mockReturnValue(true);
      messageService.setAccessControl(accessControlMock);
    });

    it('TEST CASE 13: should verify SearchService.addMessage is called exactly once when adding valid message', () => {
      const msg = new Message('mock1', 'Hello', new Date(), 'user1', 'channel1');
      messageService.addMessage(msg);
      
      expect(searchServiceMock.addMessage).toHaveBeenCalledTimes(1);
      expect(searchServiceMock.addMessage).toHaveBeenCalledWith(msg);
    });

    it('TEST CASE 14: should verify SearchService.addMessage is NOT called when adding invalid message', () => {
      const msg = new Message('mock2', 'Hello', new Date(), 'user999', 'channel1'); // Invalid user
      
      try {
        messageService.addMessage(msg);
      } catch (e) {
        // Expected to throw
      }
      
      expect(searchServiceMock.addMessage).not.toHaveBeenCalled();
    });

    it('TEST CASE 15: should verify AccessControl methods are called with correct parameters', () => {
      const msg = new Message('mock3', 'Hello', new Date(), 'user1', 'channel1');
      messageService.addMessageWithPermission('user1', msg);
      
      expect(accessControlMock.requirePermission).toHaveBeenCalledTimes(1);
      expect(accessControlMock.requirePermission).toHaveBeenCalledWith('user1', 'message:write');
      
      expect(accessControlMock.canReadChannel).toHaveBeenCalledTimes(1);
      expect(accessControlMock.canReadChannel).toHaveBeenCalledWith('user1');
    });
  });
});
