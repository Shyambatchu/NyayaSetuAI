/** Small inline icon set (stroke icons, 24px grid). Decorative unless a label is given. */
type IconName =
  | 'book'
  | 'check'
  | 'stop'
  | 'menu'
  | 'close'
  | 'plus'
  | 'chat'
  | 'mic'
  | 'send'
  | 'scale'
  | 'gavel'
  | 'cart'
  | 'external'
  | 'chevron'
  | 'phone'
  | 'alert'
  | 'sidebar'
  | 'thumbUp'
  | 'thumbDown'
  | 'flag'
  | 'refresh'
  | 'speaker'
  | 'speakerOff'
  | 'stopSquare'

const PATHS: Record<IconName, string> = {
  book: 'M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5zM4 20.5A2.5 2.5 0 0 0 6.5 23H20v-5',
  check: 'M20 6 9 17l-5-5',
  stop: 'M12 3l7 3v6c0 4.5-3 8-7 9-4-1-7-4.5-7-9V6zM9.5 12.5l2 2 3.5-4',
  menu: 'M4 6h16M4 12h16M4 18h16',
  close: 'M6 6l12 12M18 6 6 18',
  plus: 'M12 5v14M5 12h14',
  chat: 'M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z',
  mic: 'M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM6 11a6 6 0 0 0 12 0M12 17v4M9 21h6',
  send: 'M5 12h13M13 6l6 6-6 6',
  scale: 'M12 3v18M7 21h10M5 7h14M5 7l-2.5 6a3 3 0 0 0 5 0zM19 7l-2.5 6a3 3 0 0 0 5 0z',
  gavel: 'M14 4l6 6M12 6l6 6M11 7l-6 6 3 3 6-6M3 21h9',
  cart: 'M3 4h2l2.4 11.2a1 1 0 0 0 1 .8h8.9a1 1 0 0 0 1-.8L20 8H6.2M9 20.5h.01M17 20.5h.01',
  external: 'M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5',
  chevron: 'M6 9l6 6 6-6',
  phone: 'M22 16.9v3a2 2 0 0 1-2.2 2A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7l.5 3.2a2 2 0 0 1-.6 1.8L7.6 10a16 16 0 0 0 6.4 6.4l1.3-1.4a2 2 0 0 1 1.8-.6l3.2.5a2 2 0 0 1 1.7 2z',
  alert: 'M12 9v4M12 17h.01M10.3 3.9 2.4 18a2 2 0 0 0 1.7 3h15.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z',
  sidebar: 'M4 4h16v16H4zM9 4v16',
  thumbUp: 'M7 10v11H4V10zM7 10l4-7a2 2 0 0 1 2 2v4h5.5a2 2 0 0 1 2 2.3l-1.2 7A2 2 0 0 1 17.3 21H7',
  thumbDown: 'M17 14V3h3v11zM17 14l-4 7a2 2 0 0 1-2-2v-4H5.5a2 2 0 0 1-2-2.3l1.2-7A2 2 0 0 1 6.7 3H17',
  flag: 'M5 21V4M5 4h11l-2 4 2 4H5',
  refresh: 'M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7',
  speaker: 'M11 5 6 9H3v6h3l5 4zM15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13',
  speakerOff: 'M11 5 6 9H3v6h3l5 4zM22 9l-6 6M16 9l6 6',
  stopSquare: 'M7 7h10v10H7z',
}

export function Icon({ name, size = 20, label }: { name: IconName; size?: number; label?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      focusable="false"
    >
      <path d={PATHS[name]} />
    </svg>
  )
}

export type { IconName }
