const config = {
  cloudinaryUrl: 'https://res.cloudinary.com/dv7ollzw5/',
  // Background video: scaled up to 1920 wide from the 1320px original, at a higher bitrate than
  // q_auto (about 2.2 Mbps against 1.1), which removes most of the blockiness. H.264 so the
  // WebGL trail can read it in every browser.
  videoTransform: 'f_mp4,vc_h264:high,q_70,w_1920,c_scale',
} as const

export default config
