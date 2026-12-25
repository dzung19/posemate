import type { ImageSource } from 'expo-image';

export type PoseCategoryId = 'all' | 'trending' | 'female' | 'male' | 'couple' | 'group';

export type SubCategoryId =
  | 'all'
  | 'cafe'
  | 'ao-dai'
  | 'dynamic'
  | 'portrait'
  | 'beach'
  | 'street'
  | 'travel'
  | 'family';

export type AspectRatioKey = '3:4' | '1:1' | '2:3' | '9:16';

export type OutlinePresetId =
  | 'female_cafe'
  | 'female_aodai'
  | 'female_dynamic'
  | 'female_beach'
  | 'female_portrait'
  | 'male_street'
  | 'male_cafe'
  | 'male_travel'
  | 'couple_sunset'
  | 'couple_walk'
  | 'group_friends'
  | 'family_park'
  | 'female_hair_tuck'
  | 'female_over_shoulder'
  | 'female_sit_steps'
  | 'female_flower_hold'
  | 'male_cross_arms'
  | 'male_look_away'
  | 'couple_back_hug'
  | 'group_v_line'
  | 'female_coffee_table'
  | 'female_aodai_fan'
  | 'female_jump_joy'
  | 'female_mirror_selfie'
  | 'male_pocket_walk'
  | 'male_window_sip'
  | 'male_backpack_view'
  | 'couple_cheek_smile'
  | 'couple_frame_heart'
  | 'family_lift_kid'
  | 'tet_female_mai'
  | 'tet_female_red_envelope'
  | 'tet_female_conical_hat'
  | 'tet_female_lantern'
  | 'tet_male_aodai'
  | 'tet_male_tea'
  | 'tet_couple_greeting'
  | 'tet_couple_stroll'
  | 'tet_family_portrait'
  | 'tet_group_lixi';

export interface CameraTips {
  angle: string;
  distance: string;
  lens: string;
  lighting?: string;
}

export interface PoseItem {
  id: string;
  title: string;
  subtitle: string;
  category: Exclude<PoseCategoryId, 'all' | 'trending'>;
  subCategories: Exclude<SubCategoryId, 'all'>[];
  isTrending?: boolean;
  aspectRatio: AspectRatioKey;
  /** Local bundled reference photo (used for fallback / starter pack) */
  referenceImage?: ImageSource;
  /** Cloudflare R2 / CDN URL (e.g. https://pub-xxx.r2.dev/references/female_cafe.webp) */
  remoteUrl?: string;
  /** Optional remote JSON outline URL when outline paths are hosted on R2 */
  outlineUrl?: string;
  /** Approximate download size in bytes for offline pack UI */
  sizeBytes?: number;
  /** Grouping pack id for batch offline download */
  packId?: string;
  /** Vector SVG outline preset id rendered with dual-stroke visibility on camera */
  outlinePreset: OutlinePresetId;
  /** Optional custom SVG path array for user-imported or pipeline-generated poses */
  customOutlinePaths?: string[];
  /** Number of people in frame */
  peopleCount: number;
  difficulty: 'Dễ' | 'Vừa';
  cameraTips: CameraTips;
}

export interface RemotePoseDTO {
  id: string;
  title: string;
  subtitle?: string;
  category: Exclude<PoseCategoryId, 'all' | 'trending'>;
  subCategories: Exclude<SubCategoryId, 'all'>[];
  isTrending?: boolean;
  aspectRatio: AspectRatioKey;
  /** Relative path in R2 bucket (e.g. references/female_cafe.webp) or full URL */
  referenceUrl: string;
  /** Optional relative path to JSON containing SVG paths */
  outlineUrl?: string;
  outlinePreset?: OutlinePresetId;
  customOutlinePaths?: string[];
  sizeBytes?: number;
  packId?: string;
  peopleCount?: number;
  difficulty?: 'Dễ' | 'Vừa';
  cameraTips?: CameraTips;
}

export interface RemoteCatalogManifest {
  version: number;
  updatedAt: string;
  poses: RemotePoseDTO[];
}

export interface OfflinePoseEntry {
  poseId: string;
  localImageUri: string;
  localOutlineUri?: string;
  customOutlinePaths?: string[];
  sizeBytes: number;
  downloadedAt: number;
}

export interface CategoryMeta {
  id: PoseCategoryId;
  label: string;
  icon: string;
}

export interface SubCategoryMeta {
  id: SubCategoryId;
  label: string;
}

export interface CapturedPhoto {
  id: string;
  uri: string;
  poseId: string;
  poseTitle: string;
  aspectRatio: AspectRatioKey;
  createdAt: number;
  savedToLibrary: boolean;
}
