export const CATEGORIES = ['Ordering', 'Payments', 'Delivery', 'Menus', 'Accounts', 'Notifications'];

export const formatDate = (date) =>
  new Date(date).toLocaleDateString('en-CA', { month: 'short', day: 'numeric', year: 'numeric' });

export const plural = (count, word) => `${count} ${word}${count === 1 ? '' : 's'}`;
