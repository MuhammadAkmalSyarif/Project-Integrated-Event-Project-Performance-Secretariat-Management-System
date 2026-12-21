export const ROLES = [
  { id: 'org_admin', name: 'Admin', badge: 'bg-indigo-100 text-indigo-800', perms: ['all'], divId: null },
  { id: 'pm', name: 'Project Manager', badge: 'bg-blue-100 text-blue-800', perms: ['dashboard', 'events', 'divisions', 'kpi', 'timeline', 'tasks', 'scoring', 'documents', 'risks', 'reports'], divId: null },
  { id: 'secretariat', name: 'Sekretariat', badge: 'bg-teal-100 text-teal-800', perms: ['dashboard', 'secretariat', 'documents', 'events', 'timeline'], divId: 'DIV-02' },
  { id: 'div_acara', name: 'Divisi Acara', badge: 'bg-amber-100 text-amber-800', perms: ['dashboard', 'divisions', 'kpi', 'timeline', 'tasks', 'scoring', 'secretariat', 'documents'], divId: 'DIV-01' },
  { id: 'div_sekretariat', name: 'Divisi Sekretariat', badge: 'bg-amber-100 text-amber-800', perms: ['dashboard', 'divisions', 'kpi', 'timeline', 'tasks', 'secretariat', 'documents'], divId: 'DIV-02' },
  { id: 'div_media', name: 'Divisi Media & Publikasi', badge: 'bg-amber-100 text-amber-800', perms: ['dashboard', 'divisions', 'kpi', 'timeline', 'tasks', 'scoring', 'documents'], divId: 'DIV-03' },
  { id: 'div_sponsor', name: 'Divisi Sponsorship & Kemitraan', badge: 'bg-amber-100 text-amber-800', perms: ['dashboard', 'divisions', 'kpi', 'timeline', 'tasks', 'scoring', 'documents'], divId: 'DIV-04' },
  { id: 'div_kepesertaan', name: 'Divisi Kepesertaan', badge: 'bg-amber-100 text-amber-800', perms: ['dashboard', 'divisions', 'kpi', 'timeline', 'tasks', 'scoring', 'documents'], divId: 'DIV-05' },
  { id: 'div_logistik', name: 'Divisi Logistik & Perlengkapan', badge: 'bg-amber-100 text-amber-800', perms: ['dashboard', 'divisions', 'kpi', 'timeline', 'tasks', 'scoring', 'documents'], divId: 'DIV-06' },
  { id: 'div_protokoler', name: 'Divisi Protokoler', badge: 'bg-amber-100 text-amber-800', perms: ['dashboard', 'divisions', 'kpi', 'timeline', 'tasks', 'scoring', 'documents'], divId: 'DIV-07' },
  { id: 'div_kesehatan', name: 'Divisi Kesehatan', badge: 'bg-amber-100 text-amber-800', perms: ['dashboard', 'divisions', 'kpi', 'timeline', 'tasks', 'scoring', 'documents'], divId: 'DIV-08' },
];

export const INITIAL_EVENTS = [
  {
    id: 'EVT-2026-001',
    name: 'Rapat Kerja Nasional 2026',
    theme: 'Kolaborasi Digital untuk Kemandirian Organisasi',
    location: 'Grand Ballroom Hotel Nusantara, Jakarta',
    startDate: '2026-12-28',
    endDate: '2026-12-30',
    director: 'Dr. H. Ahmad Fauzi',
    pm: 'Rizky Pratama, M.M.',
    targetParticipants: 500,
    budget: 250000000,
    status: 'On Progress',
    progress: 76,
  },
  {
    id: 'EVT-2026-002',
    name: 'Tabligh Akbar & Bakti Sosial Akhir Tahun',
    theme: 'Menebar Manfaat, Menguatkan Ukhuwah',
    location: 'Masjid Agung Al-Falah, Bogor',
    startDate: '2027-01-15',
    endDate: '2027-01-16',
    director: 'Ust. Salman Al-Farisi',
    pm: 'Siti Aminah, S.Psi.',
    targetParticipants: 2500,
    budget: 120000000,
    status: 'Preparation',
    progress: 48,
  },
  {
    id: 'EVT-2026-003',
    name: 'Seminar Nasional Kepemimpinan Pemuda',
    theme: 'Gen-Z Leaders for Indonesia 2045',
    location: 'Auditorium Kampus Merdeka, Bandung',
    startDate: '2026-11-10',
    endDate: '2026-11-10',
    director: 'Ir. Budi Santoso',
    pm: 'Dina Mardiana',
    targetParticipants: 800,
    budget: 85000000,
    status: 'Completed',
    progress: 100,
  },
];

