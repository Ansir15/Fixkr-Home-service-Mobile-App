import AsyncStorage from '@react-native-async-storage/async-storage';
import { generateId } from '../utils/helpers';
import Strings from '../constants/Strings';

const DB_KEY = '@servicely_mock_database';

// Default categories
export const CATEGORIES = [
  { id: 'cleaning', name: 'Cleaning', icon: 'cleaning', color: '#3B82F6', banner: 'https://images.unsplash.com/photo-1581578731548-c64695cc6952?q=80&w=400' },
  { id: 'plumbing', name: 'Plumbing', icon: 'plumbing', color: '#0D9488', banner: 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?q=80&w=400' },
  { id: 'electrical', name: 'Electrical', icon: 'electrical', color: '#F59E0B', banner: 'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?q=80&w=400' },
  { id: 'repair', name: 'Appliance Repair', icon: 'repair', color: '#EF4444', banner: 'https://images.unsplash.com/photo-1581092921461-eab62e97a780?q=80&w=400' },
  { id: 'beauty', name: 'Salon & Beauty', icon: 'beauty', color: '#EC4899', banner: 'https://images.unsplash.com/photo-1560066984-138dadb4c035?q=80&w=400' },
];

// Default Services
export const SERVICES = [
  { id: 'srv1', category: 'cleaning', title: 'Deep Home Cleaning', rating: 4.8, price: 80, duration: '3-4 hrs', description: 'Complete deep cleaning of bedrooms, bathrooms, kitchen, hall and balcony. Includes dusting, scrubbing, and vacuuming.' },
  { id: 'srv2', category: 'cleaning', title: 'Sofa & Carpet Cleaning', rating: 4.6, price: 45, duration: '1-2 hrs', description: 'Wet vacuuming and dry cleaning of fabric sofa sets and floor rugs. Removes deep stains and odor.' },
  { id: 'srv3', category: 'plumbing', title: 'Leak Fix & Pipe Repairs', rating: 4.7, price: 35, duration: '1 hr', description: 'Identify and fix water leaks under sinks, bathrooms, ceilings, or outdoor pipelines. Replacement parts not included.' },
  { id: 'srv4', category: 'plumbing', title: 'Drain Unclogging Service', rating: 4.5, price: 40, duration: '1-2 hrs', description: 'Unclog toilet drains, kitchen sinks, or shower drains using professional-grade drain snake tool.' },
  { id: 'srv5', category: 'electrical', title: 'Fan & Light Installation', rating: 4.9, price: 25, duration: '30 mins', description: 'Installation of ceiling fans, wall fixtures, decorative lighting, or tube lights. Safe and secure wiring guaranteed.' },
  { id: 'srv6', category: 'electrical', title: 'Complete Switchboard Repair', rating: 4.7, price: 30, duration: '1 hr', description: 'Troubleshoot and fix sparks, replace damaged switch toggles or sockets, and secure loose switchboards.' },
  { id: 'srv7', category: 'repair', title: 'AC Servicing & Gas Top-up', rating: 4.8, price: 60, duration: '1-2 hrs', description: 'Filter cleaning, cooling coil wash, drainage tray flush, and gas pressure reading checkup for split or window ACs.' },
  { id: 'srv8', category: 'repair', title: 'Washing Machine Repair', rating: 4.4, price: 55, duration: '1-2 hrs', description: 'Fix drum rotation issues, water inlet/outlet failures, electronic board malfunctions, and excessive noise.' },
  { id: 'srv9', category: 'beauty', title: 'Sleek Haircut & Beard Trim', rating: 4.9, price: 30, duration: '45 mins', description: 'Professional haircut, hair wash, blow-dry, and clean shave or beard line-up by a top-rated male stylist.' },
  { id: 'srv10', category: 'beauty', title: 'Facial & Glow Treatment', rating: 4.8, price: 45, duration: '1 hr', description: 'Relaxing facial massage, skin exfoliation, deep pore blackhead extraction, and premium fruit mask application.' },
];

// Default Providers
export const INITIAL_PROVIDERS = [
  {
    id: 'prov_john',
    name: 'John Doe',
    email: 'john@provider.com',
    phone: '555-0101',
    role: Strings.roleProvider,
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=200',
    skills: ['electrical', 'repair'],
    rating: 4.8,
    reviewsCount: 124,
    rate: 45,
    bio: 'Professional certified electrician with over 8 years of experience. Expert in residential wiring, appliance troubleshooting, and custom lighting installations. Quick, reliable, and neat work.',
    isOnline: true,
    earnings: 2450.00,
  },
  {
    id: 'prov_jane',
    name: 'Jane Smith',
    email: 'jane@provider.com',
    phone: '555-0102',
    role: Strings.roleProvider,
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=200',
    skills: ['cleaning'],
    rating: 4.9,
    reviewsCount: 210,
    rate: 35,
    bio: 'Dedicated cleaning specialist. Love making homes sparkling clean. Focus on hygiene and environment-friendly detergents. Available for both home cleaning and carpet sanitation.',
    isOnline: true,
    earnings: 3820.00,
  },
  {
    id: 'prov_alex',
    name: 'Alex Johnson',
    email: 'alex@provider.com',
    phone: '555-0103',
    role: Strings.roleProvider,
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=200',
    skills: ['plumbing'],
    rating: 4.7,
    reviewsCount: 85,
    rate: 40,
    bio: 'Plumbing contractor with specialized training in water damage mitigation and drain cleaning. I carry heavy equipment to handle tough leaks, pipe repairs, and tap installations.',
    isOnline: true,
    earnings: 1200.00,
  },
  {
    id: 'prov_sarah',
    name: 'Sarah Davis',
    email: 'sarah@provider.com',
    phone: '555-0104',
    role: Strings.roleProvider,
    avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?q=80&w=200',
    skills: ['beauty'],
    rating: 4.9,
    reviewsCount: 142,
    rate: 50,
    bio: 'Licensed cosmetologist and hair stylist. Specializes in luxury home spa services, trending haircuts, and bridal makeup. Bring all products and sterile equipment right to your lounge.',
    isOnline: true,
    earnings: 4100.00,
  },
];

// Initial Bookings
const INITIAL_BOOKINGS = [
  {
    id: 'BK-5421',
    customerId: 'cust_default',
    customerName: 'Ansir Sandha',
    customerPhone: '555-0000',
    customerAddress: '123 Tech Avenue, Suite 101',
    serviceId: 'srv1',
    serviceName: 'Deep Home Cleaning',
    category: 'cleaning',
    providerId: 'prov_jane',
    providerName: 'Jane Smith',
    providerAvatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=200',
    price: 80,
    date: new Date(Date.now() - 86400000 * 2).toISOString().split('T')[0], // 2 days ago
    time: '10:00 AM',
    notes: 'Please pay extra attention to kitchen exhaust and tile lines.',
    status: Strings.statusCompleted,
    timestamp: Date.now() - 86400000 * 2,
  },
  {
    id: 'BK-9801',
    customerId: 'cust_default',
    customerName: 'Ansir Sandha',
    customerPhone: '555-0000',
    customerAddress: '123 Tech Avenue, Suite 101',
    serviceId: 'srv5',
    serviceName: 'Fan & Light Installation',
    category: 'electrical',
    providerId: 'prov_john',
    providerName: 'John Doe',
    providerAvatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=200',
    price: 25,
    date: new Date(Date.now() + 86400000).toISOString().split('T')[0], // Tomorrow
    time: '02:30 PM',
    notes: 'Installing two new decorative chandeliers in the living room.',
    status: Strings.statusAccepted,
    timestamp: Date.now() + 86400000,
  }
];

// Initial Messages
const INITIAL_CHATS = [
  {
    bookingId: 'BK-9801',
    messages: [
      { id: 'msg1', senderId: 'cust_default', text: 'Hello John, do you bring the step ladder?', timestamp: Date.now() - 3600000 },
      { id: 'msg2', senderId: 'prov_john', text: 'Hi Ansir! Yes, I carry a foldable ladder and all drilling tools. No need to worry.', timestamp: Date.now() - 3300000 },
    ]
  }
];

// In-Memory Database State
let databaseState = {
  users: [
    {
      id: 'cust_default',
      name: 'Ansir Sandha',
      email: 'ansir@customer.com',
      phone: '555-0000',
      role: Strings.roleCustomer,
      avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?q=80&w=200',
      address: '123 Tech Avenue, Suite 101',
    },
    ...INITIAL_PROVIDERS
  ],
  bookings: [...INITIAL_BOOKINGS],
  chats: [...INITIAL_CHATS],
  notifications: [
    {
      id: 'notif1',
      userId: 'cust_default',
      title: 'Booking Confirmed!',
      body: 'Your deep home cleaning job is booked with Jane Smith.',
      timestamp: Date.now() - 86400000 * 2,
      read: true,
    },
    {
      id: 'notif2',
      userId: 'cust_default',
      title: 'Job Completed',
      body: 'Jane Smith completed the Deep Home Cleaning service.',
      timestamp: Date.now() - 86400000 * 2 + 14400000,
      read: true,
    }
  ],
};

const listeners = [];

export const subscribeToDb = (listener) => {
  listeners.push(listener);
  return () => {
    const index = listeners.indexOf(listener);
    if (index > -1) {
      listeners.splice(index, 1);
    }
  };
};

const notifyListeners = () => {
  listeners.forEach((listener) => {
    try {
      listener(databaseState);
    } catch (err) {
      console.error('Error in DB listener:', err);
    }
  });
};

// Async Storage interactions
export const initDb = async () => {
  try {
    const data = await AsyncStorage.getItem(DB_KEY);
    if (data) {
      databaseState = JSON.parse(data);
      // Ensure date objects inside bookings or notifications are updated relative to time if needed,
      // but standard ISO strings are fine.
    } else {
      await saveDb();
    }
    notifyListeners();
  } catch (error) {
    console.error('Failed to initialize mock database:', error);
  }
};

export const saveDb = async () => {
  try {
    await AsyncStorage.setItem(DB_KEY, JSON.stringify(databaseState));
    notifyListeners();
  } catch (error) {
    console.error('Failed to save mock database:', error);
  }
};

export const getDbState = () => databaseState;

// CRUD Helpers
export const findUserByEmail = (email) => {
  return databaseState.users.find(u => u.email.toLowerCase() === email.toLowerCase());
};

export const registerUser = async (user) => {
  const newUser = {
    id: generateId(6).toLowerCase(),
    avatar: user.role === Strings.roleProvider 
      ? `https://images.unsplash.com/photo-${1500000000000 + Math.floor(Math.random()*1000000)}?q=80&w=200`
      : 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?q=80&w=200',
    ...user,
  };
  
  if (user.role === Strings.roleProvider) {
    newUser.skills = user.skills || ['cleaning'];
    newUser.rating = 5.0;
    newUser.reviewsCount = 0;
    newUser.rate = user.rate || 40;
    newUser.earnings = 0;
    newUser.isOnline = true;
    newUser.bio = user.bio || 'Professional service provider.';
  }

  databaseState.users.push(newUser);
  await saveDb();
  return newUser;
};

export const updateUserProfile = async (userId, updatedFields) => {
  databaseState.users = databaseState.users.map(u => 
    u.id === userId ? { ...u, ...updatedFields } : u
  );
  // Update provider name/avatar inside bookings too if they changed
  if (updatedFields.name || updatedFields.avatar) {
    databaseState.bookings = databaseState.bookings.map(b => {
      if (b.providerId === userId) {
        return {
          ...b,
          providerName: updatedFields.name || b.providerName,
          providerAvatar: updatedFields.avatar || b.providerAvatar,
        };
      }
      if (b.customerId === userId) {
        return {
          ...b,
          customerName: updatedFields.name || b.customerName,
        };
      }
      return b;
    });
  }
  await saveDb();
  return databaseState.users.find(u => u.id === userId);
};

export const addBooking = async (bookingData) => {
  const newBooking = {
    id: `BK-${generateId(4)}`,
    timestamp: Date.now(),
    status: Strings.statusPending,
    ...bookingData,
  };
  databaseState.bookings.unshift(newBooking);
  
  // Notify provider
  addNotification({
    userId: bookingData.providerId,
    title: 'New Service Booking Request!',
    body: `${bookingData.customerName} requested ${bookingData.serviceName} for ${bookingData.date} at ${bookingData.time}`,
  });

  // Notify customer
  addNotification({
    userId: bookingData.customerId,
    title: 'Booking Request Submitted!',
    body: `Your ${bookingData.serviceName} booking with ${bookingData.providerName} is pending confirmation.`,
  });

  await saveDb();
  return newBooking;
};

export const updateBookingStatus = async (bookingId, status) => {
  let bookingToUpdate = null;
  databaseState.bookings = databaseState.bookings.map(b => {
    if (b.id === bookingId) {
      bookingToUpdate = { ...b, status };
      return bookingToUpdate;
    }
    return b;
  });

  if (bookingToUpdate) {
    // Notify customer
    addNotification({
      userId: bookingToUpdate.customerId,
      title: `Booking Status: ${status}`,
      body: `Your booking for ${bookingToUpdate.serviceName} has been updated to ${status}.`,
    });

    // If completed, add to provider earnings
    if (status === Strings.statusCompleted) {
      databaseState.users = databaseState.users.map(u => {
        if (u.id === bookingToUpdate.providerId) {
          return {
            ...u,
            earnings: (u.earnings || 0) + bookingToUpdate.price,
            reviewsCount: (u.reviewsCount || 0) + 1,
          };
        }
        return u;
      });
      // Also notify provider
      addNotification({
        userId: bookingToUpdate.providerId,
        title: 'Payout Received!',
        body: `You earned $${bookingToUpdate.price} for completing BK-${bookingToUpdate.id.split('-')[1]}.`,
      });
    }
  }

  await saveDb();
  return bookingToUpdate;
};

export const addNotification = (notif) => {
  const newNotif = {
    id: generateId(8),
    timestamp: Date.now(),
    read: false,
    ...notif
  };
  databaseState.notifications.unshift(newNotif);
  // Do not call saveDb internally if it's called during booking changes, but since this can be called independently, we saveDb:
  saveDb();
};

export const addChatMessage = async (bookingId, senderId, text) => {
  let chat = databaseState.chats.find(c => c.bookingId === bookingId);
  const newMessage = {
    id: generateId(8),
    senderId,
    text,
    timestamp: Date.now()
  };

  if (chat) {
    chat.messages.push(newMessage);
  } else {
    chat = {
      bookingId,
      messages: [newMessage]
    };
    databaseState.chats.push(chat);
  }

  await saveDb();
  return newMessage;
};
