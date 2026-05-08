import { getThreadDepth, getThreadMessageCount, getDeepestMessage, flattenThread, buildThreadFromMessages, ThreadNode } from '../../utils/ThreadDepth';
import { Message } from '../../models/Message';
import { MessageService } from '../../services/MessageService';

describe('ThreadDepth Unit Tests', () => {
  let messageService: MessageService;
  let rootMsg: Message;
  let reply1: Message;
  let reply2: Message;
  let reply3: Message;

  beforeEach(() => {
    messageService = new MessageService();
    messageService.addValidUser('user1');
    messageService.addValidChannel('channel1');

    rootMsg = new Message('m1', 'Root', new Date(), 'user1', 'channel1');
    reply1 = new Message('m2', 'Reply 1', new Date(), 'user1', 'channel1', 'm1');
    reply2 = new Message('m3', 'Reply 2', new Date(), 'user1', 'channel1', 'm2');
    reply3 = new Message('m4', 'Reply 3', new Date(), 'user1', 'channel1', 'm1');

    messageService.addMessage(rootMsg);
    messageService.addMessage(reply1);
    messageService.addMessage(reply2);
    messageService.addMessage(reply3);
  });

  it('buildThreadFromMessages should construct a valid ThreadNode tree', () => {
    const thread = buildThreadFromMessages('m1', messageService);
    expect(thread).toBeDefined();
    expect(thread?.message.id).toBe('m1');
    expect(thread?.replies.length).toBe(2); // m2 and m4
  });

  it('getThreadDepth should correctly calculate recursive depth', () => {
    const thread = buildThreadFromMessages('m1', messageService)!;
    // Tree: m1 -> (m2 -> m3) AND (m4) => max depth is 2
    expect(getThreadDepth(thread)).toBe(2);
  });

  it('getThreadMessageCount should return total messages in tree', () => {
    const thread = buildThreadFromMessages('m1', messageService)!;
    expect(getThreadMessageCount(thread)).toBe(4);
  });

  it('getDeepestMessage should return the message furthest from root', () => {
    const thread = buildThreadFromMessages('m1', messageService)!;
    const deepest = getDeepestMessage(thread);
    expect(deepest.id).toBe('m3');
  });

  it('flattenThread should array-ify a ThreadNode tree', () => {
    const thread = buildThreadFromMessages('m1', messageService)!;
    const flat = flattenThread(thread);
    expect(flat.length).toBe(4);
    expect(flat.some(m => m.id === 'm1')).toBe(true);
    expect(flat.some(m => m.id === 'm2')).toBe(true);
    expect(flat.some(m => m.id === 'm3')).toBe(true);
    expect(flat.some(m => m.id === 'm4')).toBe(true);
  });
});