export const INITIAL_DIVISIONS = [
  { id: 'DIV-01', name: 'Acara', code: 'ACR', coordinator: 'Rina Kusuma', members: 12, kpiWeight: 20, timelineScore: 88, taskScore: 92, qualityScore: 90, collabScore: 85 },
  { id: 'DIV-02', name: 'Sekretariat', code: 'SEK', coordinator: 'Hendra Wijaya', members: 6, kpiWeight: 10, timelineScore: 95, taskScore: 94, qualityScore: 96, collabScore: 92 },
  { id: 'DIV-03', name: 'Media & Publikasi', code: 'MED', coordinator: 'Fajar Nugroho', members: 10, kpiWeight: 15, timelineScore: 72, taskScore: 78, qualityScore: 84, collabScore: 80 },
  { id: 'DIV-04', name: 'Sponsorship & Kemitraan', code: 'SPN', coordinator: 'Dewi Lestari', members: 8, kpiWeight: 15, timelineScore: 65, taskScore: 70, qualityScore: 80, collabScore: 78 },
  { id: 'DIV-05', name: 'Kepesertaan', code: 'KPS', coordinator: 'Agus Setiawan', members: 9, kpiWeight: 10, timelineScore: 85, taskScore: 86, qualityScore: 88, collabScore: 82 },
  { id: 'DIV-06', name: 'Logistik & Perlengkapan', code: 'LOG', coordinator: 'Eko Prasetyo', members: 14, kpiWeight: 10, timelineScore: 80, taskScore: 75, qualityScore: 82, collabScore: 79 },
  { id: 'DIV-07', name: 'Protokoler', code: 'PRT', coordinator: 'Bagus Pratama', members: 6, kpiWeight: 10, timelineScore: 82, taskScore: 85, qualityScore: 88, collabScore: 84 },
  { id: 'DIV-08', name: 'Kesehatan', code: 'KES', coordinator: 'dr. Nabila Sari', members: 5, kpiWeight: 10, timelineScore: 90, taskScore: 88, qualityScore: 92, collabScore: 86 },
];

