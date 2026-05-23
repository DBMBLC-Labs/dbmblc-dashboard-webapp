const currencyFormatter = new Intl.NumberFormat("en-US", {
  currency: "USD",
  maximumFractionDigits: 0,
  style: "currency",
});

const compactNumberFormatter = new Intl.NumberFormat("en-US", {
  maximumFractionDigits: 1,
  notation: "compact",
});

const numberFormatter = new Intl.NumberFormat("en-US");

const dateTimeFormatter = new Intl.DateTimeFormat("en-US", {
  dateStyle: "medium",
  timeStyle: "short",
});

const monthFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
  year: "numeric",
});

export function formatCurrency(value: number) {
  return currencyFormatter.format(value);
}

export function formatCompactCurrency(value: number) {
  return currencyFormatter.format(value).replace(
    numberFormatter.format(value),
    compactNumberFormatter.format(value)
  );
}

export function formatNumber(value: number) {
  return numberFormatter.format(value);
}

export function formatDateTime(value: string | null) {
  if (!value) {
    return "No recent activity";
  }

  return dateTimeFormatter.format(new Date(value));
}

export function formatDueDate(value: string | null) {
  if (!value) {
    return "No due date";
  }

  return dateTimeFormatter.format(new Date(value));
}

export function formatPeriod(period: string) {
  const [year, month] = period.split("-").map(Number);

  if (!year || !month) {
    return period;
  }

  return monthFormatter.format(new Date(year, month - 1, 1));
}
