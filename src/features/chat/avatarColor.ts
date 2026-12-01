const PALETTE = ['#C1001F', '#7A1F33', '#4F5D1F', '#A8325A', '#2F7D45', '#2F6FB5', '#7A3FA0', '#D98A1F'];

/** The same name always gets the same avatar color. */
export function avatarColor(name: string): string {
  let h = 0;
  for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) >>> 0;
  return PALETTE[h % PALETTE.length];
}