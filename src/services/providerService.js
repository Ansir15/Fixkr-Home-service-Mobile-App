import { getDbState, updateUserProfile } from './mockDb';
import { delay } from '../utils/helpers';
import Strings from '../constants/Strings';

export const providerService = {
  getProvidersByCategory: async (categoryCode) => {
    await delay(600);
    const db = getDbState();
    return db.users.filter(u => 
      u.role === Strings.roleProvider && 
      u.skills && 
      u.skills.includes(categoryCode)
    );
  },

  getProviderProfile: async (providerId) => {
    await delay(400);
    const db = getDbState();
    return db.users.find(u => u.id === providerId && u.role === Strings.roleProvider) || null;
  },

  updateProviderSettings: async (providerId, profileData) => {
    await delay(800);
    return await updateUserProfile(providerId, profileData);
  },

  getProviderStats: async (providerId) => {
    await delay(400);
    const db = getDbState();
    const provider = db.users.find(u => u.id === providerId);
    const bookings = db.bookings.filter(b => b.providerId === providerId);
    
    const completedBookings = bookings.filter(b => b.status === Strings.statusCompleted);
    const completedCount = completedBookings.length;
    const totalEarnings = completedBookings.reduce((sum, b) => sum + b.price, 0);
    
    // Average rating
    const rating = provider ? provider.rating : 5.0;

    // Last 7 days earnings breakdown for chart simulation
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const currentDay = new Date().getDay();
    const earningsBreakdown = Array(7).fill(0).map((_, index) => {
      const dayIndex = (currentDay - (6 - index) + 7) % 7;
      return {
        day: days[dayIndex],
        amount: 0,
      };
    });

    // Distribute completed bookings into days
    completedBookings.forEach(b => {
      const bDate = new Date(b.timestamp);
      const bDay = days[bDate.getDay()];
      const item = earningsBreakdown.find(eb => eb.day === bDay);
      if (item) {
        item.amount += b.price;
      }
    });

    return {
      totalEarnings,
      completedJobs: completedCount,
      rating,
      isOnline: provider ? provider.isOnline : true,
      earningsBreakdown,
      recentBookings: bookings.slice(0, 5), // last 5 bookings
    };
  }
};
