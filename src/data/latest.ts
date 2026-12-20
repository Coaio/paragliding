// The single "Latest" feature shown in the first grid on the home page.
// To feature something new, update these fields.
export interface LatestFeature {
  badge: string;
  tag: string;
  title: string;
  description: string;
  specs: string[];
  image: { src: string; alt: string; width: number; height: number };
  glider: { label: string; url: string };
  video: { label: string; title: string; url: string };
}

export const latest: LatestFeature = {
  badge: 'Latest',
  tag: 'New wing · High-B',
  title: 'NOVA Flux',
  description:
    "NOVA's ultralight high-B paraglider pairs XC performance with sporty, intuitive handling and a very small pack size. Theo de Blic puts it to the test in his latest video.",
  specs: ['EN-B', '73 cells', 'Aspect ratio 5.75', 'From 2.90 kg'],
  image: {
    src: 'https://www.nova.eu/fileadmin/_processed_/f/c/csm_flux-4_3c8bf95122.webp',
    alt: 'A pilot flying the NOVA Flux paraglider against a blue sky',
    width: 1000,
    height: 724,
  },
  glider: { label: 'Explore on NOVA', url: 'https://www.nova.eu/en/gliders/flux' },
  video: {
    label: "Watch Theo de Blic's test",
    title: 'TESTING THE NEW HIGH B FROM NOVA : THE FLUX',
    url: 'https://www.youtube.com/watch?v=r_yK0sH0aQk',
  },
};
