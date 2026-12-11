export interface PrologueLine {
  speaker: string;
  text: string;
}

export interface CharacterDef {
  id: 'diep_van_sinh' | 'to_mien' | 'lam_thanh_dao' | 'tham_mac';
  name: string;
  role: string;
  bio: string;
  quote: string;
  talentName: string;
  talentDesc: string;
  sprite: string | null;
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

export const LOADING_TIPS: string[] = [
  'Mẹo: Tu tiên không cần vội — mỗi hơi thở đều giúp linh khí lắng đọng.',
  'Mẹo: Tại Thanh Khê Thôn, câu cá, hái thuốc hay đánh cờ đều có thể gặp kỳ ngộ.',
  'Mẹo: Bốn nhân vật, bốn con đường khác nhau — hãy chọn thiên phú hợp với bạn.',
  'Mẹo: Khi rời khỏi game, nhân vật vẫn tự tĩnh tọa tích lũy linh khí.',
];

export const CHARACTERS: CharacterDef[] = [
  {
    id: 'diep_van_sinh',
    name: 'Diệp Vân Sinh',
    role: 'Nam · Thiếu Niên Làng Quê',
    bio: 'Lớn lên ở Thanh Khê Thôn với chiếc áo vá và quạt lá cọ. Nhặt được Hạt Giống Kỳ Lạ, kiên trì từng bước tiến vào tiên đạo.',
    quote: '“Chậm một chút cũng không sao, miễn mỗi ngày đều tiến về phía trước.”',
    talentName: 'Hạt Giống Kỳ Lạ',
    talentDesc: 'Tốc độ lớn của Linh Thảo +30%, tu luyện offline bền bỉ.',
    sprite: './art/van_sinh_dung.png',
    emblem: '🌱',
    accent: '#5a9476',
    stats: { linhCan: 72, duocLy: 78, voDao: 58, camKy: 66 },
    prologue: [
      { speaker: 'Diệp Vân Sinh', text: 'Sáng sớm ở Thanh Khê Thôn thật yên tĩnh… Hạt giống lạ nhặt bên bờ suối hôm qua bỗng phát sáng trong chậu đất!' },
      { speaker: 'Diệp Vân Sinh', text: 'Nghe lão dược sư nói, đây là linh chủng hiếm gặp. Nếu chăm bón bằng linh khí mỗi ngày, biết đâu ta thật sự bước được vào tiên đạo.' },
      { speaker: 'Diệp Vân Sinh', text: 'Thôi không nghĩ nhiều nữa, bắt đầu từ một hơi thở tĩnh tâm và đi dạo quanh làng xem sao!' },
    ],
  },
  {
    id: 'to_mien',
    name: 'Tô Miên',
    role: 'Nam · Thư Sinh Cầm Sư',
    bio: 'Thư sinh nhã nhặn ôm cây cổ cầm gỗ đi khắp sơn thôn. Am hiểu cầm kỳ thi họa, câu cá tĩnh tâm và hay gặp kỳ ngộ ẩn.',
    quote: '“Một khúc cổ cầm giữa sương sớm, lòng tĩnh tự khắc linh khí quy tụ.”',
    talentName: 'Cầm Âm Dẫn Duyên',
    talentDesc: 'Tăng phần thưởng Cầm – Kỳ, Câu cá và tỷ lệ gặp Kỳ ngộ hiếm.',
    sprite: './art/to_mien_dung.png',
    emblem: '🎵',
    accent: '#4f7d8c',
    stats: { linhCan: 75, duocLy: 62, voDao: 55, camKy: 94 },
    prologue: [
      { speaker: 'Tô Miên', text: 'Khói bếp Thanh Khê Thôn bay lên giữa rừng trúc, tiếng suối chảy hòa cùng dây cầm thật dễ chịu.' },
      { speaker: 'Tô Miên', text: 'Người đời tìm tiên trên đỉnh mây cao, còn ta tin rằng tiên duyên ẩn ngay trong tách trà, ván cờ và khúc nhạc đời thường.' },
      { speaker: 'Tô Miên', text: 'Đặt cây cổ cầm ngay ngắn rồi, hôm nay hãy bắt đầu hành trình tu tâm của riêng mình thôi.' },
    ],
  },
  {
    id: 'lam_thanh_dao',
    name: 'Lâm Thanh Dao',
    role: 'Nữ · Dược Đồng Y Quán',
    bio: 'Đệ tử nhỏ của y quán đầu làng, thông thạo trăm loại thảo mộc. Giỏi chẩn bệnh cứu người và luyện đan dược thượng phẩm.',
    quote: '“Thảo mộc hữu linh, biết lắng nghe đất trời sẽ chế được tiên đan.”',
    talentName: 'Diệu Thủ Hồi Xuân',
    talentDesc: 'Chẩn bệnh nhận thêm Danh Vọng, luyện đan có tỷ lệ ra Thượng Phẩm.',
    sprite: './art/lam_thanh_dao_dung.png',
    emblem: '🌿',
    accent: '#c87266',
    stats: { linhCan: 70, duocLy: 96, voDao: 52, camKy: 74 },
    prologue: [
      { speaker: 'Lâm Thanh Dao', text: 'Sương mai vẫn còn đọng trên lá thuốc sau y quán! Hôm nay có mấy vị dân làng hẹn sang bắt mạch.' },
      { speaker: 'Lâm Thanh Dao', text: 'Sư phụ từng dặn: y đạo và tiên đạo vốn chung một gốc — cứu một người cũng là tích thêm một phần công đức tu hành.' },
      { speaker: 'Lâm Thanh Dao', text: 'Giỏ thuốc đã sẵn sàng, mình ra sân hít thở linh khí rồi mở cửa y quán nhé!' },
    ],
  },
  {
    id: 'tham_mac',
    name: 'Thẩm Thanh Y',
    role: 'Nữ · Tiểu Kiếm Hiệp',
    bio: 'Nữ hiệp trẻ mang thanh kiếm gỗ khắc phù, thích phiêu bạt rừng trúc và luận võ trên lôi đài. Gan dạ nhưng biết tiến thoái.',
    quote: '“Kiếm trong tay không để tranh thắng, mà để bảo vệ người bên cạnh.”',
    talentName: 'Kiếm Tâm Thông Minh',
    talentDesc: 'Tăng sát thương & phá chiêu khi Tỷ Thí, mở khóa Khinh công sớm.',
    sprite: './art/tham_thanh_y_dung.png',
    emblem: '⚔️',
    accent: '#536c91',
    stats: { linhCan: 68, duocLy: 54, voDao: 95, camKy: 60 },
    prologue: [
      { speaker: 'Thẩm Thanh Y', text: 'Gió sớm thổi qua rừng trúc Thanh Khê nghe vù vù — thật thích hợp để luyện một bài kiếm pháp!' },
      { speaker: 'Thẩm Thanh Y', text: 'Muốn đi xa trên giang hồ, kiếm phải nhanh mà lòng phải tĩnh. Luyện vững căn cơ ở đây trước khi lên Vân Mộc Tông thôi.' },
      { speaker: 'Thẩm Thanh Y', text: 'Thắt chặt đai kiếm rồi, xuất phát nào!' },
    ],
  },
];

export interface RealmDef {
  name: string;
  need: number;
  baseRate: number;
}

export const REALMS: RealmDef[] = [
  { name: 'Phàm Nhân', need: 20, baseRate: 1 },
  { name: 'Luyện Khí Tầng 1', need: 80, baseRate: 2 },
  { name: 'Luyện Khí Tầng 2', need: 260, baseRate: 4 },
  { name: 'Luyện Khí Tầng 3', need: 750, baseRate: 8 },
  { name: 'Trúc Cơ Sơ Kỳ', need: 2500, baseRate: 20 },
];

export function fmt(n: number): string {
  if (!Number.isFinite(n) || n < 0) return '∞';
  if (n >= 1e6) return (n / 1e6).toFixed(2) + 'M';
  if (n >= 1e4) return (n / 1e3).toFixed(1) + 'K';
  return Math.floor(n).toLocaleString('vi-VN');
}
