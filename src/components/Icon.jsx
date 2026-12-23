import React from 'react'

const PATHS = {
  study: 'M12 6c-2-2-5-2-9-2v14c4 0 7 0 9 2 2-2 5-2 9-2V4c-4 0-7 0-9 2zM12 6v14',
  review: 'M4 12a8 8 0 0 1 14-5l2 2M20 4v5h-5M20 12a8 8 0 0 1-14 5l-2-2M4 20v-5h5',
  quiz: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.4-1 .9-1 1.7M12 17v.01',
  'photo-quiz': 'M4 8h3l2-3h6l2 3h3v11H4zM12 16.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z',
  camera: 'M4 8h3l2-3h6l2 3h3v11H4zM12 16.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z',
  image: 'M4 4h16v16H4zM4 16l5-5 4 4 2-2 5 5M15.500 8.500v.01',
  mic: 'M12 3a3 3 0 0 1 3 3v5a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3zM5 11a7 7 0 0 0 14 0M12 18v3',
  send: 'M21 3L10 14M21 3l-7 18-4-7-7-4z',
  print: 'M7 8V3h10v5M7 17H4V9h16v8h-3M7 14h10v7H7z',
  pencil: 'M4 20l1-5L16 4l4 4L9 19zM13 7l4 4M4 20h16',
  backpack: 'M6 20V10a6 6 0 0 1 12 0v10zM9 5V4a3 3 0 0 1 6 0v1M9 20v-6h6v6M9 10h6',
  graduation: 'M2 9l10-5 10 5-10 5zM6 11v5c3 3 9 3 12 0v-5M22 9v6',
  math: 'M4 7h6M7 4v6M14 7h6M4.5 14.5l5 5M9.5 14.5l-5 5M14 15.5h6M14 19h6',
  history: 'M4 20h16M5 9h14L12 4zM7 9v8M12 9v8M17 9v8M5 17h14',
  globe: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM3 12h18M12 3c5 5 5 13 0 18M12 3c-5 5-5 13 0 18',
  leaf: 'M5 20C4 10 10 4 20 4c0 10-6 16-15 14M5 20c2-6 5-9 10-11',
  speech: 'M4 5h16v11h-9l-5 4v-4H4zM8 9h8M8 12h5',
  palette: 'M12 3a9 9 0 0 0 0 18c2 0 2-1.5 1.5-2.5-.6-1.5.3-3 2-3H18a3 3 0 0 0 3-3C21 7 17 3 12 3zM7.5 11v.01M10 7.5v.01M14.5 7.5v.01M17 11v.01',
  music: 'M9 18V6l10-2v12M9 18a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0zM19 16a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0z',
  gear: 'M12 15.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1',
  languages: 'M4 5h10v8H9l-3 3v-3H4zM14 9h6v8h-2v3l-3-3h-4v-2',
  bulb: 'M9 18h6M10 21h4M8.5 15A6 6 0 1 1 15.5 15c-.5.6-.5 1.5-.5 3H9c0-1.5 0-2.4-.5-3z',
  atom: 'M12 12v.01M12 16c5 0 9-1.8 9-4s-4-4-9-4-9 1.8-9 4 4 4 9 4zM8.5 14c2.5 4.3 6 6.9 8 5.8s1.5-5.5-1-9.8-6-6.9-8-5.8-1.5 5.5 1 9.8z',
  flask: 'M9 3h6M10 3v6L4.5 18.5A1.7 1.7 0 0 0 6 21h12a1.7 1.7 0 0 0 1.5-2.5L14 9V3M7.5 15h9',
  scroll: 'M7 3h11v14a4 4 0 0 1-4 4H6a3 3 0 0 0 3-3V5a2 2 0 1 0-4 0v2h4M12 8h3M12 12h3',
  computer: 'M3 5h18v11H3zM8 20h8M12 16v4M9 8.5l-2 2 2 2M15 8.5l2 2-2 2',
  scales: 'M12 4v16M7 20h10M5 7h14M5 7l-2.5 6h5zM19 7l-2.5 6h5z',
  plus: 'M12 5v14M5 12h14',
  arrow: 'M5 12h14M13 6l6 6-6 6',
  down: 'M6 9l6 6 6-6',
  right: 'M9 6l6 6-6 6'
}

export default function Icon({ name, size = 24, strokeWidth = 2.2 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      style={{ flexShrink: 0 }}
    >
      <path d={PATHS[name]} />
    </svg>
  )
}
