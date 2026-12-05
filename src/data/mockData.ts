import type { AdminUser, ChatHistoryItem, StudentUser } from '../types';

export const mockAdmins: AdminUser[] = [
  {
    id: 'adm-1',
    firstName: 'Ayesha',
    lastName: 'Khan',
    email: 'ayesha.khan@gradiant.app',
    createdAt: '2026-11-12T09:30:00Z',
  },
  {
    id: 'adm-2',
    firstName: 'Bilal',
    lastName: 'Ahmed',
    email: 'bilal.ahmed@gradiant.app',
    createdAt: '2026-11-18T14:15:00Z',
  },
  {
    id: 'adm-3',
    firstName: 'Sara',
    lastName: 'Malik',
    email: 'sara.malik@gradiant.app',
    createdAt: '2026-11-25T11:00:00Z',
  },
  {
    id: 'adm-4',
    firstName: 'Usman',
    lastName: 'Tariq',
    email: 'usman.tariq@gradiant.app',
    createdAt: '2026-12-01T16:45:00Z',
  },
];

export const mockUsers: StudentUser[] = [
  {
    id: 'usr-1',
    firstName: 'Zainab',
    lastName: 'Raza',
    username: 'zainab_r',
    email: 'zainab.raza@student.edu',
    createdAt: '2026-12-05T18:20:00Z',
  },
  {
    id: 'usr-2',
    firstName: 'Hamza',
    lastName: 'Siddiqui',
    username: 'hamza_s',
    email: 'hamza.siddiqui@student.edu',
    createdAt: '2026-12-05T15:10:00Z',
  },
  {
    id: 'usr-3',
    firstName: 'Fatima',
    lastName: 'Noor',
    username: 'fatima_n',
    email: 'fatima.noor@student.edu',
    createdAt: '2026-12-04T20:05:00Z',
  },
  {
    id: 'usr-4',
    firstName: 'Ali',
    lastName: 'Hassan',
    username: 'ali_h',
    email: 'ali.hassan@student.edu',
    createdAt: '2026-12-04T12:40:00Z',
  },
  {
    id: 'usr-5',
    firstName: 'Hira',
    lastName: 'Javed',
    username: 'hira_j',
    email: 'hira.javed@student.edu',
    createdAt: '2026-12-03T09:15:00Z',
  },
  {
    id: 'usr-6',
    firstName: 'Saad',
    lastName: 'Farooq',
    username: 'saad_f',
    email: 'saad.farooq@student.edu',
    createdAt: '2026-12-02T11:50:00Z',
  },
];

export const mockHistory: ChatHistoryItem[] = [
  {
    id: 'hist-1',
    username: 'zainab_r',
    mode: 'quiz',
    marks: '9/10',
    query: 'Explain Newton’s Second Law with a real-world numerical example.',
    answer:
      'Newton’s Second Law states that F = m * a. If a 5 kg object accelerates at 3 m/s², the net force is 15 N.',
    createdAt: '2026-12-05T19:10:00Z',
  },
  {
    id: 'hist-2',
    username: 'hamza_s',
    mode: 'chat',
    marks: null,
    query: 'What is the difference between Stack and Queue in Data Structures?',
    answer:
      'A Stack follows LIFO (Last In, First Out) while a Queue follows FIFO (First In, First Out).',
    createdAt: '2026-12-05T17:45:00Z',
  },
  {
    id: 'hist-3',
    username: 'fatima_n',
    mode: 'quiz',
    marks: '8/10',
    query: 'Generate 5 MCQs on Organic Chemistry Hydrocarbons.',
    answer:
      '1. Which alkane is the simplest? Methane (CH4)...',
    createdAt: '2026-12-05T14:20:00Z',
  },
  {
    id: 'hist-4',
    username: 'ali_h',
    mode: 'chat',
    marks: null,
    query: 'How does photosynthesis convert light energy into chemical energy?',
    answer:
      'During the light-dependent reactions in the thylakoid membranes, chlorophyll absorbs photons to produce ATP and NADPH.',
    createdAt: '2026-12-04T21:00:00Z',
  },
  {
    id: 'hist-5',
    username: 'hira_j',
    mode: 'quiz',
    marks: '10/10',
    query: 'Summarize the key causes of World War I for exam revision.',
    answer:
      'Key causes include Militarism, Alliances, Imperialism, and Nationalism (MAIN), triggered by the assassination of Archduke Franz Ferdinand.',
    createdAt: '2026-12-04T16:30:00Z',
  },
];

export const mockWeeklyActivity = [
  { day: 'Mon', chats: 42, users: 12 },
  { day: 'Tue', chats: 58, users: 19 },
  { day: 'Wed', chats: 51, users: 15 },
  { day: 'Thu', chats: 74, users: 24 },
  { day: 'Fri', chats: 89, users: 28 },
  { day: 'Sat', chats: 63, users: 21 },
  { day: 'Sun', chats: 95, users: 31 },
];
