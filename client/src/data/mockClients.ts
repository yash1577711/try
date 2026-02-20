export interface Client {
  id: string;
  firstName: string;
  lastName: string;
  avatar: string;
  email: string;
  phone: string;
  totalAppointments: number;
  totalSpending: number; // in dollars
  lastVisit: string; // ISO date string
  notes?: string;
  isPlatformUser: boolean;
}

export const MOCK_CLIENTS: Client[] = [
  {
    id: 'client-1',
    firstName: 'Sophie',
    lastName: 'Miller',
    avatar: 'https://i.pravatar.cc/150?img=1',
    email: 'sophie.m@example.com',
    phone: '555-0101',
    totalAppointments: 12, // Active Client
    totalSpending: 1450,
    lastVisit: new Date(new Date().setDate(new Date().getDate() - 30)).toISOString(), // Recent visit
    isPlatformUser: true,
  },
  {
    id: 'client-2',
    firstName: 'Ben',
    lastName: 'Carter',
    avatar: 'https://i.pravatar.cc/150?img=2',
    email: 'ben.c@example.com',
    phone: '555-0102',
    totalAppointments: 8, // Active Client
    totalSpending: 980,
    lastVisit: new Date(new Date().setDate(new Date().getDate() - 60)).toISOString(), // Recent visit
    isPlatformUser: true,
  },
  {
    id: 'client-3',
    firstName: 'Olivia',
    lastName: 'Garcia',
    avatar: 'https://i.pravatar.cc/150?img=3',
    email: 'olivia.g@example.com',
    phone: '555-0103',
    totalAppointments: 2, // Active, but needs attention
    totalSpending: 250,
    lastVisit: new Date(new Date().setDate(new Date().getDate() - 100)).toISOString(), // Needs Attention
    notes: 'Loves trying bold new colors.',
    isPlatformUser: true,
  },
  {
    id: 'client-6',
    firstName: 'Noah',
    lastName: 'Wilson',
    avatar: 'https://i.pravatar.cc/150?img=6',
    email: 'noah.w@example.com',
    phone: '555-0106',
    totalAppointments: 1, // Not "active" yet, but needs attention
    totalSpending: 85,
    lastVisit: new Date(new Date().setDate(new Date().getDate() - 120)).toISOString(), // Needs Attention
    isPlatformUser: true,
  },
    {
    id: 'client-4',
    firstName: 'Liam',
    lastName: 'Rodriguez',
    avatar: 'https://i.pravatar.cc/150?img=4',
    email: 'liam.r@example.com',
    phone: '555-0104',
    totalAppointments: 0,
    totalSpending: 0,
    lastVisit: new Date().toISOString(),
    notes: 'Potential new client, interested in braids.',
    isPlatformUser: false,
  },
  {
    id: 'client-5',
    firstName: 'Emma',
    lastName: 'Chen',
    avatar: 'https://i.pravatar.cc/150?img=5',
    email: 'emma.c@example.com',
    phone: '555-0105',
    totalAppointments: 0,
    totalSpending: 0,
    lastVisit: new Date().toISOString(),
    isPlatformUser: false,
  },
];