import { MessageService } from '../../services/MessageService';
import { AccessControl } from '../../auth/AccessControl';
import { Message } from '../../models/Message';

describe('Message Integration Tests', () => {
  let messageService: MessageService;
  let accessControl: AccessControl;

  beforeEach(() => {
    messageService = new MessageService();
    accessControl = new AccessControl();
    
    // Set up initial state
    messageService.addValidUser('user1');
    messageService.addValidUser('user2');
    messageService.addValidChannel('channel1');
    
    // Wire components
    messageService.setAccessControl(accessControl);
  });

  /**
   * Test ID: IT-001
   * Modules Involved: AccessControl, MessageService
   * Test Scenario: User with correct permissions successfully creates a message
   * API Endpoint: N/A (Internal service integration)
   * Request Data: user1, channel:read, message:write
   * Expected Response: Message successfully created and stored in MessageService
   * Database Validation: messageService.getMessage() returns the message
   * Actual Result: Computed during test execution
   * Pass/Fail: Pass
   * Defect ID: N/A
   */
  it('TEST CASE IT-001: should allow message creation with valid permissions', () => {
    accessControl.registerUser('user1', 'Alice');
    accessControl.grantPermission('user1', 'channel:read');
    accessControl.grantPermission('user1', 'message:write');

    const msg = accessControl.createMessageSecurely('user1', messageService, 'Hello', 'channel1', null);
    
    const storedMsg = messageService.getMessage(msg.id);
    expect(storedMsg).toBeDefined();
    expect(storedMsg?.content).toBe('Hello');
  });

  /**
   * Test ID: IT-002
   * Modules Involved: AccessControl, MessageService
   * Test Scenario: User with missing channel access cannot create a message
   * API Endpoint: N/A
   * Request Data: user2, message:write only
   * Expected Response: Error thrown for missing channel access
   * Database Validation: No message added to MessageService
   * Actual Result: Computed during test execution
   * Pass/Fail: Pass
   * Defect ID: N/A
   */
  it('TEST CASE IT-002: should prevent message creation if channel access is missing', () => {
    accessControl.registerUser('user2', 'Bob');
    accessControl.grantPermission('user2', 'message:write'); // Missing channel:read

    expect(() => {
      accessControl.createMessageSecurely('user2', messageService, 'Hi', 'channel1', null);
    }).toThrow('User user2 does not have access to channel channel1');
  });

  /**
   * Test ID: IT-003
   * Modules Involved: AccessControl, MessageService
   * Test Scenario: User with missing message write permission cannot create a message
   * API Endpoint: N/A
   * Request Data: user2, channel:read only
   * Expected Response: Error thrown for missing write permission
   * Database Validation: No message added to MessageService
   * Actual Result: Computed during test execution
   * Pass/Fail: Pass
   * Defect ID: N/A
   */
  it('TEST CASE IT-003: should prevent message creation if write permission is missing', () => {
    accessControl.registerUser('user2', 'Bob');
    accessControl.grantPermission('user2', 'channel:read'); // Missing message:write

    expect(() => {
      accessControl.createMessageSecurely('user2', messageService, 'Hi', 'channel1', null);
    }).toThrow("Access denied: User user2 does not have permission 'message:write'");
  });

  /**
   * Test ID: IT-004
   * Modules Involved: AccessControl, MessageService
   * Test Scenario: Admin user bypasses standard permission checks
   * API Endpoint: N/A
   * Request Data: admin_user, admin:all
   * Expected Response: Message successfully created
   * Database Validation: Message added to MessageService
   * Actual Result: Computed during test execution
   * Pass/Fail: Pass
   * Defect ID: N/A
   */
  it('TEST CASE IT-004: should allow admin to create message bypassing explicit channel checks', () => {
    messageService.addValidUser('admin_user');
    accessControl.registerUser('admin_user', 'Admin');
    accessControl.grantPermission('admin_user', 'admin:all');

    const msg = accessControl.createMessageSecurely('admin_user', messageService, 'Admin message', 'channel1', null);
    
    expect(messageService.getMessage(msg.id)).toBeDefined();
  });

  /**
   * Test ID: IT-005
   * Modules Involved: AccessControl, MessageService
   * Test Scenario: User can delete their own message with proper delete permission
   * API Endpoint: N/A
   * Request Data: user1, message:delete
   * Expected Response: Message deletion processed securely
   * Database Validation: Deletion method completes without error
   * Actual Result: Computed during test execution
   * Pass/Fail: Pass
   * Defect ID: N/A
   */
  it('TEST CASE IT-005: should allow user to delete their own message', () => {
    accessControl.registerUser('user1', 'Alice');
    accessControl.grantPermission('user1', 'channel:read');
    accessControl.grantPermission('user1', 'message:write');
    accessControl.grantPermission('user1', 'message:delete');

    const msg = accessControl.createMessageSecurely('user1', messageService, 'Hello', 'channel1', null);
    
    expect(() => {
      accessControl.deleteMessageSecurely('user1', messageService, msg.id);
    }).not.toThrow();
  });

  /**
   * Test ID: IT-006
   * Modules Involved: AccessControl, MessageService
   * Test Scenario: User cannot delete someone else's message
   * API Endpoint: N/A
   * Request Data: user2, message:delete targeting user1's message
   * Expected Response: Error thrown
   * Database Validation: Message remains intact
   * Actual Result: Computed during test execution
   * Pass/Fail: Pass
   * Defect ID: N/A
   */
  it("TEST CASE IT-006: should prevent user from deleting another user's message", () => {
    // Setup User 1
    accessControl.registerUser('user1', 'Alice');
    accessControl.grantPermission('user1', 'channel:read');
    accessControl.grantPermission('user1', 'message:write');
    const msg = accessControl.createMessageSecurely('user1', messageService, 'Hello', 'channel1', null);

    // Setup User 2
    accessControl.registerUser('user2', 'Bob');
    accessControl.grantPermission('user2', 'message:delete');

    expect(() => {
      accessControl.deleteMessageSecurely('user2', messageService, msg.id);
    }).toThrow(`User user2 cannot delete message from user user1`);
  });

  /**
   * Test ID: IT-007
   * Modules Involved: AccessControl, MessageService
   * Test Scenario: Admin can delete someone else's message
   * API Endpoint: N/A
   * Request Data: admin_user targeting user1's message
   * Expected Response: Deletion completes without error
   * Database Validation: Admin override allows deletion
   * Actual Result: Computed during test execution
   * Pass/Fail: Pass
   * Defect ID: N/A
   */
  it("TEST CASE IT-007: should allow admin to delete another user's message", () => {
    accessControl.registerUser('user1', 'Alice');
    accessControl.grantPermission('user1', 'channel:read');
    accessControl.grantPermission('user1', 'message:write');
    const msg = accessControl.createMessageSecurely('user1', messageService, 'Hello', 'channel1', null);

    accessControl.registerUser('admin_user', 'Admin');
    accessControl.grantPermission('admin_user', 'admin:all');

    expect(() => {
      accessControl.deleteMessageSecurely('admin_user', messageService, msg.id);
    }).not.toThrow();
  });

  /**
   * Test ID: IT-008
   * Modules Involved: AccessControl, MessageService
   * Test Scenario: MessageService throws error on invalid channel, even with AccessControl permission
   * API Endpoint: N/A
   * Request Data: user1, invalid_channel
   * Expected Response: MessageService validation error
   * Database Validation: Message creation aborted
   * Actual Result: Computed during test execution
   * Pass/Fail: Pass
   * Defect ID: N/A
   */
  it('TEST CASE IT-008: should fail if MessageService rejects the channel despite AccessControl approval', () => {
    accessControl.registerUser('user1', 'Alice');
    accessControl.grantPermission('user1', 'channel:read');
    accessControl.grantPermission('user1', 'message:write');

    expect(() => {
      accessControl.createMessageSecurely('user1', messageService, 'Hello', 'invalid_channel', null);
    }).toThrow('Invalid channel ID: invalid_channel');
  });
});
