import { useState, useEffect, useMemo } from 'react';
import Icon from './components/Icon.jsx';
import {
  ROLES,
  INITIAL_EVENTS,
  INITIAL_DIVISIONS,
  INITIAL_KPIS,
  INITIAL_TASKS,
  INITIAL_LETTERS,
  INITIAL_RISKS,
  INITIAL_BUDGETS,
  INITIAL_TRANSACTIONS,
  INITIAL_USER_ACCOUNTS,
  INITIAL_EVALUATION,
  INITIAL_COMMITTEE_CORE,
} from './data/seedData.js';
import {
  STORAGE_KEY,
  useLocalState,
  usePersistedState,
  getAchievementRate,
  getCategory,
  formatIDR,
} from './utils/helpers.js';

export default function App() {
  const isAdminPortalRoute =
    typeof window !== 'undefined' && window.location.pathname.startsWith('/admin');
  const isUserPortalRoute = !isAdminPortalRoute;
  const loginMode = isUserPortalRoute ? 'user' : 'admin';

  const [activeMenu, setActiveMenu] = useState('dashboard');
  const [authUser, setAuthUser] = useLocalState(isUserPortalRoute ? 'authUser_portal' : 'authAdmin_portal', null);
  const [currentRole, setCurrentRole] = useLocalState(isUserPortalRoute ? 'role_user' : 'role_admin', isUserPortalRoute ? 'div_acara' : 'org_admin');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [selectedEventId, setSelectedEventId, refreshSelectedEventId] = usePersistedState('selectedEventId', 'EVT-2026-001', { syncOnFocus: true, pollIntervalMs: 15000 });

  const [loginForm, setLoginForm] = useState({ username: '', password: '' });
  const [loginError, setLoginError] = useState('');
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  const [events, setEvents, refreshEvents] = usePersistedState('events', INITIAL_EVENTS, { syncOnFocus: true, pollIntervalMs: 15000 });
  const [divisions, setDivisions] = usePersistedState('divisions', INITIAL_DIVISIONS);
  const [kpis, setKpis] = usePersistedState('kpis', INITIAL_KPIS);
  const [tasks, setTasks] = usePersistedState('tasks', INITIAL_TASKS);
  const [letters, setLetters] = usePersistedState('letters', INITIAL_LETTERS);
  const [risks, setRisks] = usePersistedState('risks', INITIAL_RISKS);
  const [userAccounts, setUserAccounts, refreshUserAccounts, userSyncErrorRef] = usePersistedState('userAccounts', INITIAL_USER_ACCOUNTS);
  const [budgets, setBudgets] = usePersistedState('budgets', INITIAL_BUDGETS);
  const [transactions, setTransactions] = usePersistedState('transactions_v2', INITIAL_TRANSACTIONS);
  const [evaluation, setEvaluation] = usePersistedState('evaluation', INITIAL_EVALUATION);
  const [committeeCore, setCommitteeCore] = usePersistedState('committeeCore', INITIAL_COMMITTEE_CORE);

  const [toast, setToast] = useState(null);
  const showToast = (msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3200);
  };

  const [kpiFilterDiv, setKpiFilterDiv] = useState('ALL');
  const [ganttFilterDiv, setGanttFilterDiv] = useState('ALL');
  const [ganttRangeMode, setGanttRangeMode] = useState('effective');
  const [letterFilterDir, setLetterFilterDir] = useState('ALL');

  const [divTab, setDivTab] = useState('accounts');
  const [showUserModal, setShowUserModal] = useState(false);
  const [newUser, setNewUser] = useState({ name: '', username: '', email: '', password: '', role: 'Divisi Acara', divId: 'DIV-01' });
  const [savedEmails, setSavedEmails] = usePersistedState('savedEmails', []);
  const [hiddenEmails, setHiddenEmails] = usePersistedState('hiddenEmails', []);
  const [showEmailDropdown, setShowEmailDropdown] = useState(false);
  const [isNewUserEmailManual, setIsNewUserEmailManual] = useState(false);
  const [showNewUserPassword, setShowNewUserPassword] = useState(false);
  const [shareTargetAccount, setShareTargetAccount] = useState(null);
  const [editingUser, setEditingUser] = useState(null);
  const [editingDivision, setEditingDivision] = useState(null);
  const [showAddDivisionModal, setShowAddDivisionModal] = useState(false);
  const [newDivision, setNewDivision] = useState({
    code: '',
    name: '',
    coordinator: '',
    members: 5,
    kpiWeight: 10,
    createAccount: true,
    linkExistingUserId: '',
    picEmail: '',
    picPassword: '',
  });
  const [editingCoreMember, setEditingCoreMember] = useState(null);
  const [showAddCoreModal, setShowAddCoreModal] = useState(false);
  const [newCoreMember, setNewCoreMember] = useState({ position: '', name: '' });

  const [showRabModal, setShowRabModal] = useState(false);
  const [editingRab, setEditingRab] = useState(null);
  const [newRab, setNewRab] = useState({ divId: 'DIV-01', item: '', qty: 1, unitCost: 1000000, note: '' });
  const [showUseFundModal, setShowUseFundModal] = useState(false);
  const [useFundData, setUseFundData] = useState({ rabId: '', amount: 0, desc: '' });
  const [showTrxModal, setShowTrxModal] = useState(false);
  const [newTrx, setNewTrx] = useState({ type: 'IN', source: '', category: 'Sponsorship', amount: 0, desc: '' });
  const [editingTrx, setEditingTrx] = useState(null);
  const [rabFilterDiv, setRabFilterDiv] = useState('ALL');
  const [rabAllFilterDiv, setRabAllFilterDiv] = useState('ALL');
  const [rabAllFilterStatus, setRabAllFilterStatus] = useState('ALL');

  const [eventTab, setEventTab] = useState('list');
  const [editingEvent, setEditingEvent] = useState(null);
  const [newEvent, setNewEvent] = useState({
    name: '', theme: '', location: '', startDate: '2027-02-01', endDate: '2027-02-03',
    director: '', pm: '', targetParticipants: 300, budget: 100000000, status: 'Planning',
  });

  const [showKpiModal, setShowKpiModal] = useState(false);
  const [editingKpi, setEditingKpi] = useState(null);
  const [editingChecklist, setEditingChecklist] = useState(null);
  const [newKpi, setNewKpi] = useState({
    divId: 'DIV-01', name: '', target: 100, actual: 0, unit: '%', weight: 20,
    pic: '', startDate: '2026-12-21', deadline: '2026-12-28', jobDesk: '', syncToTask: true,
  });

  const [showTaskModal, setShowTaskModal] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [newTask, setNewTask] = useState({
    title: '', divId: 'DIV-01', pic: '', priority: 'High', start: '2026-12-21', due: '2026-12-27', progress: 0, status: 'Not Started',
  });

  const [showRiskModal, setShowRiskModal] = useState(false);
  const [editingRisk, setEditingRisk] = useState(null);
  const [newRisk, setNewRisk] = useState({ title: '', div: 'Acara', level: 'High', owner: '', mitigation: '' });

  const [showIncomingModal, setShowIncomingModal] = useState(false);
  const [editingLetter, setEditingLetter] = useState(null);
  const [newIncoming, setNewIncoming] = useState({ number: '', subject: '', recipient: '', date: '2026-12-21' });

  const [letterTab, setLetterTab] = useState('builder');
  const [letterhead, setLetterhead] = usePersistedState('letterhead', {
    orgName: 'DEWAN PENGURUS WILAYAH ORGANISASI NUSANTARA',
    subName: 'PANITIA RAPAT KERJA NASIONAL 2026',
    address: 'Jl. Merdeka Raya No. 45, Pondok Rajeg, Cibinong, Kab. Bogor, Jawa Barat 16914',
    contact: 'Telp: (021) 8790-1234 | Email: sekretariat@event360.or.id | Web: www.event360.or.id',
    accentColor: '#0f213a',
    align: 'center',
    logo: '',
    logoPosition: 'left',
    logoSize: 64,
    orgFontSize: 16,
    orgAlign: 'center',
    subAlign: 'center',
    addressAlign: 'center',
    contactAlign: 'center',
  });
  const [draftLetter, setDraftLetter] = useState({
    template: 'Surat Undangan',
    nomor: '004/DPW-HDY/ACR/XII/2026',
    lampiran: '-',
    tanggal: '21 Desember 2026',
    penerima: 'Bapak/Ibu Pimpinan Instansi Mitra',
    instansi: 'Kementerian Pemuda & Olahraga RI',
    perihal: 'Undangan Kehadiran & Pembukaan Rakernas 2026',
    pembuka: "Assalamu'alaikum warahmatullahi wabarakatuh,",
    isi: 'Sehubungan dengan akan dilaksanakannya kegiatan {nama_kegiatan} dengan tema "{tema_kegiatan}", kami mengharapkan kehadiran Bapak/Ibu untuk dapat berpartisipasi serta memberikan sambutan pada acara tersebut yang insya Allah akan diselenggarakan pada:\n\nHari / Tanggal : Senin - Rabu, 28 - 30 Desember 2026\nWaktu          : 08.00 WIB s.d. Selesai\nTempat         : {lokasi_kegiatan}',
    penutup: "Demikian surat undangan ini kami sampaikan. Atas perhatian dan kehadirannya kami ucapkan terima kasih.\n\nWassalamu'alaikum warahmatullahi wabarakatuh.",
    tempatTanggalTtd: 'Jakarta, .... Desember 2026',
    judulPanitiaTtd: 'Panitia Pelaksana Tabligh Akbar',
    penandatangan: 'Suhardi, S.Th.I., M.Pd',
    jabatan: 'Ketua Panitia',
    penandatanganKiri: 'Suhardi, S.Th.I., M.Pd',
    jabatanKiri: 'Ketua Panitia',
    penandatanganKanan: 'Ade Syariful Allam, S.Sos., M.E',
    jabatanKanan: 'Sekretaris Panitia',
  });
  const [letterSignatures, setLetterSignatures] = usePersistedState('letterSignatures', {
    kiri: '',
    kanan: '',
  });
  const [showLetterStamp, setShowLetterStamp] = useState(true);
  const [letterStamp, setLetterStamp] = usePersistedState('letterStamp', '');
  const [letterStampConfig, setLetterStampConfig] = usePersistedState('letterStampConfig', {
    x: 0,
    y: 0,
    size: 128,
    opacity: 85,
    rotation: 0,
  });

  const activeEvent = useMemo(() => events.find((e) => e.id === selectedEventId) || events[0] || INITIAL_EVENTS[0], [events, selectedEventId]);
  const roleObj = useMemo(() => {
    if (authUser) {
      if (authUser.role === 'Admin') return ROLES[0];
      if (authUser.role === 'Project Manager') return ROLES.find((r) => r.id === 'pm') || ROLES[1];
      const matched = ROLES.find((r) => r.name === authUser.role) || ROLES.find((r) => r.divId === authUser.divId);
      if (matched) return matched;
      return {
        id: `div_${authUser.divId || 'custom'}`,
        name: authUser.role || 'Divisi',
        badge: 'bg-amber-100 text-amber-800',
        perms: ['dashboard', 'divisions', 'kpi', 'timeline', 'tasks', 'scoring', 'documents'],
        divId: authUser.divId || null,
      };
    }
    return ROLES.find((r) => r.id === currentRole) || ROLES[0];
  }, [authUser, currentRole]);
  const isGlobalRole = roleObj.id === 'org_admin' || roleObj.id === 'pm';
  const isPM = roleObj.id === 'pm';
  const scopedDivId = isGlobalRole ? null : roleObj.divId;

  useEffect(() => {
    if (isAdminPortalRoute && isGlobalRole && authUser && events.length > 0) {
      if (!events.some((e) => e.id === selectedEventId)) {
        setSelectedEventId(events[0].id);
      }
    }
  }, [isAdminPortalRoute, isGlobalRole, authUser, events, selectedEventId, setSelectedEventId]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const inviteToken = params.get('invite');
    if (inviteToken) {
      let invited = null;
      try {
        const jsonStr = decodeURIComponent(escape(atob(inviteToken)));
        invited = JSON.parse(jsonStr);
      } catch {
        // ignore invalid invite token
      }
      params.delete('invite');
      const cleanUrl = `${window.location.pathname}${params.toString() ? `?${params.toString()}` : ''}`;
      window.history.replaceState({}, '', cleanUrl);

      if (invited && (invited.email || invited.username)) {
        (async () => {
          const latestAccounts = await refreshUserAccounts();
          const baseList = Array.isArray(latestAccounts) ? latestAccounts : userAccounts;
          const invEmail = (invited.email || '').trim().toLowerCase();
          const invUser = (invited.username || '').trim().toLowerCase();
          const exists = baseList.some(
            (u) =>
              u.id === invited.id ||
              (invEmail && (u.email || '').trim().toLowerCase() === invEmail) ||
              (invUser && (u.username || '').trim().toLowerCase() === invUser)
          );
          const updatedList = exists
            ? baseList.map((u) =>
                u.id === invited.id ||
                (invEmail && (u.email || '').trim().toLowerCase() === invEmail) ||
                (invUser && (u.username || '').trim().toLowerCase() === invUser)
                  ? { ...u, ...invited }
                  : u
              )
            : [invited, ...baseList];
          setUserAccounts(updatedList);
          setLoginForm((prev) => ({ ...prev, username: invited.email || invited.username }));
          showToast(`Akun ${invited.name || invited.email || invited.username} siap. Silakan masukkan password untuk login.`);
        })();
      }
    }
  }, []);

  useEffect(() => {
    if (currentRole === 'super_admin') {
      setCurrentRole('org_admin');
    } else if (currentRole === 'secretariat') {
      setCurrentRole('div_sekretariat');
    }
  }, [currentRole, setCurrentRole]);

  useEffect(() => {
    if (scopedDivId) {
      setKpiFilterDiv(scopedDivId);
      setGanttFilterDiv(scopedDivId);
      setNewRab((prev) => ({ ...prev, divId: scopedDivId }));
      setNewKpi((prev) => ({ ...prev, divId: scopedDivId }));
      setNewTask((prev) => ({ ...prev, divId: scopedDivId }));
    } else {
      setKpiFilterDiv('ALL');
      setGanttFilterDiv('ALL');
    }
  }, [scopedDivId]);

  const divisionScores = useMemo(() => {
    return divisions
      .map((div) => {
        const divKpis = kpis.filter((k) => k.divId === div.id);
        const totalWeight = divKpis.reduce((acc, k) => acc + Number(k.weight), 0) || 1;
        const kpiAchievement = divKpis.reduce((acc, k) => {
          const rate = getAchievementRate(k.actual, k.target, k.reverse);
          return acc + rate * (k.weight / totalWeight);
        }, 0);

        const finalScore =
          kpiAchievement * 0.4 +
          div.timelineScore * 0.2 +
          div.taskScore * 0.2 +
          div.qualityScore * 0.1 +
          div.collabScore * 0.1;
        return {
          ...div,
          kpiCount: divKpis.length,
          kpiAchievement: Number(kpiAchievement.toFixed(1)),
          finalScore: Number(finalScore.toFixed(1)),
          category: getCategory(finalScore),
        };
      })
      .sort((a, b) => b.finalScore - a.finalScore);
  }, [divisions, kpis]);

  const overallScore = useMemo(() => {
    const totalW = divisionScores.reduce((acc, d) => acc + Number(d.kpiWeight), 0) || 100;
    const sum = divisionScores.reduce((acc, d) => acc + d.finalScore * (Number(d.kpiWeight) / totalW), 0);
    return Number(sum.toFixed(1));
  }, [divisionScores]);

  const divisionOrderMap = useMemo(() => {
    const map = new Map();
    divisions.forEach((d, idx) => map.set(d.id, idx));
    return map;
  }, [divisions]);

  const sortByDivision = (items) =>
    [...items].sort((a, b) => {
      const orderA = divisionOrderMap.has(a.divId) ? divisionOrderMap.get(a.divId) : Number.MAX_SAFE_INTEGER;
      const orderB = divisionOrderMap.has(b.divId) ? divisionOrderMap.get(b.divId) : Number.MAX_SAFE_INTEGER;
      if (orderA !== orderB) return orderA - orderB;
      return String(a.divId || '').localeCompare(String(b.divId || ''));
    });

  const resolveVariables = (text) =>
    text
      .replace(/{nomor_surat}/g, draftLetter.nomor)
      .replace(/{tanggal_surat}/g, draftLetter.tanggal)
      .replace(/{nama_penerima}/g, draftLetter.penerima)
      .replace(/{instansi_penerima}/g, draftLetter.instansi)
      .replace(/{perihal}/g, draftLetter.perihal)
      .replace(/{nama_kegiatan}/g, activeEvent.name)
      .replace(/{tema_kegiatan}/g, activeEvent.theme)
      .replace(/{lokasi_kegiatan}/g, activeEvent.location)
      .replace(/{nama_penandatangan}/g, draftLetter.penandatanganKiri || draftLetter.penandatangan)
      .replace(/{jabatan_penandatangan}/g, draftLetter.jabatanKiri || draftLetter.jabatan);

  const renderLetterBody = (text) => {
    const lines = text.split('\n');
    const blocks = [];
    let textBuffer = [];
    let kvBuffer = [];

    const flushText = () => {
      // Trim leading/trailing blank lines around aligned key-value tables
      while (textBuffer.length && textBuffer[0].trim() === '' && blocks.length > 0) textBuffer.shift();
      while (textBuffer.length && textBuffer[textBuffer.length - 1].trim() === '') textBuffer.pop();
      if (textBuffer.length) {
        blocks.push({ type: 'text', content: textBuffer.join('\n') });
      }
      textBuffer = [];
    };

    const flushKv = () => {
      if (kvBuffer.length >= 2) {
        flushText();
        blocks.push({ type: 'kv', rows: kvBuffer });
      } else if (kvBuffer.length === 1) {
        textBuffer.push(kvBuffer[0].raw);
      }
      kvBuffer = [];
    };

    for (const line of lines) {
      const match = line.match(/^([^:\n]{1,40}?)\s*:\s+(.+)$/);
      if (match) {
        kvBuffer.push({ label: match[1].trim(), value: match[2].trim(), raw: line });
      } else {
        flushKv();
        textBuffer.push(line);
      }
    }
    flushKv();
    flushText();

    return blocks.map((block, idx) =>
      block.type === 'kv' ? (
        <table key={idx} className="text-xs border-collapse">
          <tbody>
            {block.rows.map((row, rIdx) => (
              <tr key={rIdx}>
                <td className="pr-3 py-0.5 align-top whitespace-nowrap">{row.label}</td>
                <td className="pr-2 py-0.5 align-top">:</td>
                <td className="py-0.5 align-top text-justify">{row.value}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <p key={idx} className="whitespace-pre-line text-justify">{block.content}</p>
      )
    );
  };

  const menuItems = [
    { id: 'dashboard', label: 'Executive Dashboard', icon: 'layout-dashboard' },
    { id: 'events', label: 'Event & Project', icon: 'calendar-range' },
    { id: 'divisions', label: 'Divisions & Team', icon: 'users' },
    { id: 'kpi', label: 'KPI Management', icon: 'target' },
    { id: 'timeline', label: 'Timeline & Gantt', icon: 'gantt-chart' },
    { id: 'tasks', label: 'Task Kanban', icon: 'kanban-square' },
    { id: 'scoring', label: 'Performance Scoring', icon: 'award' },
    { id: 'secretariat', label: 'Secretariat & Surat', icon: 'file-signature' },
    { id: 'risks', label: 'Risk & Early Warning', icon: 'alert-triangle' },
    { id: 'reports', label: 'Reports & Evaluation', icon: 'bar-chart-3' },
  ];

  const hasPermission = (menuId) => {
    if (roleObj.perms.includes('all')) return true;
    return roleObj.perms.includes(menuId);
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError('');
    const uname = loginForm.username.trim().toLowerCase();
    const pwd = loginForm.password;
    if (!uname || !pwd) {
      setLoginError('Username dan password wajib diisi.');
      return;
    }

    setIsLoggingIn(true);
    let latestAccounts = userAccounts;
    try {
      const [pulled] = await Promise.all([
        refreshUserAccounts(),
        refreshEvents(),
        refreshSelectedEventId(),
      ]);
      if (Array.isArray(pulled) && pulled.length > 0) {
        latestAccounts = pulled;
      }
    } catch {
      // Fallback to local userAccounts if network fails
    } finally {
      setIsLoggingIn(false);
    }

    if (loginMode === 'admin') {
      const adminAcc = latestAccounts.find(
        (u) => u.role === 'Admin' && (u.username || '').trim().toLowerCase() === uname && u.password === pwd
      );
      if ((uname === 'admin' && pwd === 'admin123') || adminAcc) {
        const logged = adminAcc || {
          id: 'ADM-01',
          name: 'Administrator HidaVent',
          username: 'admin',
          role: 'Admin',
          divId: null,
          status: 'Active',
        };
        if (logged.status === 'Inactive') {
          setLoginError('Akun Admin ini sedang dinonaktifkan.');
          return;
        }
        setAuthUser(logged);
        setCurrentRole('org_admin');
        setActiveMenu('dashboard');
        setLoginForm({ username: '', password: '' });
        showToast(`Selamat datang, ${logged.name}!`);
        return;
      }
      setLoginError('Username atau password Admin salah.');
      return;
    }

    const found = latestAccounts.find(
      (u) =>
        ((u.email || '').trim().toLowerCase() === uname || (u.username || '').trim().toLowerCase() === uname) &&
        u.password === pwd &&
        u.role !== 'Admin'
    );
    if (!found) {
      if (userSyncErrorRef.current) {
        const isQuota = String(userSyncErrorRef.current).toLowerCase().includes('quota') || String(userSyncErrorRef.current).includes('402');
        setLoginError(
          isQuota
            ? 'Sinkronisasi server gagal karena kuota Neon Database habis (402). Gunakan Link Undangan (?invite=...) dari tombol Share Admin atau upgrade/reset kuota Neon.'
            : 'Gagal menyinkronkan akun dari server. Coba lagi atau masuk menggunakan Link Undangan (?invite=...) dari Admin.'
        );
      } else {
        setLoginError('Email/Username atau password salah, atau akun belum dibuat oleh Admin.');
      }
      return;
    }
    if (found.status !== 'Active') {
      setLoginError('Akun Anda sedang dinonaktifkan oleh Admin. Hubungi Admin untuk mengaktifkan.');
      return;
    }
    setAuthUser(found);
    const matchedRole = ROLES.find((r) => r.name === found.role) || ROLES.find((r) => r.divId === found.divId);
    setCurrentRole(matchedRole ? matchedRole.id : 'div_acara');
    setActiveMenu('dashboard');
    setLoginForm({ username: '', password: '' });
    showToast(`Berhasil login sebagai ${found.name} (${found.role}).`);
  };

  const handleLogout = () => {
    setAuthUser(null);
    setActiveMenu('dashboard');
    setLoginForm({ username: '', password: '' });
    setLoginError('');
    showToast('Anda telah keluar dari sistem.', 'info');
  };

  // --- Task Handlers ---
  const updateTaskStatus = (taskId, newStatus) => {
    setTasks((prev) =>
      prev.map((t) =>
        t.id === taskId ? { ...t, status: newStatus, progress: newStatus === 'Completed' ? 100 : t.progress } : t
      )
    );
  };

  const updateTaskField = (taskId, field, value) => {
    setTasks((prev) =>
      prev.map((t) => {
        if (t.id !== taskId) return t;
        const updated = { ...t, [field]: value };
        if (field === 'progress' && Number(value) >= 100) updated.status = 'Completed';
        return updated;
      })
    );
  };

  const handleAddTask = (e) => {
    e.preventDefault();
    if (!newTask.title.trim()) return;
    const created = {
      id: `TSK-${100 + tasks.length + 1}`,
      ...newTask,
      progress: Number(newTask.progress) || 0,
    };
    setTasks([created, ...tasks]);
    setShowTaskModal(false);
    setNewTask({
      title: '', divId: scopedDivId || 'DIV-01', pic: '', priority: 'High',
      start: '2026-12-21', due: '2026-12-27', progress: 0, status: 'Not Started',
    });
    showToast(`Task ${created.id} berhasil ditambahkan.`);
  };

  const handleDeleteTask = (taskId) => {
    if (!window.confirm(`Hapus task ${taskId}?`)) return;
    setTasks((prev) => prev.filter((t) => t.id !== taskId));
    showToast('Task dihapus.', 'info');
  };

  const handleSaveEditTask = (e) => {
    e.preventDefault();
    if (!editingTask || !editingTask.title.trim()) return;
    const progressNum = Math.max(0, Math.min(100, Number(editingTask.progress) || 0));
    setTasks((prev) =>
      prev.map((t) =>
        t.id === editingTask.id
          ? {
              ...editingTask,
              title: editingTask.title.trim(),
              progress: editingTask.status === 'Completed' ? 100 : progressNum,
            }
          : t
      )
    );
    showToast(`Task ${editingTask.id} berhasil diperbarui.`);
    setEditingTask(null);
  };

  // --- KPI Handlers ---
  const updateKpiActual = (kpiId, newActual) => {
    setKpis((prev) => prev.map((k) => (k.id === kpiId ? { ...k, actual: Number(newActual) } : k)));
  };

  const updateKpiField = (kpiId, field, value) => {
    setKpis((prev) => prev.map((k) => (k.id === kpiId ? { ...k, [field]: value } : k)));
  };

  const toggleKpiChecklist = (kpiId, checkId) => {
    setKpis((prev) =>
      prev.map((k) => {
        if (k.id !== kpiId) return k;
        const updatedList = (k.checklists || []).map((c) => (c.id === checkId ? { ...c, done: !c.done } : c));
        const doneCount = updatedList.filter((c) => c.done).length;
        const newActual = updatedList.length > 0 ? Math.round((doneCount / updatedList.length) * k.target) : k.actual;
        const newStatus =
          doneCount === updatedList.length && updatedList.length > 0 ? 'Verified' : doneCount > 0 ? 'On Progress' : 'Not Started';
        return { ...k, checklists: updatedList, actual: newActual, status: newStatus };
      })
    );
  };

  const addKpiChecklistItem = (kpiId, text) => {
    if (!text || !text.trim()) return;
    setKpis((prev) =>
      prev.map((k) => {
        if (k.id !== kpiId) return k;
        const updatedList = [...(k.checklists || []), { id: `c-${Date.now()}`, text: text.trim(), done: false }];
        const doneCount = updatedList.filter((c) => c.done).length;
        const newActual = Math.round((doneCount / updatedList.length) * k.target);
        return { ...k, checklists: updatedList, actual: newActual };
      })
    );
  };

  const updateKpiChecklistItem = (kpiId, checkId, newText) => {
    if (!newText || !newText.trim()) return;
    setKpis((prev) =>
      prev.map((k) => {
        if (k.id !== kpiId) return k;
        const updatedList = (k.checklists || []).map((c) =>
          c.id === checkId ? { ...c, text: newText.trim() } : c
        );
        return { ...k, checklists: updatedList };
      })
    );
    showToast('Item checklist berhasil diperbarui.');
  };

  const deleteKpiChecklistItem = (kpiId, checkId) => {
    setKpis((prev) =>
      prev.map((k) => {
        if (k.id !== kpiId) return k;
        const updatedList = (k.checklists || []).filter((c) => c.id !== checkId);
        const doneCount = updatedList.filter((c) => c.done).length;
        const newActual = updatedList.length > 0 ? Math.round((doneCount / updatedList.length) * k.target) : 0;
        const newStatus =
          doneCount === updatedList.length && updatedList.length > 0 ? 'Verified' : doneCount > 0 ? 'On Progress' : 'Not Started';
        return { ...k, checklists: updatedList, actual: newActual, status: newStatus };
      })
    );
    if (editingChecklist && editingChecklist.kpiId === kpiId && editingChecklist.checkId === checkId) {
      setEditingChecklist(null);
    }
    showToast('Item checklist dihapus.', 'info');
  };

  const handleAddKpi = (e) => {
    e.preventDefault();
    if (!newKpi.name.trim()) return;
    const kpiId = `KPI-${String(kpis.length + 1).padStart(2, '0')}`;
    const createdKpi = {
      id: kpiId,
      divId: newKpi.divId,
      name: newKpi.name,
      target: Number(newKpi.target),
      actual: Number(newKpi.actual),
      unit: newKpi.unit,
      weight: Number(newKpi.weight),
      pic: newKpi.pic || 'Belum Ditentukan',
      startDate: newKpi.startDate,
      deadline: newKpi.deadline,
      jobDesk: newKpi.jobDesk || newKpi.name,
      status: 'On Progress',
      reverse: false,
      checklists: [{ id: `c-${Date.now()}-1`, text: newKpi.jobDesk || newKpi.name, done: false }],
    };
    setKpis([createdKpi, ...kpis]);

    if (newKpi.syncToTask) {
      const createdTask = {
        id: `TSK-${100 + tasks.length + 1}`,
        title: createdKpi.jobDesk,
        divId: createdKpi.divId,
        pic: createdKpi.pic,
        priority: 'High',
        start: createdKpi.startDate,
        due: createdKpi.deadline,
        progress: 0,
        status: 'Not Started',
      };
      setTasks([createdTask, ...tasks]);
    }

    setShowKpiModal(false);
    setNewKpi({
      divId: scopedDivId || 'DIV-01', name: '', target: 100, actual: 0, unit: '%', weight: 20,
      pic: '', startDate: '2026-12-21', deadline: '2026-12-28', jobDesk: '', syncToTask: true,
    });
    showToast(`KPI ${kpiId} berhasil ditambahkan.`);
  };

  const handleDeleteKpi = (kpiId) => {
    if (!window.confirm(`Hapus KPI ${kpiId}?`)) return;
    setKpis((prev) => prev.filter((k) => k.id !== kpiId));
    showToast('KPI dihapus.', 'info');
  };

  const handleSaveEditKpi = (e) => {
    e.preventDefault();
    if (!editingKpi || !editingKpi.name.trim()) return;
    setKpis((prev) =>
      prev.map((k) =>
        k.id === editingKpi.id
          ? {
              ...editingKpi,
              name: editingKpi.name.trim(),
              target: Number(editingKpi.target) || 0,
              actual: Number(editingKpi.actual) || 0,
              weight: Number(editingKpi.weight) || 0,
            }
          : k
      )
    );
    showToast(`KPI ${editingKpi.id} berhasil diperbarui.`);
    setEditingKpi(null);
  };

  const handleSaveEditRisk = (e) => {
    e.preventDefault();
    if (!editingRisk || !editingRisk.title.trim()) return;
    setRisks((prev) =>
      prev.map((r) => (r.id === editingRisk.id ? { ...editingRisk, title: editingRisk.title.trim() } : r))
    );
    showToast(`Risiko ${editingRisk.id} berhasil diperbarui.`);
    setEditingRisk(null);
  };

  const handleSaveEditLetter = (e) => {
    e.preventDefault();
    if (!editingLetter || !editingLetter.subject.trim()) return;
    setLetters((prev) =>
      prev.map((l) => (l.id === editingLetter.id ? { ...editingLetter, subject: editingLetter.subject.trim() } : l))
    );
    showToast(`Surat ${editingLetter.id} berhasil diperbarui.`);
    setEditingLetter(null);
  };

  // --- Event Handlers ---
  const handleAddEvent = (e) => {
    e.preventDefault();
    if (!newEvent.name.trim()) return;
    const created = {
      id: `EVT-2026-${String(events.length + 1).padStart(3, '0')}`,
      ...newEvent,
      targetParticipants: Number(newEvent.targetParticipants),
      budget: Number(newEvent.budget),
      progress: 0,
    };
    setEvents([created, ...events]);
    setSelectedEventId(created.id);
    setEventTab('list');
    setNewEvent({
      name: '', theme: '', location: '', startDate: '2027-02-01', endDate: '2027-02-03',
      director: '', pm: '', targetParticipants: 300, budget: 100000000, status: 'Planning',
    });
    showToast(`Event "${created.name}" berhasil dibuat.`);
  };

  const handleSaveEditEvent = (e) => {
    e.preventDefault();
    if (!editingEvent) return;
    setEvents((prev) =>
      prev.map((ev) =>
        ev.id === editingEvent.id
          ? {
              ...editingEvent,
              targetParticipants: Number(editingEvent.targetParticipants),
              budget: Number(editingEvent.budget),
              progress: Number(editingEvent.progress),
            }
          : ev
      )
    );
    setEditingEvent(null);
    showToast('Detail event diperbarui.');
  };

  const handleDeleteEvent = (eventId) => {
    if (events.length <= 1) return;
    const remaining = events.filter((ev) => ev.id !== eventId);
    setEvents(remaining);
    if (selectedEventId === eventId) setSelectedEventId(remaining[0].id);
    showToast('Event dihapus.', 'info');
  };

  // --- Division Scoring Handler ---
  const updateDivisionMetric = (divId, field, value) => {
    setDivisions((prev) => prev.map((d) => (d.id === divId ? { ...d, [field]: Number(value) } : d)));
  };

  // --- Account, RAB & Finance Handlers ---
  const generateAutoEmail = (fullName) => {
    const slug = (fullName || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9\s]/g, '')
      .trim()
      .replace(/\s+/g, '.');
    if (!slug) return '';
    const domain = 'hidaevent.or.id';
    let candidate = `${slug}@${domain}`;
    let counter = 2;
    while (userAccounts.some((u) => u.email.toLowerCase() === candidate)) {
      candidate = `${slug}${counter}@${domain}`;
      counter += 1;
    }
    return candidate;
  };

  const buildInviteLink = (account) => {
    const appOrigin = typeof window !== 'undefined' ? window.location.origin : 'https://event360-management-system.vercel.app';
    try {
      const payload = btoa(unescape(encodeURIComponent(JSON.stringify({
        id: account.id || `USR-INV-${Date.now().toString().slice(-4)}`,
        name: account.name || '',
        username: account.username || '',
        password: account.password || '',
        email: account.email || '',
        role: account.role || 'Divisi Acara',
        divId: account.divId || null,
        status: account.status || 'Active',
      }))));
      return `${appOrigin}/user?invite=${encodeURIComponent(payload)}`;
    } catch {
      return `${appOrigin}/user`;
    }
  };

  const buildAccountShareText = (account) => {
    const divName = account.role === 'Project Manager' ? 'Project Manager (Global)' : (divisions.find((d) => d.id === account.divId)?.name || account.divId || '-');
    const loginUrl = buildInviteLink(account);
    const lines = [
      '*Akses Akun Event360 Management System*',
      `Nama: ${account.name || '-'}`,
      `Email Login: ${account.email || '-'}`,
      `Password: ${account.password || '-'}`,
      `Divisi: ${divName}`,
      `Role Akses: ${account.role || '-'}`,
      `Link Portal User: ${loginUrl}`,
    ];
    return lines.join('\n');
  };

  const handleShareAccount = (account) => {
    if (!account?.username?.trim() && !account?.email?.trim()) {
      showToast('Isi username atau email login terlebih dahulu sebelum dibagikan.', 'error');
      return;
    }
    setShareTargetAccount({ ...account });
  };

  const handleShareViaChannel = async (channel) => {
    if (!shareTargetAccount) return;
    const shareText = buildAccountShareText(shareTargetAccount);
    const subject = `Akses Akun Event360 - ${shareTargetAccount.name || shareTargetAccount.email}`;

    if (channel === 'whatsapp') {
      window.open(`https://wa.me/?text=${encodeURIComponent(shareText)}`, '_blank', 'noopener,noreferrer');
      setShareTargetAccount(null);
      return;
    }

    if (channel === 'email') {
      window.location.href = `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(shareText)}`;
      setShareTargetAccount(null);
      return;
    }

    try {
      await navigator.clipboard.writeText(shareText);
      showToast('Detail akun & link login berhasil disalin!');
    } catch {
      showToast('Gagal menyalin ke clipboard.', 'error');
    }
    setShareTargetAccount(null);
  };

  const getDivisionRoleName = (div) => {
    if (!div) return 'Divisi Acara';
    if (div.id === 'DIV-02' || div.name?.trim().toLowerCase() === 'sekretariat') {
      return 'Divisi Kesekretariatan';
    }
    return `Divisi ${div.name.trim()}`;
  };

  const buildUniqueUsername = (email, fallbackName, existingAccounts) => {
    const baseUsername = ((email || '').split('@')[0] || (fallbackName || '').trim())
      .toLowerCase()
      .replace(/[^a-z0-9._-]+/g, '_')
      .replace(/^_+|_+$/g, '') || 'user';
    let derivedUsername = baseUsername;
    let suffix = 2;
    while (existingAccounts.some((u) => (u.username || '').toLowerCase() === derivedUsername)) {
      derivedUsername = `${baseUsername}_${suffix++}`;
    }
    return derivedUsername;
  };

  const getNextUserId = (existingAccounts) => {
    const maxNum = existingAccounts.reduce((max, u) => {
      const m = parseInt(String(u.id).replace('USR-', ''), 10);
      return Number.isFinite(m) && m > max ? m : max;
    }, 0);
    return `USR-${String(maxNum + 1).padStart(2, '0')}`;
  };

  const handleAddUserAccount = (e) => {
    e.preventDefault();
    const normalizedEmail = newUser.email.trim().toLowerCase();
    if (!newUser.name.trim() || !normalizedEmail || !newUser.password.trim()) {
      showToast('Nama, Email Login, dan Password wajib diisi.', 'error');
      return;
    }
    if (userAccounts.some((u) => (u.email || '').toLowerCase() === normalizedEmail)) {
      showToast(`Email "${normalizedEmail}" sudah digunakan. Pilih email lain.`, 'error');
      return;
    }
    const derivedUsername = buildUniqueUsername(normalizedEmail, newUser.name, userAccounts);
    const isGlobalRole = newUser.role === 'Admin' || newUser.role === 'Project Manager';
    const createdUser = {
      id: getNextUserId(userAccounts),
      name: newUser.name.trim(),
      username: derivedUsername,
      password: newUser.password,
      email: normalizedEmail,
      role: newUser.role,
      divId: isGlobalRole ? null : newUser.divId,
      status: 'Active',
    };
    setUserAccounts([createdUser, ...userAccounts]);
    if (!isGlobalRole && createdUser.divId) {
      setDivisions((prev) =>
        prev.map((d) =>
          d.id === createdUser.divId && (!d.picUserId || !d.coordinator || d.coordinator === '-')
            ? { ...d, coordinator: createdUser.name, picUserId: createdUser.id }
            : d
        )
      );
    }
    if (normalizedEmail) {
      setHiddenEmails((prev) => prev.filter((em) => em.toLowerCase() !== normalizedEmail.toLowerCase()));
      if (!savedEmails.some((em) => em.toLowerCase() === normalizedEmail.toLowerCase())) {
        setSavedEmails([normalizedEmail, ...savedEmails]);
      }
    }
    setShowUserModal(false);
    setNewUser({ name: '', username: '', email: '', password: '', role: 'Divisi Acara', divId: 'DIV-01' });
    setShowEmailDropdown(false);
    setIsNewUserEmailManual(false);
    setShowNewUserPassword(false);
    showToast(`Akun ${createdUser.name} (${createdUser.email}) berhasil dibuat.`);
  };

  const toggleUserStatus = (uid) => {
    setUserAccounts((prev) =>
      prev.map((u) => (u.id === uid ? { ...u, status: u.status === 'Active' ? 'Inactive' : 'Active' } : u))
    );
  };

  const handleSaveEditUser = (e) => {
    e.preventDefault();
    if (!editingUser || !editingUser.name.trim() || !editingUser.email.trim()) return;
    const isGlobalRole = editingUser.role === 'Admin' || editingUser.role === 'Project Manager';
    const updatedUser = {
      ...editingUser,
      name: editingUser.name.trim(),
      email: editingUser.email.trim().toLowerCase(),
      divId: isGlobalRole ? null : editingUser.divId,
    };
    setUserAccounts((prev) =>
      prev.map((u) => (u.id === updatedUser.id ? { ...u, ...updatedUser } : u))
    );
    if (!isGlobalRole && updatedUser.divId) {
      setDivisions((prev) =>
        prev.map((d) =>
          d.id === updatedUser.divId && (d.picUserId === updatedUser.id || !d.picUserId || d.coordinator === '-')
            ? { ...d, coordinator: updatedUser.name, picUserId: updatedUser.id }
            : d
        )
      );
    }
    showToast(`Akun ${updatedUser.name} berhasil diperbarui.`);
    setEditingUser(null);
  };

  const handleSaveEditDivision = (e) => {
    e.preventDefault();
    if (!editingDivision || !editingDivision.name.trim()) return;
    const trimmedName = editingDivision.name.trim();
    const trimmedCoordinator = editingDivision.coordinator.trim() || '-';
    const updatedDivMeta = {
      id: editingDivision.id,
      name: trimmedName,
      code: editingDivision.code.trim().toUpperCase(),
      coordinator: trimmedCoordinator,
      members: Number(editingDivision.members) || 0,
      kpiWeight: Number(editingDivision.kpiWeight) || 0,
      picUserId: editingDivision.picUserId || null,
    };
    const nextRoleName = getDivisionRoleName(updatedDivMeta);
    const divAccounts = userAccounts.filter(
      (u) => u.divId === editingDivision.id && u.role !== 'Admin' && u.role !== 'Project Manager'
    );
    const targetPicId = updatedDivMeta.picUserId || (divAccounts.length === 1 ? divAccounts[0].id : null);

    setDivisions((prev) =>
      prev.map((d) => (d.id === editingDivision.id ? { ...d, ...updatedDivMeta, picUserId: targetPicId } : d))
    );
    setUserAccounts((prev) =>
      prev.map((u) => {
        if (u.divId !== editingDivision.id || u.role === 'Admin' || u.role === 'Project Manager') return u;
        const shouldSyncName = targetPicId && u.id === targetPicId && trimmedCoordinator !== '-';
        return {
          ...u,
          role: nextRoleName,
          name: shouldSyncName ? trimmedCoordinator : u.name,
        };
      })
    );
    showToast(`Divisi ${trimmedName} berhasil diperbarui.`);
    setEditingDivision(null);
  };

  const handleUpdateDivisionWeight = (divId, weight) => {
    const num = Math.max(0, Math.min(100, Number(weight) || 0));
    setDivisions((prev) => prev.map((d) => (d.id === divId ? { ...d, kpiWeight: num } : d)));
  };

  const handleAddDivision = (e) => {
    e.preventDefault();
    if (!newDivision.name.trim() || !newDivision.code.trim()) return;
    const maxNum = divisions.reduce((max, d) => {
      const m = parseInt(String(d.id).replace('DIV-', ''), 10);
      return Number.isFinite(m) && m > max ? m : max;
    }, 0);
    const newDivId = `DIV-${String(maxNum + 1).padStart(2, '0')}`;
    const trimmedName = newDivision.name.trim();
    const trimmedCoord = newDivision.coordinator.trim() || '-';
    const created = {
      id: newDivId,
      name: trimmedName,
      code: newDivision.code.trim().toUpperCase(),
      coordinator: trimmedCoord,
      members: Number(newDivision.members) || 0,
      kpiWeight: Math.max(0, Math.min(100, Number(newDivision.kpiWeight) || 0)),
      timelineScore: 0,
      taskScore: 0,
      qualityScore: 0,
      collabScore: 0,
      picUserId: null,
    };
    const divRoleName = getDivisionRoleName(created);

    if (newDivision.createAccount) {
      if (newDivision.linkExistingUserId) {
        const existingUser = userAccounts.find((u) => u.id === newDivision.linkExistingUserId);
        if (existingUser) {
          created.picUserId = existingUser.id;
          if (!newDivision.coordinator.trim()) {
            created.coordinator = existingUser.name;
          }
          setUserAccounts((prev) =>
            prev.map((u) =>
              u.id === existingUser.id
                ? {
                    ...u,
                    name: newDivision.coordinator.trim() || u.name,
                    divId: created.id,
                    role: u.role === 'Admin' || u.role === 'Project Manager' ? u.role : divRoleName,
                  }
                : u
            )
          );
        }
      } else {
        const normalizedEmail = (newDivision.picEmail.trim() || generateAutoEmail(trimmedCoord)).toLowerCase();
        if (!normalizedEmail || !newDivision.picPassword.trim()) {
          showToast('Email dan Password akun PIC wajib diisi jika membuat akun baru.', 'error');
          return;
        }
        if (userAccounts.some((u) => (u.email || '').toLowerCase() === normalizedEmail)) {
          showToast(`Email "${normalizedEmail}" sudah digunakan. Pilih email lain atau hubungkan akun yang ada.`, 'error');
          return;
        }
        const createdUser = {
          id: getNextUserId(userAccounts),
          name: trimmedCoord === '-' ? `PIC ${trimmedName}` : trimmedCoord,
          username: buildUniqueUsername(normalizedEmail, trimmedCoord, userAccounts),
          password: newDivision.picPassword,
          email: normalizedEmail,
          role: divRoleName,
          divId: created.id,
          status: 'Active',
        };
        created.picUserId = createdUser.id;
        setUserAccounts((prev) => [createdUser, ...prev]);
        setHiddenEmails((prev) => prev.filter((em) => em.toLowerCase() !== normalizedEmail));
        if (!savedEmails.some((em) => em.toLowerCase() === normalizedEmail)) {
          setSavedEmails((prev) => [normalizedEmail, ...prev]);
        }
      }
    }

    setDivisions((prev) => [...prev, created]);
    setNewDivision({
      code: '',
      name: '',
      coordinator: '',
      members: 5,
      kpiWeight: 10,
      createAccount: true,
      linkExistingUserId: '',
      picEmail: '',
      picPassword: '',
    });
    setShowAddDivisionModal(false);
    showToast(
      created.picUserId
        ? `Divisi ${created.name} & akun login PIC berhasil ditambahkan.`
        : `Divisi ${created.name} berhasil ditambahkan ke susunan panitia.`
    );
  };

  const handleDeleteDivision = (div) => {
    if (divisions.length <= 1) {
      showToast('Minimal harus ada 1 divisi dalam susunan panitia.', 'error');
      return;
    }
    const affectedCount = userAccounts.filter((u) => u.divId === div.id).length;
    setDivisions((prev) => prev.filter((d) => d.id !== div.id));
    if (affectedCount > 0) {
      setUserAccounts((prev) => prev.map((u) => (u.divId === div.id ? { ...u, divId: null } : u)));
      showToast(`Divisi ${div.name} dihapus. ${affectedCount} akun terkait dilepas dari divisi tersebut.`);
    } else {
      showToast(`Divisi ${div.name} dihapus dari susunan panitia.`);
    }
  };

  const handleSaveCoreMember = (e) => {
    e.preventDefault();
    if (!editingCoreMember || !editingCoreMember.position.trim() || !editingCoreMember.name.trim()) return;
    setCommitteeCore((prev) =>
      prev.map((c) =>
        c.id === editingCoreMember.id
          ? { ...c, position: editingCoreMember.position.trim(), name: editingCoreMember.name.trim() }
          : c
      )
    );
    showToast(`${editingCoreMember.position} berhasil diperbarui.`);
    setEditingCoreMember(null);
  };

  const handleAddCoreMember = (e) => {
    e.preventDefault();
    if (!newCoreMember.position.trim() || !newCoreMember.name.trim()) return;
    const created = {
      id: `CORE-${Date.now()}`,
      position: newCoreMember.position.trim(),
      name: newCoreMember.name.trim(),
    };
    setCommitteeCore((prev) => [...prev, created]);
    setNewCoreMember({ position: '', name: '' });
    setShowAddCoreModal(false);
    showToast(`${created.position} berhasil ditambahkan.`);
  };

  const handleDeleteCoreMember = (id) => {
    setCommitteeCore((prev) => prev.filter((c) => c.id !== id));
    showToast('Pengurus inti berhasil dihapus.');
  };

  const handleAddRab = (e) => {
    e.preventDefault();
    if (!newRab.item.trim()) return;
    const qty = Number(newRab.qty) || 1;
    const unitCost = Number(newRab.unitCost) || 0;
    const createdRab = {
      id: `RAB-${String(budgets.length + 1).padStart(3, '0')}`,
      divId: newRab.divId,
      item: newRab.item,
      qty,
      unitCost,
      total: qty * unitCost,
      used: 0,
      status: 'Pending',
      date: '2026-12-21',
      note: newRab.note || 'Ajuan baru divisi',
    };
    setBudgets([createdRab, ...budgets]);
    setShowRabModal(false);
    setNewRab({ divId: scopedDivId || 'DIV-01', item: '', qty: 1, unitCost: 1000000, note: '' });
    showToast(`Ajuan RAB ${createdRab.id} dikirim.`);
  };

  const handleApproveRab = (rabId, newStatus) => {
    setBudgets((prev) => prev.map((b) => (b.id === rabId ? { ...b, status: newStatus } : b)));
    showToast(`RAB ${rabId} diubah menjadi ${newStatus}.`);
  };

  const handleSaveEditRab = (e) => {
    e.preventDefault();
    if (!editingRab || !editingRab.item.trim()) return;
    const qty = Math.max(1, Number(editingRab.qty) || 1);
    const unitCost = Math.max(0, Number(editingRab.unitCost) || 0);
    const used = Math.max(0, Number(editingRab.used) || 0);
    setBudgets((prev) =>
      prev.map((b) =>
        b.id === editingRab.id
          ? {
              ...b,
              divId: editingRab.divId,
              item: editingRab.item.trim(),
              qty,
              unitCost,
              total: qty * unitCost,
              used,
              status: editingRab.status,
              note: editingRab.note || '',
            }
          : b
      )
    );
    showToast(`RAB ${editingRab.id} berhasil diperbarui.`);
    setEditingRab(null);
  };

  const handleDeleteRab = (rabId) => {
    setBudgets((prev) => prev.filter((b) => b.id !== rabId));
    showToast(`RAB ${rabId} berhasil dihapus.`);
  };

  const handleOpenUseFund = (rab) => {
    setUseFundData({ rabId: rab.id, amount: Math.max(0, rab.total - rab.used), desc: `Penggunaan dana ${rab.item}` });
    setShowUseFundModal(true);
  };

  const handleUseFund = (e) => {
    e.preventDefault();
    const rab = budgets.find((b) => b.id === useFundData.rabId);
    const amount = Number(useFundData.amount) || 0;
    if (!rab || amount <= 0) return;
    const div = divisions.find((d) => d.id === rab.divId);
    setBudgets((prev) => prev.map((b) => (b.id === rab.id ? { ...b, used: b.used + amount } : b)));
    setTransactions((prev) => [
      {
        id: `TRX-${String(prev.length + 1).padStart(3, '0')}`,
        date: '2026-12-21',
        type: 'OUT',
        source: `Divisi ${div?.name || ''} (${rab.id})`,
        category: 'Penggunaan RAB',
        amount,
        desc: useFundData.desc || `Realisasi ${rab.item}`,
      },
      ...prev,
    ]);
    setShowUseFundModal(false);
    showToast(`Penggunaan dana ${formatIDR(amount)} tercatat.`);
  };

  const handleAddTransaction = (e) => {
    e.preventDefault();
    const amount = Number(newTrx.amount) || 0;
    if (!newTrx.source.trim() || amount <= 0) return;
    setTransactions((prev) => [
      {
        id: `TRX-${String(prev.length + 1).padStart(3, '0')}`,
        date: '2026-12-21',
        type: newTrx.type,
        source: newTrx.source,
        category: newTrx.category,
        amount,
        desc: newTrx.desc || '-',
      },
      ...prev,
    ]);
    setShowTrxModal(false);
    setNewTrx({ type: 'IN', source: '', category: 'Sponsorship', amount: 0, desc: '' });
    showToast('Transaksi keuangan ditambahkan.');
  };

  const handleSaveEditTransaction = (e) => {
    e.preventDefault();
    if (!editingTrx) return;
    const amount = Number(editingTrx.amount) || 0;
    if (!editingTrx.source.trim() || amount <= 0) return;
    setTransactions((prev) =>
      prev.map((t) =>
        t.id === editingTrx.id
          ? {
              ...editingTrx,
              amount,
              desc: editingTrx.desc || '-',
            }
          : t
      )
    );
    setEditingTrx(null);
    showToast(`Transaksi ${editingTrx.id} berhasil diperbarui.`);
  };

  const handleDeleteTransaction = (trxId) => {
    if (!window.confirm(`Hapus transaksi ${trxId}?`)) return;
    setTransactions((prev) => prev.filter((t) => t.id !== trxId));
    showToast(`Transaksi ${trxId} dihapus.`, 'info');
  };

  const handleResetTransactions = () => {
    if (!window.confirm('Reset seluruh data transaksi keuangan menjadi kosong (0 transaksi)?')) return;
    setTransactions([]);
    showToast('Seluruh transaksi keuangan telah direset.', 'info');
  };

  const handleExportRabPerDivision = () => {
    const targetDivisions = rabFilterDiv === 'ALL' ? divisions : divisions.filter((d) => d.id === rabFilterDiv);
    const headers = [
      'Kode Divisi',
      'Nama Divisi',
      'ID RAB',
      'Tanggal',
      'Item Kebutuhan',
      'Qty',
      'Harga Satuan (IDR)',
      'Total RAB (IDR)',
      'Terpakai (IDR)',
      'Sisa (IDR)',
      'Status',
      'Catatan',
    ];
    const rows = [];
    let grandTotal = 0;
    let grandUsed = 0;

    targetDivisions.forEach((div) => {
      const divBudgets = budgets.filter((b) => b.divId === div.id);
      if (divBudgets.length === 0 && rabFilterDiv === 'ALL') return;
      let subTotal = 0;
      let subUsed = 0;
      divBudgets.forEach((b) => {
        const rem = Math.max(0, b.total - b.used);
        subTotal += b.total;
        subUsed += b.used;
        rows.push([
          div.code,
          div.name,
          b.id,
          b.date || '-',
          b.item,
          b.qty,
          b.unitCost,
          b.total,
          b.used,
          rem,
          b.status,
          b.note || '-',
        ]);
      });
      grandTotal += subTotal;
      grandUsed += subUsed;
      rows.push([
        div.code,
        `SUBTOTAL ${div.name.toUpperCase()}`,
        '-',
        '-',
        `${divBudgets.length} Item RAB`,
        '',
        '',
        subTotal,
        subUsed,
        Math.max(0, subTotal - subUsed),
        '-',
        '',
      ]);
    });

    if (rabFilterDiv === 'ALL') {
      rows.push([
        'ALL',
        'GRAND TOTAL SELURUH DIVISI',
        '-',
        '-',
        `${budgets.length} Item RAB`,
        '',
        '',
        grandTotal,
        grandUsed,
        Math.max(0, grandTotal - grandUsed),
        '-',
        '',
      ]);
    }

    const selectedDiv = divisions.find((d) => d.id === rabFilterDiv);
    const filename =
      rabFilterDiv === 'ALL'
        ? `RAB_Per_Divisi_${activeEvent.id}.csv`
        : `RAB_${selectedDiv?.code || rabFilterDiv}_${(selectedDiv?.name || 'Divisi').replace(/\s+/g, '_')}.csv`;

    exportCSV(filename, headers, rows);
  };

  const handleExportAllRabCsv = (divFilter = 'ALL', statusFilter = 'ALL') => {
    const targetDivisions = divFilter === 'ALL' ? divisions : divisions.filter((d) => d.id === divFilter);
    const headers = [
      'Kode Divisi',
      'Nama Divisi',
      'ID RAB',
      'Tanggal',
      'Item Kebutuhan',
      'Qty',
      'Harga Satuan (IDR)',
      'Total RAB (IDR)',
      'Terpakai (IDR)',
      'Sisa (IDR)',
      'Status',
      'Catatan',
    ];
    const rows = [];
    let grandTotal = 0;
    let grandUsed = 0;
    let totalItems = 0;
    const matchedIds = new Set();

    targetDivisions.forEach((div) => {
      const divBudgets = budgets.filter(
        (b) => b.divId === div.id && (statusFilter === 'ALL' || b.status === statusFilter)
      );
      if (divBudgets.length === 0) return;
      let subTotal = 0;
      let subUsed = 0;
      divBudgets.forEach((b) => {
        matchedIds.add(b.id);
        const totalVal = Number(b.total || 0);
        const usedVal = Number(b.used || 0);
        const rem = Math.max(0, totalVal - usedVal);
        subTotal += totalVal;
        subUsed += usedVal;
        totalItems += 1;
        rows.push([
          div.code,
          div.name,
          b.id,
          b.date || '-',
          b.item,
          b.qty,
          b.unitCost,
          totalVal,
          usedVal,
          rem,
          b.status,
          b.note || '-',
        ]);
      });
      grandTotal += subTotal;
      grandUsed += subUsed;
      rows.push([
        div.code,
        `SUBTOTAL ${div.name.toUpperCase()}`,
        '-',
        '-',
        `${divBudgets.length} Item RAB`,
        '',
        '',
        subTotal,
        subUsed,
        Math.max(0, subTotal - subUsed),
        '-',
        '',
      ]);
    });

    if (divFilter === 'ALL') {
      const orphanBudgets = budgets.filter(
        (b) => !matchedIds.has(b.id) && (statusFilter === 'ALL' || b.status === statusFilter)
      );
      orphanBudgets.forEach((b) => {
        const totalVal = Number(b.total || 0);
        const usedVal = Number(b.used || 0);
        grandTotal += totalVal;
        grandUsed += usedVal;
        totalItems += 1;
        rows.push([
          b.divId || '-',
          b.divId || 'Lainnya',
          b.id,
          b.date || '-',
          b.item,
          b.qty,
          b.unitCost,
          totalVal,
          usedVal,
          Math.max(0, totalVal - usedVal),
          b.status,
          b.note || '-',
        ]);
      });
    }

    if (totalItems === 0) {
      showToast('Tidak ada data pengajuan RAB untuk filter yang dipilih.', 'info');
      return;
    }

    rows.push([
      'ALL',
      'GRAND TOTAL SELURUH DIVISI',
      '-',
      '-',
      `${totalItems} Item RAB`,
      '',
      '',
      grandTotal,
      grandUsed,
      Math.max(0, grandTotal - grandUsed),
      '-',
      '',
    ]);

    exportCSV(`Pengajuan_RAB_Keseluruhan_${activeEvent.id}.csv`, headers, rows);
  };

  const handleImageUpload = (file, onLoaded, successMessage) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      showToast('File harus berupa gambar (PNG/JPG/WebP).', 'info');
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      showToast('Ukuran gambar maksimal 2 MB.', 'info');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const rawDataUrl = String(reader.result || '');
      const img = new Image();
      img.onload = () => {
        const maxDim = 600;
        if (img.width <= maxDim && img.height <= maxDim && rawDataUrl.length < 180000) {
          onLoaded(rawDataUrl);
          if (successMessage) showToast(successMessage);
          return;
        }
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          onLoaded(rawDataUrl);
          if (successMessage) showToast(successMessage);
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const outType = file.type === 'image/jpeg' ? 'image/jpeg' : 'image/png';
        const compressed = outType === 'image/jpeg' ? canvas.toDataURL(outType, 0.85) : canvas.toDataURL(outType);
        onLoaded(compressed.length < rawDataUrl.length ? compressed : rawDataUrl);
        if (successMessage) showToast(successMessage);
      };
      img.onerror = () => {
        onLoaded(rawDataUrl);
        if (successMessage) showToast(successMessage);
      };
      img.src = rawDataUrl;
    };
    reader.readAsDataURL(file);
  };

  const handleSignatureUpload = (side, file) => {
    handleImageUpload(
      file,
      (dataUrl) => setLetterSignatures((prev) => ({ ...prev, [side]: dataUrl })),
      `Tanda tangan ${side === 'kiri' ? 'kiri' : 'kanan'} berhasil diunggah.`
    );
  };

  const handleLetterheadLogoUpload = (file) => {
    handleImageUpload(
      file,
      (dataUrl) => setLetterhead((prev) => ({ ...prev, logo: dataUrl })),
      'Logo kop surat berhasil diunggah.'
    );
  };

  const handleStampUpload = (file) => {
    handleImageUpload(
      file,
      (dataUrl) => setLetterStamp(dataUrl),
      'Stempel panitia berhasil diunggah.'
    );
  };

  const handleStampPointerDown = (e) => {
    e.preventDefault();
    const startX = e.clientX;
    const startY = e.clientY;
    const originX = letterStampConfig?.x ?? 0;
    const originY = letterStampConfig?.y ?? 0;

    const onPointerMove = (moveEvent) => {
      const nextX = Math.max(-220, Math.min(220, Math.round(originX + (moveEvent.clientX - startX))));
      const nextY = Math.max(-100, Math.min(100, Math.round(originY + (moveEvent.clientY - startY))));
      setLetterStampConfig((prev) => ({ ...prev, x: nextX, y: nextY }));
    };

    const onPointerUp = () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
    };

    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
  };

  // --- Secretariat Handlers ---
  const handlePublishLetter = () => {
    const nextNum = String(letters.filter((l) => l.direction === 'OUT').length + 1).padStart(3, '0');
    const newEntry = {
      id: `SRT-2026-${nextNum}`,
      direction: 'OUT',
      number: draftLetter.nomor,
      type: draftLetter.template,
      subject: draftLetter.perihal,
      recipient: draftLetter.instansi,
      div: 'Sekretariat',
      date: '2026-12-21',
      status: 'ISSUED',
    };
    setLetters([newEntry, ...letters]);
    setDraftLetter((prev) => ({
      ...prev,
      nomor: `${String(letters.filter((l) => l.direction === 'OUT').length + 2).padStart(3, '0')}/DPW-HDY/ACR/XII/2026`,
    }));
    showToast(`Surat ${newEntry.number} berhasil diterbitkan & masuk ke Arsip Digital.`);
    setLetterTab('list');
  };

  const handleAddIncomingLetter = (e) => {
    e.preventDefault();
    if (!newIncoming.subject.trim()) return;
    const entry = {
      id: `SRT-IN-${String(letters.filter((l) => l.direction === 'IN').length + 1).padStart(3, '0')}`,
      direction: 'IN',
      number: newIncoming.number || '(Tanpa Nomor)',
      type: 'Surat Masuk',
      subject: newIncoming.subject,
      recipient: newIncoming.recipient || 'Eksternal',
      div: 'Sekretariat',
      date: newIncoming.date,
      status: 'ARCHIVED',
    };
    setLetters([entry, ...letters]);
    setShowIncomingModal(false);
    setNewIncoming({ number: '', subject: '', recipient: '', date: '2026-12-21' });
    showToast('Surat masuk dicatat ke arsip.');
  };

  const updateLetterStatus = (id, status) => {
    setLetters((prev) => prev.map((l) => (l.id === id ? { ...l, status } : l)));
    showToast(`Status surat diperbarui ke ${status}.`);
  };

  const loadLetterToBuilder = (l) => {
    setDraftLetter((prev) => ({
      ...prev,
      template: l.type === 'Surat Masuk' ? 'Surat Undangan' : l.type,
      nomor: l.number,
      instansi: l.recipient,
      perihal: l.subject,
    }));
    setLetterTab('builder');
  };

  // --- Risk Handlers ---
  const handleAddRisk = (e) => {
    e.preventDefault();
    if (!newRisk.title.trim()) return;
    const created = {
      id: `RSK-${String(risks.length + 1).padStart(2, '0')}`,
      ...newRisk,
      status: 'Active',
    };
    setRisks([created, ...risks]);
    setShowRiskModal(false);
    setNewRisk({ title: '', div: 'Acara', level: 'High', owner: '', mitigation: '' });
    showToast('Risiko baru ditambahkan.');
  };

  const exportCSV = (filename, headers, rows) => {
    const escape = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const csv = [headers.map(escape).join(','), ...rows.map((r) => r.map(escape).join(','))].join('\n');
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.style.display = 'none';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast(`File ${filename} berhasil diunduh.`);
  };

  // --- Views ---
  const renderDashboard = () => {
    const totalTasks = tasks.length;
    const completedTasks = tasks.filter((t) => t.status === 'Completed').length;
    const pendingTasks = tasks.filter((t) => t.status === 'Pending' || t.status === 'In Progress').length;
    const overdueTasks = tasks.filter((t) => t.status === 'Overdue').length;
    const taskCompletionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
    const overallCat = getCategory(overallScore);

    const incomingCount = letters.filter((l) => l.direction === 'IN').length;
    const outgoingCount = letters.filter((l) => l.direction === 'OUT').length;
    const issuedCount = letters.filter((l) => l.status === 'ISSUED').length;
    const pendingApprovalCount = letters.filter((l) => l.status.includes('APPROVAL') || l.status.includes('REVIEW')).length;
    const activeRisks = risks.filter((r) => r.status !== 'Resolved');

    const statusCounts = [
      { label: 'Completed', count: completedTasks, color: 'bg-teal-500' },
      { label: 'In Progress', count: tasks.filter((t) => t.status === 'In Progress').length, color: 'bg-blue-500' },
      { label: 'Pending', count: tasks.filter((t) => t.status === 'Pending').length, color: 'bg-amber-400' },
      { label: 'Overdue', count: overdueTasks, color: 'bg-red-500' },
      { label: 'Not Started', count: tasks.filter((t) => t.status === 'Not Started').length, color: 'bg-slate-400' },
    ];

    return (
      <div className="space-y-6">
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-3">
          {[
            { label: 'Total Events', val: events.length, icon: 'calendar', color: 'text-navy-700' },
            { label: 'Event Progress', val: `${activeEvent.progress}%`, icon: 'trending-up', color: 'text-teal-600' },
            { label: 'Divisions', val: divisions.length, icon: 'layers', color: 'text-indigo-600' },
            { label: 'Total Tasks', val: totalTasks, icon: 'list-checks', color: 'text-slate-700' },
            { label: 'Completed', val: completedTasks, icon: 'check-circle-2', color: 'text-teal-600' },
            { label: 'Pending/Active', val: pendingTasks, icon: 'clock', color: 'text-amber-600' },
            { label: 'Overdue', val: overdueTasks, icon: 'alert-circle', color: 'text-red-600' },
            { label: 'Perf. Score', val: overallScore, icon: 'award', color: 'text-navy-800' },
          ].map((card, i) => (
            <div key={i} className="bg-white rounded-xl p-3.5 border border-slate-200/80 shadow-sm">
              <div className="flex items-center justify-between text-slate-400 mb-1">
                <span className="text-[11px] font-semibold uppercase tracking-wider truncate">{card.label}</span>
                <Icon name={card.icon} className={`w-3.5 h-3.5 ${card.color}`} />
              </div>
              <div className={`text-xl font-bold ${card.color}`}>{card.val}</div>
            </div>
          ))}
        </div>

        <div className={`grid grid-cols-1 ${hasPermission('secretariat') ? 'lg:grid-cols-3' : 'lg:grid-cols-2'} gap-5`}>
          <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-bold text-navy-900 text-sm">Overall Event & Performance Score</h3>
                <span className={`text-xs px-2.5 py-0.5 rounded-full border font-semibold ${overallCat.color}`}>{overallCat.label}</span>
              </div>
              <div className="flex items-center gap-5 my-2">
                <div
                  className="relative w-24 h-24 rounded-full flex items-center justify-center shrink-0"
                  style={{ background: `conic-gradient(#0d9488 ${overallScore * 3.6}deg, #e2e8f0 0deg)` }}
                >
                  <div className="w-[76px] h-[76px] rounded-full bg-white flex flex-col items-center justify-center">
                    <span className="text-xl font-bold text-navy-900">{overallScore}</span>
                    <span className="text-[10px] text-slate-400">/ 100</span>
                  </div>
                </div>
                <div className="space-y-1.5 text-xs flex-1 min-w-0">
                  <p className="text-slate-500 truncate">Event: <strong className="text-navy-900">{activeEvent.name}</strong></p>
                  <p className="text-slate-500">Target Anggaran: <strong className="text-navy-900">{formatIDR(activeEvent.budget)}</strong></p>
                  <p className="text-slate-500">Target Peserta: <strong className="text-navy-900">{activeEvent.targetParticipants} Orang</strong></p>
                </div>
              </div>
            </div>
            <div className="mt-3 pt-3 border-t border-slate-100">
              <div className="flex justify-between text-xs mb-1">
                <span className="text-slate-500 font-medium">Task Completion Rate</span>
                <span className="font-bold text-navy-900">{taskCompletionRate}%</span>
              </div>
              <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                <div className="bg-teal-500 h-full rounded-full transition-all" style={{ width: `${taskCompletionRate}%` }}></div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm">
            <h3 className="font-bold text-navy-900 text-sm mb-3">Task Distribution</h3>
            <div className="space-y-2.5">
              {statusCounts.map((s) => (
                <div key={s.label}>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="flex items-center gap-2 font-medium text-slate-700">
                      <span className={`w-2.5 h-2.5 rounded-full ${s.color}`}></span>
                      {s.label}
                    </span>
                    <span className="font-semibold text-slate-900">{s.count}</span>
                  </div>
                  <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                    <div className={`${s.color} h-full`} style={{ width: `${totalTasks ? (s.count / totalTasks) * 100 : 0}%` }}></div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {hasPermission('secretariat') && (
            <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-bold text-navy-900 text-sm">Secretariat & Correspondence</h3>
                  <button onClick={() => setActiveMenu('secretariat')} className="text-xs text-teal-600 font-semibold hover:underline">Buka Modul →</button>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3 rounded-lg bg-slate-50 border border-slate-100">
                    <p className="text-[11px] text-slate-500">Surat Keluar</p>
                    <p className="text-lg font-bold text-navy-900">{outgoingCount}</p>
                  </div>
                  <div className="p-3 rounded-lg bg-teal-50/70 border border-teal-100">
                    <p className="text-[11px] text-teal-700">Diterbitkan</p>
                    <p className="text-lg font-bold text-teal-800">{issuedCount}</p>
                  </div>
                  <div className="p-3 rounded-lg bg-amber-50/70 border border-amber-100">
                    <p className="text-[11px] text-amber-700">Menunggu Approval</p>
                    <p className="text-lg font-bold text-amber-800">{pendingApprovalCount}</p>
                  </div>
                  <div className="p-3 rounded-lg bg-blue-50/70 border border-blue-100">
                    <p className="text-[11px] text-blue-700">Surat Masuk</p>
                    <p className="text-lg font-bold text-blue-800">{incomingCount}</p>
                  </div>
                </div>
              </div>
              <p className="text-[11px] text-slate-400 mt-3">Nomor surat unik terkelola otomatis & terarsip.</p>
            </div>
          )}
        </div>

        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-bold text-navy-900 text-sm">Division Performance Ranking & Comparison</h3>
              <p className="text-xs text-slate-500">Skor otomatis dari KPI Achievement (40%), Timeline (20%), Task (20%), Quality (10%), Collaboration (10%)</p>
            </div>
            <button onClick={() => setActiveMenu('kpi')} className="text-xs bg-navy-50 text-navy-800 hover:bg-navy-100 px-3 py-1.5 rounded-lg font-semibold">
              {isPM ? 'Lihat Detail KPI' : 'Kelola Realisasi KPI'}
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-slate-500 text-xs uppercase font-semibold">
                <tr>
                  <th className="px-5 py-3">Rank</th>
                  <th className="px-5 py-3">Divisi</th>
                  <th className="px-5 py-3">Koordinator</th>
                  <th className="px-5 py-3 text-center">KPI</th>
                  <th className="px-5 py-3">KPI Achievement</th>
                  <th className="px-5 py-3">Performance Comparison</th>
                  <th className="px-5 py-3 text-right">Score</th>
                  <th className="px-5 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {divisionScores.map((div, idx) => (
                  <tr key={div.id} className="hover:bg-slate-50/80">
                    <td className="px-5 py-3 font-bold text-navy-900">#{idx + 1}</td>
                    <td className="px-5 py-3 font-semibold text-slate-800">{div.name}</td>
                    <td className="px-5 py-3 text-slate-600 text-xs">{div.coordinator}</td>
                    <td className="px-5 py-3 text-center text-xs font-medium">{div.kpiCount}</td>
                    <td className="px-5 py-3 text-xs font-semibold text-slate-700">{div.kpiAchievement}%</td>
                    <td className="px-5 py-3 w-48">
                      <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full ${div.finalScore >= 85 ? 'bg-teal-500' : div.finalScore >= 75 ? 'bg-blue-500' : 'bg-amber-500'}`}
                          style={{ width: `${div.finalScore}%` }}
                        ></div>
                      </div>
                    </td>
                    <td className="px-5 py-3 text-right font-bold text-navy-900">{div.finalScore}</td>
                    <td className="px-5 py-3">
                      <span className={`text-[11px] px-2.5 py-0.5 rounded-full border font-semibold ${div.category.color}`}>
                        {div.category.label}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-bold text-navy-900 text-sm flex items-center gap-2">
                <Icon name="alert-triangle" className="w-4 h-4 text-red-500" /> Risk & Early Warning System
              </h3>
              <span className="text-xs font-semibold text-red-600 bg-red-50 px-2 py-0.5 rounded-full">{activeRisks.length} Active Risks</span>
            </div>
            <div className="space-y-3">
              {activeRisks.slice(0, 3).map((r) => (
                <div key={r.id} className="p-3.5 rounded-lg border border-slate-100 bg-slate-50/70">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-bold text-navy-900">{r.title}</span>
                    <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${r.level === 'Critical' ? 'bg-red-100 text-red-700' : r.level === 'High' ? 'bg-orange-100 text-orange-700' : 'bg-amber-100 text-amber-700'}`}>
                      {r.level}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 mb-1.5">Divisi: {r.div} • PIC: {r.owner}</p>
                  <p className="text-[11px] text-slate-700"><strong className="text-teal-700">Mitigasi:</strong> {r.mitigation}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm">
            <h3 className="font-bold text-navy-900 text-sm mb-3 flex items-center gap-2">
              <Icon name="calendar-clock" className="w-4 h-4 text-amber-500" /> Upcoming Deadlines & Overdue Tasks
            </h3>
            <div className="space-y-2.5">
              {tasks.slice(0, 5).map((t) => {
                const div = divisions.find((d) => d.id === t.divId);
                return (
                  <div key={t.id} className="flex items-center justify-between p-3 rounded-lg border border-slate-100 hover:bg-slate-50">
                    <div className="min-w-0 pr-3">
                      <p className="text-xs font-semibold text-navy-900 truncate">{t.title}</p>
                      <p className="text-[11px] text-slate-500">{div?.name} • PIC: {t.pic} • Due: {t.due}</p>
                    </div>
                    <span className={`text-[10px] px-2 py-1 rounded-full font-semibold shrink-0 ${t.status === 'Overdue' ? 'bg-red-100 text-red-700' : t.status === 'Completed' ? 'bg-teal-100 text-teal-700' : 'bg-blue-100 text-blue-700'}`}>
                      {t.status}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    );
  };

  const renderTimelineView = () => {
    const effectiveDiv = scopedDivId || ganttFilterDiv;
    const scopedTasks = sortByDivision(
      tasks.filter((t) => effectiveDiv === 'ALL' || t.divId === effectiveDiv)
    );
    const parseDateOnly = (str) => {
      if (!str) return null;
      const d = new Date(`${str}T00:00:00`);
      return isNaN(d.getTime()) ? null : d;
    };

    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const currentMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const currentMonthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0);
    const currentMonthLabel = currentMonthStart.toLocaleDateString('id-ID', { month: 'short', year: 'numeric' });

    const allDates = scopedTasks
      .flatMap((t) => [parseDateOnly(t.start), parseDateOnly(t.due)])
      .filter(Boolean);

    let minDate = currentMonthStart;
    let maxDate = currentMonthEnd;

    if (ganttRangeMode === 'effective') {
      minDate = currentMonthStart;
      const futureOrCurrentDates = allDates.filter((d) => d >= currentMonthStart);
      maxDate = futureOrCurrentDates.length
        ? new Date(Math.max(...futureOrCurrentDates.map((d) => d.getTime()), currentMonthEnd.getTime()))
        : currentMonthEnd;
    } else if (ganttRangeMode === 'month') {
      minDate = currentMonthStart;
      maxDate = currentMonthEnd;
    } else {
      minDate = allDates.length ? new Date(Math.min(...allDates.map((d) => d.getTime()))) : currentMonthStart;
      maxDate = allDates.length ? new Date(Math.max(...allDates.map((d) => d.getTime()))) : currentMonthEnd;
    }

    const totalDays = Math.max(1, Math.round((maxDate - minDate) / (1000 * 60 * 60 * 24)) + 1);
    const todayOffsetDays = Math.floor((today - minDate) / (1000 * 60 * 60 * 24));
    const showTodayLine = today >= minDate && today <= maxDate;
    const todayLeftPct = Math.min(99, Math.max(0, ((todayOffsetDays + 0.5) / totalDays) * 100));

    const statusBarColor = (status) => {
      if (status === 'Completed') return 'bg-teal-600 text-white';
      if (status === 'Overdue') return 'bg-red-600 text-white';
      if (status === 'In Progress') return 'bg-blue-600 text-white';
      if (status === 'Pending') return 'bg-amber-600 text-white';
      return 'bg-slate-700 text-white';
    };

    const statusBarHex = (status) => {
      if (status === 'Completed') return '#0d9488';
      if (status === 'Overdue') return '#dc2626';
      if (status === 'In Progress') return '#2563eb';
      if (status === 'Pending') return '#d97706';
      return '#334155';
    };

    const handleDownloadTimelineCsv = () => {
      const headers = ['ID', 'Task', 'Divisi', 'PIC', 'Status', 'Prioritas', 'Tanggal Mulai', 'Tanggal Selesai', 'Durasi (Hari)', 'Progres (%)'];
      const rows = scopedTasks.map((t) => {
        const div = divisions.find((d) => d.id === t.divId);
        const sD = parseDateOnly(t.start);
        const eD = parseDateOnly(t.due);
        const dur = sD && eD && eD >= sD ? Math.round((eD - sD) / (1000 * 60 * 60 * 24)) + 1 : 1;
        return [t.id, t.title, div?.name || t.divId, t.pic, t.status, t.priority, t.start, t.due, dur, `${t.progress ?? 0}%`];
      });
      const divTag = effectiveDiv === 'ALL' ? 'Semua_Divisi' : effectiveDiv;
      exportCSV(`Timeline_Gantt_${activeEvent.id}_${divTag}.csv`, headers, rows);
    };

    const handleDownloadTimelinePng = () => {
      if (scopedTasks.length === 0) {
        showToast('Tidak ada task untuk diunduh.', 'error');
        return;
      }
      const width = 1400;
      const headerHeight = 110;
      const colHeaderHeight = 42;
      const rowHeight = 56;
      const footerHeight = 44;
      const height = headerHeight + colHeaderHeight + scopedTasks.length * rowHeight + footerHeight;

      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      // Background
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, width, height);

      // Top Header Banner
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(0, 0, width, headerHeight);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 22px Inter, system-ui, sans-serif';
      ctx.fillText(`Timeline & Gantt Chart — ${activeEvent.name || 'Event'}`, 28, 42);

      const divLabel = effectiveDiv === 'ALL' ? 'Semua Divisi' : (divisions.find((d) => d.id === effectiveDiv)?.name || effectiveDiv);
      const rangeStr = `${minDate.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' })} s.d. ${maxDate.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' })} (${totalDays} Hari)`;
      ctx.fillStyle = '#cbd5e1';
      ctx.font = '14px Inter, system-ui, sans-serif';
      ctx.fillText(`Divisi: ${divLabel}   |   Rentang: ${rangeStr}`, 28, 72);
      ctx.fillStyle = '#94a3b8';
      ctx.font = '12px Inter, system-ui, sans-serif';
      ctx.fillText(`Diunduh: ${new Date().toLocaleString('id-ID')}`, 28, 94);

      // Column layout
      const colTaskX = 24;
      const colDateX = 430;
      const colTrackX = 630;
      const colTrackW = width - colTrackX - 28;

      // Table Header
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(0, headerHeight, width, colHeaderHeight);
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, headerHeight + colHeaderHeight);
      ctx.lineTo(width, headerHeight + colHeaderHeight);
      ctx.stroke();

      ctx.fillStyle = '#475569';
      ctx.font = 'bold 12px Inter, system-ui, sans-serif';
      ctx.fillText('TASK & DIVISI', colTaskX, headerHeight + 26);
      ctx.fillText('JADWAL', colDateX, headerHeight + 26);
      ctx.fillText(minDate.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: '2-digit' }), colTrackX, headerHeight + 26);
      const midText = `GANTT TIMELINE (${totalDays} HARI)`;
      ctx.fillText(midText, colTrackX + colTrackW / 2 - ctx.measureText(midText).width / 2, headerHeight + 26);
      const endText = maxDate.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: '2-digit' });
      ctx.fillText(endText, colTrackX + colTrackW - ctx.measureText(endText).width, headerHeight + 26);

      // Rows
      scopedTasks.forEach((t, idx) => {
        const y = headerHeight + colHeaderHeight + idx * rowHeight;
        if (idx % 2 === 1) {
          ctx.fillStyle = '#f8fafc';
          ctx.fillRect(0, y, width, rowHeight);
        }
        ctx.strokeStyle = '#e2e8f0';
        ctx.beginPath();
        ctx.moveTo(0, y + rowHeight);
        ctx.lineTo(width, y + rowHeight);
        ctx.stroke();

        const div = divisions.find((d) => d.id === t.divId);
        ctx.fillStyle = '#0f172a';
        ctx.font = 'bold 13px Inter, system-ui, sans-serif';
        const maxTitleLen = 48;
        const titleTxt = t.title.length > maxTitleLen ? `${t.title.slice(0, maxTitleLen - 1)}…` : t.title;
        ctx.fillText(titleTxt, colTaskX, y + 23);

        ctx.fillStyle = '#64748b';
        ctx.font = '11px Inter, system-ui, sans-serif';
        ctx.fillText(`${div?.name || t.divId} • ${t.pic} • ${t.status}`, colTaskX, y + 41);

        ctx.fillStyle = '#334155';
        ctx.font = '11px Inter, system-ui, sans-serif';
        ctx.fillText(`${t.start} s.d. ${t.due}`, colDateX, y + 33);

        // Track
        const trackY = y + 15;
        const trackH = 26;
        ctx.fillStyle = '#e2e8f0';
        ctx.beginPath();
        ctx.roundRect(colTrackX, trackY, colTrackW, trackH, 13);
        ctx.fill();

        const sDate = parseDateOnly(t.start) || minDate;
        const rawEnd = parseDateOnly(t.due) || sDate;
        const eDate = rawEnd < sDate ? sDate : rawEnd;
        const isOutOfRange = eDate < minDate || sDate > maxDate;

        if (!isOutOfRange) {
          const clampedStart = sDate < minDate ? minDate : sDate;
          const clampedEnd = eDate > maxDate ? maxDate : eDate;
          const offsetDays = Math.max(0, Math.floor((clampedStart - minDate) / (1000 * 60 * 60 * 24)));
          const durDays = Math.max(1, Math.round((clampedEnd - clampedStart) / (1000 * 60 * 60 * 24)) + 1);
          const barX = colTrackX + (offsetDays / totalDays) * colTrackW;
          const barW = Math.max(44, Math.min(colTrackW - (barX - colTrackX), (durDays / totalDays) * colTrackW));

          ctx.fillStyle = statusBarHex(t.status);
          ctx.beginPath();
          ctx.roundRect(barX, trackY + 2, barW, trackH - 4, 11);
          ctx.fill();

          ctx.fillStyle = '#ffffff';
          ctx.font = 'bold 11px Inter, system-ui, sans-serif';
          const pctTxt = `${t.progress ?? 0}%`;
          ctx.fillText(pctTxt, barX + barW - ctx.measureText(pctTxt).width - 8, trackY + 18);
        } else {
          ctx.fillStyle = '#64748b';
          ctx.font = 'italic 11px Inter, system-ui, sans-serif';
          ctx.fillText('Di luar rentang bulan', colTrackX + 12, trackY + 17);
        }
      });

      // Today marker
      if (showTodayLine) {
        const todayX = colTrackX + (todayLeftPct / 100) * colTrackW;
        ctx.strokeStyle = '#0d9488';
        ctx.lineWidth = 2;
        ctx.setLineDash([4, 3]);
        ctx.beginPath();
        ctx.moveTo(todayX, headerHeight + colHeaderHeight);
        ctx.lineTo(todayX, height - footerHeight);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      // Legend footer
      const fy = height - 16;
      const legends = [
        ['Not Started', '#334155'],
        ['In Progress', '#2563eb'],
        ['Pending', '#d97706'],
        ['Overdue', '#dc2626'],
        ['Completed', '#0d9488'],
      ];
      let lx = 24;
      ctx.font = '11px Inter, system-ui, sans-serif';
      legends.forEach(([label, color]) => {
        ctx.fillStyle = color;
        ctx.fillRect(lx, fy - 10, 12, 12);
        ctx.fillStyle = '#334155';
        ctx.fillText(label, lx + 18, fy);
        lx += ctx.measureText(label).width + 42;
      });

      const url = canvas.toDataURL('image/png');
      const a = document.createElement('a');
      a.href = url;
      const divTag = effectiveDiv === 'ALL' ? 'Semua_Divisi' : effectiveDiv;
      a.download = `Timeline_Gantt_${activeEvent.id}_${divTag}.png`;
      a.click();
      showToast('Gambar Timeline Gantt (PNG) berhasil diunduh.');
    };

    return (
      <div className="space-y-4">
        <div className="flex flex-wrap justify-between items-center gap-3">
          <div>
            <h2 className="text-lg font-bold text-navy-900">Timeline & Gantt Chart</h2>
            <p className="text-xs text-slate-500">Visualisasi jadwal tugas lintas divisi berbasis bulan terdekat. Ubah tanggal atau progres langsung dari tabel.</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={ganttRangeMode}
              onChange={(e) => setGanttRangeMode(e.target.value)}
              title="Rentang Waktu Timeline"
              className="bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs font-semibold text-slate-700"
            >
              <option value="effective">Bulan Efektif (Mulai {currentMonthLabel})</option>
              <option value="month">Bulan Ini Saja ({currentMonthLabel})</option>
              <option value="all">Semua Rentang Tanggal</option>
            </select>
            <select
              value={effectiveDiv}
              disabled={!!scopedDivId}
              onChange={(e) => setGanttFilterDiv(e.target.value)}
              className="bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs font-semibold text-slate-700 disabled:bg-slate-100"
            >
              {!scopedDivId && <option value="ALL">Semua Divisi</option>}
              {divisions.filter((d) => !scopedDivId || d.id === scopedDivId).map((d) => (
                <option key={d.id} value={d.id}>{d.name}</option>
              ))}
            </select>
            <button
              type="button"
              onClick={handleDownloadTimelinePng}
              className="bg-white hover:bg-slate-50 border border-slate-300 text-slate-700 px-3 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5"
              title="Download Timeline sebagai Gambar (PNG)"
            >
              <Icon name="download" className="w-3.5 h-3.5 text-navy-700" /> Download PNG
            </button>
            <button
              type="button"
              onClick={handleDownloadTimelineCsv}
              className="bg-white hover:bg-slate-50 border border-slate-300 text-slate-700 px-3 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5"
              title="Export Data Timeline sebagai CSV"
            >
              <Icon name="file-spreadsheet" className="w-3.5 h-3.5 text-teal-600" /> Export CSV
            </button>
            {!isPM && (
              <button onClick={() => setShowTaskModal(true)} className="bg-teal-600 hover:bg-teal-700 text-white px-3.5 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5">
                <Icon name="plus" className="w-3.5 h-3.5" /> Tambah Task
              </button>
            )}
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto custom-scrollbar">
            <div className="min-w-[920px]">
              <div className="grid grid-cols-12 bg-slate-50 border-b border-slate-200 text-[11px] font-semibold text-slate-600 uppercase">
                <div className="col-span-4 px-4 py-3 border-r border-slate-200">Task & Divisi</div>
                <div className="col-span-2 px-3 py-3 border-r border-slate-200">Jadwal</div>
                <div className={`${isPM ? 'col-span-6' : 'col-span-5 border-r border-slate-200'} px-3 py-3 flex justify-between items-center`}>
                  <span>{minDate.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: '2-digit' })}</span>
                  <span>Gantt Timeline ({totalDays} Hari)</span>
                  <span>{maxDate.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: '2-digit' })}</span>
                </div>
                {!isPM && <div className="col-span-1 px-3 py-3 text-right">Aksi</div>}
              </div>

              <div className="divide-y divide-slate-100">
                {scopedTasks.map((t) => {
                  const div = divisions.find((d) => d.id === t.divId);
                  const sDate = parseDateOnly(t.start) || minDate;
                  const rawEnd = parseDateOnly(t.due) || sDate;
                  const eDate = rawEnd < sDate ? sDate : rawEnd;
                  const isOutOfRange = eDate < minDate || sDate > maxDate;
                  const clampedStart = sDate < minDate ? minDate : sDate;
                  const clampedEnd = eDate > maxDate ? maxDate : eDate;
                  const offsetDays = Math.max(0, Math.floor((clampedStart - minDate) / (1000 * 60 * 60 * 24)));
                  const durDays = Math.max(1, Math.round((clampedEnd - clampedStart) / (1000 * 60 * 60 * 24)) + 1);
                  const leftPct = (offsetDays / totalDays) * 100;
                  const widthPct = Math.min(100 - leftPct, (durDays / totalDays) * 100);

                  return (
                    <div key={t.id} className="grid grid-cols-12 items-center hover:bg-slate-50/70">
                      <div className="col-span-4 px-4 py-3 border-r border-slate-100">
                        <p className="text-xs font-semibold text-navy-900 truncate">{t.title}</p>
                        <p className="text-[11px] text-slate-500">{div?.name} • {t.pic} • <span className="font-semibold">{t.status}</span></p>
                      </div>
                      <div className="col-span-2 px-3 py-2 border-r border-slate-100 space-y-1">
                        <input type="date" disabled={isPM} value={t.start} onChange={(e) => updateTaskField(t.id, 'start', e.target.value)} className="w-full text-[10px] border border-slate-200 rounded px-1.5 py-0.5 disabled:bg-slate-100 disabled:text-slate-500" />
                        <input type="date" disabled={isPM} value={t.due} onChange={(e) => updateTaskField(t.id, 'due', e.target.value)} className="w-full text-[10px] border border-slate-200 rounded px-1.5 py-0.5 disabled:bg-slate-100 disabled:text-slate-500" />
                      </div>
                      <div className={`${isPM ? 'col-span-6' : 'col-span-5 border-r border-slate-100'} px-4 py-3`}>
                        <div className="relative h-7 bg-slate-200/70 border border-slate-300/80 rounded-full overflow-hidden">
                          {showTodayLine && (
                            <div
                              className="absolute top-0 bottom-0 w-0.5 bg-teal-600/70 z-10 pointer-events-none"
                              style={{ left: `${todayLeftPct}%` }}
                              title={`Hari Ini (${today.toLocaleDateString('id-ID')})`}
                            />
                          )}
                          {!isOutOfRange ? (
                            <div
                              className={`absolute top-0.5 bottom-0.5 rounded-full ${statusBarColor(t.status)} flex items-center justify-end px-2 text-[11px] font-extrabold tracking-tight shadow-sm transition-all min-w-[38px]`}
                              style={{ left: `${Math.min(leftPct, 92)}%`, width: `${Math.max(widthPct, 8)}%` }}
                              title={`${t.title} (${t.start} s.d. ${t.due}) — ${t.progress}%`}
                            >
                              {t.progress}%
                            </div>
                          ) : (
                            <div className="h-full flex items-center justify-center text-[10px] italic text-slate-500">
                              Di luar rentang ({t.start} s.d. {t.due})
                            </div>
                          )}
                        </div>
                      </div>
                      {!isPM && (
                        <div className="col-span-1 px-2 py-3 flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => setEditingTask({ ...t })}
                            title="Edit Task"
                            className="p-1.5 rounded-lg text-navy-700 hover:bg-slate-100 text-xs font-semibold"
                          >
                            <Icon name="pencil" className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteTask(t.id)}
                            title="Hapus Task"
                            className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50"
                          >
                            <Icon name="trash-2" className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
                {scopedTasks.length === 0 && (
                  <div className="p-8 text-center text-xs text-slate-400">Belum ada task untuk filter divisi ini.</div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const renderScoringView = () => {
    const visibleScores = scopedDivId ? divisionScores.filter((d) => d.id === scopedDivId) : divisionScores;
    const canEditScore = roleObj.id === 'org_admin';

    return (
      <div className="space-y-5">
        <div className="flex flex-wrap justify-between items-center gap-3">
          <div>
            <h2 className="text-lg font-bold text-navy-900">Performance Scoring & Evaluation Matrix</h2>
            <p className="text-xs text-slate-500">
              Rumus: <span className="font-semibold text-navy-800">KPI (40%) + Timeline (20%) + Task (20%) + Quality (10%) + Collaboration (10%)</span>
            </p>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl px-4 py-2 flex items-center gap-3">
            <span className="text-xs text-slate-500">Overall Event Score:</span>
            <span className="text-lg font-bold text-teal-700">{overallScore} / 100</span>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500 font-semibold">
                <tr>
                  <th className="px-4 py-3">Rank</th>
                  <th className="px-4 py-3">Divisi</th>
                  <th className="px-4 py-3 text-center">KPI (40%)</th>
                  <th className="px-4 py-3 text-center">Timeline (20%)</th>
                  <th className="px-4 py-3 text-center">Task (20%)</th>
                  <th className="px-4 py-3 text-center">Quality (10%)</th>
                  <th className="px-4 py-3 text-center">Collab (10%)</th>
                  <th className="px-4 py-3 text-center">Bobot Event</th>
                  <th className="px-4 py-3 text-right">Final Score</th>
                  <th className="px-4 py-3">Kategori</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {visibleScores.map((d, idx) => (
                  <tr key={d.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-bold text-navy-900">#{idx + 1}</td>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-navy-900 text-xs">{d.name}</p>
                      <p className="text-[11px] text-slate-500">{d.coordinator}</p>
                    </td>
                    <td className="px-4 py-3 text-center font-mono text-xs font-bold text-teal-700">{d.kpiAchievement}%</td>
                    {['timelineScore', 'taskScore', 'qualityScore', 'collabScore'].map((field) => (
                      <td key={field} className="px-4 py-3 text-center">
                        <input
                          type="number"
                          min="0"
                          max="100"
                          disabled={!canEditScore}
                          value={d[field]}
                          onChange={(e) => updateDivisionMetric(d.id, field, Math.min(100, Math.max(0, Number(e.target.value))))}
                          className="w-14 text-center font-mono text-xs border border-slate-300 rounded px-1.5 py-1 disabled:bg-slate-100"
                        />
                      </td>
                    ))}
                    <td className="px-4 py-3 text-center">
                      <input
                        type="number"
                        min="0"
                        max="100"
                        disabled={!canEditScore}
                        value={d.kpiWeight}
                        onChange={(e) => updateDivisionMetric(d.id, 'kpiWeight', Math.min(100, Math.max(0, Number(e.target.value))))}
                        className="w-14 text-center font-mono text-xs border border-slate-300 rounded px-1.5 py-1 disabled:bg-slate-100"
                      />
                    </td>
                    <td className="px-4 py-3 text-right font-bold text-navy-900">{d.finalScore}</td>
                    <td className="px-4 py-3">
                      <span className={`text-[11px] px-2.5 py-0.5 rounded-full border font-semibold ${d.category.color}`}>
                        {d.category.label}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  };

  const renderKanban = () => {
    const cols = ['Not Started', 'In Progress', 'Pending', 'Overdue', 'Completed'];
    const scopedTasks = sortByDivision(
      scopedDivId ? tasks.filter((t) => t.divId === scopedDivId) : tasks
    );
    return (
      <div className="space-y-4">
        <div className="flex flex-wrap justify-between items-center gap-3">
          <div>
            <h2 className="text-lg font-bold text-navy-900">Task & Activity Kanban Board</h2>
            <p className="text-xs text-slate-500">
              {scopedDivId ? `Menampilkan tugas khusus ${roleObj.name}.` : 'Ubah status atau progres tugas secara langsung untuk memantau progres divisi.'}
            </p>
          </div>
          {!isPM && (
            <button onClick={() => setShowTaskModal(true)} className="bg-teal-600 hover:bg-teal-700 text-white px-3.5 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5">
              <Icon name="plus" className="w-3.5 h-3.5" /> Tambah Task Baru
            </button>
          )}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
          {cols.map((col) => {
            const colTasks = scopedTasks.filter((t) => t.status === col);
            return (
              <div key={col} className="bg-slate-100/80 rounded-xl p-3 border border-slate-200/70 flex flex-col gap-3 min-h-[420px]">
                <div className="flex items-center justify-between px-1">
                  <span className="text-xs font-bold text-navy-900">{col}</span>
                  <span className="text-[11px] bg-white px-2 py-0.5 rounded-full font-semibold text-slate-600 border border-slate-200">{colTasks.length}</span>
                </div>
                {colTasks.map((t) => {
                  const div = divisions.find((d) => d.id === t.divId);
                  return (
                    <div key={t.id} className="bg-white rounded-lg p-3.5 border border-slate-200 shadow-sm space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-mono text-slate-400">{t.id}</span>
                        <div className="flex items-center gap-1">
                          <span className={`text-[10px] px-1.5 py-0.5 rounded font-semibold ${t.priority === 'Critical' ? 'bg-red-100 text-red-700' : t.priority === 'High' ? 'bg-orange-100 text-orange-700' : 'bg-slate-100 text-slate-600'}`}>{t.priority}</span>
                          {!isPM && (
                            <>
                              <button type="button" onClick={() => setEditingTask({ ...t })} title="Edit Task" className="text-slate-400 hover:text-navy-800 p-0.5">
                                <Icon name="pencil" className="w-3 h-3" />
                              </button>
                              <button type="button" onClick={() => handleDeleteTask(t.id)} title="Hapus Task" className="text-slate-300 hover:text-red-500 p-0.5">
                                <Icon name="trash-2" className="w-3 h-3" />
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                      <p className="text-xs font-semibold text-navy-900 leading-snug">{t.title}</p>
                      <p className="text-[11px] text-slate-500">{div?.name} • {t.pic}</p>
                      <div>
                        <div className="flex justify-between text-[10px] text-slate-500 mb-0.5">
                          <span>Progress</span><span>{t.progress}%</span>
                        </div>
                        <input type="range" min="0" max="100" disabled={isPM} value={t.progress} onChange={(e) => updateTaskField(t.id, 'progress', e.target.value)} className={`w-full accent-teal-600 h-1.5 ${isPM ? 'cursor-not-allowed opacity-70' : 'cursor-pointer'}`} />
                      </div>
                      <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                        <span className="text-[10px] text-slate-400">Due {t.due}</span>
                        <select
                          value={t.status}
                          disabled={isPM}
                          onChange={(e) => updateTaskStatus(t.id, e.target.value)}
                          className="text-[10px] border border-slate-200 rounded px-1.5 py-0.5 bg-slate-50 font-medium disabled:opacity-75 disabled:cursor-not-allowed"
                        >
                          {cols.map((c) => <option key={c} value={c}>{c}</option>)}
                        </select>
                      </div>
                    </div>
                  );
                })}
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  const renderSecretariat = () => {
    const filteredLetters = letters.filter((l) => letterFilterDir === 'ALL' || l.direction === letterFilterDir);
    const defaultAlign = letterhead.align || 'center';
    const orgAlign = letterhead.orgAlign || defaultAlign;
    const subAlign = letterhead.subAlign || defaultAlign;
    const addressAlign = letterhead.addressAlign || defaultAlign;
    const contactAlign = letterhead.contactAlign || defaultAlign;
    const logoPosition = letterhead.logoPosition || 'left';
    const logoSize = letterhead.logoSize ?? 64;
    const orgFontSize = letterhead.orgFontSize ?? 16;
    const hasLogo = Boolean(letterhead.logo);

    const alignmentOptions = [
      { value: 'left', label: 'Rata Kiri', icon: 'align-left' },
      { value: 'center', label: 'Rata Tengah', icon: 'align-center' },
      { value: 'right', label: 'Rata Kanan', icon: 'align-right' },
    ];

    const isUniformAlign =
      orgAlign === subAlign && subAlign === addressAlign && addressAlign === contactAlign;
    const globalAlignValue = isUniformAlign ? orgAlign : 'custom';

    const renderAlignControl = (fieldKey, currentValue) => (
      <div className="inline-flex items-center rounded-md border border-slate-200 bg-slate-50 p-0.5 gap-0.5">
        {alignmentOptions.map((opt) => (
          <button
            key={opt.value}
            type="button"
            title={opt.label}
            onClick={() => setLetterhead((prev) => ({ ...prev, [fieldKey]: opt.value }))}
            className={`p-1 rounded transition-colors ${
              currentValue === opt.value
                ? 'bg-navy-800 text-white shadow-xs'
                : 'text-slate-500 hover:bg-white hover:text-navy-900'
            }`}
          >
            <Icon name={opt.icon} className="w-3 h-3" />
          </button>
        ))}
      </div>
    );

    const renderLetterheadBlock = (compact = false) => {
      const topLogoJustify =
        orgAlign === 'left' ? 'justify-start' : orgAlign === 'right' ? 'justify-end' : 'justify-center';
      const layoutClass = !hasLogo
        ? ''
        : logoPosition === 'top'
          ? 'flex flex-col gap-2.5'
          : logoPosition === 'right'
            ? 'flex flex-row-reverse items-center gap-4'
            : 'flex items-center gap-4';

      return (
        <div
          className={`${compact ? 'pb-3' : 'pb-4 print:pb-3'} border-b-4 print-break-avoid ${layoutClass}`}
          style={{ borderColor: letterhead.accentColor }}
        >
          {hasLogo && (
            <div className={`shrink-0 flex ${logoPosition === 'top' ? `w-full ${topLogoJustify}` : 'items-center'}`}>
              <img
                src={letterhead.logo}
                alt="Logo Kop Surat"
                style={{ width: `${logoSize}px`, height: `${logoSize}px` }}
                className="object-contain"
              />
            </div>
          )}
          <div className="flex-1 min-w-0">
            <h4
              className="font-bold leading-snug tracking-wide"
              style={{ color: letterhead.accentColor, textAlign: orgAlign, fontSize: `${orgFontSize}px` }}
            >
              {letterhead.orgName}
            </h4>
            {letterhead.subName && (
              <p
                className="font-bold text-xs text-slate-700 mt-0.5"
                style={{ textAlign: subAlign }}
              >
                {letterhead.subName}
              </p>
            )}
            {letterhead.address && (
              <p
                className="text-[11px] mt-1 text-slate-500"
                style={{ textAlign: addressAlign }}
              >
                {letterhead.address}
              </p>
            )}
            {letterhead.contact && (
              <p
                className="text-[10px] text-slate-500"
                style={{ textAlign: contactAlign }}
              >
                {letterhead.contact}
              </p>
            )}
          </div>
        </div>
      );
    };

    return (
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 no-print">
          <div>
            <h2 className="text-lg font-bold text-navy-900">Secretariat & Correspondence Center</h2>
            <p className="text-xs text-slate-500">Custom Letterhead Builder, Template Surat, Variabel Dinamis, Penomoran Otomatis & Arsip Digital.</p>
          </div>
          <div className="bg-white rounded-xl p-1 border border-slate-200 inline-flex gap-1">
            {[
              { id: 'builder', label: 'Buat Surat & Preview', icon: 'file-edit' },
              { id: 'letterhead', label: 'Kop Surat Builder', icon: 'stamp' },
              { id: 'list', label: 'Arsip & Tracking', icon: 'archive' },
            ].map((t) => (
              <button
                key={t.id}
                onClick={() => setLetterTab(t.id)}
                className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${letterTab === t.id ? 'bg-navy-800 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-100'}`}
              >
                <Icon name={t.icon} className="w-3.5 h-3.5" /> {t.label}
              </button>
            ))}
          </div>
        </div>

        {letterTab === 'letterhead' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 no-print">
            <div className="lg:col-span-5 bg-white rounded-xl p-5 border border-slate-200 shadow-sm space-y-3">
              <h3 className="font-bold text-navy-900 text-sm">Konfigurasi Kop Surat (A4 / F4)</h3>

              <div className="p-3 rounded-lg border border-slate-200 bg-slate-50/70 space-y-2.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-slate-700">Logo Kop Surat</label>
                  {hasLogo && (
                    <button
                      type="button"
                      onClick={() => setLetterhead((prev) => ({ ...prev, logo: '' }))}
                      className="text-[11px] text-red-600 hover:underline font-semibold"
                    >
                      Hapus Logo
                    </button>
                  )}
                </div>
                <div className="flex items-center gap-3">
                  {hasLogo && (
                    <div className="w-12 h-12 rounded-lg border border-slate-200 bg-white p-1 flex items-center justify-center shrink-0">
                      <img src={letterhead.logo} alt="Preview Logo" className="max-w-full max-h-full object-contain" />
                    </div>
                  )}
                  <label className="flex-1 flex items-center justify-center gap-1.5 border border-dashed border-slate-300 hover:border-teal-500 rounded-lg px-3 py-2 text-xs text-slate-600 bg-white cursor-pointer transition-colors">
                    <Icon name="upload" className="w-3.5 h-3.5 text-teal-600" />
                    <span>{hasLogo ? 'Ganti Logo (PNG/JPG/WebP)' : 'Upload Logo (PNG/JPG/WebP)'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) handleLetterheadLogoUpload(file);
                        e.target.value = '';
                      }}
                    />
                  </label>
                </div>
                {hasLogo && (
                  <div className="grid grid-cols-2 gap-2.5 pt-1">
                    <div>
                      <label className="text-[10px] font-semibold text-slate-600 block mb-1">Posisi Logo</label>
                      <div className="grid grid-cols-3 gap-1">
                        {[
                          { value: 'left', label: 'Kiri' },
                          { value: 'top', label: 'Atas' },
                          { value: 'right', label: 'Kanan' },
                        ].map((pos) => (
                          <button
                            key={pos.value}
                            type="button"
                            onClick={() => setLetterhead((prev) => ({ ...prev, logoPosition: pos.value }))}
                            className={`py-1 px-1.5 rounded text-[11px] font-semibold border transition-colors ${
                              logoPosition === pos.value
                                ? 'bg-navy-800 text-white border-navy-800'
                                : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
                            }`}
                          >
                            {pos.label}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div>
                      <label className="text-[10px] font-semibold text-slate-600 block mb-1">
                        Ukuran Logo: <span className="font-mono text-navy-900">{logoSize}px</span>
                      </label>
                      <input
                        type="range"
                        min="40"
                        max="120"
                        value={logoSize}
                        onChange={(e) => setLetterhead((prev) => ({ ...prev, logoSize: Number(e.target.value) }))}
                        className="w-full accent-teal-600 mt-1"
                      />
                    </div>
                  </div>
                )}
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-slate-600">Nama Organisasi</label>
                  {renderAlignControl('orgAlign', orgAlign)}
                </div>
                <input value={letterhead.orgName} onChange={(e) => setLetterhead((prev) => ({ ...prev, orgName: e.target.value }))} className="w-full mt-1 border border-slate-300 rounded-lg px-3 py-2 text-xs" />
                <div className="mt-1.5 flex items-center gap-2.5">
                  <span className="text-[11px] font-medium text-slate-500 whitespace-nowrap">
                    Ukuran Font: <span className="font-mono font-semibold text-navy-900">{orgFontSize}px</span>
                  </span>
                  <input
                    type="range"
                    min="10"
                    max="28"
                    value={orgFontSize}
                    onChange={(e) => setLetterhead((prev) => ({ ...prev, orgFontSize: Number(e.target.value) }))}
                    className="flex-1 accent-teal-600"
                  />
                </div>
              </div>
              <div>
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-slate-600">Sub-Judul / Kepanitiaan</label>
                  {renderAlignControl('subAlign', subAlign)}
                </div>
                <input value={letterhead.subName} onChange={(e) => setLetterhead({ ...letterhead, subName: e.target.value })} className="w-full mt-1 border border-slate-300 rounded-lg px-3 py-2 text-xs" />
              </div>
              <div>
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-slate-600">Alamat Sekretariat</label>
                  {renderAlignControl('addressAlign', addressAlign)}
                </div>
                <textarea rows="2" value={letterhead.address} onChange={(e) => setLetterhead({ ...letterhead, address: e.target.value })} className="w-full mt-1 border border-slate-300 rounded-lg px-3 py-2 text-xs" />
              </div>
              <div>
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-slate-600">Kontak & Website</label>
                  {renderAlignControl('contactAlign', contactAlign)}
                </div>
                <input value={letterhead.contact} onChange={(e) => setLetterhead({ ...letterhead, contact: e.target.value })} className="w-full mt-1 border border-slate-300 rounded-lg px-3 py-2 text-xs" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-600">Warna Garis Kop</label>
                  <input type="color" value={letterhead.accentColor} onChange={(e) => setLetterhead({ ...letterhead, accentColor: e.target.value })} className="w-full mt-1 h-9 rounded cursor-pointer" />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-600">Perataan Semua Teks</label>
                  <select
                    value={globalAlignValue}
                    onChange={(e) => {
                      const val = e.target.value;
                      if (val === 'custom') return;
                      setLetterhead((prev) => ({
                        ...prev,
                        align: val,
                        orgAlign: val,
                        subAlign: val,
                        addressAlign: val,
                        contactAlign: val,
                      }));
                    }}
                    className="w-full mt-1 border border-slate-300 rounded-lg px-2.5 py-2 text-xs"
                  >
                    <option value="left">Rata Kiri (Left)</option>
                    <option value="center">Rata Tengah (Center)</option>
                    <option value="right">Rata Kanan (Right)</option>
                    {globalAlignValue === 'custom' && <option value="custom">Campuran (Custom)</option>}
                  </select>
                </div>
              </div>
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setLetterTab('builder');
                    showToast('Kop surat tersimpan & diterapkan ke Buat Surat & Preview.');
                  }}
                  className="w-full bg-navy-800 hover:bg-navy-900 text-white py-2 px-3 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5"
                >
                  <Icon name="file-edit" className="w-3.5 h-3.5" /> Simpan & Terapkan ke Buat Surat
                </button>
              </div>
            </div>

            <div className="lg:col-span-7 bg-slate-200/70 rounded-xl p-4 sm:p-6 flex justify-center">
              <div className="bg-white w-full max-w-[620px] p-6 sm:p-8 shadow-md rounded-sm font-serif-doc">
                {renderLetterheadBlock(false)}
                <p className="text-xs text-slate-400 mt-6 italic text-center">Live Preview Kop Surat Resmi (Konsisten untuk Cetak & PDF)</p>
              </div>
            </div>
          </div>
        )}

        {letterTab === 'builder' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 print:block">
            <div className="lg:col-span-5 bg-white rounded-xl p-5 border border-slate-200 shadow-sm space-y-3 no-print">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-bold text-navy-900 text-sm">Editor Surat & Variabel</h3>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setLetterTab('letterhead')}
                    className="text-[10px] bg-slate-100 hover:bg-slate-200 text-navy-800 px-2 py-0.5 rounded font-semibold transition-colors"
                  >
                    Ubah Kop Surat
                  </button>
                  <span className="text-[10px] bg-teal-50 text-teal-700 px-2 py-0.5 rounded font-semibold">Auto-Numbering Aktif</span>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="text-[11px] font-semibold text-slate-600">Template Surat</label>
                  <select value={draftLetter.template} onChange={(e) => setDraftLetter({ ...draftLetter, template: e.target.value })} className="w-full mt-1 border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs">
                    {['Surat Undangan', 'Surat Tugas', 'Surat Permohonan', 'Surat Pengantar', 'Surat Pemberitahuan', 'Surat Keputusan', 'Surat Rekomendasi', 'Surat Keterangan', 'Surat Edaran', 'Surat Permohonan Narasumber', 'Surat Kerja Sama', 'Surat Ucapan Terima Kasih', 'Berita Acara'].map((t) => <option key={t}>{t}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-[11px] font-semibold text-slate-600">Nomor Surat</label>
                  <input value={draftLetter.nomor} onChange={(e) => setDraftLetter({ ...draftLetter, nomor: e.target.value })} className="w-full mt-1 border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs font-mono" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="text-[11px] font-semibold text-slate-600">Penerima</label>
                  <input value={draftLetter.penerima} onChange={(e) => setDraftLetter({ ...draftLetter, penerima: e.target.value })} className="w-full mt-1 border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs" />
                </div>
                <div>
                  <label className="text-[11px] font-semibold text-slate-600">Instansi</label>
                  <input value={draftLetter.instansi} onChange={(e) => setDraftLetter({ ...draftLetter, instansi: e.target.value })} className="w-full mt-1 border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="text-[11px] font-semibold text-slate-600">Lampiran</label>
                  <input value={draftLetter.lampiran} onChange={(e) => setDraftLetter({ ...draftLetter, lampiran: e.target.value })} placeholder="-" className="w-full mt-1 border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs" />
                </div>
                <div>
                  <label className="text-[11px] font-semibold text-slate-600">Perihal</label>
                  <input value={draftLetter.perihal} onChange={(e) => setDraftLetter({ ...draftLetter, perihal: e.target.value })} className="w-full mt-1 border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs" />
                </div>
              </div>
              <div>
                <label className="text-[11px] font-semibold text-slate-600">Kalimat Pembuka</label>
                <textarea
                  rows="2"
                  value={draftLetter.pembuka}
                  onChange={(e) => setDraftLetter({ ...draftLetter, pembuka: e.target.value })}
                  placeholder="Assalamu'alaikum warahmatullahi wabarakatuh,"
                  className="w-full mt-1 border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs font-mono text-justify"
                />
              </div>
              <div>
                <label className="text-[11px] font-semibold text-slate-600">Isi Surat (Mendukung {'{nama_kegiatan}'}, {'{lokasi_kegiatan}'})</label>
                <textarea rows="5" value={draftLetter.isi} onChange={(e) => setDraftLetter({ ...draftLetter, isi: e.target.value })} className="w-full mt-1 border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs font-mono text-justify" />
              </div>
              <div>
                <label className="text-[11px] font-semibold text-slate-600">Kalimat Penutup</label>
                <textarea rows="3" value={draftLetter.penutup} onChange={(e) => setDraftLetter({ ...draftLetter, penutup: e.target.value })} className="w-full mt-1 border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs font-mono text-justify" />
              </div>
              <div className="p-2.5 rounded-lg border border-slate-200 bg-slate-50/70 space-y-2">
                <p className="text-[11px] font-bold text-navy-900">Header Tanda Tangan (Posisi Tengah)</p>
                <div>
                  <label className="text-[10px] font-semibold text-slate-600">Tempat &amp; Tanggal Surat</label>
                  <input
                    value={draftLetter.tempatTanggalTtd}
                    onChange={(e) => setDraftLetter({ ...draftLetter, tempatTanggalTtd: e.target.value })}
                    placeholder="Jakarta, .... Desember 2026"
                    className="w-full mt-0.5 border border-slate-300 rounded-md px-2 py-1 text-xs bg-white"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-semibold text-slate-600">Keterangan / Panitia Pelaksana</label>
                  <textarea
                    rows="2"
                    value={draftLetter.judulPanitiaTtd}
                    onChange={(e) => setDraftLetter({ ...draftLetter, judulPanitiaTtd: e.target.value })}
                    placeholder="Panitia Pelaksana Tabligh Akbar"
                    className="w-full mt-0.5 border border-slate-300 rounded-md px-2 py-1 text-xs bg-white"
                  />
                </div>
                <div className="flex items-center justify-between pt-1">
                  <label className="flex items-center gap-2 text-[11px] font-semibold text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={showLetterStamp}
                      onChange={(e) => setShowLetterStamp(e.target.checked)}
                      className="rounded text-teal-600 focus:ring-teal-500"
                    />
                    Tampilkan Stempel Panitia
                  </label>
                  {letterStamp && (
                    <button
                      type="button"
                      onClick={() => setLetterStamp('')}
                      className="text-[10px] text-red-600 hover:underline font-semibold"
                    >
                      Reset Default
                    </button>
                  )}
                </div>
                {showLetterStamp && (
                  <div className="pt-2 border-t border-slate-200 space-y-2.5">
                    <div className="flex items-center gap-2">
                      <div className="w-11 h-11 rounded border border-slate-200 bg-white flex items-center justify-center shrink-0 p-1">
                        <img
                          src={letterStamp || '/stempel-panitia.jpg'}
                          alt="Preview Stempel"
                          className="max-h-9 max-w-full object-contain"
                        />
                      </div>
                      <label className="flex-1 flex items-center justify-center gap-1.5 border border-dashed border-slate-300 hover:border-teal-500 rounded-md px-2 py-2 text-[11px] text-slate-600 bg-white cursor-pointer transition-colors">
                        <Icon name="upload" className="w-3.5 h-3.5 text-teal-600" />
                        <span>{letterStamp ? 'Ganti Gambar Stempel' : 'Upload Gambar Stempel'}</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) handleStampUpload(file);
                            e.target.value = '';
                          }}
                        />
                      </label>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-[10px] font-semibold text-slate-500 mr-0.5">Posisi Cepat:</span>
                      {[
                        { label: 'TTD Kiri', x: -100, y: 0 },
                        { label: 'Tengah', x: 0, y: 0 },
                        { label: 'TTD Kanan', x: 100, y: 0 },
                      ].map((preset) => (
                        <button
                          key={preset.label}
                          type="button"
                          onClick={() => setLetterStampConfig((prev) => ({ ...prev, x: preset.x, y: preset.y }))}
                          className={`px-2 py-0.5 rounded text-[10px] font-semibold border transition-colors ${
                            (letterStampConfig?.x ?? 0) === preset.x && (letterStampConfig?.y ?? 0) === preset.y
                              ? 'bg-teal-600 text-white border-teal-600'
                              : 'bg-white text-slate-600 border-slate-300 hover:border-teal-500'
                          }`}
                        >
                          {preset.label}
                        </button>
                      ))}
                      <button
                        type="button"
                        onClick={() => setLetterStampConfig({ x: 0, y: 0, size: 128, opacity: 85, rotation: 0 })}
                        className="ml-auto text-[10px] text-slate-500 hover:text-navy-800 hover:underline font-semibold"
                      >
                        Reset Posisi
                      </button>
                    </div>
                    <div className="grid grid-cols-2 gap-x-3 gap-y-1.5">
                      <label className="text-[10px] font-semibold text-slate-600">
                        Horizontal (X): <span className="font-mono text-navy-900">{letterStampConfig?.x ?? 0}px</span>
                        <input
                          type="range"
                          min="-220"
                          max="220"
                          value={letterStampConfig?.x ?? 0}
                          onChange={(e) => setLetterStampConfig((prev) => ({ ...prev, x: Number(e.target.value) }))}
                          className="w-full accent-teal-600"
                        />
                      </label>
                      <label className="text-[10px] font-semibold text-slate-600">
                        Vertikal (Y): <span className="font-mono text-navy-900">{letterStampConfig?.y ?? 0}px</span>
                        <input
                          type="range"
                          min="-100"
                          max="100"
                          value={letterStampConfig?.y ?? 0}
                          onChange={(e) => setLetterStampConfig((prev) => ({ ...prev, y: Number(e.target.value) }))}
                          className="w-full accent-teal-600"
                        />
                      </label>
                      <label className="text-[10px] font-semibold text-slate-600">
                        Ukuran: <span className="font-mono text-navy-900">{letterStampConfig?.size ?? 128}px</span>
                        <input
                          type="range"
                          min="64"
                          max="200"
                          value={letterStampConfig?.size ?? 128}
                          onChange={(e) => setLetterStampConfig((prev) => ({ ...prev, size: Number(e.target.value) }))}
                          className="w-full accent-teal-600"
                        />
                      </label>
                      <label className="text-[10px] font-semibold text-slate-600">
                        Rotasi: <span className="font-mono text-navy-900">{letterStampConfig?.rotation ?? 0}°</span>
                        <input
                          type="range"
                          min="-45"
                          max="45"
                          value={letterStampConfig?.rotation ?? 0}
                          onChange={(e) => setLetterStampConfig((prev) => ({ ...prev, rotation: Number(e.target.value) }))}
                          className="w-full accent-teal-600"
                        />
                      </label>
                      <label className="col-span-2 text-[10px] font-semibold text-slate-600">
                        Transparansi / Opasitas: <span className="font-mono text-navy-900">{letterStampConfig?.opacity ?? 85}%</span>
                        <input
                          type="range"
                          min="20"
                          max="100"
                          value={letterStampConfig?.opacity ?? 85}
                          onChange={(e) => setLetterStampConfig((prev) => ({ ...prev, opacity: Number(e.target.value) }))}
                          className="w-full accent-teal-600"
                        />
                      </label>
                    </div>
                    <p className="text-[10px] text-slate-500 italic">Tips: Stempel juga bisa digeser (drag) langsung pada pratinjau surat di sebelah kanan.</p>
                  </div>
                )}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                {[
                  { side: 'kiri', title: 'Penandatangan Kiri', nameKey: 'penandatanganKiri', roleKey: 'jabatanKiri', rolePlaceholder: 'Ketua Panitia' },
                  { side: 'kanan', title: 'Penandatangan Kanan', nameKey: 'penandatanganKanan', roleKey: 'jabatanKanan', rolePlaceholder: 'Sekretaris Panitia' },
                ].map((sig) => (
                  <div key={sig.side} className="p-2.5 rounded-lg border border-slate-200 bg-slate-50/70 space-y-2">
                    <p className="text-[11px] font-bold text-navy-900">{sig.title}</p>
                    <div>
                      <label className="text-[10px] font-semibold text-slate-600">Jabatan</label>
                      <input
                        value={draftLetter[sig.roleKey]}
                        onChange={(e) => setDraftLetter({ ...draftLetter, [sig.roleKey]: e.target.value })}
                        placeholder={sig.rolePlaceholder}
                        className="w-full mt-0.5 border border-slate-300 rounded-md px-2 py-1 text-xs bg-white"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-semibold text-slate-600">Nama Penandatangan</label>
                      <input
                        value={draftLetter[sig.nameKey]}
                        onChange={(e) => setDraftLetter({ ...draftLetter, [sig.nameKey]: e.target.value })}
                        className="w-full mt-0.5 border border-slate-300 rounded-md px-2 py-1 text-xs bg-white"
                      />
                    </div>
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="text-[10px] font-semibold text-slate-600">Upload Tanda Tangan</label>
                        {letterSignatures[sig.side] && (
                          <button
                            type="button"
                            onClick={() => setLetterSignatures((prev) => ({ ...prev, [sig.side]: '' }))}
                            className="text-[10px] text-red-600 hover:underline font-semibold"
                          >
                            Hapus
                          </button>
                        )}
                      </div>
                      <label className="flex items-center justify-center gap-1.5 w-full border border-dashed border-slate-300 hover:border-teal-500 rounded-md px-2 py-1.5 text-[11px] text-slate-600 bg-white cursor-pointer transition-colors">
                        <Icon name="upload" className="w-3.5 h-3.5 text-teal-600" />
                        <span>{letterSignatures[sig.side] ? 'Ganti Gambar TTD' : 'Pilih Gambar TTD'}</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) handleSignatureUpload(sig.side, file);
                            e.target.value = '';
                          }}
                        />
                      </label>
                      {letterSignatures[sig.side] && (
                        <div className="mt-1.5 bg-white border border-slate-200 rounded p-1 flex items-center justify-center h-12">
                          <img src={letterSignatures[sig.side]} alt={`Preview TTD ${sig.side}`} className="max-h-10 object-contain" />
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
              <div className="flex flex-wrap gap-2 pt-2">
                <button onClick={() => window.print()} className="flex-1 bg-navy-800 hover:bg-navy-900 text-white py-2 px-3 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5">
                  <Icon name="printer" className="w-3.5 h-3.5" /> Cetak / PDF
                </button>
                <button onClick={handlePublishLetter} className="flex-1 bg-teal-600 hover:bg-teal-700 text-white py-2 px-3 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5">
                  <Icon name="send" className="w-3.5 h-3.5" /> Terbitkan & Arsipkan
                </button>
              </div>
            </div>

            <div className="lg:col-span-7 bg-slate-200/70 rounded-xl p-4 sm:p-6 flex justify-center print-only print:bg-white print:p-0 print:block">
              <div className="bg-white w-full max-w-[620px] p-6 sm:p-8 shadow-lg rounded-sm font-serif-doc text-slate-800 space-y-5 print:space-y-3.5 print:shadow-none print:rounded-none print:max-w-none print:w-full print:mx-auto print:p-0">
                {renderLetterheadBlock(false)}

                <div className="flex justify-between items-start gap-4 text-xs">
                  <table className="text-xs border-collapse">
                    <tbody>
                      <tr>
                        <td className="pr-2 py-0.5 align-top whitespace-nowrap w-16">Nomor</td>
                        <td className="pr-2 py-0.5 align-top">:</td>
                        <td className="py-0.5 align-top font-semibold">{draftLetter.nomor}</td>
                      </tr>
                      <tr>
                        <td className="pr-2 py-0.5 align-top whitespace-nowrap">Lampiran</td>
                        <td className="pr-2 py-0.5 align-top">:</td>
                        <td className="py-0.5 align-top">{draftLetter.lampiran || '-'}</td>
                      </tr>
                      <tr>
                        <td className="pr-2 py-0.5 align-top whitespace-nowrap">Perihal</td>
                        <td className="pr-2 py-0.5 align-top">:</td>
                        <td className="py-0.5 align-top font-semibold">{draftLetter.perihal}</td>
                      </tr>
                    </tbody>
                  </table>
                  <div className="text-right shrink-0">
                    <p>Jakarta, {draftLetter.tanggal}</p>
                  </div>
                </div>

                <div className="text-xs space-y-0.5">
                  <p>Kepada Yth.</p>
                  <p className="font-bold">{resolveVariables(draftLetter.penerima)}</p>
                  <p>{resolveVariables(draftLetter.instansi)}</p>
                  <p>di Tempat</p>
                </div>

                <div className="text-xs leading-relaxed whitespace-pre-line space-y-3 print:space-y-2.5">
                  <p className="text-justify">{resolveVariables(draftLetter.pembuka)}</p>
                  {renderLetterBody(resolveVariables(draftLetter.isi))}
                  <p className="text-justify">{resolveVariables(draftLetter.penutup)}</p>
                </div>

                <div className="pt-4 print:pt-2 text-xs print-break-avoid">
                  {(draftLetter.tempatTanggalTtd || draftLetter.judulPanitiaTtd) && (
                    <div className="text-center space-y-0.5 mb-3 print:mb-2">
                      {draftLetter.tempatTanggalTtd && (
                        <p>{resolveVariables(draftLetter.tempatTanggalTtd)}</p>
                      )}
                      {draftLetter.judulPanitiaTtd && (
                        <p className="font-semibold whitespace-pre-line">{resolveVariables(draftLetter.judulPanitiaTtd)}</p>
                      )}
                    </div>
                  )}

                  <div className="relative flex justify-center items-end gap-5">
                    {showLetterStamp && (
                      <img
                        src={letterStamp || '/stempel-panitia.jpg'}
                        alt="Stempel Panitia"
                        onPointerDown={handleStampPointerDown}
                        title="Geser untuk menyesuaikan posisi stempel"
                        style={{
                          width: `${letterStampConfig?.size ?? 128}px`,
                          height: `${letterStampConfig?.size ?? 128}px`,
                          opacity: (letterStampConfig?.opacity ?? 85) / 100,
                          transform: `translate(calc(-50% + ${letterStampConfig?.x ?? 0}px), calc(-50% + ${letterStampConfig?.y ?? 0}px)) rotate(${letterStampConfig?.rotation ?? 0}deg)`,
                        }}
                        className="select-none cursor-move touch-none absolute left-1/2 top-1/2 object-contain z-10 mix-blend-multiply print:cursor-default"
                      />
                    )}
                    <div className="text-center w-48 relative z-[1]">
                      <p className="min-h-[1rem]">{draftLetter.jabatanKiri || '\u00A0'}</p>
                      <div className="h-20 print:h-16 flex items-center justify-center my-1">
                        {letterSignatures.kiri ? (
                          <img src={letterSignatures.kiri} alt="Tanda tangan kiri" className="max-h-16 max-w-full object-contain mx-auto" />
                        ) : (
                          <span className="text-[10px] text-slate-400 italic no-print">[Area Tanda Tangan]</span>
                        )}
                      </div>
                      <p className="font-bold underline">{draftLetter.penandatanganKiri}</p>
                    </div>
                    <div className="text-center w-48 relative z-[1]">
                      <p className="min-h-[1rem]">{draftLetter.jabatanKanan || '\u00A0'}</p>
                      <div className="h-20 print:h-16 flex items-center justify-center my-1">
                        {letterSignatures.kanan ? (
                          <img src={letterSignatures.kanan} alt="Tanda tangan kanan" className="max-h-16 max-w-full object-contain mx-auto" />
                        ) : (
                          <span className="text-[10px] text-slate-400 italic no-print">[Area Tanda Tangan]</span>
                        )}
                      </div>
                      <p className="font-bold underline">{draftLetter.penandatanganKanan}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {letterTab === 'list' && (
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="px-5 py-3 border-b border-slate-100 flex flex-wrap justify-between items-center gap-2">
              <div className="flex items-center gap-2">
                {['ALL', 'OUT', 'IN'].map((dir) => (
                  <button
                    key={dir}
                    onClick={() => setLetterFilterDir(dir)}
                    className={`px-3 py-1 rounded-lg text-xs font-semibold ${letterFilterDir === dir ? 'bg-navy-800 text-white' : 'bg-slate-100 text-slate-600'}`}
                  >
                    {dir === 'ALL' ? 'Semua' : dir === 'OUT' ? 'Surat Keluar' : 'Surat Masuk'}
                  </button>
                ))}
              </div>
              <button onClick={() => setShowIncomingModal(true)} className="bg-teal-600 hover:bg-teal-700 text-white px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5">
                <Icon name="inbox" className="w-3.5 h-3.5" /> Catat Surat Masuk
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500 font-semibold">
                  <tr>
                    <th className="px-5 py-3">Nomor Surat</th>
                    <th className="px-5 py-3">Jenis</th>
                    <th className="px-5 py-3">Perihal</th>
                    <th className="px-5 py-3">Tujuan / Pengirim</th>
                    <th className="px-5 py-3">Status Workflow</th>
                    <th className="px-5 py-3 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredLetters.map((l) => (
                    <tr key={l.id} className="hover:bg-slate-50">
                      <td className="px-5 py-3 font-mono text-xs font-semibold text-navy-900">{l.number}</td>
                      <td className="px-5 py-3 text-xs">{l.type}</td>
                      <td className="px-5 py-3 text-xs font-medium text-slate-800">{l.subject}</td>
                      <td className="px-5 py-3 text-xs text-slate-600">{l.recipient}</td>
                      <td className="px-5 py-3">
                        <select
                          value={l.status}
                          onChange={(e) => updateLetterStatus(l.id, e.target.value)}
                          className={`text-[10px] px-2 py-1 rounded-full font-bold border ${l.status === 'ISSUED' || l.status === 'ARCHIVED' ? 'bg-teal-50 text-teal-800 border-teal-200' : 'bg-amber-50 text-amber-800 border-amber-200'}`}
                        >
                          {['SECRETARIAT REVIEW', 'LEADERSHIP APPROVAL', 'SIGNED', 'ISSUED', 'ARCHIVED'].map((st) => (
                            <option key={st} value={st}>{st}</option>
                          ))}
                        </select>
                      </td>
                      <td className="px-5 py-3 text-right space-x-2 whitespace-nowrap">
                        {l.direction === 'OUT' && (
                          <button onClick={() => loadLetterToBuilder(l)} className="text-xs text-teal-700 hover:underline font-semibold">Preview</button>
                        )}
                        <button type="button" onClick={() => setEditingLetter({ ...l })} className="text-xs text-navy-700 hover:underline font-semibold">Edit</button>
                        <button onClick={() => setLetters((prev) => prev.filter((x) => x.id !== l.id))} className="text-xs text-red-500 hover:underline">Hapus</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    );
  };

  const renderDivisionsView = () => {
    const totalIncome = transactions.filter((t) => t.type === 'IN').reduce((s, t) => s + t.amount, 0);
    const totalExpense = transactions.filter((t) => t.type === 'OUT').reduce((s, t) => s + t.amount, 0);
    const cashBalance = totalIncome - totalExpense;
    const totalRab = budgets.reduce((s, b) => s + b.total, 0);
    const totalRabUsed = budgets.reduce((s, b) => s + b.used, 0);
    const isAdmin = currentRole === 'org_admin';
    const visibleBudgets = scopedDivId ? budgets.filter((b) => b.divId === scopedDivId) : budgets;
    const visibleAccounts = scopedDivId
      ? userAccounts.filter((u) => {
          if (u.divId !== scopedDivId) return false;
          if (u.role === 'Sekretariat' && scopedDivId !== 'DIV-02') return false;
          const matchedRole = ROLES.find((r) => r.name === u.role);
          if (matchedRole && matchedRole.divId && matchedRole.divId !== scopedDivId) return false;
          return true;
        })
      : userAccounts;
    const visibleDivisionScores = scopedDivId ? divisionScores.filter((d) => d.id === scopedDivId) : divisionScores;

    return (
      <div className="space-y-5">
        <div className="flex flex-wrap justify-between items-center gap-3 no-print">
          <div>
            <h2 className="text-lg font-bold text-navy-900">Divisions, Accounts & Budget Management</h2>
            <p className="text-xs text-slate-500">
              {scopedDivId ? `Hak akses terbatas pada ${roleObj.name}.` : 'Kelola akun divisi/PIC, pengajuan & penggunaan RAB, serta persetujuan dan laporan keuangan Admin.'}
            </p>
          </div>
          <div className="bg-white rounded-xl p-1 border border-slate-200 inline-flex flex-wrap gap-1">
            {[
              { id: 'accounts', label: 'Akun Divisi & PIC', icon: 'users' },
              { id: 'rab', label: 'Pengajuan RAB & Dana', icon: 'wallet' },
              { id: 'rab_all', label: 'Download RAB Keseluruhan', icon: 'file-spreadsheet' },
              ...(isAdmin ? [{ id: 'finance', label: 'Keuangan & Approval RAB (Admin)', icon: 'landmark' }] : []),
            ].map((t) => (
              <button
                key={t.id}
                onClick={() => setDivTab(t.id)}
                className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${divTab === t.id ? 'bg-navy-800 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-100'}`}
              >
                <Icon name={t.icon} className="w-3.5 h-3.5" /> {t.label}
              </button>
            ))}
          </div>
        </div>

        {divTab === 'accounts' && (
          <div className="space-y-5">
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-100 flex justify-between items-center">
                <div>
                  <h3 className="font-bold text-navy-900 text-sm">Akun Login Divisi & PIC</h3>
                  <p className="text-xs text-slate-500">Mapping akun berdasarkan kewenangan divisi dan role RBAC.</p>
                </div>
                {isAdmin && (
                  <button
                    onClick={() => {
                      setIsNewUserEmailManual(false);
                      setShowUserModal(true);
                    }}
                    className="bg-navy-800 hover:bg-navy-900 text-white px-3.5 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5"
                  >
                    <Icon name="user-plus" className="w-3.5 h-3.5" /> Buat Akun Divisi / PIC
                  </button>
                )}
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-slate-50 text-xs uppercase text-slate-500 font-semibold">
                    <tr>
                      <th className="px-5 py-3">ID</th>
                      <th className="px-5 py-3">Nama</th>
                      <th className="px-5 py-3">Username</th>
                      <th className="px-5 py-3">Email</th>
                      <th className="px-5 py-3">Divisi</th>
                      <th className="px-5 py-3">Role</th>
                      <th className="px-5 py-3">Status</th>
                      {isAdmin && <th className="px-5 py-3 text-right">Aksi</th>}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {visibleAccounts.map((u) => {
                      const div = divisions.find((d) => d.id === u.divId);
                      return (
                        <tr key={u.id} className="hover:bg-slate-50">
                          <td className="px-5 py-3 font-mono text-xs text-slate-500">{u.id}</td>
                          <td className="px-5 py-3 font-semibold text-navy-900">{u.name}</td>
                          <td className="px-5 py-3 font-mono text-xs text-teal-700 font-semibold">@{u.username || '-'}</td>
                          <td className="px-5 py-3 text-xs text-slate-600">{u.email}</td>
                          <td className="px-5 py-3 text-xs font-medium text-slate-700">{u.role === 'Project Manager' ? 'Global (Semua Divisi)' : (div?.name || u.divId || '-')}</td>
                          <td className="px-5 py-3 text-xs"><span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-semibold">{u.role}</span></td>
                          <td className="px-5 py-3 text-xs">
                            <button onClick={() => isAdmin && toggleUserStatus(u.id)} className={`px-2 py-0.5 rounded-full font-semibold ${u.status === 'Active' ? 'bg-teal-50 text-teal-700' : 'bg-slate-200 text-slate-600'}`}>
                              {u.status}
                            </button>
                          </td>
                          {isAdmin && (
                            <td className="px-5 py-3 text-right space-x-3">
                              <button type="button" onClick={() => handleShareAccount(u)} className="text-xs text-teal-700 hover:underline font-semibold inline-flex items-center gap-1">
                                <Icon name="share-2" className="w-3 h-3" /> Share
                              </button>
                              <button onClick={() => setEditingUser({ ...u })} className="text-xs text-navy-700 hover:underline font-semibold">Edit</button>
                              <button
                                onClick={() => {
                                  setUserAccounts((prev) => prev.filter((x) => x.id !== u.id));
                                  setDivisions((prev) => prev.map((d) => (d.picUserId === u.id ? { ...d, picUserId: null } : d)));
                                  showToast(`Akun ${u.name} berhasil dihapus.`, 'info');
                                }}
                                className="text-xs text-red-500 hover:underline"
                              >
                                Hapus
                              </button>
                            </td>
                          )}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {(() => {
              const totalBobot = divisions.reduce((sum, d) => sum + (Number(d.kpiWeight) || 0), 0);
              const visibleDivisions = scopedDivId ? divisions.filter((d) => d.id === scopedDivId) : divisions;
              const isWeightValid = totalBobot === 100;
              return (
                <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                  <div className="px-5 py-4 border-b border-slate-100 flex flex-wrap justify-between items-center gap-3">
                    <div>
                      <h3 className="font-bold text-navy-900 text-sm">Susunan Panitia & Bobot Divisi</h3>
                      <p className="text-xs text-slate-500">Kelola pengurus inti panitia, koordinator tiap divisi, jumlah anggota, dan bobot penilaian masing-masing divisi.</p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold border ${
                          isWeightValid
                            ? 'bg-teal-50 text-teal-700 border-teal-200'
                            : 'bg-amber-50 text-amber-700 border-amber-200'
                        }`}
                      >
                        Total Bobot: {totalBobot}% {isWeightValid ? '✓' : '(Ideal: 100%)'}
                      </span>
                      {isAdmin && (
                        <button
                          type="button"
                          onClick={() => setShowAddDivisionModal(true)}
                          className="bg-navy-800 hover:bg-navy-900 text-white px-3.5 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5"
                        >
                          <Icon name="plus" className="w-3.5 h-3.5" /> Tambah Divisi
                        </button>
                      )}
                    </div>
                  </div>

                  {!scopedDivId && (
                    <div className="px-5 py-4 bg-slate-50/70 border-b border-slate-100 space-y-3">
                      <div className="flex justify-between items-center">
                        <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Pengurus Inti Panitia</span>
                        {isAdmin && (
                          <button
                            type="button"
                            onClick={() => setShowAddCoreModal(true)}
                            className="text-xs font-semibold text-navy-700 hover:text-navy-900 flex items-center gap-1"
                          >
                            <Icon name="plus" className="w-3.5 h-3.5" /> Tambah Jabatan
                          </button>
                        )}
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                        {committeeCore.map((c) => (
                          <div key={c.id} className="bg-white rounded-lg border border-slate-200 p-3 flex justify-between items-start gap-2">
                            <div className="min-w-0">
                              <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wide truncate">{c.position}</p>
                              <p className="text-sm font-bold text-navy-900 truncate mt-0.5">{c.name}</p>
                            </div>
                            {isAdmin && (
                              <div className="flex items-center gap-1 shrink-0">
                                <button
                                  type="button"
                                  onClick={() => setEditingCoreMember({ ...c })}
                                  title="Edit"
                                  className="p-1 text-slate-400 hover:text-navy-800 rounded hover:bg-slate-100"
                                >
                                  <Icon name="pencil" className="w-3.5 h-3.5" />
                                </button>
                                {committeeCore.length > 1 && (
                                  <button
                                    type="button"
                                    onClick={() => handleDeleteCoreMember(c.id)}
                                    title="Hapus"
                                    className="p-1 text-slate-400 hover:text-red-600 rounded hover:bg-red-50"
                                  >
                                    <Icon name="trash-2" className="w-3.5 h-3.5" />
                                  </button>
                                )}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                      <thead className="bg-slate-50 text-xs uppercase text-slate-500 font-semibold">
                        <tr>
                          <th className="px-5 py-3">Kode</th>
                          <th className="px-5 py-3">Divisi Panitia</th>
                          <th className="px-5 py-3">Koordinator</th>
                          <th className="px-5 py-3 text-center">Anggota</th>
                          <th className="px-5 py-3 text-center">Bobot (%)</th>
                          <th className="px-5 py-3 text-center">Skor</th>
                          {isAdmin && <th className="px-5 py-3 text-right">Aksi</th>}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {visibleDivisions.map((d) => {
                          const scoreObj = divisionScores.find((s) => s.id === d.id);
                          return (
                            <tr key={d.id} className="hover:bg-slate-50">
                              <td className="px-5 py-3">
                                <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-600">{d.code}</span>
                              </td>
                              <td className="px-5 py-3 font-bold text-navy-900">{d.name}</td>
                              <td className="px-5 py-3 text-xs text-slate-700 font-medium">
                                {(() => {
                                  const linkedAcc =
                                    (d.picUserId && userAccounts.find((u) => u.id === d.picUserId)) ||
                                    userAccounts.find((u) => u.divId === d.id);
                                  return (
                                    <div className="flex flex-col gap-0.5">
                                      <span>{d.coordinator}</span>
                                      {linkedAcc ? (
                                        <span className="text-[11px] font-mono text-teal-700">@{linkedAcc.username || linkedAcc.email}</span>
                                      ) : (
                                        <span className="text-[11px] text-amber-600">Belum ada akun login</span>
                                      )}
                                    </div>
                                  );
                                })()}
                              </td>
                              <td className="px-5 py-3 text-xs text-slate-600 text-center">{d.members} Orang</td>
                              <td className="px-5 py-3 text-center">
                                {isAdmin ? (
                                  <div className="inline-flex items-center gap-1">
                                    <input
                                      type="number"
                                      min={0}
                                      max={100}
                                      value={d.kpiWeight}
                                      onChange={(e) => handleUpdateDivisionWeight(d.id, e.target.value)}
                                      className="w-16 text-center border border-slate-300 rounded-lg px-2 py-1 text-xs font-bold text-navy-900 focus:outline-none focus:ring-2 focus:ring-navy-800/20"
                                    />
                                    <span className="text-xs text-slate-500 font-semibold">%</span>
                                  </div>
                                ) : (
                                  <span className="text-xs font-bold text-navy-900">{d.kpiWeight}%</span>
                                )}
                              </td>
                              <td className="px-5 py-3 text-center">
                                {scoreObj && (
                                  <span className={`text-[11px] px-2.5 py-0.5 rounded-full font-semibold border ${scoreObj.category.color}`}>
                                    {scoreObj.finalScore}
                                  </span>
                                )}
                              </td>
                              {isAdmin && (
                                <td className="px-5 py-3 text-right space-x-3 whitespace-nowrap">
                                  <button
                                    type="button"
                                    onClick={() => setEditingDivision({ ...d })}
                                    className="text-xs text-navy-700 hover:underline font-semibold"
                                  >
                                    Edit
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleDeleteDivision(d)}
                                    className="text-xs text-red-500 hover:underline"
                                  >
                                    Hapus
                                  </button>
                                </td>
                              )}
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              );
            })()}
          </div>
        )}

        {divTab === 'rab' && (
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100 flex justify-between items-center">
              <div>
                <h3 className="font-bold text-navy-900 text-sm">Pengajuan & Penggunaan RAB Divisi</h3>
                <p className="text-xs text-slate-500">Ajukan RAB baru atau catat penggunaan dana dari RAB yang telah di-approve.</p>
              </div>
              {!isPM && (
                <button onClick={() => setShowRabModal(true)} className="bg-teal-600 hover:bg-teal-700 text-white px-3.5 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5">
                  <Icon name="plus" className="w-3.5 h-3.5" /> Ajukan RAB
                </button>
              )}
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500 font-semibold">
                  <tr>
                    <th className="px-5 py-3">ID</th>
                    <th className="px-5 py-3">Divisi & Item</th>
                    <th className="px-5 py-3 text-right">Total RAB</th>
                    <th className="px-5 py-3 text-right">Terpakai</th>
                    <th className="px-5 py-3 text-right">Sisa</th>
                    <th className="px-5 py-3">Status</th>
                    {!isPM && <th className="px-5 py-3 text-right">Aksi</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {visibleBudgets.map((b) => {
                    const div = divisions.find((d) => d.id === b.divId);
                    const remaining = Math.max(0, b.total - b.used);
                    return (
                      <tr key={b.id} className="hover:bg-slate-50">
                        <td className="px-5 py-3 font-mono text-xs text-slate-500">{b.id}</td>
                        <td className="px-5 py-3">
                          <p className="font-semibold text-navy-900 text-xs">{b.item}</p>
                          <p className="text-[11px] text-slate-500">{div?.name} • {b.qty} × {formatIDR(b.unitCost)}</p>
                        </td>
                        <td className="px-5 py-3 text-right font-mono text-xs font-semibold">{formatIDR(b.total)}</td>
                        <td className="px-5 py-3 text-right font-mono text-xs text-orange-700">{formatIDR(b.used)}</td>
                        <td className="px-5 py-3 text-right font-mono text-xs text-teal-700 font-semibold">{formatIDR(remaining)}</td>
                        <td className="px-5 py-3 text-xs">
                          <span className={`px-2 py-0.5 rounded-full font-semibold ${b.status === 'Approved' ? 'bg-teal-100 text-teal-800' : b.status === 'Rejected' ? 'bg-red-100 text-red-800' : 'bg-amber-100 text-amber-800'}`}>
                            {b.status}
                          </span>
                        </td>
                        {!isPM && (
                          <td className="px-5 py-3 text-right">
                            <div className="inline-flex items-center justify-end gap-2.5">
                              {b.status === 'Approved' ? (
                                <button onClick={() => handleOpenUseFund(b)} className="px-2.5 py-1 rounded-lg bg-navy-800 hover:bg-navy-900 text-white text-[11px] font-semibold">
                                  Gunakan Dana
                                </button>
                              ) : (
                                <span className="text-[11px] text-slate-400">{b.status === 'Rejected' ? 'Ditolak' : 'Menunggu'}</span>
                              )}
                              <button
                                type="button"
                                onClick={() => setEditingRab({ ...b })}
                                className="text-xs text-navy-700 hover:underline font-semibold"
                              >
                                Edit
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteRab(b.id)}
                                className="text-xs text-red-500 hover:underline"
                              >
                                Hapus
                              </button>
                            </div>
                          </td>
                        )}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {divTab === 'rab_all' && (() => {
          const allFilteredBudgets = budgets.filter(
            (b) =>
              (rabAllFilterDiv === 'ALL' || b.divId === rabAllFilterDiv) &&
              (rabAllFilterStatus === 'ALL' || b.status === rabAllFilterStatus)
          );
          const allTotalRab = allFilteredBudgets.reduce((s, b) => s + b.total, 0);
          const allApprovedRab = allFilteredBudgets.filter((b) => b.status === 'Approved').reduce((s, b) => s + b.total, 0);
          const allUsedRab = allFilteredBudgets.reduce((s, b) => s + b.used, 0);
          const allRemainRab = Math.max(0, allTotalRab - allUsedRab);

          return (
            <div className="space-y-5">
              <div className="hidden print:block border-b border-slate-300 pb-3 mb-2">
                <h2 className="text-base font-bold text-navy-900">Rekap Pengajuan RAB Keseluruhan — {activeEvent.name}</h2>
                <p className="text-xs text-slate-600">
                  Filter Divisi: {rabAllFilterDiv === 'ALL' ? 'Semua Divisi' : divisions.find((d) => d.id === rabAllFilterDiv)?.name || rabAllFilterDiv} | Status: {rabAllFilterStatus === 'ALL' ? 'Semua Status' : rabAllFilterStatus}
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 print:grid-cols-4 gap-4">
                <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm">
                  <p className="text-[11px] font-semibold uppercase text-slate-500">Total Pengajuan RAB (Seluruh Divisi)</p>
                  <p className="text-lg font-bold text-navy-900 font-mono mt-1">{formatIDR(allTotalRab)}</p>
                  <p className="text-[11px] text-slate-500">{allFilteredBudgets.length} Item Pengajuan</p>
                </div>
                <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm">
                  <p className="text-[11px] font-semibold uppercase text-slate-500">Total RAB Disetujui (Approved)</p>
                  <p className="text-lg font-bold text-teal-700 font-mono mt-1">{formatIDR(allApprovedRab)}</p>
                </div>
                <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm">
                  <p className="text-[11px] font-semibold uppercase text-slate-500">Total Dana Terpakai</p>
                  <p className="text-lg font-bold text-orange-600 font-mono mt-1">{formatIDR(allUsedRab)}</p>
                </div>
                <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm">
                  <p className="text-[11px] font-semibold uppercase text-slate-500">Sisa Anggaran Keseluruhan</p>
                  <p className="text-lg font-bold text-emerald-700 font-mono mt-1">{formatIDR(allRemainRab)}</p>
                </div>
              </div>

              <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="px-5 py-4 border-b border-slate-100 flex flex-wrap justify-between items-center gap-3">
                  <div>
                    <h3 className="font-bold text-navy-900 text-sm">Rekap & Download Pengajuan RAB Keseluruhan (Seluruh Divisi)</h3>
                    <p className="text-xs text-slate-500">Unduh rekap lengkap pengajuan RAB lintas seluruh divisi dalam format CSV/Excel atau Cetak PDF.</p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 no-print">
                    <select
                      value={rabAllFilterDiv}
                      onChange={(e) => setRabAllFilterDiv(e.target.value)}
                      className="border border-slate-300 rounded-lg px-3 py-1.5 text-xs font-medium text-slate-700 bg-white"
                    >
                      <option value="ALL">Semua Divisi</option>
                      {divisions.map((d) => (
                        <option key={d.id} value={d.id}>{d.code} — {d.name}</option>
                      ))}
                    </select>
                    <select
                      value={rabAllFilterStatus}
                      onChange={(e) => setRabAllFilterStatus(e.target.value)}
                      className="border border-slate-300 rounded-lg px-3 py-1.5 text-xs font-medium text-slate-700 bg-white"
                    >
                      <option value="ALL">Semua Status</option>
                      <option value="Approved">Approved</option>
                      <option value="Pending">Pending</option>
                      <option value="Rejected">Rejected</option>
                    </select>
                    <button
                      type="button"
                      onClick={() => handleExportAllRabCsv(rabAllFilterDiv, rabAllFilterStatus)}
                      className="bg-teal-600 hover:bg-teal-700 text-white px-3.5 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5"
                    >
                      <Icon name="download" className="w-3.5 h-3.5" /> Download RAB Keseluruhan (CSV)
                    </button>
                    <button
                      type="button"
                      onClick={() => window.print()}
                      className="bg-navy-800 hover:bg-navy-900 text-white px-3.5 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5"
                    >
                      <Icon name="printer" className="w-3.5 h-3.5" /> Cetak / PDF
                    </button>
                  </div>
                </div>
                <div className="overflow-x-auto print:overflow-visible">
                  <table className="w-full text-sm text-left">
                    <thead className="bg-slate-50 text-xs uppercase text-slate-500 font-semibold">
                      <tr>
                        <th className="px-5 py-3">ID</th>
                        <th className="px-5 py-3">Divisi</th>
                        <th className="px-5 py-3">Item Kebutuhan</th>
                        <th className="px-5 py-3 text-right">Qty × Harga</th>
                        <th className="px-5 py-3 text-right">Total RAB</th>
                        <th className="px-5 py-3 text-right">Terpakai</th>
                        <th className="px-5 py-3 text-right">Sisa</th>
                        <th className="px-5 py-3">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {allFilteredBudgets.length === 0 ? (
                        <tr>
                          <td colSpan="8" className="px-5 py-8 text-center text-xs text-slate-400">
                            Belum ada data pengajuan RAB untuk filter ini.
                          </td>
                        </tr>
                      ) : (
                        allFilteredBudgets.map((b) => {
                          const div = divisions.find((d) => d.id === b.divId);
                          const rem = Math.max(0, b.total - b.used);
                          return (
                            <tr key={b.id} className="hover:bg-slate-50">
                              <td className="px-5 py-3 font-mono text-xs text-slate-500">{b.id}</td>
                              <td className="px-5 py-3 text-xs font-semibold text-navy-900">{div?.name || b.divId}</td>
                              <td className="px-5 py-3">
                                <p className="text-xs font-semibold text-slate-800">{b.item}</p>
                                {b.note && <p className="text-[11px] text-slate-400">{b.note}</p>}
                              </td>
                              <td className="px-5 py-3 text-right font-mono text-xs text-slate-600">{b.qty} × {formatIDR(b.unitCost)}</td>
                              <td className="px-5 py-3 text-right font-mono text-xs font-semibold">{formatIDR(b.total)}</td>
                              <td className="px-5 py-3 text-right font-mono text-xs text-orange-700">{formatIDR(b.used)}</td>
                              <td className="px-5 py-3 text-right font-mono text-xs text-teal-700 font-semibold">{formatIDR(rem)}</td>
                              <td className="px-5 py-3 text-xs">
                                <span className={`px-2 py-0.5 rounded-full font-semibold ${b.status === 'Approved' ? 'bg-teal-100 text-teal-800' : b.status === 'Rejected' ? 'bg-red-100 text-red-800' : 'bg-amber-100 text-amber-800'}`}>
                                  {b.status}
                                </span>
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                    {allFilteredBudgets.length > 0 && (
                      <tfoot className="bg-slate-50 border-t-2 border-slate-200 text-xs font-bold text-navy-900">
                        <tr>
                          <td colSpan="4" className="px-5 py-3 text-right uppercase">Grand Total ({allFilteredBudgets.length} Item)</td>
                          <td className="px-5 py-3 text-right font-mono">{formatIDR(allTotalRab)}</td>
                          <td className="px-5 py-3 text-right font-mono text-orange-700">{formatIDR(allUsedRab)}</td>
                          <td className="px-5 py-3 text-right font-mono text-teal-700">{formatIDR(allRemainRab)}</td>
                          <td className="px-5 py-3"></td>
                        </tr>
                      </tfoot>
                    )}
                  </table>
                </div>
              </div>
            </div>
          );
        })()}

        {divTab === 'finance' && (
          <div className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm">
                <p className="text-[11px] font-semibold uppercase text-slate-500">Sumber Dana (Masuk)</p>
                <p className="text-lg font-bold text-teal-700 font-mono mt-1">{formatIDR(totalIncome)}</p>
              </div>
              <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm">
                <p className="text-[11px] font-semibold uppercase text-slate-500">Penggunaan Dana (Keluar)</p>
                <p className="text-lg font-bold text-red-600 font-mono mt-1">{formatIDR(totalExpense)}</p>
              </div>
              <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm">
                <p className="text-[11px] font-semibold uppercase text-slate-500">Saldo Kas Tersedia</p>
                <p className="text-lg font-bold text-navy-900 font-mono mt-1">{formatIDR(cashBalance)}</p>
              </div>
              <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm">
                <p className="text-[11px] font-semibold uppercase text-slate-500">Rekap Total RAB</p>
                <p className="text-lg font-bold text-slate-800 font-mono mt-1">{formatIDR(totalRab)}</p>
                <p className="text-[11px] text-slate-500">Terpakai: {formatIDR(totalRabUsed)}</p>
              </div>
            </div>

            <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-100 flex flex-wrap justify-between items-center gap-3">
                <div>
                  <h3 className="font-bold text-navy-900 text-sm">Rekap & Approval Ajuan RAB Seluruh Divisi</h3>
                  <p className="text-xs text-slate-500">Setujui atau tolak ajuan anggaran divisi, serta unduh RAB berbasis per divisi.</p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={rabFilterDiv}
                    onChange={(e) => setRabFilterDiv(e.target.value)}
                    className="border border-slate-300 rounded-lg px-3 py-1.5 text-xs font-medium text-slate-700 bg-white"
                  >
                    <option value="ALL">Semua Divisi (Per Divisi)</option>
                    {divisions.map((d) => (
                      <option key={d.id} value={d.id}>{d.code} — {d.name}</option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={handleExportRabPerDivision}
                    className="bg-teal-600 hover:bg-teal-700 text-white px-3.5 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5"
                  >
                    <Icon name="download" className="w-3.5 h-3.5" /> Download RAB per Divisi
                  </button>
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-slate-50 text-xs uppercase text-slate-500 font-semibold">
                    <tr>
                      <th className="px-5 py-3">ID</th>
                      <th className="px-5 py-3">Divisi</th>
                      <th className="px-5 py-3">Item</th>
                      <th className="px-5 py-3 text-right">Total RAB</th>
                      <th className="px-5 py-3">Status</th>
                      <th className="px-5 py-3 text-right">Approval Admin</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {(rabFilterDiv === 'ALL' ? budgets : budgets.filter((b) => b.divId === rabFilterDiv)).map((b) => {
                      const div = divisions.find((d) => d.id === b.divId);
                      return (
                        <tr key={b.id} className="hover:bg-slate-50">
                          <td className="px-5 py-3 font-mono text-xs text-slate-500">{b.id}</td>
                          <td className="px-5 py-3 text-xs font-semibold text-navy-900">{div?.name}</td>
                          <td className="px-5 py-3 text-xs text-slate-700">{b.item}</td>
                          <td className="px-5 py-3 text-right font-mono text-xs font-semibold">{formatIDR(b.total)}</td>
                          <td className="px-5 py-3 text-xs">
                            <span className={`px-2 py-0.5 rounded-full font-semibold ${b.status === 'Approved' ? 'bg-teal-100 text-teal-800' : b.status === 'Rejected' ? 'bg-red-100 text-red-800' : 'bg-amber-100 text-amber-800'}`}>
                              {b.status}
                            </span>
                          </td>
                          <td className="px-5 py-3 text-right space-x-1.5">
                            <button onClick={() => handleApproveRab(b.id, 'Approved')} className="px-2.5 py-1 rounded bg-teal-600 hover:bg-teal-700 text-white text-[11px] font-semibold">Approve</button>
                            <button onClick={() => handleApproveRab(b.id, 'Rejected')} className="px-2.5 py-1 rounded bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 text-[11px] font-semibold">Tolak</button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-100 flex flex-wrap justify-between items-center gap-3">
                <div>
                  <h3 className="font-bold text-navy-900 text-sm">Laporan Keuangan — Sumber & Penggunaan Dana</h3>
                  <p className="text-xs text-slate-500">Catatan transaksi dana masuk dan dana keluar real-time. Admin dapat menambah, mengedit, menghapus, atau mereset transaksi.</p>
                </div>
                <div className="flex items-center gap-2">
                  {transactions.length > 0 && (
                    <button onClick={handleResetTransactions} className="bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 px-3 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5">
                      <Icon name="rotate-ccw" className="w-3.5 h-3.5" /> Reset Transaksi
                    </button>
                  )}
                  <button onClick={() => setShowTrxModal(true)} className="bg-navy-800 hover:bg-navy-900 text-white px-3.5 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5">
                    <Icon name="plus" className="w-3.5 h-3.5" /> Tambah Transaksi
                  </button>
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-slate-50 text-xs uppercase text-slate-500 font-semibold">
                    <tr>
                      <th className="px-5 py-3">ID & Tanggal</th>
                      <th className="px-5 py-3">Jenis</th>
                      <th className="px-5 py-3">Sumber / Tujuan</th>
                      <th className="px-5 py-3">Keterangan</th>
                      <th className="px-5 py-3 text-right">Nominal</th>
                      <th className="px-5 py-3 text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {transactions.length === 0 ? (
                      <tr>
                        <td colSpan="6" className="px-5 py-8 text-center text-xs text-slate-400">
                          Belum ada transaksi keuangan. Klik "Tambah Transaksi" untuk mulai mencatat pemasukan atau pengeluaran.
                        </td>
                      </tr>
                    ) : (
                      transactions.map((t) => (
                        <tr key={t.id} className="hover:bg-slate-50">
                          <td className="px-5 py-3 text-xs font-mono text-slate-500">{t.id} • {t.date}</td>
                          <td className="px-5 py-3 text-xs">
                            <span className={`px-2 py-0.5 rounded-full font-bold ${t.type === 'IN' ? 'bg-teal-100 text-teal-800' : 'bg-red-100 text-red-800'}`}>
                              {t.type === 'IN' ? 'Dana Masuk' : 'Dana Keluar'}
                            </span>
                          </td>
                          <td className="px-5 py-3 text-xs font-semibold text-navy-900">{t.source}</td>
                          <td className="px-5 py-3 text-xs text-slate-600">{t.desc}</td>
                          <td className={`px-5 py-3 text-right font-mono text-xs font-bold ${t.type === 'IN' ? 'text-teal-700' : 'text-red-600'}`}>
                            {t.type === 'IN' ? '+' : '-'}{formatIDR(t.amount)}
                          </td>
                          <td className="px-5 py-3 text-right space-x-2 whitespace-nowrap">
                            <button type="button" onClick={() => setEditingTrx({ ...t })} className="text-xs text-navy-700 hover:underline font-semibold">Edit</button>
                            <button type="button" onClick={() => handleDeleteTransaction(t.id)} className="text-xs text-red-500 hover:underline">Hapus</button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  };

  const renderKpiView = () => {
    const effectiveDivFilter = scopedDivId || kpiFilterDiv;
    const filteredKpis = sortByDivision(
      effectiveDivFilter === 'ALL' ? kpis : kpis.filter((k) => k.divId === effectiveDivFilter)
    );

    return (
      <div className="space-y-4">
        <div className="flex flex-wrap justify-between items-center gap-3">
          <div>
            <h2 className="text-lg font-bold text-navy-900">KPI Management (Divisi, PIC & Checklist Job Desk)</h2>
            <p className="text-xs text-slate-500">
              {scopedDivId ? `Hak akses KPI & checklist terbatas pada ${roleObj.name}.` : 'Centang checklist job desk untuk menghitung Realisasi KPI dan Skor Divisi secara otomatis.'}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <select
              value={effectiveDivFilter}
              disabled={!!scopedDivId}
              onChange={(e) => setKpiFilterDiv(e.target.value)}
              className="bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs font-semibold text-slate-700 disabled:bg-slate-100 disabled:text-slate-500"
            >
              {!scopedDivId && <option value="ALL">Semua Divisi</option>}
              {divisions.filter((d) => !scopedDivId || d.id === scopedDivId).map((d) => (
                <option key={d.id} value={d.id}>{d.name}</option>
              ))}
            </select>
            {!isPM && (
              <button onClick={() => setShowKpiModal(true)} className="bg-teal-600 hover:bg-teal-700 text-white px-3.5 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5">
                <Icon name="plus" className="w-3.5 h-3.5" /> Tambah KPI & Job Desk
              </button>
            )}
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500 font-semibold">
                <tr>
                  <th className="px-4 py-3">Divisi & PIC</th>
                  <th className="px-4 py-3">Indikator KPI & Job Desk</th>
                  <th className="px-4 py-3">Checklist Job Desk</th>
                  <th className="px-4 py-3 text-right">Target</th>
                  <th className="px-4 py-3 text-right">Realisasi</th>
                  <th className="px-4 py-3 text-right">Capaian</th>
                  <th className="px-4 py-3">Jadwal</th>
                  {!isPM && <th className="px-4 py-3 text-right">Aksi</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 align-top">
                {filteredKpis.map((k) => {
                  const rate = getAchievementRate(k.actual, k.target, k.reverse).toFixed(1);
                  return (
                    <tr key={k.id} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3 space-y-1.5 min-w-[165px]">
                        <select
                          value={k.divId}
                          disabled={!!scopedDivId || isPM}
                          onChange={(e) => updateKpiField(k.id, 'divId', e.target.value)}
                          className="w-full text-xs font-semibold bg-slate-50 border border-slate-200 rounded px-2 py-1 disabled:bg-slate-100 disabled:text-slate-500"
                        >
                          {divisions.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
                        </select>
                        <input
                          type="text"
                          disabled={isPM}
                          value={k.pic ?? ''}
                          onChange={(e) => updateKpiField(k.id, 'pic', e.target.value)}
                          className="w-full text-xs border border-slate-200 rounded px-2 py-1 text-slate-700 disabled:bg-slate-100 disabled:text-slate-500"
                          placeholder="Nama PIC"
                        />
                      </td>
                      <td className="px-4 py-3 space-y-1.5 min-w-[220px]">
                        <input
                          type="text"
                          disabled={isPM}
                          value={k.name ?? ''}
                          onChange={(e) => updateKpiField(k.id, 'name', e.target.value)}
                          className="w-full text-xs font-bold text-navy-900 border border-slate-200 rounded px-2 py-1 disabled:bg-slate-100 disabled:text-slate-700"
                        />
                        <input
                          type="text"
                          disabled={isPM}
                          value={k.jobDesk || ''}
                          onChange={(e) => updateKpiField(k.id, 'jobDesk', e.target.value)}
                          className="w-full text-[11px] text-slate-600 border border-slate-200 rounded px-2 py-1 disabled:bg-slate-100 disabled:text-slate-500"
                          placeholder="Job desk utama"
                        />
                      </td>
                      <td className="px-4 py-3 min-w-[260px] space-y-1.5">
                        {(k.checklists || []).map((c) => {
                          const isEditing =
                            editingChecklist &&
                            editingChecklist.kpiId === k.id &&
                            editingChecklist.checkId === c.id;

                          if (isEditing) {
                            return (
                              <div key={c.id} className="flex items-center gap-1 text-xs">
                                <input
                                  type="text"
                                  autoFocus
                                  value={editingChecklist.text}
                                  onChange={(e) =>
                                    setEditingChecklist({ ...editingChecklist, text: e.target.value })
                                  }
                                  onKeyDown={(e) => {
                                    if (e.key === 'Enter') {
                                      e.preventDefault();
                                      if (editingChecklist.text.trim()) {
                                        updateKpiChecklistItem(k.id, c.id, editingChecklist.text);
                                        setEditingChecklist(null);
                                      }
                                    } else if (e.key === 'Escape') {
                                      setEditingChecklist(null);
                                    }
                                  }}
                                  className="flex-1 min-w-0 text-xs border border-teal-500 rounded px-2 py-0.5 text-slate-700 focus:outline-none"
                                />
                                <button
                                  type="button"
                                  onClick={() => {
                                    if (editingChecklist.text.trim()) {
                                      updateKpiChecklistItem(k.id, c.id, editingChecklist.text);
                                      setEditingChecklist(null);
                                    }
                                  }}
                                  title="Simpan"
                                  className="text-teal-600 hover:text-teal-700 p-0.5 rounded shrink-0"
                                >
                                  <Icon name="check" className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setEditingChecklist(null)}
                                  title="Batal"
                                  className="text-slate-400 hover:text-slate-600 p-0.5 rounded shrink-0"
                                >
                                  <Icon name="x" className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            );
                          }

                          return (
                            <div key={c.id} className="group flex items-center justify-between gap-1.5 text-xs">
                              <label className={`flex items-center gap-2 ${isPM ? 'cursor-default' : 'cursor-pointer'} flex-1 min-w-0`}>
                                <input
                                  type="checkbox"
                                  disabled={isPM}
                                  checked={!!c.done}
                                  onChange={() => toggleKpiChecklist(k.id, c.id)}
                                  className="rounded text-teal-600 focus:ring-teal-500 shrink-0 disabled:opacity-60"
                                />
                                <span className={`${c.done ? 'line-through text-slate-400' : 'text-slate-700'} break-words`}>
                                  {c.text}
                                </span>
                              </label>
                              {!isPM && (
                                <div className="flex items-center gap-0.5 shrink-0">
                                  <button
                                    type="button"
                                    onClick={() => setEditingChecklist({ kpiId: k.id, checkId: c.id, text: c.text })}
                                    title="Edit item checklist"
                                    className="text-slate-400 hover:text-navy-800 hover:bg-slate-100 p-1 rounded"
                                  >
                                    <Icon name="pencil" className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => deleteKpiChecklistItem(k.id, c.id)}
                                    title="Hapus item checklist"
                                    className="text-slate-400 hover:text-red-600 hover:bg-red-50 p-1 rounded"
                                  >
                                    <Icon name="trash-2" className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              )}
                            </div>
                          );
                        })}
                        {!isPM && (
                          <input
                            type="text"
                            placeholder="+ Tambah item & Enter"
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                e.preventDefault();
                                addKpiChecklistItem(k.id, e.currentTarget.value);
                                e.currentTarget.value = '';
                              }
                            }}
                            className="w-full text-[11px] border border-dashed border-slate-300 rounded px-2 py-1 text-slate-600 focus:outline-none focus:border-teal-500"
                          />
                        )}
                      </td>
                      <td className="px-4 py-3 text-right font-mono text-xs text-slate-700">
                        {k.unit === 'IDR' ? formatIDR(k.target) : `${k.target} ${k.unit}`}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <input
                          type="number"
                          disabled={isPM}
                          value={k.actual}
                          onChange={(e) => updateKpiActual(k.id, e.target.value)}
                          className="w-24 text-right font-mono text-xs border border-slate-300 rounded px-2 py-1 disabled:bg-slate-100 disabled:text-slate-600"
                        />
                      </td>
                      <td className="px-4 py-3 text-right font-bold text-xs text-navy-900">{rate}%</td>
                      <td className="px-4 py-3 text-[11px] text-slate-500 whitespace-nowrap">
                        <div>Mulai: {k.startDate || '-'}</div>
                        <div>Due: {k.deadline}</div>
                      </td>
                      {!isPM && (
                        <td className="px-4 py-3 text-right whitespace-nowrap space-x-1.5">
                          <button type="button" onClick={() => setEditingKpi({ ...k })} title="Edit KPI" className="text-slate-400 hover:text-navy-800 p-1">
                            <Icon name="pencil" className="w-4 h-4" />
                          </button>
                          <button type="button" onClick={() => handleDeleteKpi(k.id)} title="Hapus KPI" className="text-slate-400 hover:text-red-600 p-1">
                            <Icon name="trash-2" className="w-4 h-4" />
                          </button>
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  };

  const renderReportsView = () => {
    const totalIncome = transactions.filter((t) => t.type === 'IN').reduce((s, t) => s + t.amount, 0);
    const totalExpense = transactions.filter((t) => t.type === 'OUT').reduce((s, t) => s + t.amount, 0);

    const handleExportDivisionCsv = () => {
      exportCSV(
        `Laporan_Kinerja_Divisi_${activeEvent.id}.csv`,
        ['Rank', 'Divisi', 'Koordinator', 'KPI Achievement (%)', 'Timeline', 'Task', 'Quality', 'Collaboration', 'Final Score', 'Kategori'],
        divisionScores.map((d, i) => [i + 1, d.name, d.coordinator, d.kpiAchievement, d.timelineScore, d.taskScore, d.qualityScore, d.collabScore, d.finalScore, d.category.label])
      );
    };

    const handleExportFinanceCsv = () => {
      exportCSV(
        `Laporan_Keuangan_${activeEvent.id}.csv`,
        ['ID', 'Tanggal', 'Jenis', 'Sumber/Tujuan', 'Kategori', 'Nominal', 'Keterangan'],
        transactions.map((t) => [t.id, t.date, t.type === 'IN' ? 'Dana Masuk' : 'Dana Keluar', t.source, t.category, t.amount, t.desc])
      );
    };

    return (
      <div className="space-y-6">
        <div className="flex flex-wrap justify-between items-center gap-3 no-print">
          <div>
            <h2 className="text-lg font-bold text-navy-900">Reports, Analytics & Post-Event Evaluation</h2>
            <p className="text-xs text-slate-500">Ekspor laporan kinerja & keuangan ke CSV/PDF serta dokumentasikan evaluasi pasca-acara.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button onClick={handleExportDivisionCsv} className="bg-white border border-slate-300 hover:bg-slate-50 text-navy-900 px-3.5 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5">
              <Icon name="download" className="w-3.5 h-3.5 text-teal-600" /> Export Kinerja CSV
            </button>
            <button onClick={handleExportFinanceCsv} className="bg-white border border-slate-300 hover:bg-slate-50 text-navy-900 px-3.5 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5">
              <Icon name="download" className="w-3.5 h-3.5 text-blue-600" /> Export Keuangan CSV
            </button>
            <button onClick={() => window.print()} className="bg-navy-800 hover:bg-navy-900 text-white px-3.5 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5">
              <Icon name="printer" className="w-3.5 h-3.5" /> Cetak / PDF Laporan
            </button>
          </div>
        </div>

        <div className="print-only space-y-5">
          <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-4">
            <div className="flex justify-between items-start border-b border-slate-100 pb-4">
              <div>
                <p className="text-[11px] uppercase tracking-wider text-teal-600 font-bold">Executive Event Report</p>
                <h3 className="text-xl font-bold text-navy-900">{activeEvent.name}</h3>
                <p className="text-xs text-slate-500">{activeEvent.location} • {activeEvent.startDate} s.d. {activeEvent.endDate}</p>
              </div>
              <div className="text-right">
                <p className="text-xs text-slate-500">Overall Score</p>
                <p className="text-2xl font-bold text-navy-900">{overallScore} <span className="text-xs font-normal text-slate-400">/ 100</span></p>
              </div>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 print:grid-cols-4 gap-4 text-xs">
              <div className="p-3 bg-slate-50 rounded-lg">
                <p className="text-slate-500">Total Tasks Selesai</p>
                <p className="text-base font-bold text-navy-900">{tasks.filter((t) => t.status === 'Completed').length} / {tasks.length}</p>
              </div>
              <div className="p-3 bg-slate-50 rounded-lg">
                <p className="text-slate-500">Dana Masuk</p>
                <p className="text-base font-bold text-teal-700 font-mono">{formatIDR(totalIncome)}</p>
              </div>
              <div className="p-3 bg-slate-50 rounded-lg">
                <p className="text-slate-500">Dana Keluar</p>
                <p className="text-base font-bold text-red-600 font-mono">{formatIDR(totalExpense)}</p>
              </div>
              <div className="p-3 bg-slate-50 rounded-lg">
                <p className="text-slate-500">Surat Diterbitkan</p>
                <p className="text-base font-bold text-navy-900">{letters.filter((l) => l.status === 'ISSUED').length} Dokumen</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="font-bold text-navy-900 text-sm">Evaluasi & Lessons Learned (Tersimpan Otomatis)</h3>
              <div className="flex items-center gap-2 text-xs">
                <span className="text-slate-500 font-medium">Rating Pelaksanaan:</span>
                <select
                  disabled={isPM}
                  value={evaluation.rating}
                  onChange={(e) => setEvaluation({ ...evaluation, rating: Number(e.target.value) })}
                  className="border border-slate-300 rounded px-2 py-1 font-bold text-amber-600 disabled:bg-slate-100"
                >
                  {[5, 4.5, 4, 3.5, 3, 2.5, 2].map((r) => <option key={r} value={r}>{r} / 5.0</option>)}
                </select>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 print:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="font-semibold text-slate-600 block mb-1">Ringkasan Eksekutif</label>
                <textarea rows="3" disabled={isPM} value={evaluation.summary} onChange={(e) => setEvaluation({ ...evaluation, summary: e.target.value })} className="w-full border border-slate-300 rounded-lg p-2.5 disabled:bg-slate-50 disabled:text-slate-700" />
              </div>
              <div>
                <label className="font-semibold text-slate-600 block mb-1">Keberhasilan & Kekuatan Tim</label>
                <textarea rows="3" disabled={isPM} value={evaluation.strengths} onChange={(e) => setEvaluation({ ...evaluation, strengths: e.target.value })} className="w-full border border-slate-300 rounded-lg p-2.5 disabled:bg-slate-50 disabled:text-slate-700" />
              </div>
              <div>
                <label className="font-semibold text-slate-600 block mb-1">Kendala & Area Perbaikan</label>
                <textarea rows="3" disabled={isPM} value={evaluation.improvements} onChange={(e) => setEvaluation({ ...evaluation, improvements: e.target.value })} className="w-full border border-slate-300 rounded-lg p-2.5 disabled:bg-slate-50 disabled:text-slate-700" />
              </div>
              <div>
                <label className="font-semibold text-slate-600 block mb-1">Rekomendasi Event Berikutnya</label>
                <textarea rows="3" disabled={isPM} value={evaluation.recommendations} onChange={(e) => setEvaluation({ ...evaluation, recommendations: e.target.value })} className="w-full border border-slate-300 rounded-lg p-2.5 disabled:bg-slate-50 disabled:text-slate-700" />
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const renderRisksView = () => (
    <div className="space-y-4">
      <div className="flex flex-wrap justify-between items-center gap-3">
        <div>
          <h2 className="text-lg font-bold text-navy-900">Risk & Early Warning System</h2>
          <p className="text-xs text-slate-500">Identifikasi risiko, tingkat keparahan, dan rencana mitigasi lintas divisi.</p>
        </div>
        {!isPM && (
          <button onClick={() => setShowRiskModal(true)} className="bg-red-600 hover:bg-red-700 text-white px-3.5 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5">
            <Icon name="plus" className="w-3.5 h-3.5" /> Catat Risiko Baru
          </button>
        )}
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {risks.map((r) => (
          <div key={r.id} className={`bg-white rounded-xl border p-5 shadow-sm space-y-2.5 ${r.status === 'Resolved' ? 'border-teal-200 opacity-75' : 'border-slate-200'}`}>
            <div className="flex justify-between items-center">
              <span className="text-xs font-mono text-slate-400">{r.id}</span>
              <div className="flex items-center gap-1.5">
                <select
                  disabled={isPM}
                  value={r.level}
                  onChange={(e) => setRisks((prev) => prev.map((x) => (x.id === r.id ? { ...x, level: e.target.value } : x)))}
                  className={`text-[11px] px-2 py-0.5 rounded-full font-bold border disabled:opacity-80 disabled:cursor-not-allowed ${r.level === 'Critical' ? 'bg-red-100 text-red-700 border-red-200' : r.level === 'High' ? 'bg-orange-100 text-orange-700 border-orange-200' : 'bg-amber-100 text-amber-700 border-amber-200'}`}
                >
                  {['Critical', 'High', 'Medium', 'Low'].map((lv) => <option key={lv} value={lv}>{lv}</option>)}
                </select>
                {!isPM && (
                  <>
                    <button type="button" onClick={() => setEditingRisk({ ...r })} title="Edit Risiko" className="text-slate-400 hover:text-navy-800 p-0.5">
                      <Icon name="pencil" className="w-3.5 h-3.5" />
                    </button>
                    <button type="button" onClick={() => setRisks((prev) => prev.filter((x) => x.id !== r.id))} title="Hapus Risiko" className="text-slate-300 hover:text-red-500 p-0.5">
                      <Icon name="trash-2" className="w-3.5 h-3.5" />
                    </button>
                  </>
                )}
              </div>
            </div>
            <h3 className={`font-bold text-sm ${r.status === 'Resolved' ? 'line-through text-slate-400' : 'text-navy-900'}`}>{r.title}</h3>
            <p className="text-xs text-slate-500">Divisi: {r.div} • Owner: {r.owner}</p>
            <p className="text-xs text-slate-700 bg-slate-50 p-3 rounded-lg border border-slate-100"><strong>Mitigasi:</strong> {r.mitigation}</p>
            {!isPM && (
              <div className="pt-1 flex justify-end">
                <button
                  onClick={() => setRisks((prev) => prev.map((x) => (x.id === r.id ? { ...x, status: x.status === 'Resolved' ? 'Active' : 'Resolved' } : x)))}
                  className={`text-[11px] px-3 py-1 rounded-lg font-semibold ${r.status === 'Resolved' ? 'bg-slate-100 text-slate-600' : 'bg-teal-50 text-teal-700 hover:bg-teal-100'}`}
                >
                  {r.status === 'Resolved' ? 'Aktifkan Kembali' : 'Tandai Selesai / Termitigasi'}
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );

  const renderContent = () => {
    if (!hasPermission(activeMenu)) {
      return (
        <div className="bg-red-50 border border-red-200 rounded-xl p-8 text-center space-y-2">
          <Icon name="shield-alert" className="w-8 h-8 text-red-600 mx-auto" />
          <h3 className="font-bold text-red-800">Akses Dibatasi (RBAC)</h3>
          <p className="text-xs text-red-600">Role <strong>{roleObj.name}</strong> tidak memiliki izin untuk mengakses modul <strong>{activeMenu}</strong>.</p>
        </div>
      );
    }

    switch (activeMenu) {
      case 'dashboard': return renderDashboard();
      case 'divisions': return renderDivisionsView();
      case 'kpi': return renderKpiView();
      case 'timeline': return renderTimelineView();
      case 'tasks': return renderKanban();
      case 'scoring': return renderScoringView();
      case 'secretariat': return renderSecretariat();
      case 'risks': return renderRisksView();
      case 'reports': return renderReportsView();
      case 'events':
        return (
          <div className="space-y-4">
            <div className="flex flex-wrap justify-between items-center gap-3">
              <div>
                <h2 className="text-lg font-bold text-navy-900">Event & Project Management</h2>
                <p className="text-xs text-slate-500">Pilih event untuk memantau dashboard, edit detail, atau tambahkan event/proyek baru.</p>
              </div>
              {!isPM && (
                <div className="bg-white rounded-xl p-1 border border-slate-200 inline-flex gap-1">
                  {[
                    { id: 'list', label: 'Daftar Event', icon: 'calendar-range' },
                    { id: 'add', label: 'Tambah Event', icon: 'plus-circle' },
                  ].map((t) => (
                    <button
                      key={t.id}
                      onClick={() => setEventTab(t.id)}
                      className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${eventTab === t.id ? 'bg-navy-800 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-100'}`}
                    >
                      <Icon name={t.icon} className="w-3.5 h-3.5" /> {t.label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {(eventTab === 'list' || isPM) && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {events.map((ev) => (
                  <div key={ev.id} onClick={() => setSelectedEventId(ev.id)} className={`bg-white rounded-xl p-5 border-2 cursor-pointer transition-all shadow-sm ${selectedEventId === ev.id ? 'border-teal-500' : 'border-slate-200 hover:border-navy-200'}`}>
                    <div className="flex justify-between items-start gap-2 mb-2">
                      <span className="text-[11px] font-mono text-slate-400">{ev.id}</span>
                      <div className="flex items-center gap-1">
                        <span className={`text-[11px] px-2 py-0.5 rounded-full font-semibold ${ev.status === 'Completed' ? 'bg-teal-100 text-teal-800' : ev.status === 'On Progress' ? 'bg-blue-100 text-blue-800' : 'bg-amber-100 text-amber-800'}`}>{ev.status}</span>
                        {!isPM && (
                          <>
                            <button
                              type="button"
                              onClick={(e) => { e.stopPropagation(); setEditingEvent(ev); }}
                              title="Edit Event"
                              className="p-1 rounded-md text-slate-400 hover:text-navy-800 hover:bg-slate-100"
                            >
                              <Icon name="pencil" className="w-3.5 h-3.5" />
                            </button>
                            {events.length > 1 && (
                              <button
                                type="button"
                                onClick={(e) => { e.stopPropagation(); handleDeleteEvent(ev.id); }}
                                title="Hapus Event"
                                className="p-1 rounded-md text-slate-400 hover:text-red-600 hover:bg-red-50"
                              >
                                <Icon name="trash-2" className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </>
                        )}
                      </div>
                    </div>
                    <h3 className="font-bold text-navy-900">{ev.name}</h3>
                    <p className="text-xs text-slate-500 mt-1 line-clamp-2">{ev.theme}</p>
                    <div className="mt-4 space-y-1.5 text-xs text-slate-600">
                      <p className="flex items-center gap-1.5"><Icon name="map-pin" className="w-3.5 h-3.5 text-slate-400" /> {ev.location}</p>
                      <p className="flex items-center gap-1.5"><Icon name="calendar" className="w-3.5 h-3.5 text-slate-400" /> {ev.startDate} s.d. {ev.endDate}</p>
                      <p className="flex items-center gap-1.5"><Icon name="wallet" className="w-3.5 h-3.5 text-slate-400" /> {formatIDR(ev.budget)}</p>
                      <p className="flex items-center gap-1.5"><Icon name="users" className="w-3.5 h-3.5 text-slate-400" /> Target Peserta: {ev.targetParticipants} Orang</p>
                    </div>
                    <div className="mt-4">
                      <div className="flex justify-between text-xs font-semibold mb-1"><span>Progress</span><span>{ev.progress}%</span></div>
                      <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden"><div className="bg-teal-500 h-full" style={{ width: `${ev.progress}%` }}></div></div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {eventTab === 'add' && !isPM && (
              <form onSubmit={handleAddEvent} className="bg-white rounded-xl border border-slate-200 shadow-sm max-w-2xl overflow-hidden">
                <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/70">
                  <h3 className="font-bold text-navy-900 text-sm">Formulir Tambah Event / Project Baru</h3>
                  <p className="text-xs text-slate-500">Isi detail kegiatan di bawah ini untuk langsung menambahkannya ke sistem.</p>
                </div>
                <div className="p-6 space-y-4 text-xs">
                  <div>
                    <label className="font-semibold text-slate-600 block mb-1">Nama Event / Project *</label>
                    <input required type="text" value={newEvent.name} onChange={(e) => setNewEvent({ ...newEvent, name: e.target.value })} placeholder="Contoh: Rapat Kerja Nasional 2027" className="w-full border border-slate-300 rounded-lg px-3 py-2" />
                  </div>
                  <div>
                    <label className="font-semibold text-slate-600 block mb-1">Tema Kegiatan</label>
                    <input type="text" value={newEvent.theme} onChange={(e) => setNewEvent({ ...newEvent, theme: e.target.value })} placeholder="Tema utama acara" className="w-full border border-slate-300 rounded-lg px-3 py-2" />
                  </div>
                  <div>
                    <label className="font-semibold text-slate-600 block mb-1">Lokasi</label>
                    <input type="text" value={newEvent.location} onChange={(e) => setNewEvent({ ...newEvent, location: e.target.value })} placeholder="Nama gedung / kota" className="w-full border border-slate-300 rounded-lg px-3 py-2" />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="font-semibold text-slate-600 block mb-1">Tanggal Mulai</label>
                      <input type="date" value={newEvent.startDate} onChange={(e) => setNewEvent({ ...newEvent, startDate: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2" />
                    </div>
                    <div>
                      <label className="font-semibold text-slate-600 block mb-1">Tanggal Selesai</label>
                      <input type="date" value={newEvent.endDate} onChange={(e) => setNewEvent({ ...newEvent, endDate: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2" />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="font-semibold text-slate-600 block mb-1">Event Director</label>
                      <input type="text" value={newEvent.director} onChange={(e) => setNewEvent({ ...newEvent, director: e.target.value })} placeholder="Nama pimpinan / director" className="w-full border border-slate-300 rounded-lg px-3 py-2" />
                    </div>
                    <div>
                      <label className="font-semibold text-slate-600 block mb-1">Project Manager</label>
                      <input type="text" value={newEvent.pm} onChange={(e) => setNewEvent({ ...newEvent, pm: e.target.value })} placeholder="Nama PM / ketua pelaksana" className="w-full border border-slate-300 rounded-lg px-3 py-2" />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="font-semibold text-slate-600 block mb-1">Target Peserta</label>
                      <input type="number" value={newEvent.targetParticipants} onChange={(e) => setNewEvent({ ...newEvent, targetParticipants: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2" />
                    </div>
                    <div>
                      <label className="font-semibold text-slate-600 block mb-1">Target Anggaran (IDR)</label>
                      <input type="number" value={newEvent.budget} onChange={(e) => setNewEvent({ ...newEvent, budget: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2" />
                    </div>
                    <div>
                      <label className="font-semibold text-slate-600 block mb-1">Status Awal</label>
                      <select value={newEvent.status} onChange={(e) => setNewEvent({ ...newEvent, status: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2">
                        <option>Draft</option>
                        <option>Planning</option>
                        <option>Preparation</option>
                        <option>On Progress</option>
                      </select>
                    </div>
                  </div>
                </div>
                <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex justify-end gap-2">
                  <button type="button" onClick={() => setEventTab('list')} className="px-4 py-2 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-200">Kembali ke Daftar</button>
                  <button type="submit" className="px-5 py-2 rounded-lg text-xs font-semibold bg-navy-800 text-white hover:bg-navy-900 flex items-center gap-1.5">
                    <Icon name="save" className="w-3.5 h-3.5" /> Simpan Event Baru
                  </button>
                </div>
              </form>
            )}
          </div>
        );
      default:
        return renderDashboard();
    }
  };

  if (!authUser) {
    const toastNode = toast && (
      <div className={`fixed bottom-5 right-5 z-50 px-4 py-2.5 rounded-xl shadow-lg text-xs font-semibold text-white flex items-center gap-2 ${toast.type === 'info' ? 'bg-navy-800' : 'bg-teal-600'}`}>
        <Icon name="check-circle-2" className="w-4 h-4" />
        {toast.msg}
      </div>
    );

    const loginFormFields = (
      <>
        {loginError && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-3.5 py-2.5 rounded-xl flex items-center gap-2 font-medium text-xs">
            <Icon name="alert-circle" className="w-4 h-4 shrink-0" />
            <span>{loginError}</span>
          </div>
        )}

        <div>
          <label className="text-xs font-semibold text-slate-700 block mb-1.5">
            {isUserPortalRoute ? 'Email / Username Divisi' : 'Username Admin'}
          </label>
          <div className="relative">
            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400">
              <Icon name="user" className="w-4 h-4" />
            </span>
            <input
              required
              type="text"
              value={loginForm.username}
              onChange={(e) => setLoginForm((prev) => ({ ...prev, username: e.target.value }))}
              placeholder={isUserPortalRoute ? 'Masukkan email atau username divisi Anda' : 'Masukkan username admin'}
              className="w-full border border-slate-300 rounded-lg pl-10 pr-3.5 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#127b71]/25 focus:border-[#127b71] transition-colors"
            />
          </div>
        </div>

        <div>
          <label className="text-xs font-semibold text-slate-700 block mb-1.5">Password</label>
          <div className="relative">
            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400">
              <Icon name="lock" className="w-4 h-4" />
            </span>
            <input
              required
              type={showLoginPassword ? 'text' : 'password'}
              value={loginForm.password}
              onChange={(e) => setLoginForm((prev) => ({ ...prev, password: e.target.value }))}
              placeholder="Masukkan password"
              className="w-full border border-slate-300 rounded-lg pl-10 pr-10 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#127b71]/25 focus:border-[#127b71] transition-colors"
            />
            <button
              type="button"
              onClick={() => setShowLoginPassword((v) => !v)}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              aria-label={showLoginPassword ? 'Sembunyikan password' : 'Lihat password'}
            >
              <Icon name={showLoginPassword ? 'eye' : 'eye-off'} className="w-4 h-4" />
            </button>
          </div>
        </div>

        <button
          type="submit"
          disabled={isLoggingIn}
          className="w-full bg-[#127b71] hover:bg-[#0f685f] disabled:opacity-60 text-white font-semibold py-2.5 px-4 rounded-lg text-sm shadow-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
        >
          <Icon name="log-in" className="w-4 h-4" />
          {isLoggingIn ? 'Memeriksa akun...' : (isUserPortalRoute ? 'Masuk ke Portal Divisi' : 'Masuk sebagai Admin')}
        </button>
      </>
    );

    const renderArchitecturalBackdrop = (variant = 'panel') => (
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <div
          className="absolute inset-0"
          style={{
            background:
              variant === 'page'
                ? 'radial-gradient(ellipse 80% 50% at 25% 5%, rgba(20, 128, 132, 0.36) 0%, rgba(11, 58, 76, 0.2) 45%, transparent 75%), radial-gradient(circle at 82% 18%, rgba(45, 212, 191, 0.12) 0%, transparent 50%), linear-gradient(180deg, #0b3540 0%, #081c33 50%, #050f1f 100%)'
                : 'radial-gradient(ellipse 95% 60% at 28% 8%, rgba(22, 138, 140, 0.45) 0%, rgba(13, 72, 88, 0.22) 48%, transparent 78%), radial-gradient(circle at 85% 18%, rgba(45, 212, 191, 0.15) 0%, transparent 52%), linear-gradient(180deg, #0e404b 0%, #09213a 50%, #061224 100%)',
          }}
        />
        <svg
          className="absolute inset-0 w-full h-full"
          viewBox="0 0 600 800"
          preserveAspectRatio="xMidYMin slice"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          style={{
            WebkitMaskImage: 'linear-gradient(to bottom, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.55) 45%, transparent 82%)',
            maskImage: 'linear-gradient(to bottom, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.55) 45%, transparent 82%)',
          }}
        >
          <g stroke="#5eead4" strokeWidth="1" strokeOpacity={variant === 'page' ? '0.16' : '0.24'}>
            <path d="M 40 240 V 140 A 140 140 0 0 1 320 140 V 380" />
            <path d="M 85 215 V 140 A 95 95 0 0 1 275 140 V 340" />
            <path d="M 130 190 V 140 A 50 50 0 0 1 230 140 V 295" />
            <line x1="180" y1="0" x2="180" y2="430" />
            <line x1="230" y1="0" x2="230" y2="395" />
            <line x1="0" y1="75" x2="600" y2="75" />
            <line x1="0" y1="140" x2="600" y2="140" />
            <line x1="0" y1="215" x2="520" y2="215" />
            <line x1="0" y1="320" x2="320" y2="0" />
            <line x1="0" y1="100" x2="260" y2="360" />
            <line x1="40" y1="0" x2="420" y2="380" />
          </g>
        </svg>
      </div>
    );

    if (isAdminPortalRoute) {
      return (
        <div className="min-h-screen relative overflow-hidden bg-[#050f1f] flex items-center justify-center p-4 sm:p-6">
          {toastNode}
          {renderArchitecturalBackdrop('page')}

          <div className="relative z-10 w-full max-w-[920px] bg-white rounded-2xl shadow-2xl border border-white/10 overflow-hidden grid grid-cols-1 md:grid-cols-2">
            {/* Left Dark Navy Panel */}
            <div className="bg-[#061224] text-white p-6 sm:p-10 flex flex-col justify-between relative overflow-hidden">
              {renderArchitecturalBackdrop('panel')}

              <div className="relative z-10">
                <div className="w-16 h-16 rounded-2xl bg-white p-1.5 shadow-lg mb-6 flex items-center justify-center">
                  <img
                    src="/logo-hidavent.jpg"
                    alt="Logo hidavent"
                    className="w-full h-full object-contain rounded-xl"
                  />
                </div>
                <h1 className="text-3xl font-bold tracking-tight text-white leading-none">hidavent</h1>
                <p className="text-base font-semibold text-teal-400 mt-1.5">Hidayatullah Event</p>
                <p className="text-xs text-slate-300 mt-1">Portal Login Administrator</p>
                <span className="inline-block mt-4 px-3.5 py-1 rounded-full bg-[#1b3158] border border-slate-400/20 text-[11px] font-bold tracking-wider text-slate-200 uppercase">
                  ADMIN
                </span>
              </div>

              <div className="relative z-10 mt-5 pt-4 sm:mt-8 sm:pt-6 border-t border-white/10">
                <h2 className="text-sm font-bold text-white">Selamat Datang di Portal Admin</h2>
                <p className="text-xs text-slate-300 leading-relaxed mt-1.5">
                  Kelola seluruh rangkaian kegiatan Hidayatullah Event dengan mudah.
                </p>
              </div>
            </div>

            {/* Right White Form Panel */}
            <div className="bg-white p-6 sm:p-10 flex flex-col justify-center">
              <div className="mb-6">
                <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Login Administrator</h2>
                <p className="text-xs text-slate-500 mt-1">Masuk ke dashboard manajemen hidavent</p>
              </div>

              <form onSubmit={handleLogin} className="space-y-4">
                {loginFormFields}
              </form>

              <div className="mt-5 bg-slate-50 border border-slate-200/90 rounded-xl p-3.5 flex items-start gap-2.5">
                <span className="text-[#127b71] mt-0.5 shrink-0">
                  <Icon name="info" className="w-4 h-4" />
                </span>
                <div className="text-[11px] leading-relaxed">
                  <p className="font-semibold text-slate-800">Akses Khusus Administrator</p>
                  <p className="text-slate-500 mt-0.5">Silakan login menggunakan akun Administrator hidavent.</p>
                </div>
              </div>

              <p className="mt-5 text-center text-xs text-slate-500">
                Bukan Administrator?{' '}
                <a href="/user" className="text-[#127b71] font-semibold hover:underline inline-flex items-center gap-1">
                  Masuk ke Portal Divisi <span aria-hidden="true">→</span>
                </a>
              </p>
            </div>
          </div>
        </div>
      );
    }

    // User / Divisi Portal (Full-screen 50/50 split layout)
    return (
      <div className="min-h-screen grid grid-cols-1 md:grid-cols-2 bg-white">
        {toastNode}

        {/* Left Dark Hero Panel */}
        <div className="relative overflow-hidden bg-[#061224] text-white p-6 sm:p-12 lg:p-16 flex flex-col justify-center">
          {renderArchitecturalBackdrop('panel')}

          <div className="relative z-10 max-w-md mx-auto w-full">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-white p-1.5 shadow-lg shrink-0 flex items-center justify-center">
                <img
                  src="/logo-hidavent.jpg"
                  alt="Logo hidavent"
                  className="w-full h-full object-contain rounded-xl"
                />
              </div>
              <div>
                <h1 className="text-3xl font-bold tracking-tight text-white leading-none">hidavent</h1>
                <p className="text-base font-semibold text-teal-400 mt-1">Hidayatullah Event</p>
                <p className="text-xs text-slate-300 mt-1">Portal Login Divisi &amp; Project Manager</p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2 mt-5 sm:mt-8">
              {['Manajemen Event', 'Akses Divisi Terpadu', 'Laporan & Monitoring'].map((item) => (
                <span
                  key={item}
                  className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-white/5 border border-teal-400/20 text-xs font-medium text-slate-200"
                >
                  <Icon name="check" className="w-3.5 h-3.5 text-teal-400 shrink-0" />
                  {item}
                </span>
              ))}
            </div>

            <div className="mt-5 sm:mt-10">
              <h2 className="text-lg font-bold text-white">Selamat Datang di Portal Divisi</h2>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed mt-2">
                Pusat koordinasi, manajemen proyek, dan kolaborasi event Hidayatullah dalam satu sistem terintegrasi.
              </p>
            </div>
          </div>
        </div>

        {/* Right White Form Panel */}
        <div className="bg-white p-6 sm:p-12 lg:p-16 flex flex-col justify-center">
          <div className="w-full max-w-md mx-auto">
            <span className="inline-block px-3 py-1 rounded-full bg-teal-50 border border-teal-200/80 text-[#127b71] text-[11px] font-bold tracking-wider uppercase mb-4">
              USER / DIVISI
            </span>

            <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Masuk ke Akun Anda</h2>
            <p className="text-xs text-slate-500 mt-1 mb-6">Silakan masukkan kredensial divisi Anda</p>

            <form onSubmit={handleLogin} className="space-y-4">
              {loginFormFields}
            </form>

            <div className="mt-5 bg-slate-50 border border-slate-200/90 rounded-xl p-4 text-[11px] leading-relaxed">
              <p className="font-semibold text-slate-800">Akses Portal Divisi &amp; Project Manager</p>
              <p className="text-slate-500 mt-1">
                Gunakan Email (atau Username) dan Password yang telah dibuat oleh Admin untuk mengakses ruang kerja divisi Anda.
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex bg-[#f4f6f9] print:bg-white print:block print:min-h-0">
      {toast && (
        <div className={`fixed bottom-5 right-5 z-50 px-4 py-2.5 rounded-xl shadow-lg text-xs font-semibold text-white flex items-center gap-2 no-print ${toast.type === 'info' ? 'bg-navy-800' : 'bg-teal-600'}`}>
          <Icon name="check-circle-2" className="w-4 h-4" />
          {toast.msg}
        </div>
      )}

      <aside className={`${sidebarOpen ? 'w-64' : 'w-20'} bg-navy-900 text-white flex flex-col transition-all duration-200 shrink-0 no-print`}>
        <div className="h-16 px-4 flex items-center justify-between border-b border-navy-800">
          <div className="flex items-center gap-2.5 overflow-hidden">
            <img
              src="/logo-hidavent.jpg"
              alt="Logo hidavent"
              className="w-9 h-9 rounded-lg object-cover bg-white p-0.5 shrink-0"
            />
            {sidebarOpen && (
              <div className="leading-tight min-w-0">
                <span className="block font-bold text-base tracking-tight text-white truncate">hidavent</span>
                <span className="block text-[10px] font-medium text-teal-400 truncate">Hidayatullah Event</span>
              </div>
            )}
          </div>
          <button onClick={() => setSidebarOpen(!sidebarOpen)} className="text-slate-400 hover:text-white">
            <Icon name="menu" className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 p-3 space-y-1 overflow-y-auto custom-scrollbar">
          {menuItems.map((item) => {
            const allowed = hasPermission(item.id);
            if (item.id === 'secretariat' && !allowed) return null;
            return (
              <button
                key={item.id}
                onClick={() => setActiveMenu(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${activeMenu === item.id ? 'bg-teal-600 text-white' : allowed ? 'text-slate-300 hover:bg-navy-800 hover:text-white' : 'text-slate-600 opacity-50'}`}
              >
                <Icon name={item.icon} className="w-4 h-4 shrink-0" />
                {sidebarOpen && <span className="truncate">{item.label}</span>}
              </button>
            );
          })}
        </nav>

        {sidebarOpen && (
          <div className="p-4 border-t border-navy-800 bg-navy-900/50 space-y-2.5">
            <div className="bg-navy-800/70 rounded-xl p-2.5 border border-navy-700">
              <p className="text-xs font-bold text-white truncate">{authUser?.name}</p>
              <p className="text-[11px] text-teal-400 font-mono truncate">@{authUser?.username} • {roleObj.name}</p>
            </div>
            {roleObj.id === 'org_admin' && (
              <button
                type="button"
                onClick={() => {
                  const url = `${window.location.origin}/user`;
                  navigator.clipboard?.writeText(url).catch(() => {});
                  window.open(url, '_blank', 'noopener,noreferrer');
                  showToast('Portal User (/user) dibuka & link disalin!');
                }}
                className="w-full text-[11px] text-teal-300 hover:text-white hover:bg-navy-800 py-1.5 px-2.5 border border-teal-500/40 rounded-lg flex items-center justify-center gap-1.5 font-semibold"
              >
                <Icon name="external-link" className="w-3.5 h-3.5" /> Portal Login User (/user)
              </button>
            )}
            <button
              type="button"
              onClick={handleLogout}
              className="w-full text-[11px] text-red-300 hover:text-white hover:bg-red-900/40 py-1.5 px-2.5 border border-navy-700 rounded-lg flex items-center justify-center gap-1.5 font-semibold"
            >
              <Icon name="log-out" className="w-3.5 h-3.5" /> Keluar (Logout)
            </button>
          </div>
        )}
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-white border-b border-slate-200 px-6 flex items-center justify-between gap-4 shrink-0 no-print">
          <div className="flex items-center gap-3 min-w-0">
            {isAdminPortalRoute && isGlobalRole ? (
              <select
                value={activeEvent?.id || ''}
                onChange={(e) => setSelectedEventId(e.target.value)}
                className="text-sm font-bold text-navy-900 bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 focus:outline-none max-w-xs sm:max-w-md truncate"
              >
                {events.map((ev) => <option key={ev.id} value={ev.id}>{ev.name}</option>)}
              </select>
            ) : (
              <div
                title="Event aktif ditentukan oleh Admin"
                className="flex items-center gap-2 text-sm font-bold text-navy-900 bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 max-w-xs sm:max-w-md"
              >
                <Icon name="calendar" className="w-4 h-4 text-teal-600 shrink-0" />
                <span className="truncate">{activeEvent?.name || '-'}</span>
              </div>
            )}
            <span className={`hidden md:inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold ${roleObj.badge}`}>
              {roleObj.name}
            </span>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden sm:inline text-xs text-slate-500 font-medium">ONE EVENT, ONE INTEGRATED SYSTEM</span>
            <div className="w-8 h-8 rounded-full bg-navy-800 text-white flex items-center justify-center text-xs font-bold">AF</div>
          </div>
        </header>

        <main className="flex-1 p-6 overflow-y-auto custom-scrollbar print:p-0 print:overflow-visible">
          {renderContent()}
        </main>
      </div>

      {/* Modals */}
      {editingEvent && (
        <div className="fixed inset-0 bg-navy-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4 no-print">
          <form onSubmit={handleSaveEditEvent} className="bg-white rounded-2xl shadow-xl border border-slate-200 w-full max-w-lg overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center">
              <h3 className="font-bold text-navy-900">Edit Event ({editingEvent.id})</h3>
              <button type="button" onClick={() => setEditingEvent(null)} className="text-slate-400 hover:text-slate-600"><Icon name="x" className="w-5 h-5" /></button>
            </div>
            <div className="p-6 space-y-3 text-xs">
              <div>
                <label className="font-semibold text-slate-600 block mb-1">Nama Event</label>
                <input required value={editingEvent.name} onChange={(e) => setEditingEvent({ ...editingEvent, name: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2" />
              </div>
              <div>
                <label className="font-semibold text-slate-600 block mb-1">Tema</label>
                <input value={editingEvent.theme} onChange={(e) => setEditingEvent({ ...editingEvent, theme: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2" />
              </div>
              <div>
                <label className="font-semibold text-slate-600 block mb-1">Lokasi</label>
                <input value={editingEvent.location} onChange={(e) => setEditingEvent({ ...editingEvent, location: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-600 block mb-1">Progress (%)</label>
                  <input type="number" min="0" max="100" value={editingEvent.progress} onChange={(e) => setEditingEvent({ ...editingEvent, progress: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2" />
                </div>
                <div>
                  <label className="font-semibold text-slate-600 block mb-1">Target Peserta (Orang)</label>
                  <input type="number" min="0" value={editingEvent.targetParticipants ?? 0} onChange={(e) => setEditingEvent({ ...editingEvent, targetParticipants: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2" />
                </div>
                <div>
                  <label className="font-semibold text-slate-600 block mb-1">Anggaran (IDR)</label>
                  <input type="number" value={editingEvent.budget} onChange={(e) => setEditingEvent({ ...editingEvent, budget: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2" />
                </div>
                <div>
                  <label className="font-semibold text-slate-600 block mb-1">Status</label>
                  <select value={editingEvent.status} onChange={(e) => setEditingEvent({ ...editingEvent, status: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2">
                    {['Draft', 'Planning', 'Preparation', 'On Progress', 'Completed'].map((st) => <option key={st}>{st}</option>)}
                  </select>
                </div>
              </div>
            </div>
            <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex justify-end gap-2">
              <button type="button" onClick={() => setEditingEvent(null)} className="px-4 py-2 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-200">Batal</button>
              <button type="submit" className="px-4 py-2 rounded-lg text-xs font-semibold bg-navy-800 text-white hover:bg-navy-900">Simpan Perubahan</button>
            </div>
          </form>
        </div>
      )}

      {showKpiModal && (
        <div className="fixed inset-0 bg-navy-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4 no-print">
          <form onSubmit={handleAddKpi} className="bg-white rounded-2xl shadow-xl border border-slate-200 w-full max-w-lg overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center">
              <h3 className="font-bold text-navy-900">Tambah KPI & Job Desk Berbasis Waktu</h3>
              <button type="button" onClick={() => setShowKpiModal(false)} className="text-slate-400 hover:text-slate-600"><Icon name="x" className="w-5 h-5" /></button>
            </div>
            <div className="p-6 space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-600 block mb-1">Divisi</label>
                  <select disabled={!!scopedDivId} value={scopedDivId || newKpi.divId} onChange={(e) => setNewKpi({ ...newKpi, divId: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2 disabled:bg-slate-100">
                    {divisions.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="font-semibold text-slate-600 block mb-1">PIC</label>
                  <input type="text" value={newKpi.pic} onChange={(e) => setNewKpi({ ...newKpi, pic: e.target.value })} placeholder="Nama PIC" className="w-full border border-slate-300 rounded-lg px-3 py-2" />
                </div>
              </div>
              <div>
                <label className="font-semibold text-slate-600 block mb-1">Nama Indikator KPI *</label>
                <input required type="text" value={newKpi.name} onChange={(e) => setNewKpi({ ...newKpi, name: e.target.value })} placeholder="Contoh: Jumlah Peserta Terkonfirmasi" className="w-full border border-slate-300 rounded-lg px-3 py-2" />
              </div>
              <div>
                <label className="font-semibold text-slate-600 block mb-1">Koneksi Job Desk (Custom)</label>
                <input type="text" value={newKpi.jobDesk} onChange={(e) => setNewKpi({ ...newKpi, jobDesk: e.target.value })} placeholder="Deskripsi tugas/job desk yang terhubung" className="w-full border border-slate-300 rounded-lg px-3 py-2" />
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="font-semibold text-slate-600 block mb-1">Target</label>
                  <input type="number" value={newKpi.target} onChange={(e) => setNewKpi({ ...newKpi, target: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2" />
                </div>
                <div>
                  <label className="font-semibold text-slate-600 block mb-1">Satuan</label>
                  <input type="text" value={newKpi.unit} onChange={(e) => setNewKpi({ ...newKpi, unit: e.target.value })} placeholder="%, Orang, IDR" className="w-full border border-slate-300 rounded-lg px-3 py-2" />
                </div>
                <div>
                  <label className="font-semibold text-slate-600 block mb-1">Bobot (%)</label>
                  <input type="number" value={newKpi.weight} onChange={(e) => setNewKpi({ ...newKpi, weight: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-600 block mb-1">Tanggal Mulai</label>
                  <input type="date" value={newKpi.startDate} onChange={(e) => setNewKpi({ ...newKpi, startDate: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2" />
                </div>
                <div>
                  <label className="font-semibold text-slate-600 block mb-1">Deadline</label>
                  <input type="date" value={newKpi.deadline} onChange={(e) => setNewKpi({ ...newKpi, deadline: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2" />
                </div>
              </div>
              <label className="flex items-center gap-2 pt-1 cursor-pointer">
                <input type="checkbox" checked={newKpi.syncToTask} onChange={(e) => setNewKpi({ ...newKpi, syncToTask: e.target.checked })} className="rounded text-teal-600 focus:ring-teal-500" />
                <span className="text-slate-700 font-medium">Otomatis buat Task di Kanban Board & Timeline Gantt</span>
              </label>
            </div>
            <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex justify-end gap-2">
              <button type="button" onClick={() => setShowKpiModal(false)} className="px-4 py-2 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-200">Batal</button>
              <button type="submit" className="px-4 py-2 rounded-lg text-xs font-semibold bg-teal-600 text-white hover:bg-teal-700">Simpan KPI & Job Desk</button>
            </div>
          </form>
        </div>
      )}

      {showTaskModal && (
        <div className="fixed inset-0 bg-navy-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4 no-print">
          <form onSubmit={handleAddTask} className="bg-white rounded-2xl shadow-xl border border-slate-200 w-full max-w-md overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center">
              <h3 className="font-bold text-navy-900">Tambah Task Baru</h3>
              <button type="button" onClick={() => setShowTaskModal(false)} className="text-slate-400 hover:text-slate-600"><Icon name="x" className="w-5 h-5" /></button>
            </div>
            <div className="p-6 space-y-3 text-xs">
              <div>
                <label className="font-semibold text-slate-600 block mb-1">Judul Tugas *</label>
                <input required value={newTask.title} onChange={(e) => setNewTask({ ...newTask, title: e.target.value })} placeholder="Contoh: Koordinasi Keamanan & Parkir VIP" className="w-full border border-slate-300 rounded-lg px-3 py-2" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-600 block mb-1">Divisi</label>
                  <select disabled={!!scopedDivId} value={scopedDivId || newTask.divId} onChange={(e) => setNewTask({ ...newTask, divId: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2 disabled:bg-slate-100">
                    {divisions.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="font-semibold text-slate-600 block mb-1">PIC</label>
                  <input value={newTask.pic} onChange={(e) => setNewTask({ ...newTask, pic: e.target.value })} placeholder="Nama PIC" className="w-full border border-slate-300 rounded-lg px-3 py-2" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-600 block mb-1">Mulai</label>
                  <input type="date" value={newTask.start} onChange={(e) => setNewTask({ ...newTask, start: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2" />
                </div>
                <div>
                  <label className="font-semibold text-slate-600 block mb-1">Deadline</label>
                  <input type="date" value={newTask.due} onChange={(e) => setNewTask({ ...newTask, due: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-600 block mb-1">Prioritas</label>
                  <select value={newTask.priority} onChange={(e) => setNewTask({ ...newTask, priority: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2">
                    {['Critical', 'High', 'Medium', 'Low'].map((p) => <option key={p}>{p}</option>)}
                  </select>
                </div>
                <div>
                  <label className="font-semibold text-slate-600 block mb-1">Status</label>
                  <select value={newTask.status} onChange={(e) => setNewTask({ ...newTask, status: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2">
                    {['Not Started', 'In Progress', 'Pending', 'Overdue', 'Completed'].map((s) => <option key={s}>{s}</option>)}
                  </select>
                </div>
              </div>
            </div>
            <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex justify-end gap-2">
              <button type="button" onClick={() => setShowTaskModal(false)} className="px-4 py-2 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-200">Batal</button>
              <button type="submit" className="px-4 py-2 rounded-lg text-xs font-semibold bg-teal-600 text-white hover:bg-teal-700">Simpan Task</button>
            </div>
          </form>
        </div>
      )}

      {showUserModal && (() => {
        const hiddenSet = new Set(hiddenEmails.map((em) => em.toLowerCase()));
        const allKnownEmails = Array.from(
          new Set([
            ...savedEmails,
            ...userAccounts.map((u) => u.email).filter(Boolean),
          ])
        ).filter((em) => !hiddenSet.has(em.toLowerCase()));
        const handleRemoveEmailHistory = (emailToRemove) => {
          const lower = emailToRemove.toLowerCase();
          setSavedEmails((prev) => prev.filter((em) => em.toLowerCase() !== lower));
          setHiddenEmails((prev) => (prev.some((em) => em.toLowerCase() === lower) ? prev : [...prev, lower]));
          if (newUser.email.trim().toLowerCase() === lower) {
            setNewUser((prev) => ({ ...prev, email: '' }));
          }
          showToast(`Email ${emailToRemove} dihapus dari daftar riwayat.`, 'info');
        };
        const query = newUser.email.trim().toLowerCase();
        const filteredEmails = query
          ? allKnownEmails.filter((em) => em.toLowerCase().includes(query) && em.toLowerCase() !== query)
          : allKnownEmails;
        const autoSuggestedEmail = generateAutoEmail(newUser.name);

        return (
        <div className="fixed inset-0 bg-navy-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4 no-print">
          <form onSubmit={handleAddUserAccount} className="bg-white rounded-2xl shadow-xl border border-slate-200 w-full max-w-md overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center">
              <h3 className="font-bold text-navy-900">Buat Akun Divisi / PIC Baru</h3>
              <button
                type="button"
                onClick={() => {
                  setShowUserModal(false);
                  setShowNewUserPassword(false);
                  setShowEmailDropdown(false);
                  setIsNewUserEmailManual(false);
                }}
                className="text-slate-400 hover:text-slate-600"
              >
                <Icon name="x" className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-3 text-xs">
              <div>
                <label className="font-semibold text-slate-600 block mb-1">Nama Lengkap PIC / Koordinator *</label>
                <input
                  required
                  type="text"
                  value={newUser.name}
                  onChange={(e) => {
                    const nextName = e.target.value;
                    setNewUser((prev) => ({
                      ...prev,
                      name: nextName,
                      email: isNewUserEmailManual ? prev.email : generateAutoEmail(nextName),
                    }));
                  }}
                  placeholder="Nama lengkap"
                  className="w-full border border-slate-300 rounded-lg px-3 py-2"
                />
              </div>
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="font-semibold text-slate-600">Email Login *</label>
                  <span className="text-[11px] text-slate-400">Otomatis dari nama, riwayat, atau ketik baru</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <div className="relative flex-1 min-w-0">
                    <input
                      required
                      type="email"
                      name="email"
                      autoComplete="email"
                      value={newUser.email}
                      onFocus={() => setShowEmailDropdown(true)}
                      onBlur={() => setTimeout(() => setShowEmailDropdown(false), 160)}
                      onChange={(e) => {
                        setIsNewUserEmailManual(true);
                        setNewUser((prev) => ({ ...prev, email: e.target.value }));
                        setShowEmailDropdown(true);
                      }}
                      placeholder="Pilih atau ketik email..."
                      className="w-full border border-slate-300 rounded-lg px-3 py-2 pr-8"
                    />
                    <button
                      type="button"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => setShowEmailDropdown((v) => !v)}
                      title="Tampilkan daftar email"
                      className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5"
                    >
                      <Icon name="chevron-down" className="w-4 h-4" />
                    </button>

                    {showEmailDropdown && (autoSuggestedEmail || filteredEmails.length > 0) && (
                      <div className="absolute left-0 right-0 top-full mt-1 bg-white border border-slate-200 rounded-lg shadow-lg z-30 max-h-44 overflow-y-auto py-1">
                        {autoSuggestedEmail && (
                          <button
                            type="button"
                            onMouseDown={(e) => {
                              e.preventDefault();
                              setIsNewUserEmailManual(false);
                              setNewUser((prev) => ({ ...prev, email: autoSuggestedEmail }));
                              setShowEmailDropdown(false);
                            }}
                            className="w-full text-left px-3 py-2 hover:bg-teal-50 text-teal-700 flex items-center gap-1.5 border-b border-slate-100"
                          >
                            <Icon name="sparkles" className="w-3.5 h-3.5 shrink-0" />
                            <span className="truncate font-medium">Buat otomatis: {autoSuggestedEmail}</span>
                          </button>
                        )}
                        {filteredEmails.map((em) => (
                          <div
                            key={em}
                            className="flex items-center justify-between gap-1 px-3 py-1.5 hover:bg-slate-50 group"
                          >
                            <button
                              type="button"
                              onMouseDown={(e) => {
                                e.preventDefault();
                                setIsNewUserEmailManual(true);
                                setNewUser((prev) => ({ ...prev, email: em }));
                                setShowEmailDropdown(false);
                              }}
                              className="flex-1 min-w-0 text-left text-slate-700 truncate"
                            >
                              {em}
                            </button>
                            <button
                              type="button"
                              onMouseDown={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                handleRemoveEmailHistory(em);
                              }}
                              title={`Hapus ${em} dari daftar`}
                              aria-label={`Hapus ${em} dari daftar`}
                              className="text-slate-400 hover:text-red-500 p-1 rounded hover:bg-red-50 shrink-0 transition-colors"
                            >
                              <Icon name="trash-2" className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => handleShareAccount(newUser)}
                    disabled={!newUser.email.trim()}
                    title="Bagikan info login ke WhatsApp, Email, atau Salin Teks"
                    className="px-3 py-2 rounded-lg border border-teal-200 bg-teal-50 hover:bg-teal-100 disabled:opacity-40 disabled:cursor-not-allowed text-teal-700 font-semibold inline-flex items-center gap-1.5 shrink-0"
                  >
                    <Icon name="share-2" className="w-3.5 h-3.5" /> Share
                  </button>
                </div>
              </div>
              <div>
                <label className="font-semibold text-slate-600 block mb-1">Password Login *</label>
                <div className="relative">
                  <input
                    required
                    type={showNewUserPassword ? 'text' : 'password'}
                    value={newUser.password}
                    onChange={(e) => setNewUser((prev) => ({ ...prev, password: e.target.value }))}
                    placeholder="Buat password untuk user/divisi"
                    className="w-full border border-slate-300 rounded-lg px-3 py-2 pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewUserPassword((v) => !v)}
                    aria-label={showNewUserPassword ? 'Sembunyikan password' : 'Tampilkan password'}
                    title={showNewUserPassword ? 'Sembunyikan password' : 'Tampilkan password'}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5"
                  >
                    <Icon name={showNewUserPassword ? 'eye' : 'eye-off'} className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-600 block mb-1">Divisi Kewenangan</label>
                  <select
                    value={newUser.role === 'Project Manager' ? 'PM' : newUser.role === 'Admin' ? '' : (newUser.divId || '')}
                    onChange={(e) => {
                      const divId = e.target.value;
                      if (divId === 'PM') {
                        setNewUser({ ...newUser, divId: null, role: 'Project Manager' });
                        return;
                      }
                      const matchedDiv = divisions.find((d) => d.id === divId);
                      const nextRole = !matchedDiv
                        ? newUser.role
                        : (matchedDiv.id === 'DIV-02' || matchedDiv.name?.trim().toLowerCase() === 'sekretariat'
                            ? 'Divisi Kesekretariatan'
                            : `Divisi ${matchedDiv.name}`);
                      setNewUser({ ...newUser, divId, role: nextRole });
                    }}
                    className="w-full border border-slate-300 rounded-lg px-3 py-2"
                  >
                    {newUser.role === 'Admin' && <option value="">Admin (Global)</option>}
                    <option value="PM">Project Manager</option>
                    {divisions.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.id === 'DIV-02' && d.name?.trim().toLowerCase() === 'sekretariat' ? 'Kesekretariatan' : d.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="font-semibold text-slate-600 block mb-1">Role Akses</label>
                  <select
                    value={newUser.role}
                    onChange={(e) => {
                      const role = e.target.value;
                      if (role === 'Admin' || role === 'Project Manager') {
                        setNewUser({ ...newUser, role, divId: null });
                        return;
                      }
                      const matchedDiv = role === 'Divisi Kesekretariatan'
                        ? divisions.find((d) => d.id === 'DIV-02' || d.name?.trim().toLowerCase() === 'sekretariat')
                        : divisions.find((d) => `Divisi ${d.name}` === role);
                      setNewUser({ ...newUser, role, divId: matchedDiv ? matchedDiv.id : newUser.divId });
                    }}
                    className="w-full border border-slate-300 rounded-lg px-3 py-2"
                  >
                    <option>Admin</option>
                    <option>Project Manager</option>
                    <option value="Divisi Kesekretariatan">Divisi Kesekretariatan</option>
                    {divisions
                      .filter((d) => d.id !== 'DIV-02' && d.name?.trim().toLowerCase() !== 'sekretariat')
                      .map((d) => <option key={d.id} value={`Divisi ${d.name}`}>{`Divisi ${d.name}`}</option>)}
                  </select>
                </div>
              </div>
            </div>
            <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setShowUserModal(false);
                  setShowNewUserPassword(false);
                  setShowEmailDropdown(false);
                  setIsNewUserEmailManual(false);
                }}
                className="px-4 py-2 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-200"
              >
                Batal
              </button>
              <button type="submit" className="px-4 py-2 rounded-lg text-xs font-semibold bg-navy-800 text-white hover:bg-navy-900">Buat Akun</button>
            </div>
          </form>
        </div>
        );
      })()}

      {shareTargetAccount && (
        <div className="fixed inset-0 bg-navy-900/50 backdrop-blur-sm z-[60] flex items-center justify-center p-4 no-print">
          <div className="bg-white rounded-2xl shadow-xl border border-slate-200 w-full max-w-sm overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100 flex justify-between items-center">
              <div>
                <h3 className="font-bold text-navy-900 text-sm">Bagikan Akses Akun</h3>
                <p className="text-[11px] text-slate-500 truncate max-w-[240px]">{shareTargetAccount.email}</p>
              </div>
              <button type="button" onClick={() => setShareTargetAccount(null)} className="text-slate-400 hover:text-slate-600">
                <Icon name="x" className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 grid grid-cols-3 gap-2.5 text-xs font-semibold">
              <button
                type="button"
                onClick={() => handleShareViaChannel('whatsapp')}
                className="flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200"
              >
                <Icon name="message-circle" className="w-4 h-4" /> WhatsApp
              </button>
              <button
                type="button"
                onClick={() => handleShareViaChannel('email')}
                className="flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-sky-50 hover:bg-sky-100 text-sky-700 border border-sky-200"
              >
                <Icon name="mail" className="w-4 h-4" /> Email
              </button>
              <button
                type="button"
                onClick={() => handleShareViaChannel('copy')}
                className="flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200"
              >
                <Icon name="copy" className="w-4 h-4" /> Salin Teks
              </button>
            </div>
          </div>
        </div>
      )}

      {editingUser && (
        <div className="fixed inset-0 bg-navy-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4 no-print">
          <form onSubmit={handleSaveEditUser} className="bg-white rounded-2xl shadow-xl border border-slate-200 w-full max-w-md overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center">
              <h3 className="font-bold text-navy-900">Edit Akun Divisi / PIC ({editingUser.id})</h3>
              <button type="button" onClick={() => setEditingUser(null)} className="text-slate-400 hover:text-slate-600"><Icon name="x" className="w-5 h-5" /></button>
            </div>
            <div className="p-6 space-y-3 text-xs">
              <div>
                <label className="font-semibold text-slate-600 block mb-1">Nama Lengkap PIC / Koordinator *</label>
                <input required type="text" value={editingUser.name} onChange={(e) => setEditingUser({ ...editingUser, name: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-600 block mb-1">Username Login *</label>
                  <input required type="text" value={editingUser.username || ''} onChange={(e) => setEditingUser({ ...editingUser, username: e.target.value.toLowerCase().replace(/\s+/g, '_') })} className="w-full border border-slate-300 rounded-lg px-3 py-2 font-mono" />
                </div>
                <div>
                  <label className="font-semibold text-slate-600 block mb-1">Password Login *</label>
                  <input required type="text" value={editingUser.password || ''} onChange={(e) => setEditingUser({ ...editingUser, password: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2 font-mono" />
                </div>
              </div>
              <div>
                <label className="font-semibold text-slate-600 block mb-1">Email *</label>
                <input required type="email" value={editingUser.email} onChange={(e) => setEditingUser({ ...editingUser, email: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-600 block mb-1">Divisi Kewenangan</label>
                  <select
                    value={editingUser.role === 'Project Manager' ? 'PM' : editingUser.role === 'Admin' ? '' : (editingUser.divId || '')}
                    onChange={(e) => {
                      const divId = e.target.value;
                      if (divId === 'PM') {
                        setEditingUser({ ...editingUser, divId: null, role: 'Project Manager' });
                        return;
                      }
                      const matchedDiv = divisions.find((d) => d.id === divId);
                      const nextRole = !matchedDiv
                        ? editingUser.role
                        : (matchedDiv.id === 'DIV-02' || matchedDiv.name?.trim().toLowerCase() === 'sekretariat'
                            ? 'Divisi Kesekretariatan'
                            : `Divisi ${matchedDiv.name}`);
                      setEditingUser({ ...editingUser, divId, role: nextRole });
                    }}
                    className="w-full border border-slate-300 rounded-lg px-3 py-2"
                  >
                    {editingUser.role === 'Admin' && <option value="">Admin (Global)</option>}
                    <option value="PM">Project Manager</option>
                    {divisions.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.id === 'DIV-02' && d.name?.trim().toLowerCase() === 'sekretariat' ? 'Kesekretariatan' : d.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="font-semibold text-slate-600 block mb-1">Role Akses</label>
                  <select
                    value={editingUser.role}
                    onChange={(e) => {
                      const role = e.target.value;
                      if (role === 'Admin' || role === 'Project Manager') {
                        setEditingUser({ ...editingUser, role, divId: null });
                        return;
                      }
                      const matchedDiv = role === 'Divisi Kesekretariatan'
                        ? divisions.find((d) => d.id === 'DIV-02' || d.name?.trim().toLowerCase() === 'sekretariat')
                        : divisions.find((d) => `Divisi ${d.name}` === role);
                      setEditingUser({ ...editingUser, role, divId: matchedDiv ? matchedDiv.id : editingUser.divId });
                    }}
                    className="w-full border border-slate-300 rounded-lg px-3 py-2"
                  >
                    <option>Admin</option>
                    <option>Project Manager</option>
                    <option value="Divisi Kesekretariatan">Divisi Kesekretariatan</option>
                    {divisions
                      .filter((d) => d.id !== 'DIV-02' && d.name?.trim().toLowerCase() !== 'sekretariat')
                      .map((d) => <option key={d.id} value={`Divisi ${d.name}`}>{`Divisi ${d.name}`}</option>)}
                  </select>
                </div>
              </div>
              <div>
                <label className="font-semibold text-slate-600 block mb-1">Status Akun</label>
                <select value={editingUser.status} onChange={(e) => setEditingUser({ ...editingUser, status: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2">
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </div>
            </div>
            <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex justify-end gap-2">
              <button type="button" onClick={() => setEditingUser(null)} className="px-4 py-2 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-200">Batal</button>
              <button type="submit" className="px-4 py-2 rounded-lg text-xs font-semibold bg-navy-800 text-white hover:bg-navy-900">Simpan Perubahan</button>
            </div>
          </form>
        </div>
      )}

      {editingDivision && (
        <div className="fixed inset-0 bg-navy-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4 no-print">
          <form onSubmit={handleSaveEditDivision} className="bg-white rounded-2xl shadow-xl border border-slate-200 w-full max-w-md overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center">
              <h3 className="font-bold text-navy-900">Edit Divisi ({editingDivision.id})</h3>
              <button type="button" onClick={() => setEditingDivision(null)} className="text-slate-400 hover:text-slate-600"><Icon name="x" className="w-5 h-5" /></button>
            </div>
            <div className="p-6 space-y-3 text-xs">
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="font-semibold text-slate-600 block mb-1">Kode *</label>
                  <input required type="text" maxLength={5} value={editingDivision.code} onChange={(e) => setEditingDivision({ ...editingDivision, code: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2 font-mono uppercase" />
                </div>
                <div className="col-span-2">
                  <label className="font-semibold text-slate-600 block mb-1">Nama Divisi *</label>
                  <input required type="text" value={editingDivision.name} onChange={(e) => setEditingDivision({ ...editingDivision, name: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2" />
                </div>
              </div>
              <div>
                <label className="font-semibold text-slate-600 block mb-1">Koordinator Divisi *</label>
                <input required type="text" value={editingDivision.coordinator} onChange={(e) => setEditingDivision({ ...editingDivision, coordinator: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2" />
              </div>
              <div>
                <label className="font-semibold text-slate-600 block mb-1">Akun Login PIC Terhubung</label>
                <select
                  value={editingDivision.picUserId || ''}
                  onChange={(e) => {
                    const picUserId = e.target.value;
                    const acc = userAccounts.find((u) => u.id === picUserId);
                    setEditingDivision({
                      ...editingDivision,
                      picUserId,
                      coordinator: acc ? acc.name : editingDivision.coordinator,
                    });
                  }}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2"
                >
                  <option value="">-- Otomatis / Tidak ditautkan khusus --</option>
                  {userAccounts
                    .filter((u) => u.divId === editingDivision.id || u.id === editingDivision.picUserId)
                    .map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.name} (@{u.username || u.email})
                      </option>
                    ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-600 block mb-1">Jumlah Anggota</label>
                  <input required type="number" min={0} value={editingDivision.members} onChange={(e) => setEditingDivision({ ...editingDivision, members: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2" />
                </div>
                <div>
                  <label className="font-semibold text-slate-600 block mb-1">Bobot KPI (%)</label>
                  <input required type="number" min={0} max={100} value={editingDivision.kpiWeight} onChange={(e) => setEditingDivision({ ...editingDivision, kpiWeight: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2" />
                </div>
              </div>
            </div>
            <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex justify-end gap-2">
              <button type="button" onClick={() => setEditingDivision(null)} className="px-4 py-2 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-200">Batal</button>
              <button type="submit" className="px-4 py-2 rounded-lg text-xs font-semibold bg-navy-800 text-white hover:bg-navy-900">Simpan Perubahan</button>
            </div>
          </form>
        </div>
      )}

      {showAddDivisionModal && (
        <div className="fixed inset-0 bg-navy-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4 no-print">
          <form onSubmit={handleAddDivision} className="bg-white rounded-2xl shadow-xl border border-slate-200 w-full max-w-md overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center">
              <h3 className="font-bold text-navy-900">Tambah Divisi Panitia</h3>
              <button type="button" onClick={() => setShowAddDivisionModal(false)} className="text-slate-400 hover:text-slate-600"><Icon name="x" className="w-5 h-5" /></button>
            </div>
            <div className="p-6 space-y-3 text-xs">
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="font-semibold text-slate-600 block mb-1">Kode *</label>
                  <input required type="text" maxLength={5} value={newDivision.code} onChange={(e) => setNewDivision({ ...newDivision, code: e.target.value })} placeholder="KON" className="w-full border border-slate-300 rounded-lg px-3 py-2 font-mono uppercase" />
                </div>
                <div className="col-span-2">
                  <label className="font-semibold text-slate-600 block mb-1">Nama Divisi *</label>
                  <input required type="text" value={newDivision.name} onChange={(e) => setNewDivision({ ...newDivision, name: e.target.value })} placeholder="Contoh: Konsumsi" className="w-full border border-slate-300 rounded-lg px-3 py-2" />
                </div>
              </div>
              <div>
                <label className="font-semibold text-slate-600 block mb-1">Koordinator Divisi *</label>
                <input
                  required
                  type="text"
                  value={newDivision.coordinator}
                  onChange={(e) => {
                    const coordinator = e.target.value;
                    setNewDivision((prev) => ({
                      ...prev,
                      coordinator,
                      picEmail: prev.linkExistingUserId ? prev.picEmail : generateAutoEmail(coordinator),
                    }));
                  }}
                  placeholder="Nama koordinator"
                  className="w-full border border-slate-300 rounded-lg px-3 py-2"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-600 block mb-1">Jumlah Anggota</label>
                  <input required type="number" min={0} value={newDivision.members} onChange={(e) => setNewDivision({ ...newDivision, members: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2" />
                </div>
                <div>
                  <label className="font-semibold text-slate-600 block mb-1">Bobot KPI (%)</label>
                  <input required type="number" min={0} max={100} value={newDivision.kpiWeight} onChange={(e) => setNewDivision({ ...newDivision, kpiWeight: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2" />
                </div>
              </div>
              <div className="pt-2 border-t border-slate-100 space-y-2.5">
                <label className="flex items-center gap-2 font-semibold text-navy-900 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(newDivision.createAccount)}
                    onChange={(e) => setNewDivision({ ...newDivision, createAccount: e.target.checked })}
                    className="rounded border-slate-300 text-navy-800"
                  />
                  Sekaligus buat / hubungkan Akun Login PIC
                </label>
                {newDivision.createAccount && (
                  <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 space-y-2.5">
                    <div>
                      <label className="font-semibold text-slate-600 block mb-1">Mode Akun PIC</label>
                      <select
                        value={newDivision.linkExistingUserId}
                        onChange={(e) => {
                          const uid = e.target.value;
                          const matched = userAccounts.find((u) => u.id === uid);
                          setNewDivision((prev) => ({
                            ...prev,
                            linkExistingUserId: uid,
                            coordinator: matched && !prev.coordinator.trim() ? matched.name : prev.coordinator,
                          }));
                        }}
                        className="w-full border border-slate-300 rounded-lg px-3 py-2 bg-white"
                      >
                        <option value="">+ Buat akun login baru untuk koordinator ini</option>
                        {userAccounts.map((u) => (
                          <option key={u.id} value={u.id}>
                            Hubungkan akun ada: {u.name} (@{u.username || u.email})
                          </option>
                        ))}
                      </select>
                    </div>
                    {!newDivision.linkExistingUserId && (
                      <div className="grid grid-cols-2 gap-2.5">
                        <div>
                          <label className="font-semibold text-slate-600 block mb-1">Email Login *</label>
                          <input
                            required
                            type="email"
                            value={newDivision.picEmail}
                            onChange={(e) => setNewDivision({ ...newDivision, picEmail: e.target.value })}
                            placeholder="pic@hidaevent.or.id"
                            className="w-full border border-slate-300 rounded-lg px-3 py-2 bg-white"
                          />
                        </div>
                        <div>
                          <label className="font-semibold text-slate-600 block mb-1">Password Login *</label>
                          <input
                            required
                            type="text"
                            value={newDivision.picPassword}
                            onChange={(e) => setNewDivision({ ...newDivision, picPassword: e.target.value })}
                            placeholder="Buat password"
                            className="w-full border border-slate-300 rounded-lg px-3 py-2 bg-white font-mono"
                          />
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
            <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex justify-end gap-2">
              <button type="button" onClick={() => setShowAddDivisionModal(false)} className="px-4 py-2 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-200">Batal</button>
              <button type="submit" className="px-4 py-2 rounded-lg text-xs font-semibold bg-navy-800 text-white hover:bg-navy-900">Tambah Divisi</button>
            </div>
          </form>
        </div>
      )}

      {editingCoreMember && (
        <div className="fixed inset-0 bg-navy-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4 no-print">
          <form onSubmit={handleSaveCoreMember} className="bg-white rounded-2xl shadow-xl border border-slate-200 w-full max-w-md overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center">
              <h3 className="font-bold text-navy-900">Edit Pengurus Inti Panitia</h3>
              <button type="button" onClick={() => setEditingCoreMember(null)} className="text-slate-400 hover:text-slate-600"><Icon name="x" className="w-5 h-5" /></button>
            </div>
            <div className="p-6 space-y-3 text-xs">
              <div>
                <label className="font-semibold text-slate-600 block mb-1">Jabatan *</label>
                <input required type="text" value={editingCoreMember.position} onChange={(e) => setEditingCoreMember({ ...editingCoreMember, position: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2" />
              </div>
              <div>
                <label className="font-semibold text-slate-600 block mb-1">Nama Lengkap *</label>
                <input required type="text" value={editingCoreMember.name} onChange={(e) => setEditingCoreMember({ ...editingCoreMember, name: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2" />
              </div>
            </div>
            <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex justify-end gap-2">
              <button type="button" onClick={() => setEditingCoreMember(null)} className="px-4 py-2 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-200">Batal</button>
              <button type="submit" className="px-4 py-2 rounded-lg text-xs font-semibold bg-navy-800 text-white hover:bg-navy-900">Simpan Perubahan</button>
            </div>
          </form>
        </div>
      )}

      {showAddCoreModal && (
        <div className="fixed inset-0 bg-navy-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4 no-print">
          <form onSubmit={handleAddCoreMember} className="bg-white rounded-2xl shadow-xl border border-slate-200 w-full max-w-md overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center">
              <h3 className="font-bold text-navy-900">Tambah Pengurus Inti Panitia</h3>
              <button type="button" onClick={() => setShowAddCoreModal(false)} className="text-slate-400 hover:text-slate-600"><Icon name="x" className="w-5 h-5" /></button>
            </div>
            <div className="p-6 space-y-3 text-xs">
              <div>
                <label className="font-semibold text-slate-600 block mb-1">Jabatan *</label>
                <input required type="text" value={newCoreMember.position} onChange={(e) => setNewCoreMember({ ...newCoreMember, position: e.target.value })} placeholder="Contoh: Wakil Ketua Panitia" className="w-full border border-slate-300 rounded-lg px-3 py-2" />
              </div>
              <div>
                <label className="font-semibold text-slate-600 block mb-1">Nama Lengkap *</label>
                <input required type="text" value={newCoreMember.name} onChange={(e) => setNewCoreMember({ ...newCoreMember, name: e.target.value })} placeholder="Nama lengkap" className="w-full border border-slate-300 rounded-lg px-3 py-2" />
              </div>
            </div>
            <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex justify-end gap-2">
              <button type="button" onClick={() => setShowAddCoreModal(false)} className="px-4 py-2 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-200">Batal</button>
              <button type="submit" className="px-4 py-2 rounded-lg text-xs font-semibold bg-navy-800 text-white hover:bg-navy-900">Tambah Jabatan</button>
            </div>
          </form>
        </div>
      )}

      {showRabModal && (
        <div className="fixed inset-0 bg-navy-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4 no-print">
          <form onSubmit={handleAddRab} className="bg-white rounded-2xl shadow-xl border border-slate-200 w-full max-w-md overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center">
              <h3 className="font-bold text-navy-900">Ajukan Rencana Anggaran Biaya (RAB)</h3>
              <button type="button" onClick={() => setShowRabModal(false)} className="text-slate-400 hover:text-slate-600"><Icon name="x" className="w-5 h-5" /></button>
            </div>
            <div className="p-6 space-y-3 text-xs">
              <div>
                <label className="font-semibold text-slate-600 block mb-1">Divisi Pengaju</label>
                <select
                  value={scopedDivId || newRab.divId}
                  disabled={!!scopedDivId}
                  onChange={(e) => setNewRab({ ...newRab, divId: e.target.value })}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 disabled:bg-slate-100"
                >
                  {divisions.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
                </select>
              </div>
              <div>
                <label className="font-semibold text-slate-600 block mb-1">Nama Item / Kebutuhan RAB *</label>
                <input
                  required
                  type="text"
                  value={newRab.item}
                  onChange={(e) => setNewRab({ ...newRab, item: e.target.value })}
                  placeholder="Contoh: Konsumsi Peserta & Panitia (3 Hari)"
                  className="w-full border border-slate-300 rounded-lg px-3 py-2"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-600 block mb-1">Qty</label>
                  <input type="number" min="1" value={newRab.qty} onChange={(e) => setNewRab({ ...newRab, qty: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2" />
                </div>
                <div>
                  <label className="font-semibold text-slate-600 block mb-1">Harga Satuan (IDR)</label>
                  <input type="number" min="0" value={newRab.unitCost} onChange={(e) => setNewRab({ ...newRab, unitCost: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2" />
                </div>
              </div>
              <div>
                <label className="font-semibold text-slate-600 block mb-1">Catatan / Keterangan</label>
                <input type="text" value={newRab.note} onChange={(e) => setNewRab({ ...newRab, note: e.target.value })} placeholder="Vendor / keperluan detail" className="w-full border border-slate-300 rounded-lg px-3 py-2" />
              </div>
              <div className="bg-slate-50 rounded-lg p-3 border border-slate-200 flex justify-between items-center font-semibold">
                <span>Total Estimasi RAB:</span>
                <span className="text-teal-700 font-mono">{formatIDR((Number(newRab.qty) || 1) * (Number(newRab.unitCost) || 0))}</span>
              </div>
            </div>
            <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex justify-end gap-2">
              <button type="button" onClick={() => setShowRabModal(false)} className="px-4 py-2 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-200">Batal</button>
              <button type="submit" className="px-4 py-2 rounded-lg text-xs font-semibold bg-teal-600 text-white hover:bg-teal-700">Kirim Ajuan RAB</button>
            </div>
          </form>
        </div>
      )}

      {editingRab && (
        <div className="fixed inset-0 bg-navy-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4 no-print">
          <form onSubmit={handleSaveEditRab} className="bg-white rounded-2xl shadow-xl border border-slate-200 w-full max-w-md overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center">
              <h3 className="font-bold text-navy-900">Edit RAB ({editingRab.id})</h3>
              <button type="button" onClick={() => setEditingRab(null)} className="text-slate-400 hover:text-slate-600"><Icon name="x" className="w-5 h-5" /></button>
            </div>
            <div className="p-6 space-y-3 text-xs">
              <div>
                <label className="font-semibold text-slate-600 block mb-1">Divisi Pengaju</label>
                <select
                  value={editingRab.divId}
                  onChange={(e) => setEditingRab({ ...editingRab, divId: e.target.value })}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2"
                >
                  {divisions.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
                </select>
              </div>
              <div>
                <label className="font-semibold text-slate-600 block mb-1">Nama Item / Kebutuhan RAB *</label>
                <input
                  required
                  type="text"
                  value={editingRab.item}
                  onChange={(e) => setEditingRab({ ...editingRab, item: e.target.value })}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-600 block mb-1">Qty</label>
                  <input type="number" min="1" value={editingRab.qty} onChange={(e) => setEditingRab({ ...editingRab, qty: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2" />
                </div>
                <div>
                  <label className="font-semibold text-slate-600 block mb-1">Harga Satuan (IDR)</label>
                  <input type="number" min="0" value={editingRab.unitCost} onChange={(e) => setEditingRab({ ...editingRab, unitCost: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-600 block mb-1">Dana Terpakai (IDR)</label>
                  <input type="number" min="0" value={editingRab.used} onChange={(e) => setEditingRab({ ...editingRab, used: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2" />
                </div>
                <div>
                  <label className="font-semibold text-slate-600 block mb-1">Status RAB</label>
                  <select value={editingRab.status} onChange={(e) => setEditingRab({ ...editingRab, status: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2">
                    <option value="Pending">Pending</option>
                    <option value="Approved">Approved</option>
                    <option value="Rejected">Rejected</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="font-semibold text-slate-600 block mb-1">Catatan / Keterangan</label>
                <input type="text" value={editingRab.note || ''} onChange={(e) => setEditingRab({ ...editingRab, note: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2" />
              </div>
              <div className="bg-slate-50 rounded-lg p-3 border border-slate-200 flex justify-between items-center font-semibold">
                <span>Total Estimasi RAB:</span>
                <span className="text-teal-700 font-mono">{formatIDR((Number(editingRab.qty) || 1) * (Number(editingRab.unitCost) || 0))}</span>
              </div>
            </div>
            <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex justify-end gap-2">
              <button type="button" onClick={() => setEditingRab(null)} className="px-4 py-2 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-200">Batal</button>
              <button type="submit" className="px-4 py-2 rounded-lg text-xs font-semibold bg-navy-800 text-white hover:bg-navy-900">Simpan Perubahan</button>
            </div>
          </form>
        </div>
      )}

      {showUseFundModal && (
        <div className="fixed inset-0 bg-navy-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4 no-print">
          <form onSubmit={handleUseFund} className="bg-white rounded-2xl shadow-xl border border-slate-200 w-full max-w-md overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center">
              <h3 className="font-bold text-navy-900">Catat Penggunaan Dana RAB</h3>
              <button type="button" onClick={() => setShowUseFundModal(false)} className="text-slate-400 hover:text-slate-600"><Icon name="x" className="w-5 h-5" /></button>
            </div>
            <div className="p-6 space-y-3 text-xs">
              <div>
                <label className="font-semibold text-slate-600 block mb-1">ID RAB Terkait</label>
                <input disabled value={useFundData.rabId} className="w-full bg-slate-100 border border-slate-200 rounded-lg px-3 py-2 font-mono" />
              </div>
              <div>
                <label className="font-semibold text-slate-600 block mb-1">Nominal Penggunaan (IDR) *</label>
                <input required type="number" min="1" value={useFundData.amount} onChange={(e) => setUseFundData({ ...useFundData, amount: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2 font-mono" />
              </div>
              <div>
                <label className="font-semibold text-slate-600 block mb-1">Keterangan / Bukti Transaksi</label>
                <input type="text" value={useFundData.desc} onChange={(e) => setUseFundData({ ...useFundData, desc: e.target.value })} placeholder="Contoh: Pembayaran lunas catering" className="w-full border border-slate-300 rounded-lg px-3 py-2" />
              </div>
            </div>
            <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex justify-end gap-2">
              <button type="button" onClick={() => setShowUseFundModal(false)} className="px-4 py-2 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-200">Batal</button>
              <button type="submit" className="px-4 py-2 rounded-lg text-xs font-semibold bg-navy-800 text-white hover:bg-navy-900">Simpan Penggunaan</button>
            </div>
          </form>
        </div>
      )}

      {showTrxModal && (
        <div className="fixed inset-0 bg-navy-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4 no-print">
          <form onSubmit={handleAddTransaction} className="bg-white rounded-2xl shadow-xl border border-slate-200 w-full max-w-md overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center">
              <h3 className="font-bold text-navy-900">Tambah Transaksi Dana Masuk / Keluar</h3>
              <button type="button" onClick={() => setShowTrxModal(false)} className="text-slate-400 hover:text-slate-600"><Icon name="x" className="w-5 h-5" /></button>
            </div>
            <div className="p-6 space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-600 block mb-1">Jenis Transaksi</label>
                  <select value={newTrx.type} onChange={(e) => setNewTrx({ ...newTrx, type: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2">
                    <option value="IN">Dana Masuk (Pemasukan)</option>
                    <option value="OUT">Dana Keluar (Pengeluaran)</option>
                  </select>
                </div>
                <div>
                  <label className="font-semibold text-slate-600 block mb-1">Kategori</label>
                  <input type="text" value={newTrx.category} onChange={(e) => setNewTrx({ ...newTrx, category: e.target.value })} placeholder="Sponsorship, Donasi, dll" className="w-full border border-slate-300 rounded-lg px-3 py-2" />
                </div>
              </div>
              <div>
                <label className="font-semibold text-slate-600 block mb-1">Sumber / Pihak Terkait *</label>
                <input required type="text" value={newTrx.source} onChange={(e) => setNewTrx({ ...newTrx, source: e.target.value })} placeholder="Nama sponsor / vendor" className="w-full border border-slate-300 rounded-lg px-3 py-2" />
              </div>
              <div>
                <label className="font-semibold text-slate-600 block mb-1">Nominal (IDR) *</label>
                <input required type="number" min="1" value={newTrx.amount} onChange={(e) => setNewTrx({ ...newTrx, amount: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2 font-mono" />
              </div>
              <div>
                <label className="font-semibold text-slate-600 block mb-1">Keterangan</label>
                <input type="text" value={newTrx.desc} onChange={(e) => setNewTrx({ ...newTrx, desc: e.target.value })} placeholder="Detail transaksi" className="w-full border border-slate-300 rounded-lg px-3 py-2" />
              </div>
            </div>
            <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex justify-end gap-2">
              <button type="button" onClick={() => setShowTrxModal(false)} className="px-4 py-2 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-200">Batal</button>
              <button type="submit" className="px-4 py-2 rounded-lg text-xs font-semibold bg-navy-800 text-white hover:bg-navy-900">Simpan Transaksi</button>
            </div>
          </form>
        </div>
      )}

      {editingTrx && (
        <div className="fixed inset-0 bg-navy-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4 no-print">
          <form onSubmit={handleSaveEditTransaction} className="bg-white rounded-2xl shadow-xl border border-slate-200 w-full max-w-md overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center">
              <h3 className="font-bold text-navy-900">Edit Transaksi ({editingTrx.id})</h3>
              <button type="button" onClick={() => setEditingTrx(null)} className="text-slate-400 hover:text-slate-600"><Icon name="x" className="w-5 h-5" /></button>
            </div>
            <div className="p-6 space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-600 block mb-1">Tanggal</label>
                  <input required type="date" value={editingTrx.date} onChange={(e) => setEditingTrx({ ...editingTrx, date: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2" />
                </div>
                <div>
                  <label className="font-semibold text-slate-600 block mb-1">Jenis Transaksi</label>
                  <select value={editingTrx.type} onChange={(e) => setEditingTrx({ ...editingTrx, type: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2">
                    <option value="IN">Dana Masuk (Pemasukan)</option>
                    <option value="OUT">Dana Keluar (Pengeluaran)</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="font-semibold text-slate-600 block mb-1">Kategori</label>
                <input type="text" value={editingTrx.category} onChange={(e) => setEditingTrx({ ...editingTrx, category: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2" />
              </div>
              <div>
                <label className="font-semibold text-slate-600 block mb-1">Sumber / Pihak Terkait *</label>
                <input required type="text" value={editingTrx.source} onChange={(e) => setEditingTrx({ ...editingTrx, source: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2" />
              </div>
              <div>
                <label className="font-semibold text-slate-600 block mb-1">Nominal (IDR) *</label>
                <input required type="number" min="1" value={editingTrx.amount} onChange={(e) => setEditingTrx({ ...editingTrx, amount: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2 font-mono" />
              </div>
              <div>
                <label className="font-semibold text-slate-600 block mb-1">Keterangan</label>
                <input type="text" value={editingTrx.desc} onChange={(e) => setEditingTrx({ ...editingTrx, desc: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2" />
              </div>
            </div>
            <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex justify-end gap-2">
              <button type="button" onClick={() => setEditingTrx(null)} className="px-4 py-2 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-200">Batal</button>
              <button type="submit" className="px-4 py-2 rounded-lg text-xs font-semibold bg-navy-800 text-white hover:bg-navy-900">Simpan Perubahan</button>
            </div>
          </form>
        </div>
      )}

      {showRiskModal && (
        <div className="fixed inset-0 bg-navy-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4 no-print">
          <form onSubmit={handleAddRisk} className="bg-white rounded-2xl shadow-xl border border-slate-200 w-full max-w-md overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center">
              <h3 className="font-bold text-navy-900">Catat Risiko Baru</h3>
              <button type="button" onClick={() => setShowRiskModal(false)} className="text-slate-400 hover:text-slate-600"><Icon name="x" className="w-5 h-5" /></button>
            </div>
            <div className="p-6 space-y-3 text-xs">
              <div>
                <label className="font-semibold text-slate-600 block mb-1">Deskripsi Risiko *</label>
                <input required value={newRisk.title} onChange={(e) => setNewRisk({ ...newRisk, title: e.target.value })} placeholder="Contoh: Keterlambatan pengiriman perlengkapan" className="w-full border border-slate-300 rounded-lg px-3 py-2" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-600 block mb-1">Divisi Terkait</label>
                  <select value={newRisk.div} onChange={(e) => setNewRisk({ ...newRisk, div: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2">
                    {divisions.map((d) => <option key={d.id} value={d.name}>{d.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="font-semibold text-slate-600 block mb-1">Level Risiko</label>
                  <select value={newRisk.level} onChange={(e) => setNewRisk({ ...newRisk, level: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2">
                    {['Critical', 'High', 'Medium', 'Low'].map((l) => <option key={l}>{l}</option>)}
                  </select>
                </div>
              </div>
              <div>
                <label className="font-semibold text-slate-600 block mb-1">Risk Owner / PIC</label>
                <input value={newRisk.owner} onChange={(e) => setNewRisk({ ...newRisk, owner: e.target.value })} placeholder="Nama penanggung jawab" className="w-full border border-slate-300 rounded-lg px-3 py-2" />
              </div>
              <div>
                <label className="font-semibold text-slate-600 block mb-1">Rencana Mitigasi</label>
                <textarea rows="2" value={newRisk.mitigation} onChange={(e) => setNewRisk({ ...newRisk, mitigation: e.target.value })} placeholder="Langkah antisipasi..." className="w-full border border-slate-300 rounded-lg px-3 py-2" />
              </div>
            </div>
            <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex justify-end gap-2">
              <button type="button" onClick={() => setShowRiskModal(false)} className="px-4 py-2 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-200">Batal</button>
              <button type="submit" className="px-4 py-2 rounded-lg text-xs font-semibold bg-red-600 text-white hover:bg-red-700">Simpan Risiko</button>
            </div>
          </form>
        </div>
      )}

      {showIncomingModal && (
        <div className="fixed inset-0 bg-navy-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4 no-print">
          <form onSubmit={handleAddIncomingLetter} className="bg-white rounded-2xl shadow-xl border border-slate-200 w-full max-w-md overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center">
              <h3 className="font-bold text-navy-900">Catat Surat Masuk</h3>
              <button type="button" onClick={() => setShowIncomingModal(false)} className="text-slate-400 hover:text-slate-600"><Icon name="x" className="w-5 h-5" /></button>
            </div>
            <div className="p-6 space-y-3 text-xs">
              <div>
                <label className="font-semibold text-slate-600 block mb-1">Nomor Surat Pengirim</label>
                <input value={newIncoming.number} onChange={(e) => setNewIncoming({ ...newIncoming, number: e.target.value })} placeholder="Contoh: 120/INST/XII/2026" className="w-full border border-slate-300 rounded-lg px-3 py-2 font-mono" />
              </div>
              <div>
                <label className="font-semibold text-slate-600 block mb-1">Instansi Pengirim *</label>
                <input required value={newIncoming.recipient} onChange={(e) => setNewIncoming({ ...newIncoming, recipient: e.target.value })} placeholder="Nama instansi / pengirim" className="w-full border border-slate-300 rounded-lg px-3 py-2" />
              </div>
              <div>
                <label className="font-semibold text-slate-600 block mb-1">Perihal *</label>
                <input required value={newIncoming.subject} onChange={(e) => setNewIncoming({ ...newIncoming, subject: e.target.value })} placeholder="Ringkasan isi surat" className="w-full border border-slate-300 rounded-lg px-3 py-2" />
              </div>
              <div>
                <label className="font-semibold text-slate-600 block mb-1">Tanggal Diterima</label>
                <input type="date" value={newIncoming.date} onChange={(e) => setNewIncoming({ ...newIncoming, date: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2" />
              </div>
            </div>
            <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex justify-end gap-2">
              <button type="button" onClick={() => setShowIncomingModal(false)} className="px-4 py-2 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-200">Batal</button>
              <button type="submit" className="px-4 py-2 rounded-lg text-xs font-semibold bg-teal-600 text-white hover:bg-teal-700">Simpan ke Arsip</button>
            </div>
          </form>
        </div>
      )}

      {editingTask && (
        <div className="fixed inset-0 bg-navy-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4 no-print">
          <form onSubmit={handleSaveEditTask} className="bg-white rounded-2xl shadow-xl border border-slate-200 w-full max-w-md overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center">
              <h3 className="font-bold text-navy-900">Edit Task ({editingTask.id})</h3>
              <button type="button" onClick={() => setEditingTask(null)} className="text-slate-400 hover:text-slate-600"><Icon name="x" className="w-5 h-5" /></button>
            </div>
            <div className="p-6 space-y-3 text-xs">
              <div>
                <label className="font-semibold text-slate-600 block mb-1">Judul Tugas *</label>
                <input required value={editingTask.title} onChange={(e) => setEditingTask({ ...editingTask, title: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-600 block mb-1">Divisi</label>
                  <select disabled={!!scopedDivId} value={editingTask.divId} onChange={(e) => setEditingTask({ ...editingTask, divId: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2 disabled:bg-slate-100">
                    {divisions.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="font-semibold text-slate-600 block mb-1">PIC</label>
                  <input value={editingTask.pic} onChange={(e) => setEditingTask({ ...editingTask, pic: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-600 block mb-1">Mulai</label>
                  <input type="date" value={editingTask.start} onChange={(e) => setEditingTask({ ...editingTask, start: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2" />
                </div>
                <div>
                  <label className="font-semibold text-slate-600 block mb-1">Deadline</label>
                  <input type="date" value={editingTask.due} onChange={(e) => setEditingTask({ ...editingTask, due: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2" />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="font-semibold text-slate-600 block mb-1">Prioritas</label>
                  <select value={editingTask.priority} onChange={(e) => setEditingTask({ ...editingTask, priority: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2">
                    {['Critical', 'High', 'Medium', 'Low'].map((p) => <option key={p}>{p}</option>)}
                  </select>
                </div>
                <div>
                  <label className="font-semibold text-slate-600 block mb-1">Status</label>
                  <select value={editingTask.status} onChange={(e) => setEditingTask({ ...editingTask, status: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2">
                    {['Not Started', 'In Progress', 'Pending', 'Overdue', 'Completed'].map((s) => <option key={s}>{s}</option>)}
                  </select>
                </div>
                <div>
                  <label className="font-semibold text-slate-600 block mb-1">Progress (%)</label>
                  <input type="number" min="0" max="100" value={editingTask.progress} onChange={(e) => setEditingTask({ ...editingTask, progress: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2" />
                </div>
              </div>
            </div>
            <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex justify-end gap-2">
              <button type="button" onClick={() => setEditingTask(null)} className="px-4 py-2 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-200">Batal</button>
              <button type="submit" className="px-4 py-2 rounded-lg text-xs font-semibold bg-navy-800 text-white hover:bg-navy-900">Simpan Perubahan</button>
            </div>
          </form>
        </div>
      )}

      {editingKpi && (
        <div className="fixed inset-0 bg-navy-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4 no-print">
          <form onSubmit={handleSaveEditKpi} className="bg-white rounded-2xl shadow-xl border border-slate-200 w-full max-w-lg overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center">
              <h3 className="font-bold text-navy-900">Edit KPI ({editingKpi.id})</h3>
              <button type="button" onClick={() => setEditingKpi(null)} className="text-slate-400 hover:text-slate-600"><Icon name="x" className="w-5 h-5" /></button>
            </div>
            <div className="p-6 space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-600 block mb-1">Divisi</label>
                  <select disabled={!!scopedDivId} value={editingKpi.divId} onChange={(e) => setEditingKpi({ ...editingKpi, divId: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2 disabled:bg-slate-100">
                    {divisions.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="font-semibold text-slate-600 block mb-1">PIC</label>
                  <input type="text" value={editingKpi.pic} onChange={(e) => setEditingKpi({ ...editingKpi, pic: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2" />
                </div>
              </div>
              <div>
                <label className="font-semibold text-slate-600 block mb-1">Nama Indikator KPI *</label>
                <input required type="text" value={editingKpi.name} onChange={(e) => setEditingKpi({ ...editingKpi, name: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2" />
              </div>
              <div>
                <label className="font-semibold text-slate-600 block mb-1">Job Desk</label>
                <input type="text" value={editingKpi.jobDesk || ''} onChange={(e) => setEditingKpi({ ...editingKpi, jobDesk: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2" />
              </div>
              <div className="grid grid-cols-4 gap-3">
                <div>
                  <label className="font-semibold text-slate-600 block mb-1">Target</label>
                  <input type="number" value={editingKpi.target} onChange={(e) => setEditingKpi({ ...editingKpi, target: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2" />
                </div>
                <div>
                  <label className="font-semibold text-slate-600 block mb-1">Realisasi</label>
                  <input type="number" value={editingKpi.actual} onChange={(e) => setEditingKpi({ ...editingKpi, actual: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2" />
                </div>
                <div>
                  <label className="font-semibold text-slate-600 block mb-1">Satuan</label>
                  <input type="text" value={editingKpi.unit} onChange={(e) => setEditingKpi({ ...editingKpi, unit: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2" />
                </div>
                <div>
                  <label className="font-semibold text-slate-600 block mb-1">Bobot (%)</label>
                  <input type="number" value={editingKpi.weight} onChange={(e) => setEditingKpi({ ...editingKpi, weight: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-600 block mb-1">Tanggal Mulai</label>
                  <input type="date" value={editingKpi.startDate || ''} onChange={(e) => setEditingKpi({ ...editingKpi, startDate: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2" />
                </div>
                <div>
                  <label className="font-semibold text-slate-600 block mb-1">Deadline</label>
                  <input type="date" value={editingKpi.deadline} onChange={(e) => setEditingKpi({ ...editingKpi, deadline: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2" />
                </div>
              </div>
              <div>
                <label className="font-semibold text-slate-600 block mb-1.5">Checklist Job Desk</label>
                <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
                  {(editingKpi.checklists || []).map((c, idx) => (
                    <div key={c.id} className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={!!c.done}
                        onChange={() => {
                          const updated = (editingKpi.checklists || []).map((item, i) =>
                            i === idx ? { ...item, done: !item.done } : item
                          );
                          const doneCount = updated.filter((item) => item.done).length;
                          const targetNum = Number(editingKpi.target) || 0;
                          const newActual = updated.length > 0 ? Math.round((doneCount / updated.length) * targetNum) : 0;
                          setEditingKpi({ ...editingKpi, checklists: updated, actual: newActual });
                        }}
                        className="rounded text-teal-600 focus:ring-teal-500 shrink-0"
                      />
                      <input
                        type="text"
                        value={c.text}
                        onChange={(e) => {
                          const updated = (editingKpi.checklists || []).map((item, i) =>
                            i === idx ? { ...item, text: e.target.value } : item
                          );
                          setEditingKpi({ ...editingKpi, checklists: updated });
                        }}
                        className="flex-1 border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const updated = (editingKpi.checklists || []).filter((_, i) => i !== idx);
                          const doneCount = updated.filter((item) => item.done).length;
                          const targetNum = Number(editingKpi.target) || 0;
                          const newActual = updated.length > 0 ? Math.round((doneCount / updated.length) * targetNum) : 0;
                          setEditingKpi({ ...editingKpi, checklists: updated, actual: newActual });
                        }}
                        title="Hapus item checklist"
                        className="text-slate-400 hover:text-red-600 hover:bg-red-50 p-1.5 rounded-lg shrink-0"
                      >
                        <Icon name="trash-2" className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex justify-end gap-2">
              <button type="button" onClick={() => setEditingKpi(null)} className="px-4 py-2 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-200">Batal</button>
              <button type="submit" className="px-4 py-2 rounded-lg text-xs font-semibold bg-navy-800 text-white hover:bg-navy-900">Simpan Perubahan</button>
            </div>
          </form>
        </div>
      )}

      {editingRisk && (
        <div className="fixed inset-0 bg-navy-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4 no-print">
          <form onSubmit={handleSaveEditRisk} className="bg-white rounded-2xl shadow-xl border border-slate-200 w-full max-w-md overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center">
              <h3 className="font-bold text-navy-900">Edit Risiko ({editingRisk.id})</h3>
              <button type="button" onClick={() => setEditingRisk(null)} className="text-slate-400 hover:text-slate-600"><Icon name="x" className="w-5 h-5" /></button>
            </div>
            <div className="p-6 space-y-3 text-xs">
              <div>
                <label className="font-semibold text-slate-600 block mb-1">Judul / Indikasi Risiko *</label>
                <input required value={editingRisk.title} onChange={(e) => setEditingRisk({ ...editingRisk, title: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-600 block mb-1">Divisi Terkait</label>
                  <select value={editingRisk.div} onChange={(e) => setEditingRisk({ ...editingRisk, div: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2">
                    {divisions.map((d) => <option key={d.id} value={d.name}>{d.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="font-semibold text-slate-600 block mb-1">Level Risiko</label>
                  <select value={editingRisk.level} onChange={(e) => setEditingRisk({ ...editingRisk, level: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2">
                    {['Critical', 'High', 'Medium', 'Low'].map((lv) => <option key={lv}>{lv}</option>)}
                  </select>
                </div>
              </div>
              <div>
                <label className="font-semibold text-slate-600 block mb-1">Risk Owner / PIC</label>
                <input value={editingRisk.owner} onChange={(e) => setEditingRisk({ ...editingRisk, owner: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2" />
              </div>
              <div>
                <label className="font-semibold text-slate-600 block mb-1">Rencana Mitigasi</label>
                <textarea rows="2" value={editingRisk.mitigation} onChange={(e) => setEditingRisk({ ...editingRisk, mitigation: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2" />
              </div>
            </div>
            <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex justify-end gap-2">
              <button type="button" onClick={() => setEditingRisk(null)} className="px-4 py-2 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-200">Batal</button>
              <button type="submit" className="px-4 py-2 rounded-lg text-xs font-semibold bg-navy-800 text-white hover:bg-navy-900">Simpan Perubahan</button>
            </div>
          </form>
        </div>
      )}

      {editingLetter && (
        <div className="fixed inset-0 bg-navy-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4 no-print">
          <form onSubmit={handleSaveEditLetter} className="bg-white rounded-2xl shadow-xl border border-slate-200 w-full max-w-md overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center">
              <h3 className="font-bold text-navy-900">Edit Surat ({editingLetter.id})</h3>
              <button type="button" onClick={() => setEditingLetter(null)} className="text-slate-400 hover:text-slate-600"><Icon name="x" className="w-5 h-5" /></button>
            </div>
            <div className="p-6 space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-600 block mb-1">Nomor Surat</label>
                  <input value={editingLetter.number} onChange={(e) => setEditingLetter({ ...editingLetter, number: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2 font-mono" />
                </div>
                <div>
                  <label className="font-semibold text-slate-600 block mb-1">Jenis Surat</label>
                  <input value={editingLetter.type} onChange={(e) => setEditingLetter({ ...editingLetter, type: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2" />
                </div>
              </div>
              <div>
                <label className="font-semibold text-slate-600 block mb-1">Perihal *</label>
                <input required value={editingLetter.subject} onChange={(e) => setEditingLetter({ ...editingLetter, subject: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2" />
              </div>
              <div>
                <label className="font-semibold text-slate-600 block mb-1">Tujuan / Pengirim</label>
                <input value={editingLetter.recipient} onChange={(e) => setEditingLetter({ ...editingLetter, recipient: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-600 block mb-1">Tanggal</label>
                  <input type="date" value={editingLetter.date} onChange={(e) => setEditingLetter({ ...editingLetter, date: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2" />
                </div>
                <div>
                  <label className="font-semibold text-slate-600 block mb-1">Status</label>
                  <select value={editingLetter.status} onChange={(e) => setEditingLetter({ ...editingLetter, status: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2">
                    {['SECRETARIAT REVIEW', 'LEADERSHIP APPROVAL', 'SIGNED', 'ISSUED', 'ARCHIVED'].map((st) => <option key={st}>{st}</option>)}
                  </select>
                </div>
              </div>
            </div>
            <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex justify-end gap-2">
              <button type="button" onClick={() => setEditingLetter(null)} className="px-4 py-2 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-200">Batal</button>
              <button type="submit" className="px-4 py-2 rounded-lg text-xs font-semibold bg-navy-800 text-white hover:bg-navy-900">Simpan Perubahan</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
