import type { ChatPreview } from '@/features/chat/types';

export const CURRENT_CHATS: ChatPreview[] = [
  { id: 'c1', groupName: 'Business & Volunteering Crew', lastMessage: 'Marcus T.: Welcome 🎉 Excited to meet everyone!', time: '9:18 AM', unread: 2, color: '#C1001F' },
];

export const PREVIOUS_CHATS: ChatPreview[] = [
  { id: 'p1', groupName: 'Weekend Hikers', lastMessage: 'Sam R.: That trail was unreal, same time next month?', time: 'Yesterday', color: '#2F7D45' },
  { id: 'p2', groupName: 'CS Study Squad', lastMessage: 'Priya N.: Good luck on the final everyone!', time: 'Tuesday', color: '#4F5D1F' },
  { id: 'p3', groupName: 'Intramural Soccer', lastMessage: 'You: See you all at the field 7pm', time: 'Nov 12', color: '#7A1F33' },
  { id: 'p4', groupName: 'Photography Club', lastMessage: 'Grace O.: Sharing the album in a sec 📸', time: 'Oct 28', color: '#A8325A' },
];