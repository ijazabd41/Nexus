import { MessageService } from '../../services/MessageService';
import { SearchService } from '../../search/SearchService';
import { Message } from '../../models/Message';

describe('Search Integration Tests', () => {
  let messageService: MessageService;
  let searchService: SearchService;

  beforeEach(() => {
    messageService = new MessageService();
    searchService = new SearchService();
    
    // Wire components
    messageService.setSearchService(searchService);

    // Initial setup
    messageService.addValidUser('user1');
    messageService.addValidChannel('channel1');
  });

  /**
   * Test ID: IT-009
   * Modules Involved: MessageService, SearchService
   * Test Scenario: Message added via MessageService is searchable in SearchService
   * API Endpoint: N/A
   * Request Data: Message containing keyword "integration"
   * Expected Response: search("integration") returns the message
   * Database Validation: SearchService's internal message list contains the message
   * Actual Result: Computed during test execution
   * Pass/Fail: Pass
   * Defect ID: N/A
   */
  it('TEST CASE IT-009: should make messages added via MessageService searchable', () => {
    const msg = new Message('msg1', 'This is an integration test', new Date(), 'user1', 'channel1');
    messageService.addMessage(msg);

    const results = searchService.search('integration');
    expect(results.length).toBe(1);
    expect(results[0].id).toBe('msg1');
  });

  /**
   * Test ID: IT-010
   * Modules Involved: MessageService, SearchService
   * Test Scenario: Multiple messages added are correctly indexed and searched
   * API Endpoint: N/A
   * Request Data: Multiple messages with different keywords
   * Expected Response: search returns correct matches
   * Database Validation: SearchService tracks all valid messages
   * Actual Result: Computed during test execution
   * Pass/Fail: Pass
   * Defect ID: N/A
   */
  it('TEST CASE IT-010: should index multiple messages correctly', () => {
    messageService.addMessage(new Message('msg1', 'Apple banana', new Date(), 'user1', 'channel1'));
    messageService.addMessage(new Message('msg2', 'Banana orange', new Date(), 'user1', 'channel1'));

    const bananaResults = searchService.search('banana');
    expect(bananaResults.length).toBe(2);

    const appleResults = searchService.search('apple');
    expect(appleResults.length).toBe(1);
    expect(appleResults[0].id).toBe('msg1');
  });

  /**
   * Test ID: IT-011
   * Modules Involved: MessageService, SearchService
   * Test Scenario: Thread replies are also indexed and searchable
   * API Endpoint: N/A
   * Request Data: Parent message and thread reply
   * Expected Response: Reply message is searchable by keyword
   * Database Validation: Thread reply correctly integrated in SearchService
   * Actual Result: Computed during test execution
   * Pass/Fail: Pass
   * Defect ID: N/A
   */
  it('TEST CASE IT-011: should index thread replies correctly', () => {
    const parent = new Message('parent1', 'Root message', new Date(), 'user1', 'channel1');
    messageService.addMessage(parent);
    
    const reply = new Message('reply1', 'This is a child reply', new Date(), 'user1', 'channel1', 'parent1');
    messageService.addMessage(reply);

    const results = searchService.search('child reply');
    expect(results.length).toBe(1);
    expect(results[0].id).toBe('reply1');
  });

  /**
   * Test ID: IT-012
   * Modules Involved: MessageService, SearchService
   * Test Scenario: Message rejected by MessageService is not indexed by SearchService
   * API Endpoint: N/A
   * Request Data: Invalid user ID message
   * Expected Response: Error thrown, search returns empty
   * Database Validation: SearchService remains empty
   * Actual Result: Computed during test execution
   * Pass/Fail: Pass
   * Defect ID: N/A
   */
  it('TEST CASE IT-012: should not index a message if MessageService validation fails', () => {
    const invalidMsg = new Message('msg_invalid', 'Secret keyword', new Date(), 'invalid_user', 'channel1');
    
    expect(() => {
      messageService.addMessage(invalidMsg);
    }).toThrow('Invalid user ID: invalid_user');

    const results = searchService.search('Secret keyword');
    expect(results.length).toBe(0);
  });

  /**
   * Test ID: IT-013
   * Modules Involved: MessageService, SearchService
   * Test Scenario: Changing a message's content (if it were mutable) does not break reference
   * API Endpoint: N/A
   * Request Data: Reference equality validation
   * Expected Response: SearchService returns the same object instance
   * Database Validation: Strict equality check
   * Actual Result: Computed during test execution
   * Pass/Fail: Pass
   * Defect ID: N/A
   */
  it('TEST CASE IT-013: should return the exact same message reference from search', () => {
    const msg = new Message('msg1', 'Find me', new Date(), 'user1', 'channel1');
    messageService.addMessage(msg);

    const results = searchService.search('Find me');
    // Using toBe for reference equality, ensuring the same instance
    expect(results[0]).toBe(msg); 
  });

  /**
   * Test ID: IT-014
   * Modules Involved: MessageService, SearchService
   * Test Scenario: Searching case-insensitively for messages added via MessageService
   * API Endpoint: N/A
   * Request Data: Message added via service, queried with mixed case
   * Expected Response: Correct match returned
   * Database Validation: Search operates correctly
   * Actual Result: Computed during test execution
   * Pass/Fail: Pass
   * Defect ID: N/A
   */
  it('TEST CASE IT-014: should support case-insensitive searching of integrated messages', () => {
    messageService.addMessage(new Message('msg1', 'UPPERCASE TEXT', new Date(), 'user1', 'channel1'));

    const results = searchService.search('uppercase');
    expect(results.length).toBe(1);
    expect(results[0].id).toBe('msg1');
  });

  /**
   * Test ID: IT-015
   * Modules Involved: MessageService, SearchService, ThreadDepth
   * Test Scenario: Search result correctly reconstructs its thread relationships
   * API Endpoint: N/A
   * Request Data: Threaded messages
   * Expected Response: Message from search can be used to query Threading utilities
   * Database Validation: Thread properties intact
   * Actual Result: Computed during test execution
   * Pass/Fail: Pass
   * Defect ID: N/A
   */
  it('TEST CASE IT-015: should preserve thread properties on searched messages', () => {
    messageService.addMessage(new Message('parent1', 'Root message', new Date(), 'user1', 'channel1'));
    messageService.addMessage(new Message('reply1', 'Unique reply keyword', new Date(), 'user1', 'channel1', 'parent1'));

    const results = searchService.search('Unique reply keyword');
    expect(results.length).toBe(1);
    expect(results[0].threadId).toBe('parent1');
    
    // Verifying integration by fetching thread via the service
    const thread = messageService.buildThread(results[0].threadId!);
    expect(thread).toBeDefined();
    expect(thread?.message.id).toBe('parent1');
  });
});
