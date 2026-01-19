export const formatCurrency = (amount, currency = 'USD') => {
  if (amount === null || amount === undefined) return '';
  
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(amount);
};

export const formatNumber = (number) => {
  if (number === null || number === undefined) return '';
  
  return new Intl.NumberFormat('en-US').format(number);
};

export const formatCompactNumber = (number) => {
  if (number === null || number === undefined) return '';
  
  if (number >= 1000000) {
    return (number / 1000000).toFixed(1) + 'M';
  }
  
  if (number >= 1000) {
    return (number / 1000).toFixed(1) + 'K';
  }
  
  return number.toString();
};

export const formatDiscount = (originalPrice, salePrice) => {
  if (!originalPrice || !salePrice || salePrice >= originalPrice) return '0%';
  const discount = Math.round(((originalPrice - salePrice) / originalPrice) * 100);
  return `-${discount}%`;
};

export default {
  formatCurrency,
  formatNumber,
  formatCompactNumber,
};
