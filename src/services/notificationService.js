import { getDbState, addNotification, saveDb } from './mockDb';
import { delay } from '../utils/helpers';

export const notificationService = {
  getNotifications: async (userId) => {
    await delay(300);
    const db = getDbState();
    return db.notifications.filter(n => n.userId === userId);
  },

  markAsRead: async (notificationId) => {
    const db = getDbState();
    db.notifications = db.notifications.map(n => 
      n.id === notificationId ? { ...n, read: true } : n
    );
    await saveDb();
    return true;
  },

  markAllAsRead: async (userId) => {
    await delay(200);
    const db = getDbState();
    db.notifications = db.notifications.map(n => 
      n.userId === userId ? { ...n, read: true } : n
    );
    await saveDb();
    return true;
  },

  sendNotification: async (userId, title, body) => {
    addNotification({ userId, title, body });
    return true;
  }
};