export const INITIAL_KPIS = [
  { id: 'KPI-01', divId: 'DIV-01', name: 'Rundown & Konsep Final', target: 100, actual: 95, unit: '%', weight: 30, pic: 'Rina Kusuma', deadline: '2026-12-22', status: 'Verified', reverse: false, jobDesk: 'Finalisasi TOR & Rundown Pembukaan', startDate: '2026-12-10', checklists: [{ id: 'c1', text: 'Susun draft rundown', done: true }, { id: 'c2', text: 'Review & revisi panitia', done: true }, { id: 'c3', text: 'Finalisasi konsep acara', done: true }] },
  { id: 'KPI-02', divId: 'DIV-01', name: 'Narasumber Terkonfirmasi', target: 8, actual: 7, unit: 'Orang', weight: 40, pic: 'Rina Kusuma', deadline: '2026-12-23', status: 'In Review', reverse: false, jobDesk: 'Konfirmasi Tiket Narasumber Utama', startDate: '2026-12-12', checklists: [{ id: 'c1', text: 'Kirim surat permohonan', done: true }, { id: 'c2', text: 'Konfirmasi kesediaan hadir', done: true }, { id: 'c3', text: 'Booking tiket & akomodasi', done: false }] },
  { id: 'KPI-03', divId: 'DIV-01', name: 'Kesiapan Teknis Gladi', target: 100, actual: 80, unit: '%', weight: 30, pic: 'Taufik H.', deadline: '2026-12-27', status: 'On Progress', reverse: false, jobDesk: 'Koordinasi Gladi Resik & Stage', startDate: '2026-12-20', checklists: [{ id: 'c1', text: 'Cek sound system & mic', done: true }, { id: 'c2', text: 'Gladi resik pembukaan', done: false }] },
  { id: 'KPI-04', divId: 'DIV-02', name: 'Surat Undangan Terkirim', target: 120, actual: 118, unit: 'Surat', weight: 50, pic: 'Hendra Wijaya', deadline: '2026-12-21', status: 'Verified', reverse: false, jobDesk: 'Pengiriman Surat Undangan VIP & Pembicara', startDate: '2026-12-08', checklists: [{ id: 'c1', text: 'Cetak surat undangan VIP', done: true }, { id: 'c2', text: 'Kirim via kurir & email', done: true }] },
  { id: 'KPI-05', divId: 'DIV-02', name: 'Kelengkapan Legal & Arsip', target: 100, actual: 95, unit: '%', weight: 50, pic: 'Nisa Aulia', deadline: '2026-12-24', status: 'Verified', reverse: false, jobDesk: 'Penyusunan Draft Berita Acara Pleno', startDate: '2026-12-18', checklists: [{ id: 'c1', text: 'Siapkan draft SK & berita acara', done: true }, { id: 'c2', text: 'Arsipkan dokumen digital', done: true }] },
  { id: 'KPI-06', divId: 'DIV-03', name: 'Konten Publikasi Tayang', target: 30, actual: 22, unit: 'Post', weight: 40, pic: 'Fajar Nugroho', deadline: '2026-12-26', status: 'At Risk', reverse: false, jobDesk: 'Desain Backdrop & Materi Videotron', startDate: '2026-12-15', checklists: [{ id: 'c1', text: 'Desain feed & story', done: true }, { id: 'c2', text: 'Jadwal tayang harian', done: false }] },
  { id: 'KPI-07', divId: 'DIV-03', name: 'Media Partner Terkonfirmasi', target: 15, actual: 10, unit: 'Media', weight: 60, pic: 'Sari P.', deadline: '2026-12-24', status: 'At Risk', reverse: false, jobDesk: 'Follow-up MoU Media Partner', startDate: '2026-12-10', checklists: [{ id: 'c1', text: 'Kirim proposal media partner', done: true }, { id: 'c2', text: 'Tanda tangan MoU', done: false }] },
  { id: 'KPI-08', divId: 'DIV-04', name: 'Total Nilai Sponsorship', target: 150000000, actual: 95000000, unit: 'IDR', weight: 70, pic: 'Dewi Lestari', deadline: '2026-12-25', status: 'At Risk', reverse: false, jobDesk: 'Follow-up Proposal Sponsor Bank Mandiri Syariah', startDate: '2026-12-05', checklists: [{ id: 'c1', text: 'Presentasi ke sponsor utama', done: true }, { id: 'c2', text: 'Pencairan termin 1', done: true }, { id: 'c3', text: 'Pencairan termin 2', done: false }] },
  { id: 'KPI-09', divId: 'DIV-04', name: 'MoU Sponsor Ditandatangani', target: 10, actual: 6, unit: 'MoU', weight: 30, pic: 'Arif B.', deadline: '2026-12-25', status: 'On Progress', reverse: false, jobDesk: 'Penandatanganan Kontrak Sponsor', startDate: '2026-12-12', checklists: [{ id: 'c1', text: 'Review draft kontrak', done: true }, { id: 'c2', text: 'TTD pimpinan & sponsor', done: false }] },
  { id: 'KPI-10', divId: 'DIV-05', name: 'Jumlah Pendaftar Event', target: 500, actual: 420, unit: 'Orang', weight: 100, pic: 'Agus Setiawan', deadline: '2026-12-27', status: 'On Progress', reverse: false, jobDesk: 'Setup Meja Registrasi & QR Scanner', startDate: '2026-12-20', checklists: [{ id: 'c1', text: 'Buka form registrasi online', done: true }, { id: 'c2', text: 'Broadcast pengingat peserta', done: true }, { id: 'c3', text: 'Setup meja & QR scanner', done: false }] },
  { id: 'KPI-11', divId: 'DIV-06', name: 'Kesiapan Venue & Sound', target: 100, actual: 78, unit: '%', weight: 100, pic: 'Eko Prasetyo', deadline: '2026-12-27', status: 'On Progress', reverse: false, jobDesk: 'Sewa Tenda, Kursi & Lighting Tambahan', startDate: '2026-12-14', checklists: [{ id: 'c1', text: 'Survei lokasi & layout', done: true }, { id: 'c2', text: 'Booking vendor sound & lighting', done: true }, { id: 'c3', text: 'Loading & pemasangan panggung', done: false }] },
];

