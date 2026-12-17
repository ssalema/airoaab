/** "YYYY-MM-DD" in India, `days` from today: the value of a date field. */
export const dateInput = (days = 0) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(new Date(Date.now() + days * 86_400_000));

export const formatDate = (date) =>
  date ? new Intl.DateTimeFormat('en-IN', { timeZone: 'Asia/Kolkata', day: '2-digit', month: 'short', year: 'numeric' }).format(new Date(date)) : '';
