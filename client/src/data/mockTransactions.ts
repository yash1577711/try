export interface Transaction {
  id: string;
  client: {
    name: string;
    avatar: string;
  };
  service: string;
  date: string; // ISO date string
  amount: number;
  status: 'Paid' | 'Pending' | 'Failed';
}

const generateHistoricalDate = (daysAgo: number): string => {
  const date = new Date();
  date.setDate(date.getDate() - daysAgo);
  return date.toISOString();
};

export const MOCK_TRANSACTIONS: Transaction[] = [
  // Recent
  { id: 'txn-1', client: { name: 'Sophie Miller', avatar: 'https://i.pravatar.cc/150?img=1' }, service: 'Creative Color & Cut', date: generateHistoricalDate(1), amount: 250.00, status: 'Paid' },
  { id: 'txn-2', client: { name: 'Ben Carter', avatar: 'https://i.pravatar.cc/150?img=2' }, service: 'Men\'s Haircut', date: generateHistoricalDate(2), amount: 65.50, status: 'Paid' },
  { id: 'txn-3', client: { name: 'Olivia Garcia', avatar: 'https://i.pravatar.cc/150?img=3' }, service: 'Balayage', date: generateHistoricalDate(3), amount: 180.00, status: 'Pending' },
  { id: 'txn-4', client: { name: 'Liam Rodriguez', avatar: 'https://i.pravatar.cc/150?img=4' }, service: 'Bridal Updo Trial', date: generateHistoricalDate(5), amount: 125.00, status: 'Paid' },
  { id: 'txn-5', client: { name: 'Emma Chen', avatar: 'https://i.pravatar.cc/150?img=5' }, service: 'Full Weave Install', date: generateHistoricalDate(7), amount: 350.00, status: 'Paid' },
  { id: 'txn-6', client: { name: 'Noah Wilson', avatar: 'https://i.pravatar.cc/150?img=6' }, service: 'Keratin Treatment', date: generateHistoricalDate(8), amount: 275.00, status: 'Failed' },
  { id: 'txn-7', client: { name: 'Ava Martinez', avatar: 'https://i.pravatar.cc/150?img=7' }, service: 'Box Braids', date: generateHistoricalDate(10), amount: 190.00, status: 'Pending' },
  
  // Last Month
  { id: 'txn-8', client: { name: 'Isabella Taylor', avatar: 'https://i.pravatar.cc/150?img=8' }, service: 'Gel Manicure', date: generateHistoricalDate(35), amount: 55.00, status: 'Paid' },
  { id: 'txn-9', client: { name: 'James Brown', avatar: 'https://i.pravatar.cc/150?img=9' }, service: 'Beard Trim', date: generateHistoricalDate(40), amount: 30.00, status: 'Paid' },
  { id: 'txn-10', client: { name: 'Charlotte Davis', avatar: 'https://i.pravatar.cc/150?img=10' }, service: 'Lash Extensions', date: generateHistoricalDate(42), amount: 120.00, status: 'Paid' },

  // Older
  { id: 'txn-11', client: { name: 'Sophie Miller', avatar: 'https://i.pravatar.cc/150?img=1' }, service: 'Root Touch-up', date: generateHistoricalDate(95), amount: 90.00, status: 'Paid' },
  { id: 'txn-12', client: { name: 'Ben Carter', avatar: 'https://i.pravatar.cc/150?img=2' }, service: 'Men\'s Haircut', date: generateHistoricalDate(100), amount: 65.50, status: 'Paid' },
  { id: 'txn-13', client: { name: 'Lucas Johnson', avatar: 'https://i.pravatar.cc/150?img=11' }, service: 'Deep Conditioning Treatment', date: generateHistoricalDate(150), amount: 75.00, status: 'Paid' },
  { id: 'txn-14', client: { name: 'Mia Smith', avatar: 'https://i.pravatar.cc/150?img=12' }, service: 'Full Makeup Application', date: generateHistoricalDate(200), amount: 110.00, status: 'Paid' },
  
  // From Last Year
  { id: 'txn-15', client: { name: 'Olivia Garcia', avatar: 'https://i.pravatar.cc/150?img=3' }, service: 'Highlights', date: generateHistoricalDate(400), amount: 220.00, status: 'Paid' },
  { id: 'txn-16', client: { name: 'Emma Chen', avatar: 'https://i.pravatar.cc/150?img=5' }, service: 'Weave Maintenance', date: generateHistoricalDate(420), amount: 100.00, status: 'Paid' },
];
