
function getIndiaDate() {

  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).formatToParts(new Date());

  const values = {};

  for (const part of parts) {
    values[part.type] = part.value;
  }

  return `${values.year}-${values.month}-${values.day}`;
}


// -----------------------------------------
// VALIDATE DELIVERY DATE
// -----------------------------------------

function validateDeliveryDate(dateString) {

  if (
    typeof dateString !== 'string' ||
    !/^\d{4}-\d{2}-\d{2}$/.test(dateString)
  ) {
    return {
      valid: false,
      reason: 'INVALID_DATE_FORMAT'
    };
  }

  const [year, month, day] = dateString.split('-').map(Number);

  // Create a UTC calendar date to avoid timezone shifts
  const requestedDate = new Date(
    Date.UTC(year, month - 1, day)
  );

  // Reject impossible dates such as 2026-02-30
  if (
    requestedDate.getUTCFullYear() !== year ||
    requestedDate.getUTCMonth() !== month - 1 ||
    requestedDate.getUTCDate() !== day
  ) {
    return {
      valid: false,
      reason: 'INVALID_DATE'
    };
  }

  const todayString = getIndiaDate();

  const [todayYear, todayMonth, todayDay] =
    todayString.split('-').map(Number);

  const today = new Date(
    Date.UTC(todayYear, todayMonth - 1, todayDay)
  );

  const differenceInDays = Math.round(
    (requestedDate.getTime() - today.getTime()) /
    (24 * 60 * 60 * 1000)
  );


  // Reject past dates
  if (differenceInDays < 0) {
    return {
      valid: false,
      reason: 'PAST_DATE'
    };
  }


  // Reject dates beyond three days
  if (differenceInDays > 3) {
    return {
      valid: false,
      reason: 'DATE_OUT_OF_RANGE'
    };
  }


  // Sunday = 0
  // Check the requested calendar date, not server timezone
  if (requestedDate.getUTCDay() === 0) {
    return {
      valid: false,
      reason: 'SUNDAY_NOT_ALLOWED'
    };
  }


  return {
    valid: true,
    reason: 'VALID_DATE'
  };
}


module.exports = {
  getIndiaDate,
  validateDeliveryDate
};
