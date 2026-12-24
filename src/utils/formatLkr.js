const format = new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

/** 1250000 becomes "Rs. 1,250,000.00". */
export const formatLkr = (amount) => `Rs. ${format.format(amount)}`
