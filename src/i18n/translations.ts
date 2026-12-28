import type { PoseCategoryId, SubCategoryId } from '@/types/pose';

export type AppLanguage = 'vi' | 'en';

export interface Translations {
  tabs: {
    explore: string;
    favorites: string;
    gallery: string;
  };
  categories: Record<PoseCategoryId, string>;
  subCategories: Record<SubCategoryId, string>;
  explore: {
    subtitle: string;
    syncing: string;
    searchPlaceholder: string;
    emptyTitle: string;
    emptyDesc: string;
    resetFilters: string;
    offlineBadge: string;
  };
  favorites: {
    title: string;
    countLabel: (count: number) => string;
    emptyTitle: string;
    emptyDesc: string;
    exploreBtn: string;
  };
  gallery: {
    title: string;
    subtitle: string;
    saved: string;
    temp: string;
    emptyTitle: string;
    emptyDesc: string;
  };
  offline: {
    title: string;
    connectedTitle: string;
    localTitle: string;
    connectedDesc: (count: number) => string;
    localDesc: string;
    storageUsed: string;
    syncBtn: string;
    syncingBtn: string;
    packsTitle: string;
    downloadPack: string;
    removePack: string;
    clearAll: string;
    clearConfirmTitle: string;
    clearConfirmDesc: string;
    cancel: string;
    confirm: string;
    posesUnit: string;
  };
  preview: {
    title: string;
    compare: string;
    comparing: string;
    save: string;
    saved: string;
    share: string;
    retake: string;
    delete: string;
    deleteConfirmTitle: string;
    deleteConfirmDesc: string;
    referenceLabel: string;
    yourShotLabel: string;
    saveErrorTitle: string;
    saveErrorDesc: string;
  };
  difficulty: {
    easy: string;
    medium: string;
    hard: string;
  };
  camera: {
    permissionTitle: string;
    permissionDesc: string;
    grantPermission: string;
    goBack: string;
    captureErrorTitle: string;
    captureErrorDesc: string;
    processErrorTitle: string;
    processErrorDesc: string;
    opacity: string;
    flip: string;
    lock: string;
    locked: string;
    reset: string;
    outline: string;
    tips: string;
    saveOffline: string;
    savedOffline: string;
  };
  photobooth: {
    entryLabel: string;
    title: string;
    stripLayout: string;
    gridLayout: string;
    manualTimer: string;
    shotCounter: (current: number, total: number) => string;
    retakeSlotHint: string;
    startSession: string;
    nextShot: string;
    packs: {
      trending: string;
      'ao-dai': string;
      cafe: string;
      couple: string;
      random: string;
      none: string;
    };
    editorTitle: string;
    swapHint: string;
    framesTitle: string;
    frames: {
      classic_white: string;
      noir_black: string;
      film_35mm: string;
      cream_editorial: string;
      tet_red_gold: string;
    };
    captionPlaceholder: string;
    showDate: string;
    retakeAll: string;
    savePhotobooth: string;
    savedPhotobooth: string;
    share: string;
    exportErrorTitle: string;
    exportErrorDesc: string;
    changeSlotPose: (slot: number) => string;
    pickPoseTitle: (slot: number) => string;
    noOutlineOption: string;
  };
  onboarding: {
    skip: string;
    next: string;
    start: string;
    done: string;
    slides: {
      title: string;
      desc: string;
    }[];
  };
  coachTips: {
    camera: string;
    photobooth: string;
  };
  menu: {
    title: string;
    subtitle: string;
    sectionFeatures: string;
    offlineTitle: string;
    offlineDesc: (count: number) => string;
    guideTitle: string;
    guideDesc: string;
    sectionCommunity: string;
    likeTitle: string;
    likeDesc: string;
    likedBadge: string;
    ratePrompt: string;
    rateThanks: (stars: number) => string;
    shareTitle: string;
    shareDesc: string;
    shareError: string;
    versionLabel: (version: string) => string;
  };
}

