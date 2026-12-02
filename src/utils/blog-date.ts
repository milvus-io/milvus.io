const blogDateOptions = { timeZone: 'UTC', day: '2-digit', year: 'numeric' } as const;

const blogDateFormatters = {
  short: new Intl.DateTimeFormat('en-US', { ...blogDateOptions, month: 'short' }),
  long: new Intl.DateTimeFormat('en-US', { ...blogDateOptions, month: 'long' }),
};

export function formatBlogDate(
  value: string | null | undefined,
  month: keyof typeof blogDateFormatters
) {
  if (!value) return undefined;
  const date = new Date(value);
  if (!Number.isFinite(date.getTime())) return undefined;

  return {
    label: blogDateFormatters[month].format(date),
    iso: date.toISOString(),
  };
}
