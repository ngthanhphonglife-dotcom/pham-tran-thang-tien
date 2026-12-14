import { Lang, getLang } from './i18n';

export interface BiText {
  vi: string;
  en: string;
}

export interface PrologueLine {
  speaker: string;
  text: BiText;
}

export interface CharacterDef {
  id: 'diep_van_sinh' | 'to_mien' | 'lam_thanh_dao' | 'tham_mac';
  name: string;
  role: BiText;
  bio: BiText;
  quote: BiText;
  shortQuote: BiText;
  talentName: BiText;
  talentDesc: BiText;
  sprite: string | null;
  portrait: string;
  emblem: string;
  accent: string;
  stats: {
    linhCan: number;
    duocLy: number;
    voDao: number;
    camKy: number;
  };
  prologue: PrologueLine[];
}

export function bi(txt: BiText, lang: Lang = getLang()): string {
  return lang === 'en' ? txt.en : txt.vi;
}

export const LOADING_TIPS: BiText[] = [
  {
    vi: 'Mẹo: Tu tiên không cần vội — mỗi hơi thở đều giúp linh khí lắng đọng.',
    en: 'Tip: Ascension takes patience — every calm breath gathers Spirit Qi.',
  },
  {
    vi: 'Mẹo: Tại Thanh Khê Thôn, câu cá, hái thuốc hay đánh cờ đều có thể gặp kỳ ngộ.',
    en: 'Tip: In Thanh Khê Village, fishing, herbalism, or Go can spark rare encounters.',
  },
  {
    vi: 'Mẹo: Bốn nhân vật, bốn con đường khác nhau — hãy chọn thiên phú hợp với bạn.',
    en: 'Tip: Four heroes, four unique paths — pick the talent that fits your style.',
  },
  {
    vi: 'Mẹo: Khi rời khỏi game, nhân vật vẫn tự tĩnh tọa tích lũy linh khí.',
    en: 'Tip: Even while you are away, your hero meditates to gather Spirit Qi.',
  },
];

