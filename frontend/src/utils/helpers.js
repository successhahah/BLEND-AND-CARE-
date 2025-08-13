export const formatPrice = (price) => {
  const numPrice = parseFloat(price);
  if (isNaN(numPrice)) {
    return '$0.00';
  }
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(numPrice);
};

export const formatDate = (date) => {
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(new Date(date));
};

export const capitalizeFirst = (str) => {
  return str.charAt(0).toUpperCase() + str.slice(1);
};

export const truncateText = (text, maxLength = 100) => {
  if (text.length <= maxLength) return text;
  return text.substr(0, maxLength) + '...';
};

export const debounce = (func, wait) => {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
};

export const getNextDeliveryDate = (frequency) => {
  const now = new Date();
  const daysToAdd = {
    weekly: 7,
    'bi-weekly': 14,
    monthly: 30,
    'bi-monthly': 60,
    quarterly: 90
  };
  
  const days = daysToAdd[frequency] || 30;
  const nextDate = new Date(now.getTime() + days * 24 * 60 * 60 * 1000);
  return nextDate;
};

export const generateOrderNumber = () => {
  return `SAF-${Date.now()}-${Math.random().toString(36).substr(2, 4).toUpperCase()}`;
};
