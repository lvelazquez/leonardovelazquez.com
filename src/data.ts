export interface ProjectImage {
  image_url: string
}

export interface ProjectData {
  thumb: string
  thumbWidth: string
  thumbHeight: string
  backgroundColor: string
  title: string
  description: string
  /** Short label for the grid tile; part of `title`. */
  name: string
  /** CSS object-position for the cropped tile; defaults to top centre. */
  thumbFocus?: string
  tags: string[]
  url: string
  images: ProjectImage[]
}

const projectsData: Record<string, ProjectData> = {
  unwomen: {
    thumb: 'th_uw.jpg',
    thumbFocus: 'top left',
    thumbWidth: '1080',
    thumbHeight: '660',
    backgroundColor: '#000000',
    title: 'UN Women HeforShe.org',
    description:
      "Styled reusable SASS modules for a campaign for promoting gender equality in the workforce by United Nation's Women",
    name: 'UN Women',
    tags: ['Sass', 'HTML'],
    url: 'http://www.heforshe.org',
    images: [
      {
        image_url: 'unw.jpg',
      },
      {
        image_url: 'unw2.jpg',
      },
      {
        image_url: 'unw3.jpg',
      },
    ],
  },
  wgl: {
    thumb: 'wgl1.jpg',
    thumbFocus: 'top left',
    thumbWidth: '1070',
    thumbHeight: '684',
    backgroundColor: '#FFFFFF',
    title: 'WGL Custom Google map app',
    description:
      'Custom interface for Washington Gas to filter, display and edit data markers using Google Maps API',
    name: 'WGL',
    tags: ['JavaScript', 'Google Maps API'],
    url: '',
    images: [
      {
        image_url: 'wgl1.jpg',
      },
      {
        image_url: 'wgl2.jpg',
      },
      {
        image_url: 'wgl3.jpg',
      },
    ],
  },
  pp: {
    thumb: 'pp1.jpg',
    thumbWidth: '500',
    thumbHeight: '725',
    backgroundColor: '#000000',
    title: 'Planned Parenthood Global mobile site prototype',
    description:
      "Developer for client side template based prototype for Planned Parenthood's global division, part of the PP's didactic mission of reaching out to communities in Ecuador and Nigeria",
    name: 'Planned Parenthood',
    tags: ['Mobile prototype', 'Client-side templates'],
    url: '',
    images: [
      {
        image_url: 'pp1.jpg',
      },
      {
        image_url: 'pp2.jpg',
      },
      {
        image_url: 'pp3.jpg',
      },
      {
        image_url: 'pp4.jpg',
      },
      {
        image_url: 'pp5.jpg',
      },
    ],
  },
  droid: {
    thumb: 'droid1.jpg',
    thumbWidth: '436',
    thumbHeight: '678',
    backgroundColor: '#D1D8E0',
    title: 'Verizon/Droid Mobile & Tablet Site',
    description:
      'Mobile & Tablet site for Verizon/Droid phone, while freelancing for Mcgarrybowen, additional work on Flash fallback interactive animated background',
    name: 'Verizon/Droid',
    tags: ['HTML/CSS', 'Mobile + tablet', 'Flash fallback'],
    url: '',
    images: [
      {
        image_url: 'droid1.jpg',
      },
      {
        image_url: 'droid2.jpg',
      },
      {
        image_url: 'droid3.jpg',
      },
      {
        image_url: 'droid4.jpg',
      },
    ],
  },
  believe: {
    thumb: 'believe1.jpg',
    thumbWidth: '700',
    thumbHeight: '439',
    backgroundColor: '#D8C28D',
    title: "Macy's Believe Augmented Reality App",
    description:
      'Developed in Flash to promote Macys Believe O magic augmented reality app. Featuring an interactive puppet of the main character plus several updates and bug fixes throughout the site.',
    name: "Macy's Believe",
    tags: ['Flash', 'Augmented reality'],
    url: 'http://social.macys.com/believe/?cm_mmc=VanityUrl-_-believe-_-n-_-n#/believeomagic',
    images: [
      {
        image_url: 'believe1.jpg',
      },
      {
        image_url: 'believe2.jpg',
      },
    ],
  },
  finder: {
    thumb: 'finder3.jpg',
    thumbFocus: 'top left',
    thumbWidth: '700',
    thumbHeight: '468',
    backgroundColor: '#FFFFFF',
    title: "Macy's Finder Sitelets",
    description:
      "The Cookware Finder was probably the most feature rich of the series of Macy's sitelets which also included Bedding and Luggage Finders. Rebuilt from the ground up from Flash sites to cross platform HTML/CSS/jQuery hybrids.",
    name: "Macy's Finder",
    tags: ['HTML/CSS', 'jQuery'],
    url: '',
    images: [
      {
        image_url: 'finder3.jpg',
      },
      {
        image_url: 'finder4.jpg',
      },
      {
        image_url: 'finder1.jpg',
      },
      {
        image_url: 'finder2.jpg',
      },
      {
        image_url: 'finder5.jpg',
      },
      {
        image_url: 'finder6.jpg',
      },
      {
        image_url: 'finder7.jpg',
      },
      {
        image_url: 'finder8.jpg',
      },
    ],
  },
}

export default projectsData