export const CHARACTERS: CharacterDef[] = [
  {
    id: 'diep_van_sinh',
    name: 'Diệp Vân Sinh',
    role: { vi: 'Nam · Thiếu Niên Làng Quê', en: 'Male · Village Youth' },
    bio: {
      vi: 'Lớn lên ở Thanh Khê Thôn với chiếc áo vá và quạt lá cọ. Nhặt được Hạt Giống Kỳ Lạ, kiên trì từng bước tiến vào tiên đạo.',
      en: 'Raised in Thanh Khê Village with a patched tunic and palm fan. After finding the Mysterious Seed, he walks the immortal path step by step.',
    },
    quote: {
      vi: '“Chậm một chút cũng không sao, miễn mỗi ngày đều tiến về phía trước.”',
      en: '“Going slow is fine, as long as I move forward every single day.”',
    },
    shortQuote: {
      vi: 'Chậm một chút cũng không sao...',
      en: 'Going slow is completely fine...',
    },
    talentName: { vi: 'Hạt Giống Kỳ Lạ', en: 'Mysterious Seed' },
    talentDesc: {
      vi: 'Tốc độ lớn của Linh Thảo +30%, tu luyện offline bền bỉ.',
      en: 'Spirit Herb growth +30% and steady offline cultivation.',
    },
    sprite: './art/van_sinh_dung.png',
    portrait: './art/m3_portrait_vansinh.png',
    emblem: '🌱',
    accent: '#5a9476',
    stats: { linhCan: 72, duocLy: 78, voDao: 58, camKy: 66 },
    prologue: [
      {
        speaker: 'Diệp Vân Sinh',
        text: {
          vi: 'Sáng sớm ở Thanh Khê Thôn thật yên tĩnh… Hạt giống lạ nhặt bên bờ suối hôm qua bỗng phát sáng trong chậu đất!',
          en: 'Morning in Thanh Khê Village is so peaceful… The strange seed I found by the stream is glowing in its clay pot!',
        },
      },
      {
        speaker: 'Diệp Vân Sinh',
        text: {
          vi: 'Nghe lão dược sư nói, đây là linh chủng hiếm gặp. Nếu chăm bón bằng linh khí mỗi ngày, biết đâu ta thật sự bước được vào tiên đạo.',
          en: 'The old herbalist says it is a rare spirit seed. If I nurture it with Qi every day, I might truly enter the immortal path.',
        },
      },
      {
        speaker: 'Diệp Vân Sinh',
        text: {
          vi: 'Thôi không nghĩ nhiều nữa, bắt đầu từ một hơi thở tĩnh tâm và đi dạo quanh làng xem sao!',
          en: 'No more hesitation — let us take a calm breath and explore the village!',
        },
      },
    ],
  },
  {
    id: 'to_mien',
    name: 'Tô Miên',
    role: { vi: 'Nam · Thư Sinh Cầm Sư', en: 'Male · Guqin Scholar' },
    bio: {
      vi: 'Thư sinh nhã nhặn ôm cây cổ cầm gỗ đi khắp sơn thôn. Am hiểu cầm kỳ thi họa, câu cá tĩnh tâm và hay gặp kỳ ngộ ẩn.',
      en: 'A gentle scholar carrying his wooden guqin through mountain villages. Skilled in music, Go, and calm fishing, attracting hidden encounters.',
    },
    quote: {
      vi: '“Một khúc cổ cầm giữa sương sớm, lòng tĩnh tự khắc linh khí quy tụ.”',
      en: '“One guqin melody in morning mist — when the heart is still, Qi gathers.”',
    },
    shortQuote: {
      vi: 'Một khúc cổ cầm giữa sương sớm...',
      en: 'One guqin song in morning mist...',
    },
    talentName: { vi: 'Cầm Âm Dẫn Duyên', en: 'Resonant Melody' },
    talentDesc: {
      vi: 'Tăng phần thưởng Cầm – Kỳ, Câu cá và tỷ lệ gặp Kỳ ngộ hiếm.',
      en: 'Boosts Music, Go, Fishing rewards and rare encounter rate.',
    },
    sprite: './art/to_mien_dung.png',
    portrait: './art/m3_portrait_tomien.png',
    emblem: '🎵',
    accent: '#4f7d8c',
    stats: { linhCan: 75, duocLy: 62, voDao: 55, camKy: 94 },
    prologue: [
      {
        speaker: 'Tô Miên',
        text: {
          vi: 'Khói bếp Thanh Khê Thôn bay lên giữa rừng trúc, tiếng suối chảy hòa cùng dây cầm thật dễ chịu.',
          en: 'Hearth smoke rises through the bamboo grove, and the stream harmonizes softly with my guqin strings.',
        },
      },
      {
        speaker: 'Tô Miên',
        text: {
          vi: 'Người đời tìm tiên trên đỉnh mây cao, còn ta tin rằng tiên duyên ẩn ngay trong tách trà, ván cờ và khúc nhạc đời thường.',
          en: 'Others seek immortality atop high clouds, yet I believe destiny hides within a warm cup of tea, a Go board, and quiet music.',
        },
      },
      {
        speaker: 'Tô Miên',
        text: {
          vi: 'Đặt cây cổ cầm ngay ngắn rồi, hôm nay hãy bắt đầu hành trình tu tâm của riêng mình thôi.',
          en: 'My guqin is tuned and ready — let us begin a peaceful journey of cultivation today.',
        },
      },
    ],
  },
  {
    id: 'lam_thanh_dao',
    name: 'Lâm Thanh Dao',
    role: { vi: 'Nữ · Dược Đồng Y Quán', en: 'Female · Apothecary Apprentice' },
    bio: {
      vi: 'Đệ tử nhỏ của y quán đầu làng, thông thạo trăm loại thảo mộc. Giỏi chẩn bệnh cứu người và luyện đan dược thượng phẩm.',
      en: 'Young apprentice of the village apothecary who knows a hundred herbs. Gifted in healing villagers and refining superior pills.',
    },
    quote: {
      vi: '“Thảo mộc hữu linh, biết lắng nghe đất trời sẽ chế được tiên đan.”',
      en: '“Every herb holds spirit — listen to heaven and earth to brew immortal pills.”',
    },
    shortQuote: {
      vi: 'Thảo mộc hữu linh, đất trời hòa điệu...',
      en: 'Every herb holds gentle spirit...',
    },
    talentName: { vi: 'Diệu Thủ Hồi Xuân', en: 'Healing Touch' },
    talentDesc: {
      vi: 'Chẩn bệnh nhận thêm Danh Vọng, luyện đan có tỷ lệ ra Thượng Phẩm.',
      en: 'Extra Reputation from healing and higher chance for Superior Pills.',
    },
    sprite: './art/lam_thanh_dao_dung.png',
    portrait: './art/m3_portrait_thanhdao.png',
    emblem: '🌿',
    accent: '#c87266',
    stats: { linhCan: 70, duocLy: 96, voDao: 52, camKy: 74 },
    prologue: [
      {
        speaker: 'Lâm Thanh Dao',
        text: {
          vi: 'Sương mai vẫn còn đọng trên lá thuốc sau y quán! Hôm nay có mấy vị dân làng hẹn sang bắt mạch.',
          en: 'Morning dew still sparkles on the herb leaves behind the clinic! Several villagers are coming for check-ups today.',
        },
      },
      {
        speaker: 'Lâm Thanh Dao',
        text: {
          vi: 'Sư phụ từng dặn: y đạo và tiên đạo vốn chung một gốc — cứu một người cũng là tích thêm một phần công đức tu hành.',
          en: 'Master taught me that healing and cultivation share one root — every life helped adds merit to our Dao.',
        },
      },
      {
        speaker: 'Lâm Thanh Dao',
        text: {
          vi: 'Giỏ thuốc đã sẵn sàng, mình ra sân hít thở linh khí rồi mở cửa y quán nhé!',
          en: 'My herb basket is ready — let us breathe in the morning Qi and open the clinic!',
        },
      },
    ],
  },
  {
    id: 'tham_mac',
    name: 'Thẩm Thanh Y',
    role: { vi: 'Nữ · Tiểu Kiếm Hiệp', en: 'Female · Young Swordswoman' },
    bio: {
      vi: 'Nữ hiệp trẻ mang thanh kiếm gỗ khắc phù, thích phiêu bạt rừng trúc và luận võ trên lôi đài. Gan dạ nhưng biết tiến thoái.',
      en: 'A spirited young swordswoman carrying a rune-carved wooden blade. Loves bamboo-grove training and fair arena duels.',
    },
    quote: {
      vi: '“Kiếm trong tay không để tranh thắng, mà để bảo vệ người bên cạnh.”',
      en: '“A blade is not for pride, but to protect those standing beside me.”',
    },
    shortQuote: {
      vi: 'Kiếm trong tay bảo vệ người thân...',
      en: 'This blade protects those I cherish...',
    },
    talentName: { vi: 'Kiếm Tâm Thông Minh', en: 'Clear Sword Heart' },
    talentDesc: {
      vi: 'Tăng sát thương & phá chiêu khi Tỷ Thí, mở khóa Khinh công sớm.',
      en: 'Boosts Duel damage & stance breaks, with agile Wind Dash mastery.',
    },
    sprite: './art/tham_thanh_y_dung.png',
    portrait: './art/m3_portrait_thanhy.png',
    emblem: '⚔️',
    accent: '#536c91',
    stats: { linhCan: 68, duocLy: 54, voDao: 95, camKy: 60 },
    prologue: [
      {
        speaker: 'Thẩm Thanh Y',
        text: {
          vi: 'Gió sớm thổi qua rừng trúc Thanh Khê nghe vù vù — thật thích hợp để luyện một bài kiếm pháp!',
          en: 'Morning wind sweeps through the Thanh Khê bamboo grove — perfect weather for sword practice!',
        },
      },
      {
        speaker: 'Thẩm Thanh Y',
        text: {
          vi: 'Muốn đi xa trên giang hồ, kiếm phải nhanh mà lòng phải tĩnh. Luyện vững căn cơ ở đây trước khi lên Vân Mộc Tông thôi.',
          en: 'To travel far in the Jianghu, the sword must be swift and the heart calm. Let us build a strong foundation before Vân Mộc Sect.',
        },
      },
      {
        speaker: 'Thẩm Thanh Y',
        text: {
          vi: 'Thắt chặt đai kiếm rồi, xuất phát nào!',
          en: 'Sword belt fastened — let us set out!',
        },
      },
    ],
  },
];

