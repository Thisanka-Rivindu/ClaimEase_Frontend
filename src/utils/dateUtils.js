import dayjs from 'dayjs'

/** "2026-12-31" becomes "31 Dec 2026". */
export const formatDate = (date) => dayjs(date).format('D MMM YYYY')
