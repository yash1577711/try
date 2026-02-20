import { getCloudflareImageUrl } from "@/utils/imageOptimizer";

const R2 = "https://pub-578746ac665d4b0fa9687c905abf2de1.r2.dev";

const cf = (path: string, w = 800) =>
  getCloudflareImageUrl(`${R2}${path}`, {
    width: w,
    quality: 55,
    format: "avif",
  });

export const categoryImages = {
  heroImage: cf("/categories/openart-image_4jzDKRDp_1752592022177_raw_1752593656366.jpg", 600),

  protectiveHairstyles: cf("/categories/image_1752609108019.png"),
  braids: cf("/categories/image_1752609108019.png"),
  cornrows: cf("/categories/image_1752609191334.png"),
  weave: cf("/categories/image_1752609222661.png"),
  crochetBraids: cf("/categories/image_1752609349892.png"),
  twists: cf("/categories/image_1752609454019.png"),
  fauxLocs: cf("/categories/image_1752609676956.png"),

  specialOccasions: cf("/categories/image_1752599192160.png"),
  promHairstyles: cf("/categories/image_1752612734643.png"),
  weddingHairstyles: cf("/categories/image_1752613152252.png"),
  eccentricHairstyles: cf("/categories/image_1752613505917.png"),

  beSexy: cf("/categories/image_1752599359464.png"),
  knotlessBraids: cf("/categories/image_1752621998809.png"),
  fulaniBraids: cf("/categories/image_1752623565048.png"),
  goddessFauxLocs: cf("/categories/image_1752623613548.png"),
  goddessBraids: cf("/categories/image_1752624033962.png"),
  swirlBraids: cf("/categories/image_1752623981475.png"),
  lemonadeBraids: cf("/categories/BeSexy/image 16.png"),
  ponytails: cf("/categories/BeSexy/image 19.png"),
  senegaleseTwists: cf("/categories/BeSexy/image 22.png"),

  lashUp: cf("/categories/image_1752600116950.png"),
  classicLashes: cf("/categories/image_1752633943122.png"),
  volumeLashes: cf("/categories/image_1752634008091.png"),
  lashLift: cf("/categories/image_1752634025721.png"),
  hybridLashes: cf("/categories/image_1752634178083.png"),
  megaVolumeLashes: cf("/categories/image_1752634195931.png"),
  refillTouchUp: cf("/categories/image_1752634261367.png"),

  inRush: cf("/categories/image_1752599394342.png"),
  wigInstall: cf("/categories/wig-install.png"),
  bantuKnots: cf("/categories/bantu-knots.png"),
  hairExtensions: cf("/categories/hair-extensions.png"),
  womensHaircuts: cf("/categories/womens-haircuts.png"),

  makeupVibes: cf("/categories/openart-image_W3r7DX8S_1751657876791_raw_1752599528584.jpg"),
  makeupEvent: cf("/categories/MakeupVibes/image 110.png"),
  makeupTraditional: cf("/categories/MakeupVibes/image 80.png"),

  nails: cf("/categories/NailVibes/image 52.png"),
  nailManicure: cf("/categories/NailVibes/image 52.png"),
  nailPedicure: cf("/categories/NailVibes/image 57.png"),

  hairCareColor: cf("/categories/image_1752600166062.png"),
  hairRelaxing: cf("/categories/HairCare&Color/image 42.png"),
  hairTreatment: cf("/categories/HairCare&Color/image 46.png"),
  hairColor: cf("/categories/HairCare&Color/image 41.png"),
  balayage: cf("/categories/HairCare&Color/image 40.png"),

  littleOnes: cf("/categories/image_1752600228753.png"),
  kidsTwists: cf("/categories/forYourLittleOnes/image 50.png"),
  kidsBraids: cf("/categories/forYourLittleOnes/image 49.png"),
  kidsCornrows: cf("/categories/forYourLittleOnes/image 48.png"),

  sleekBlowout: cf("/categories/image_1752600361380.png"),
  blowout: cf("/categories/SleekorBlowout/image_47.png"),
  hairStraightening: cf("/categories/SleekorBlowout/image_45.png"),

  locsUniverse: cf("/categories/image_1752600498727.png"),
  starterLocs: cf("/categories/LocsUniverse/image_38.png"),
  locsExtensions: cf("/categories/LocsUniverse/image_39.png"),
  locsRootRetouch: cf("/categories/LocsUniverse/image_37.png"),

  customWigs: cf("/categories/Wig_Care/e7f39dde-4e9f-4848-828b-c81d03d6182b.jpg"),
  wigMaintenance: cf("/categories/Wig_Care/WhatsApp_Image_2025-12-18_at_03.43.21.jpeg"),
  wigMaking: cf("/categories/Wig_Care/customWigCAre07.06.jpeg"),

  waxing: cf("/categories/Waxing/c1626c81-af8e-4112-9089-212e93779b83.jpg"),
  armLegWaxing: cf("/categories/Waxing/01dd089a-d524-4ad3-a5b6-edfe1d5036d0.png"),
  bikiniBrazilianWaxing: cf("/categories/Waxing/9dfbaf0f-d245-4f77-8c14-d2ecc8492e7b.png"),
  fullBodyWaxing: cf("/categories/Waxing/01eff806-ba76-4a75-be44-48378eeaeb9e.png"),
  facialWaxing: cf("/categories/Waxing/07999af6-6a06-4210-a535-6f3cb4590441.png"),
  underarmsWaxing: cf("/categories/Waxing/3ce94bef-5da5-497f-be4f-08e39fa83eb0.png"),

  skincare: cf("/categories/skincare/817de80a-4dcd-4b40-b775-2c01daaeb8d5.jpg"),
  facialRejuvenation: cf("/categories/skincare/facial_rejuvenation.jpeg"),
  microdermabrasion: cf("/categories/skincare/Microdermabrasion.jpeg"),
  microneedling: cf("/categories/skincare/microneedling.jpeg"),
  customizedFacialCare: cf("/categories/skincare/customised_facial_care.jpeg"),

  brows: cf("/categories/Brows/4584bc7f-865b-4964-ab5d-356762921bed.png"),
  eyebrowShaping: cf("/categories/Brows/eyebrow_shaping.jpeg"),
  eyebrowTinting: cf("/categories/Brows/eyebrow_tinting.jpeg"),
  browLamination: cf("/categories/Brows/brow_lamination.jpeg"),
  microblading: cf("/categories/Brows/microblading.jpeg"),
};