export interface RealmDef {
  name: BiText;
  need: number;
  baseRate: number;
}

export const REALMS: RealmDef[] = [
  { name: { vi: 'Phàm Nhân', en: 'Mortal' }, need: 20, baseRate: 1 },
  { name: { vi: 'Luyện Khí Tầng 1', en: 'Qi Refining I' }, need: 80, baseRate: 2 },
  { name: { vi: 'Luyện Khí Tầng 2', en: 'Qi Refining II' }, need: 260, baseRate: 4 },
  { name: { vi: 'Luyện Khí Tầng 3', en: 'Qi Refining III' }, need: 750, baseRate: 8 },
  { name: { vi: 'Trúc Cơ Sơ Kỳ', en: 'Foundation Early' }, need: 2200, baseRate: 20 },
  { name: { vi: 'Trúc Cơ Trung Kỳ', en: 'Foundation Mid' }, need: 5800, baseRate: 42 },
  { name: { vi: 'Kim Đan Sơ Kỳ', en: 'Golden Core Early' }, need: 14500, baseRate: 88 },
];

export function fmt(n: number): string {
  if (!Number.isFinite(n) || n < 0) return '∞';
  if (n >= 1e6) return (n / 1e6).toFixed(2) + 'M';
  if (n >= 1e4) return (n / 1e3).toFixed(1) + 'K';
  return Math.floor(n).toLocaleString(getLang() === 'en' ? 'en-US' : 'vi-VN');
}
