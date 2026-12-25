/**
 * Parse a YYYY-MM-DD date string or ISO timestamp safely in local timezone
 * so deadlines on the current calendar day remain open until end of day.
 */
export function parseDeadlineDate(dateStr) {
  if (!dateStr) return null;
  const dateOnlyMatch = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(dateStr).trim());
  if (dateOnlyMatch) {
    const [, year, month, day] = dateOnlyMatch;
    return new Date(Number(year), Number(month) - 1, Number(day), 23, 59, 59, 999);
  }
  const parsed = new Date(dateStr);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

export function getDeadlineInfo(deadline) {
  const date = parseDeadlineDate(deadline);
  if (!date) {
    return {
      hasDeadline: false,
      label: 'Rolling / Ongoing',
      shortLabel: 'Rolling',
      status: 'open',
      isExpired: false,
      isClosingSoon: false,
      daysLeft: null,
      relativeLabel: 'Open until filled',
    };
  }

  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const deadlineStart = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const diffMs = deadlineStart.getTime() - todayStart.getTime();
  const daysLeft = Math.round(diffMs / 86400000);

  const label = date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  if (daysLeft < 0) {
    const daysAgo = Math.abs(daysLeft);
    return {
      hasDeadline: true,
      label,
      shortLabel: label,
      status: 'expired',
      isExpired: true,
      isClosingSoon: false,
      daysLeft,
      relativeLabel: daysAgo === 1 ? 'Closed yesterday' : `Closed ${daysAgo} days ago`,
    };
  }

  if (daysLeft === 0) {
    return {
      hasDeadline: true,
      label,
      shortLabel: label,
      status: 'urgent',
      isExpired: false,
      isClosingSoon: true,
      daysLeft: 0,
      relativeLabel: 'Closes today',
    };
  }

  if (daysLeft <= 3) {
    return {
      hasDeadline: true,
      label,
      shortLabel: label,
      status: 'urgent',
      isExpired: false,
      isClosingSoon: true,
      daysLeft,
      relativeLabel: daysLeft === 1 ? '1 day left' : `${daysLeft} days left`,
    };
  }

  if (daysLeft <= 7) {
    return {
      hasDeadline: true,
      label,
      shortLabel: label,
      status: 'soon',
      isExpired: false,
      isClosingSoon: true,
      daysLeft,
      relativeLabel: `${daysLeft} days left`,
    };
  }

  return {
    hasDeadline: true,
    label,
    shortLabel: label,
    status: 'open',
    isExpired: false,
    isClosingSoon: false,
    daysLeft,
    relativeLabel: daysLeft <= 30 ? `${daysLeft} days left` : 'Open',
  };
}

export function formatDateForInput(dateStr) {
  if (!dateStr) return '';
  const match = /^(\d{4}-\d{2}-\d{2})/.exec(String(dateStr).trim());
  if (match) return match[1];
  const parsed = new Date(dateStr);
  if (Number.isNaN(parsed.getTime())) return '';
  const year = parsed.getFullYear();
  const month = String(parsed.getMonth() + 1).padStart(2, '0');
  const day = String(parsed.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function isValidHttpUrl(url) {
  if (!url) return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function getTelegramShareUrl(pageUrl, title) {
  const encodedUrl = encodeURIComponent(pageUrl);
  const encodedText = encodeURIComponent(
    `${title}\n\nShared via Noሊቢያ Scholarship — Turning dreams into degrees, not dangerous journeys.`
  );
  return `https://t.me/share/url?url=${encodedUrl}&text=${encodedText}`;
}