export const TRANSLATIONS: Record<AppLanguage, Translations> = {
  vi: {
    tabs: {
      explore: 'Khám phá',
      favorites: 'Yêu thích',
      gallery: 'Đã chụp',
    },
    categories: {
      trending: 'Trending',
      female: 'Nữ',
      male: 'Nam',
      couple: 'Cặp đôi',
      group: 'Nhóm / GĐ',
      all: 'Tất cả',
    },
    subCategories: {
      all: 'Tất cả',
      cafe: 'Quán café',
      'ao-dai': 'Tết / Áo dài',
      portrait: 'Chân dung',
      dynamic: 'Năng động',
      beach: 'Biển',
      street: 'Đường phố',
      travel: 'Du lịch',
      family: 'Gia đình',
    },
    explore: {
      subtitle: 'Chọn dáng cho buổi chụp của bạn',
      syncing: 'Đang đồng bộ kho dáng từ Cloudflare R2...',
      searchPlaceholder: 'Tìm dáng pose (café, Tết, áo dài, biển...)',
      emptyTitle: 'Chưa tìm thấy dáng phù hợp',
      emptyDesc: 'Thử xóa bộ lọc hoặc tìm từ khóa khác.',
      resetFilters: 'Đặt lại bộ lọc',
      offlineBadge: 'Offline',
    },
    favorites: {
      title: 'Yêu thích',
      countLabel: (count) => `${count} dáng đã lưu trên máy`,
      emptyTitle: 'Chưa có dáng yêu thích',
      emptyDesc: 'Chạm biểu tượng trái tim trên bất kỳ dáng pose nào để lưu nhanh.',
      exploreBtn: 'Khám phá ngay',
    },
    gallery: {
      title: 'Đã chụp',
      subtitle: 'Ảnh sạch không dính khung nét, lưu trong album PoseMate',
      saved: 'Đã lưu',
      temp: 'Tạm lưu',
      emptyTitle: 'Chưa có ảnh nào',
      emptyDesc: 'Chọn một dáng pose và chụp thử để lưu vào đây.',
    },
    offline: {
      title: 'Kho Cloud & Offline',
      connectedTitle: 'Đã kết nối Cloudflare R2',
      localTitle: 'Chế độ dữ liệu cục bộ',
      connectedDesc: (count) => `Đang đồng bộ ${count} dáng từ Cloud (giữ APK/IPA siêu nhẹ).`,
      localDesc: 'Đặt EXPO_PUBLIC_POSE_CDN_URL để tải danh mục từ Cloud.',
      storageUsed: 'Dung lượng offline',
      syncBtn: 'Đồng bộ lại',
      syncingBtn: 'Đang đồng bộ...',
      packsTitle: 'Gói tải Offline theo chủ đề',
      downloadPack: 'Tải gói',
      removePack: 'Gỡ',
      clearAll: 'Xóa toàn bộ cache offline',
      clearConfirmTitle: 'Xóa dữ liệu offline?',
      clearConfirmDesc: 'Các ảnh đã tải về máy sẽ bị xóa. Bạn vẫn xem online bình thường.',
      cancel: 'Hủy',
      confirm: 'Xóa',
      posesUnit: 'dáng',
    },
    preview: {
      title: 'Xem lại ảnh',
      compare: 'So sánh mẫu',
      comparing: 'Ẩn ảnh mẫu',
      save: 'Lưu vào PoseMate',
      saved: 'Đã lưu album',
      share: 'Chia sẻ',
      retake: 'Chụp lại',
      delete: 'Xóa',
      deleteConfirmTitle: 'Xóa ảnh này khỏi Đã chụp?',
      deleteConfirmDesc: 'Bản sao đã lưu trong album điện thoại (nếu có) vẫn được giữ nguyên.',
      referenceLabel: 'Ảnh mẫu',
      yourShotLabel: 'Ảnh của bạn',
      saveErrorTitle: 'Không thể lưu ảnh',
      saveErrorDesc: 'Vui lòng cấp quyền thư viện ảnh trong cài đặt máy.',
    },
    difficulty: {
      easy: 'Dễ',
      medium: 'Vừa',
      hard: 'Khó',
    },
    camera: {
      permissionTitle: 'Cần quyền truy cập Camera',
      permissionDesc: 'PoseMate sử dụng camera để hiển thị khung nét gợi ý tạo dáng trực tiếp.',
      grantPermission: 'Cấp quyền Camera',
      goBack: 'Quay lại',
      captureErrorTitle: 'Không thể chụp ảnh',
      captureErrorDesc: 'Vui lòng thử lại sau giây lát.',
      processErrorTitle: 'Lỗi chụp ảnh',
      processErrorDesc: 'Không thể xử lý ảnh vừa chụp. Vui lòng thử lại.',
      opacity: 'Độ mờ',
      flip: 'Lật',
      lock: 'Khóa',
      locked: 'Đã khóa',
      reset: 'Đặt lại',
      outline: 'Khung',
      tips: 'Gợi ý',
      saveOffline: 'Lưu offline',
      savedOffline: 'Đã lưu',
    },
    photobooth: {
      entryLabel: 'Photobooth',
      title: 'Photobooth 4 kiểu',
      stripLayout: 'Dải 1×4',
      gridLayout: 'Lưới 2×2',
      manualTimer: 'Thủ công',
      shotCounter: (current, total) => `Tấm ${current}/${total}`,
      retakeSlotHint: 'Chạm ô bất kỳ để chụp lại',
      startSession: 'Bắt đầu chụp 4 tấm',
      nextShot: 'Chụp ngay',
      packs: {
        trending: 'Trending',
        'ao-dai': 'Tết / Áo dài',
        cafe: 'Quán café',
        couple: 'Cặp đôi',
        random: 'Ngẫu nhiên',
        none: 'Tự do',
      },
      editorTitle: 'Studio Photobooth',
      swapHint: 'Chạm 2 ảnh bất kỳ để đổi vị trí',
      framesTitle: 'Khung viền',
      frames: {
        classic_white: 'Trắng cổ điển',
        noir_black: 'Đen Noir',
        film_35mm: 'Phim 35mm',
        cream_editorial: 'Giấy kem',
        tet_red_gold: 'Tết Đỏ Vàng',
      },
      captionPlaceholder: 'Chú thích ngắn (VD: Tết 2026)',
      showDate: 'Hiện ngày chụp',
      retakeAll: 'Chụp lại',
      savePhotobooth: 'Lưu Photobooth',
      savedPhotobooth: 'Đã lưu vào PoseMate',
      share: 'Chia sẻ',
      exportErrorTitle: 'Không thể xuất ảnh',
      exportErrorDesc: 'Vui lòng thử lại hoặc kiểm tra quyền thư viện ảnh.',
      changeSlotPose: (slot) => `Đổi dáng tấm ${slot}`,
      pickPoseTitle: (slot) => `Chọn dáng cho tấm ${slot}`,
      noOutlineOption: 'Không dùng khung nét (Tự do)',
    },
    onboarding: {
      skip: 'Bỏ qua',
      next: 'Tiếp tục',
      start: 'Bắt đầu ngay',
      done: 'Đã hiểu',
      slides: [
        {
          title: 'Chọn dáng theo bối cảnh',
          desc: 'Duyệt nhanh kho dáng theo chủ đề Trending, Tết / Áo dài, Quán café, Cặp đôi hay Nhóm bạn và bật xem trước khung nét.',
        },
        {
          title: 'Canh dáng ngay trên Camera',
          desc: 'Khung nét hiển thị trực tiếp trên màn hình chụp để dễ vào dáng. Đổi màu nét, độ mờ, lật ngang — ảnh lưu ra luôn sạch.',
        },
        {
          title: 'Photobooth 4 kiểu tự động',
          desc: 'Chụp dải 1×4 hoặc lưới 2×2 có đếm ngược, tự đổi dáng theo bộ hoặc chọn riêng từng tấm, tùy chỉnh 5 khung viền Studio.',
        },
        {
          title: 'Dùng mượt cả khi Offline',
          desc: 'Tải trước các gói dáng yêu thích để chụp ở nơi không có mạng. Mọi ảnh HD được lưu gọn trong album PoseMate.',
        },
      ],
    },
    coachTips: {
      camera: 'Mẹo: Chỉnh độ mờ, màu nét & lật ngang ở thanh dưới. Ảnh chụp ra không dính khung nét.',
      photobooth: 'Mẹo: Chạm ô 1–4 để chụp lại hoặc đổi dáng riêng cho từng lượt trước khi bấm chụp.',
    },
    menu: {
      title: 'Tiện ích & Ứng dụng',
      subtitle: 'Quản lý dữ liệu, hướng dẫn và ủng hộ PoseMate',
      sectionFeatures: 'Tính năng & Hỗ trợ',
      offlineTitle: 'Kho Cloud & Offline',
      offlineDesc: (count) => (count > 0 ? `Đã tải ${count} dáng để dùng offline` : 'Tải gói dáng dùng không cần mạng'),
      guideTitle: 'Hướng dẫn sử dụng',
      guideDesc: 'Xem lại 4 bước làm quen nhanh với PoseMate',
      sectionCommunity: 'Cộng đồng & Ủng hộ',
      likeTitle: 'Thích & Đánh giá PoseMate',
      likeDesc: 'Chạm số sao để gửi đánh giá nhanh',
      likedBadge: 'Đã thích',
      ratePrompt: 'Bạn thấy PoseMate thế nào?',
      rateThanks: (stars) => `Cảm ơn bạn đã đánh giá ${stars}/5 sao!`,
      shareTitle: 'Chia sẻ cho bạn bè',
      shareDesc: 'Gửi PoseMate qua tin nhắn hoặc mạng xã hội',
      shareError: 'Thiết bị không hỗ trợ chia sẻ trực tiếp.',
      versionLabel: (version) => `PoseMate v${version}`,
    },
  },
  en: {
    tabs: {
      explore: 'Explore',
      favorites: 'Favorites',
      gallery: 'Gallery',
    },
    categories: {
      trending: 'Trending',
      female: 'Female',
      male: 'Male',
      couple: 'Couple',
      group: 'Group',
      all: 'All',
    },
    subCategories: {
      all: 'All',
      cafe: 'Cafe',
      'ao-dai': 'Tet / Ao Dai',
      portrait: 'Portrait',
      dynamic: 'Dynamic',
      beach: 'Beach',
      street: 'Street',
      travel: 'Travel',
      family: 'Family',
    },
    explore: {
      subtitle: 'Pick a pose for your shoot',
      syncing: 'Syncing pose catalog from Cloudflare R2...',
      searchPlaceholder: 'Search poses (cafe, Tet, ao dai, beach...)',
      emptyTitle: 'No matching poses found',
      emptyDesc: 'Try clearing filters or searching another keyword.',
      resetFilters: 'Reset filters',
      offlineBadge: 'Offline',
    },
    favorites: {
      title: 'Favorites',
      countLabel: (count) => `${count} poses saved on device`,
      emptyTitle: 'No favorite poses yet',
      emptyDesc: 'Tap the heart icon on any pose card to save it here.',
      exploreBtn: 'Explore poses',
    },
    gallery: {
      title: 'Gallery',
      subtitle: 'Clean shots without outlines, saved to PoseMate album',
      saved: 'Saved',
      temp: 'Draft',
      emptyTitle: 'No photos yet',
      emptyDesc: 'Pick a pose and take a shot to see it here.',
    },
    offline: {
      title: 'Cloud & Offline Packs',
      connectedTitle: 'Connected to Cloudflare R2',
      localTitle: 'Local starter mode',
      connectedDesc: (count) => `Syncing ${count} poses from Cloud (keeping app lightweight).`,
      localDesc: 'Set EXPO_PUBLIC_POSE_CDN_URL to load poses from Cloud.',
      storageUsed: 'Offline storage',
      syncBtn: 'Sync now',
      syncingBtn: 'Syncing...',
      packsTitle: 'Offline packs by theme',
      downloadPack: 'Download',
      removePack: 'Remove',
      clearAll: 'Clear all offline cache',
      clearConfirmTitle: 'Clear offline data?',
      clearConfirmDesc: 'Downloaded pose photos will be deleted. You can still browse online.',
      cancel: 'Cancel',
      confirm: 'Delete',
      posesUnit: 'poses',
    },
    preview: {
      title: 'Review Photo',
      compare: 'Compare pose',
      comparing: 'Hide reference',
      save: 'Save to PoseMate',
      saved: 'Saved to album',
      share: 'Share',
      retake: 'Retake',
      delete: 'Delete',
      deleteConfirmTitle: 'Remove from Gallery?',
      deleteConfirmDesc: 'Copies already saved to your device photo album will remain intact.',
      referenceLabel: 'Reference',
      yourShotLabel: 'Your shot',
      saveErrorTitle: 'Could not save photo',
      saveErrorDesc: 'Please allow photo library permission in Settings.',
    },
    difficulty: {
      easy: 'Easy',
      medium: 'Medium',
      hard: 'Hard',
    },
    camera: {
      permissionTitle: 'Camera Permission Needed',
      permissionDesc: 'PoseMate uses your camera to display live pose outlines while shooting.',
      grantPermission: 'Allow Camera',
      goBack: 'Go Back',
      captureErrorTitle: 'Capture failed',
      captureErrorDesc: 'Please try again in a moment.',
      processErrorTitle: 'Photo error',
      processErrorDesc: 'Could not process the photo. Please try again.',
      opacity: 'Opacity',
      flip: 'Flip',
      lock: 'Lock',
      locked: 'Locked',
      reset: 'Reset',
      outline: 'Guide',
      tips: 'Tips',
      saveOffline: 'Save offline',
      savedOffline: 'Saved',
    },
    photobooth: {
      entryLabel: 'Photobooth',
      title: '4-Shot Photobooth',
      stripLayout: '1×4 Strip',
      gridLayout: '2×2 Grid',
      manualTimer: 'Manual',
      shotCounter: (current, total) => `Shot ${current}/${total}`,
      retakeSlotHint: 'Tap any slot to retake',
      startSession: 'Start 4-shot session',
      nextShot: 'Shoot now',
      packs: {
        trending: 'Trending',
        'ao-dai': 'Tet / Ao Dai',
        cafe: 'Cafe',
        couple: 'Couple',
        random: 'Random',
        none: 'Free',
      },
      editorTitle: 'Photobooth Studio',
      swapHint: 'Tap two photos to swap positions',
      framesTitle: 'Frame theme',
      frames: {
        classic_white: 'Classic White',
        noir_black: 'Noir Black',
        film_35mm: '35mm Film',
        cream_editorial: 'Cream Paper',
        tet_red_gold: 'Tet Red Gold',
      },
      captionPlaceholder: 'Short caption (e.g. Tet 2026)',
      showDate: 'Show date stamp',
      retakeAll: 'Retake',
      savePhotobooth: 'Save Photobooth',
      savedPhotobooth: 'Saved to PoseMate',
      share: 'Share',
      exportErrorTitle: 'Export failed',
      exportErrorDesc: 'Please try again or check photo library permission.',
      changeSlotPose: (slot) => `Pose #${slot}`,
      pickPoseTitle: (slot) => `Choose pose for shot ${slot}`,
      noOutlineOption: 'No pose guide (Free)',
    },
    onboarding: {
      skip: 'Skip',
      next: 'Next',
      start: 'Get Started',
      done: 'Got it',
      slides: [
        {
          title: 'Browse poses by vibe',
          desc: 'Filter quickly across Trending, Tet / Ao Dai, Cafe, Couple, or Group packs and toggle outline previews right on cards.',
        },
        {
          title: 'Line up on live Camera',
          desc: 'Follow clean outlines right over the viewfinder. Adjust opacity, color, or flip horizontally — saved photos stay clean.',
        },
        {
          title: '4-Shot Photobooth Mode',
          desc: 'Shoot 1×4 strips or 2×2 grids with auto-countdown, per-shot custom poses, and 5 Studio frame themes.',
        },
        {
          title: 'Ready even Offline',
          desc: 'Download pose packs for trips without signal. All HD photos are saved neatly to your PoseMate album.',
        },
      ],
    },
    coachTips: {
      camera: 'Tip: Adjust opacity, color, or flip below. Captured photos never include the outline.',
      photobooth: 'Tip: Tap slot 1–4 to retake or pick a custom pose for that individual shot.',
    },
    menu: {
      title: 'Menu & More',
      subtitle: 'Offline packs, guide, and app feedback',
      sectionFeatures: 'Features & Help',
      offlineTitle: 'Cloud & Offline Packs',
      offlineDesc: (count) => (count > 0 ? `${count} poses saved for offline use` : 'Download packs to shoot without internet'),
      guideTitle: 'Quick Guide',
      guideDesc: 'Replay the 4-step walkthrough anytime',
      sectionCommunity: 'Community & Support',
      likeTitle: 'Like & Rate PoseMate',
      likeDesc: 'Tap stars to share your quick rating',
      likedBadge: 'Liked',
      ratePrompt: 'How do you like PoseMate?',
      rateThanks: (stars) => `Thanks for rating us ${stars}/5 stars!`,
      shareTitle: 'Share with friends',
      shareDesc: 'Send PoseMate via messages or social apps',
      shareError: 'Direct sharing is not supported on this device.',
      versionLabel: (version) => `PoseMate v${version}`,
    },
  },
};
