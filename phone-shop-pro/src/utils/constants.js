export const ORDER_STATUSES = {
  PENDING: 'Pending',
  CONFIRMED: 'Confirmed',
  CANCELLED: 'Cancelled',
};

export const STATUS_COLORS = {
  [ORDER_STATUSES.PENDING]: 'orange',
  [ORDER_STATUSES.CONFIRMED]: 'green',
  [ORDER_STATUSES.CANCELLED]: 'red',
};

export const DEFAULT_ORDER_LIMIT = 10; // Default limit for fetching orders
export const DEFAULT_ORDER_SORT = 'date'; // Default sorting for orders
export const DEFAULT_ORDER_DIRECTION = 'desc'; // Default sorting direction for orders