export const INITIAL_TASKS = [
  { id: 'TSK-101', title: 'Finalisasi TOR & Rundown Pembukaan', divId: 'DIV-01', pic: 'Rina Kusuma', priority: 'High', start: '2026-12-10', due: '2026-12-22', progress: 95, status: 'In Progress' },
  { id: 'TSK-102', title: 'Konfirmasi Tiket Narasumber Utama', divId: 'DIV-01', pic: 'Taufik H.', priority: 'Critical', start: '2026-12-12', due: '2026-12-20', progress: 60, status: 'Overdue' },
  { id: 'TSK-103', title: 'Pengiriman Surat Undangan VIP & Pembicara', divId: 'DIV-02', pic: 'Hendra Wijaya', priority: 'High', start: '2026-12-08', due: '2026-12-21', progress: 100, status: 'Completed' },
  { id: 'TSK-104', title: 'Desain Backdrop & Materi Videotron', divId: 'DIV-03', pic: 'Fajar Nugroho', priority: 'Medium', start: '2026-12-15', due: '2026-12-24', progress: 70, status: 'In Progress' },
  { id: 'TSK-105', title: 'Follow-up Proposal Sponsor Bank Mandiri Syariah', divId: 'DIV-04', pic: 'Dewi Lestari', priority: 'Critical', start: '2026-12-05', due: '2026-12-19', progress: 50, status: 'Overdue' },
  { id: 'TSK-106', title: 'Setup Meja Registrasi & QR Scanner', divId: 'DIV-05', pic: 'Agus Setiawan', priority: 'Medium', start: '2026-12-20', due: '2026-12-27', progress: 30, status: 'Pending' },
  { id: 'TSK-107', title: 'Sewa Tenda, Kursi & Lighting Tambahan', divId: 'DIV-06', pic: 'Eko Prasetyo', priority: 'High', start: '2026-12-14', due: '2026-12-23', progress: 80, status: 'In Progress' },
  { id: 'TSK-108', title: 'Penyusunan Draft Berita Acara Pleno', divId: 'DIV-02', pic: 'Nisa Aulia', priority: 'Low', start: '2026-12-18', due: '2026-12-26', progress: 0, status: 'Not Started' },
];

export const INITIAL_LETTERS = [
  { id: 'SRT-2026-001', direction: 'OUT', number: '001/DPW-HDY/ACR/XII/2026', type: 'Surat Undangan', subject: 'Undangan Pembukaan Musyawarah Wilayah 2026', recipient: 'Gubernur DKI Jakarta', div: 'Acara', date: '2026-12-15', status: 'ISSUED' },
  { id: 'SRT-2026-002', direction: 'OUT', number: '002/DPW-HDY/SPN/XII/2026', type: 'Surat Kerja Sama', subject: 'Penawaran Sponsorship & Kemitraan Strategis', recipient: 'Direktur PT Maju Bersama', div: 'Sponsorship', date: '2026-12-18', status: 'LEADERSHIP APPROVAL' },
  { id: 'SRT-2026-003', direction: 'OUT', number: '003/DPW-HDY/SEK/XII/2026', type: 'Surat Tugas', subject: 'Penugasan Tim Survei Lokasi & Vendor', recipient: 'Tim Logistik & Acara', div: 'Sekretariat', date: '2026-12-19', status: 'SIGNED' },
  { id: 'SRT-2026-004', direction: 'OUT', number: '(Menunggu Penerbitan)', type: 'Surat Permohonan Narasumber', subject: 'Permohonan Menjadi Keynote Speaker', recipient: 'Prof. Dr. Ridwan Kamil', div: 'Acara', date: '2026-12-21', status: 'SECRETARIAT REVIEW' },
  { id: 'SRT-IN-001', direction: 'IN', number: '88/KEMENPORA/XII/2026', type: 'Surat Masuk', subject: 'Konfirmasi Kehadiran Delegasi Kemenpora RI', recipient: 'Kementerian Pemuda & Olahraga RI', div: 'Sekretariat', date: '2026-12-17', status: 'ARCHIVED' },
];

export const INITIAL_RISKS = [
  { id: 'RSK-01', title: 'Pencapaian Sponsorship baru 63% dari target', div: 'Sponsorship', level: 'Critical', owner: 'Dewi Lestari', mitigation: 'Eskalasi ke steering committee untuk kontak sponsor alternatif & dana talangan.', status: 'Active' },
  { id: 'RSK-02', title: 'Konfirmasi tiket 1 narasumber utama terlambat', div: 'Acara', level: 'High', owner: 'Rina Kusuma', mitigation: 'Siapkan narasumber cadangan & opsi kehadiran hybrid (Zoom).', status: 'Active' },
  { id: 'RSK-03', title: 'Target Media Partner kurang 5 instansi', div: 'Media & Publikasi', level: 'Medium', owner: 'Fajar Nugroho', mitigation: 'Aktifkan jaringan media kampus dan komunitas lokal.', status: 'Active' },
];

