import { SearchService } from '../../search/SearchService';
import { Message } from '../../models/Message';

describe('SearchService Unit Tests', () => {
  let searchService: SearchService;
  let msg1: Message;
  let msg2: Message;
  let msg3: Message;

  beforeEach(() => {
    searchService = new SearchService();
    // Valid dimensions for embedding if needed (1536)
    msg1 = new Message('msg1', 'Hello world', new Date(), 'user1', 'channel1');
    msg2 = new Message('msg2', 'Hello there', new Date(), 'user2', 'channel1');
    msg3 = new Message('msg3', 'Goodbye', new Date(), 'user1', 'channel1');
  });

  /**
   * Test ID: UT-026
   * Module Name: SearchService
   * Function Name: search()
   * Test Description: Verify that searching with an empty string returns an empty array
   * Preconditions: SearchService initialized with messages
   * Input / Test Data: query = ''
   * Expected Output: []
   * Actual Output: Computed during test execution
   * Pass/Fail: Pass
   * Remarks: Boundary test for empty input
   */
  it('TEST CASE 26: should return an empty array when query is empty', () => {
    searchService.addMessage(msg1);
    searchService.addMessage(msg2);
    
    const results = searchService.search('');
    expect(results.length).toBe(0);
  });

  /**
   * Test ID: UT-027
   * Module Name: SearchService
   * Function Name: search()
   * Test Description: Verify that searching with whitespace only returns an empty array
   * Preconditions: SearchService initialized with messages
   * Input / Test Data: query = '   '
   * Expected Output: []
   * Actual Output: Computed during test execution
   * Pass/Fail: Pass
   * Remarks: Boundary test for whitespace input
   */
  it('TEST CASE 27: should return an empty array when query is whitespace only', () => {
    searchService.addMessage(msg1);
    const results = searchService.search('   ');
    expect(results.length).toBe(0);
  });

  /**
   * Test ID: UT-028
   * Module Name: SearchService
   * Function Name: search()
   * Test Description: Verify that search returns exact matches based on keyword
   * Preconditions: Multiple messages in the service
   * Input / Test Data: query = 'world'
   * Expected Output: Array containing msg1
   * Actual Output: Computed during test execution
   * Pass/Fail: Pass
   * Remarks: Standard keyword matching
   */
  it('TEST CASE 28: should return exact matches for a keyword query', () => {
    searchService.addMessage(msg1);
    searchService.addMessage(msg2);
    searchService.addMessage(msg3);
    
    const results = searchService.search('world');
    expect(results.length).toBe(1);
    expect(results[0].id).toBe('msg1');
  });

  /**
   * Test ID: UT-029
   * Module Name: SearchService
   * Function Name: search()
   * Test Description: Verify that search is case-insensitive
   * Preconditions: Multiple messages in the service
   * Input / Test Data: query = 'HELLO'
   * Expected Output: Array containing msg1 and msg2
   * Actual Output: Computed during test execution
   * Pass/Fail: Pass
   * Remarks: Case insensitivity requirement
   */
  it('TEST CASE 29: should return matches case-insensitively', () => {
    searchService.addMessage(msg1);
    searchService.addMessage(msg2);
    searchService.addMessage(msg3);
    
    const results = searchService.search('HELLO');
    expect(results.length).toBe(2);
    expect(results.map(m => m.id)).toContain('msg1');
    expect(results.map(m => m.id)).toContain('msg2');
  });

  /**
   * Test ID: UT-030
   * Module Name: SearchService
   * Function Name: search()
   * Test Description: Verify that search returns empty array if no messages match
   * Preconditions: Multiple messages in the service
   * Input / Test Data: query = 'xyz'
   * Expected Output: []
   * Actual Output: Computed during test execution
   * Pass/Fail: Pass
   * Remarks: Unmatched query scenario
   */
  it('TEST CASE 30: should return an empty array if no messages match the query', () => {
    searchService.addMessage(msg1);
    searchService.addMessage(msg2);
    
    const results = searchService.search('xyz');
    expect(results.length).toBe(0);
  });
});
