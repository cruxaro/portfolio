// Personal photo collection (23 photographs, all served exactly as supplied).
// All 23 photographs are served locally from /public/moments.
// w / h are the true pixel dimensions, used for aspect-ratio boxes (no layout shift, no cropping).
const P = (id, w, h, src = `/moments/${id}.webp`) => ({ id, src, w, h });

// Curated first view (12 on desktop, the first 8 on phones); the rest appears with "More moments".
export const initialMoments = [
  P("IMG_2114", 1600, 900),
  P("IMG_1031", 1200, 1600),
  P("IMG_2889", 1201, 1600),
  P("IMG_9301", 1600, 1200),
  P("IMG_2148", 900, 1600),
  P("IMG_6756", 1600, 900),
  P("IMG_3484", 1200, 1600),
  P("IMG_3161", 1200, 1600),
  P("IMG_9510", 1600, 1200),
  P("IMG_1450", 1066, 1600),
  P("IMG_2824", 1600, 900),
  P("IMG_3169", 1066, 1600),
];

export const moreMoments = [
  P("IMG_1032", 967, 1600),
  P("IMG_2809", 1066, 1600),
  P("IMG_9402", 1600, 1200),
  P("IMG_1977", 1066, 1600),
  P("IMG_5653", 1066, 1600),
  P("IMG_2233", 1200, 1600),
  P("IMG_3456", 1067, 1600),
  P("IMG_3170", 1066, 1600),
  P("IMG_3647", 1066, 1600),
  P("IMG_5284", 1066, 1600),
  P("IMG_9404", 1066, 1600),
];

export const appleMusicUrl = "https://music.apple.com/profile/wakeupsid";
