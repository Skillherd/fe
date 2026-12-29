const paths = {
  add: 'M5 12h14M12 5v14',
  back: 'M20 12H4m7-7-7 7 7 7',
  close: 'M6 6l12 12M18 6 6 18',
  down: 'M5 9l7 7 7-7',
  edit: 'm15 5 4 4M4 20l4.5-1 12-12a2.8 2.8 0 0 0-4-4l-12 12Z',
  file: 'M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8l-5-5Zm0 0v6h5M9 13h6m-6 4h4',
  folder: 'M3 7V6a2 2 0 0 1 2-2h5l2.5 3H19a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Z',
  import: 'M4 15v4a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-4M12 3v12m-5-5 5 5 5-5',
  logout: 'M10 4H5a1 1 0 0 0-1 1v14a1 1 0 0 0 1 1h5m0-8h11m-5-5 5 5-5 5',
  profile: 'M16 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM4.5 20c0-7.5 15-7.5 15 0',
  skills: 'm12 3 10 5-10 5L2 8l10-5ZM2 12l10 5 10-5M2 16l10 5 10-5',
  trash: 'M4 6h16M9 6V3h6v3m-9 0 1 14a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1l1-14m-8 4v7m4-7v7',
}

type IconProps = {
  name: keyof typeof paths
  size?: number
}

function Icon({ name, size = 20 }: IconProps) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={paths[name]} />
    </svg>
  )
}

export default Icon