export const INITIAL_BUDGETS = [
  { id: 'RAB-001', divId: 'DIV-01', item: 'Honorarium & Akomodasi Narasumber', qty: 4, unitCost: 7500000, total: 30000000, used: 15000000, status: 'Approved', date: '2026-12-10', note: 'DP tiket & hotel pembicara utama' },
  { id: 'RAB-002', divId: 'DIV-03', item: 'Cetak Backdrop, Spanduk & Materi Digital', qty: 1, unitCost: 12000000, total: 12000000, used: 8500000, status: 'Approved', date: '2026-12-12', note: 'Vendor percetakan Mitra Grafika' },
  { id: 'RAB-003', divId: 'DIV-06', item: 'Sewa Sound System & Lighting Tambahan', qty: 2, unitCost: 9000000, total: 18000000, used: 0, status: 'Pending', date: '2026-12-19', note: 'Menunggu approval admin' },
];

export const INITIAL_TRANSACTIONS = [
  { id: 'TRX-001', date: '2026-12-01', type: 'IN', source: 'Kas Awal Organisasi', category: 'Modal Awal', amount: 100000000, desc: 'Alokasi dana awal panitia' },
  { id: 'TRX-002', date: '2026-12-11', type: 'IN', source: 'Sponsorship Bank Syariah', category: 'Sponsorship', amount: 75000000, desc: 'Termin 1 sponsor utama' },
  { id: 'TRX-003', date: '2026-12-14', type: 'OUT', source: 'Divisi Acara (RAB-001)', category: 'Penggunaan RAB', amount: 15000000, desc: 'DP hotel & tiket narasumber' },
  { id: 'TRX-004', date: '2026-12-16', type: 'OUT', source: 'Divisi Media & Publikasi (RAB-002)', category: 'Penggunaan RAB', amount: 8500000, desc: 'Pembayaran cetak backdrop & spanduk' },
];

export const INITIAL_USER_ACCOUNTS = [
  { id: 'USR-01', name: 'Rina Kusuma', email: 'rina.acara@event360.or.id', role: 'Divisi Acara', divId: 'DIV-01', status: 'Active' },
  { id: 'USR-02', name: 'Hendra Wijaya', email: 'hendra.sek@event360.or.id', role: 'Sekretariat', divId: 'DIV-02', status: 'Active' },
  { id: 'USR-03', name: 'Fajar Nugroho', email: 'fajar.media@event360.or.id', role: 'Divisi Media & Publikasi', divId: 'DIV-03', status: 'Active' },
  { id: 'USR-04', name: 'Dewi Lestari', email: 'dewi.spn@event360.or.id', role: 'Divisi Sponsorship & Kemitraan', divId: 'DIV-04', status: 'Active' },
];

export const INITIAL_EVALUATION = {
  summary: 'Secara keseluruhan persiapan Rapat Kerja Nasional 2026 berjalan sesuai jalur dengan capaian sekretariat dan acara di atas 90%. Fokus akselerasi berada pada pencapaian target sponsorship dan konfirmasi media partner.',
  strengths: 'Koordinasi sekretariat sangat cepat (95% undangan terkirim), rundown acara final tepat waktu.',
  improvements: 'Perlu eskalasi lebih awal untuk proposal sponsor utama dan backup narasumber cadangan.',
  recommendations: 'Terapkan checkpoint H-14 untuk seluruh MoU sponsor dan media partner pada event berikutnya.',
  rating: 4.5,
};

export const INITIAL_COMMITTEE_CORE = [
  { id: 'CORE-01', position: 'Penanggung Jawab', name: 'Dr. H. Ahmad Fauzi' },
  { id: 'CORE-02', position: 'Ketua Panitia', name: 'Rizky Pratama, M.M.' },
  { id: 'CORE-03', position: 'Sekretaris Umum', name: 'Hendra Wijaya' },
  { id: 'CORE-04', position: 'Bendahara Umum', name: 'Siti Aminah, S.Psi.' },
];
