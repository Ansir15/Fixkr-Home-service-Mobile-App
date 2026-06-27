import { getDbState, addBooking, updateBookingStatus, addChatMessage } from './mockDb';
import { delay } from '../utils/helpers';
import Strings from '../constants/Strings';

export const bookingService = {
  createBooking: async (bookingData) => {
    await delay(1000);
    return await addBooking(bookingData);
  },

  getCustomerBookings: async (customerId) => {
    await delay(500);
    const db = getDbState();
    return db.bookings.filter(b => b.customerId === customerId);
  },

  getProviderJobs: async (providerId, statusFilter = []) => {
    await delay(500);
    const db = getDbState();
    return db.bookings.filter(b => 
      b.providerId === providerId && 
      (statusFilter.length === 0 || statusFilter.includes(b.status))
    );
  },

  getBookingDetails: async (bookingId) => {
    await delay(400);
    const db = getDbState();
    return db.bookings.find(b => b.id === bookingId) || null;
  },

  updateStatus: async (bookingId, status) => {
    await delay(800);
    return await updateBookingStatus(bookingId, status);
  },

  // Messaging System
  getChatMessages: async (bookingId) => {
    const db = getDbState();
    const chat = db.chats.find(c => c.bookingId === bookingId);
    return chat ? [...chat.messages] : [];
  },

  sendChatMessage: async (bookingId, senderId, text) => {
    const msg = await addChatMessage(bookingId, senderId, text);
    
    // Simulate auto-reply from the other side to make it interactive!
    setTimeout(async () => {
      const db = getDbState();
      const booking = db.bookings.find(b => b.id === bookingId);
      if (!booking) return;

      const recipientId = senderId === booking.customerId ? booking.providerId : booking.customerId;
      const recipientName = senderId === booking.customerId ? booking.providerName : booking.customerName;
      
      let replyText = '';
      if (senderId === booking.customerId) {
        // Customer spoke, simulate Provider replying
        const providerReplies = [
          `Hi! I received your message. I am preparing the tools and will be there on time.`,
          `Sure, thanks for letting me know. See you then!`,
          `Understood, I am on my way to your location.`,
          `Got it! Let me know if there are any other specific requests.`
        ];
        replyText = providerReplies[Math.floor(Math.random() * providerReplies.length)];
      } else {
        // Provider spoke, simulate Customer replying
        const customerReplies = [
          `Great, thank you! Let me know when you arrive.`,
          `Sounds good, see you soon!`,
          `Perfect, I will be waiting.`,
          `Thanks for the update!`
        ];
        replyText = customerReplies[Math.floor(Math.random() * customerReplies.length)];
      }

      await addChatMessage(bookingId, recipientId, replyText);
    }, 1500);

    return msg;
  }
};
