// First letters of a name for the round avatar, e.g. "Asha Employee" -> "AE".
export function initials(name: string | null | undefined): string {
  return (
    (name ?? '')
      .split(' ')
      .filter(Boolean)
      .map((part) => part[0])
      .join('')
      .slice(0, 2)
      .toUpperCase() || '?'
  );
}

// File size in bytes as short text, e.g. 12400 -> "12.1 KB".
export function formatBytes(bytes = 0): string {
  if (bytes <= 0) {
    return '0 B';
  }

  const units = ['B', 'KB', 'MB', 'GB'];
  const index = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  return `${(bytes / 1024 ** index).toFixed(index === 0 ? 0 : 1)} ${units[index]}`;
}
