const paths = {
  check: 'M4 12l5 5L20 6',
  info: 'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M12 11v6M12 7v.5',
  arrow: 'M4 12h16m-7-7 7 7-7 7',
  external: 'M5 19 19 5M6 5h13v13',
  lock: 'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3M12 14v3',
  shield: 'M12 2 3 6v5q0 7 9 11 9-4 9-11V6zM8 12l3 3 5-6',
  file: 'M5 2h9l5 5v15H5zM14 2v6h5M9 12h6M9 16h6',
  branch: 'M6 3v13m3 3a3 3 0 1 1-6 0 3 3 0 1 1 6 0M21 6a3 3 0 1 1-6 0 3 3 0 1 1 6 0M18 9q0 7-10 8',
}
export function icon(name: keyof typeof paths, size = 16) {
  return `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[name]}"/></svg>`
}
