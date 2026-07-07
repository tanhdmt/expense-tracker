export function formatVND(amount: number): string {
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
  }).format(amount);
}

export function formatDate(dateStr: string): string {
  const date = new Date(dateStr + "T00:00:00");
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);

  const day = date.getDate();
  const month = date.getMonth() + 1;
  const year = date.getFullYear();
  const currentYear = today.getFullYear();

  const datePart = year !== currentYear
    ? `${day} Tháng ${month}, ${year}`
    : `${day} Tháng ${month}`;

  if (date.getTime() === today.getTime()) {
    return `Hôm nay, ${datePart}`;
  }
  if (date.getTime() === yesterday.getTime()) {
    return `Hôm qua, ${datePart}`;
  }

  return datePart;
}

export function formatDateHeader(dateStr: string): string {
  const date = new Date(dateStr + "T00:00:00");
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);

  const day = date.getDate();
  const month = date.getMonth() + 1;
  const year = date.getFullYear();
  const currentYear = today.getFullYear();

  const datePart = year !== currentYear
    ? `${day} Tháng ${month}, ${year}`
    : `${day} Tháng ${month}`;

  if (date.getTime() === today.getTime()) {
    return `Hôm nay, ${datePart}`;
  }
  if (date.getTime() === yesterday.getTime()) {
    return `Hôm qua, ${datePart}`;
  }

  return datePart;
}

export function formatCompactVND(amount: number): string {
  const abs = Math.abs(amount);
  if (abs >= 1_000_000) {
    return `${(amount / 1_000_000).toFixed(1)}M`;
  }
  if (abs >= 1_000) {
    return `${(amount / 1_000).toFixed(0)}K`;
  }
  return amount.toString();
}

/**
 * Build an ISO timestamp from parsed date + optional time.
 * Includes local timezone offset so Supabase TIMESTAMPTZ stores correctly.
 * If time is null, returns undefined (let DB use default now()).
 */
export function buildCreatedAt(
  date: string,
  time: string | null
): string | undefined {
  if (!time) return undefined;
  // Build a Date object to get the correct timezone offset
  const [h, m] = time.split(":").map(Number);
  const d = new Date(`${date}T${time}:00`);
  const offset = -d.getTimezoneOffset();
  const sign = offset >= 0 ? "+" : "-";
  const absOffset = Math.abs(offset);
  const oh = String(Math.floor(absOffset / 60)).padStart(2, "0");
  const om = String(absOffset % 60).padStart(2, "0");
  return `${date}T${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:00${sign}${oh}:${om}`;
}
