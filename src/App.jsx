import React, { useState, useEffect, useRef } from 'react';
import {
  Camera,
  ShieldCheck,
  ShieldAlert,
  Sparkles,
  UserPlus,
  UserCheck,
  MessageCircle,
  HeartHandshake,
  User,
  Flag,
  SkipForward,
  Clock,
  Lock,
  Check,
  X,
  Send,
  Video,
  VideoOff,
  Mic,
  MicOff,
  PhoneOff,
  AlertTriangle,
  LogOut,
  Zap,
  EyeOff,
  Radio,
  ArrowLeft,
  Compass
} from 'lucide-react';

function calculateAge(dobString) {
  if (!dobString) return null;
  const today = new Date();
  const birth = new Date(dobString);
  let age = today.getFullYear() - birth.getFullYear();
  const m = today.getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) age--;
  return age;
}

function getAgePool(age) {
  if (age === null || age < 16) return null;
  return age <= 17 ? 'teen' : 'adult';
}

function formatTimer(seconds) {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

const MOCK_CANDIDATES = {
  teen: [
    {
      id: 'fb_teen_1',
      full_name: 'Maya Chen',
      age: 17,
      age_pool: 'teen',
      bio: 'Digital sketching, lo-fi beats, and iced matcha runs.',
      interests: ['Digital Art', 'Lo-fi Music', 'Matcha', 'Indie Games'],
      gradient: 'from-violet-500 to-fuchsia-500',
      initials: 'MC',
      online: true
    },
    {
      id: 'fb_teen_2',
      full_name: 'Liam Patel',
      age: 16,
      age_pool: 'teen',
      bio: 'Skateboarding after school & building custom keyboards.',
      interests: ['Skateboarding', 'Keyboards', 'Sci-Fi', 'Photography'],
      gradient: 'from-sky-500 to-indigo-600',
      initials: 'LP',
      online: true
    },
    {
      id: 'fb_teen_3',
      full_name: 'Chloe Kim',
      age: 17,
      age_pool: 'teen',
      bio: 'Film club president. Always down to talk movies or thrifting.',
      interests: ['Cinema', 'Thrifting', 'Photography', 'Music'],
      gradient: 'from-rose-500 to-amber-500',
      initials: 'CK',
      online: true
    }
  ],
  adult: [
    {
      id: 'fb_adult_1',
      full_name: 'Elena Rostova',
      age: 24,
      age_pool: 'adult',
      bio: 'Product designer & espresso fan. Learning ceramic pottery on weekends.',
      interests: ['Design', 'Specialty Coffee', 'Pottery', 'Travel'],
      gradient: 'from-indigo-500 to-purple-600',
      initials: 'ER',
      online: true
    },
    {
      id: 'fb_adult_2',
      full_name: 'Marcus Vance',
      age: 27,
      age_pool: 'adult',
      bio: 'Trail runner, vinyl collector, and late-night ramen cook.',
      interests: ['Vinyl Records', 'Trail Running', 'Cooking', 'Sci-Fi'],
      gradient: 'from-emerald-500 to-teal-600',
      initials: 'MV',
      online: true
    },
    {
      id: 'fb_adult_3',
      full_name: 'Sora Takahashi',
      age: 22,
      age_pool: 'adult',
      bio: 'Architecture grad student obsessed with brutalism and jazz.',
      interests: ['Architecture', 'Jazz', 'Photography', 'Travel'],
      gradient: 'from-amber-500 to-rose-500',
      initials: 'ST',
      online: true
    }
  ]
};

const INITIAL_REQUESTS = {
  teen: [
    {
      id: 'req_t1',
      sender: {
        id: 'fb_teen_99',
        full_name: 'Noah Rivera',
        age: 17,
        age_pool: 'teen',
        bio: 'Guitarist & Mario Kart rival.',
        interests: ['Music', 'Indie Games'],
        gradient: 'from-cyan-500 to-blue-600',
        initials: 'NR',
        online: true
      },
      created_at: '10m ago'
    }
  ],
  adult: [
    {
      id: 'req_a1',
      sender: {
        id: 'fb_adult_99',
        full_name: 'Julianne Brooks',
        age: 25,
        age_pool: 'adult',
        bio: 'Bookstore browser & sourdough baker.',
        interests: ['Cooking', 'Cinema'],
        gradient: 'from-pink-500 to-rose-600',
        initials: 'JB',
        online: true
      },
      created_at: '6m ago'
    }
  ]
};

export default function App() {
  // Onboarding: 'login' | 'dob' | 'selfie' | 'profile_setup' | 'app' | 'banned' | 'underage'
  const [authStep, setAuthStep] = useState('login');
  const [user, setUser] = useState({
    id: 'me_001',
    email: '',
    full_name: '',
    date_of_birth: '',
    dob_locked: false,
    age: null,
    age_pool: null,
    selfie_url: null,
    face_hash: null,
    bio: '',
    interests: ['Photography', 'Music', 'Travel'],
    is_banned: false,
    ban_reason: ''
  });

  // Onboarding inputs
  const [dobInput, setDobInput] = useState('');
  const [dobError, setDobError] = useState('');
  const [nameInput, setNameInput] = useState('');
  const [bioInput, setBioInput] = useState('');
  const [selectedInterests, setSelectedInterests] = useState(['Photography', 'Music', 'Travel']);

  // Live Camera Selfie Only
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const [cameraStream, setCameraStream] = useState(null);
  const [cameraError, setCameraError] = useState('');
  const [capturedSelfie, setCapturedSelfie] = useState(null);
  const [faceCheckStatus, setFaceCheckStatus] = useState('idle'); // 'idle' | 'checking' | 'verified'

  // Main App Navigation: 'match' | 'requests' | 'chats' | 'profile'
  const [activeTab, setActiveTab] = useState('match');
  const [toast, setToast] = useState(null);

  // Random Match State
  const [matchState, setMatchState] = useState('idle'); // 'idle' | 'searching' | 'matched'
  const [currentMatch, setCurrentMatch] = useState(null);
  const [talkTimer, setTalkTimer] = useState(60);
  const [matchIndex, setMatchIndex] = useState(0);
  const [friendRequestSent, setFriendRequestSent] = useState(false);
  const [showReportModal, setShowReportModal] = useState(false);
  const [reportReason, setReportReason] = useState('Inappropriate / NSFW content');
  const [inCallMessages, setInCallMessages] = useState([]);
  const [inCallInput, setInCallInput] = useState('');

  // Requests & Chats State
  const [requests, setRequests] = useState([]);
  const [friends, setFriends] = useState([]);
  const [activeChatId, setActiveChatId] = useState(null);
  const [messagesByFriend, setMessagesByFriend] = useState({});
  const [unreadByFriend, setUnreadByFriend] = useState({});
  const [chatInput, setChatInput] = useState('');

  // Video-Only Private Call State
  const [activeVideoCall, setActiveVideoCall] = useState(null); // friend object or null
  const [callDuration, setCallDuration] = useState(0);
  const [callMicMuted, setCallMicMuted] = useState(false);
  const [callCamOff, setCallCamOff] = useState(false);

  const totalUnreadCount = Object.values(unreadByFriend).reduce((sum, n) => sum + n, 0);

  const showToast = (message, type = 'info') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3400);
  };

  useEffect(() => {
    return () => {
      if (cameraStream) cameraStream.getTracks().forEach((t) => t.stop());
    };
  }, [cameraStream]);

  // Mandatory 60s Countdown Timer
  useEffect(() => {
    if (matchState !== 'matched' || talkTimer <= 0) return;
    const interval = setInterval(() => {
      setTalkTimer((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(interval);
  }, [matchState, talkTimer]);

  // Video Call Duration Timer
  useEffect(() => {
    if (!activeVideoCall) return;
    const t = setInterval(() => setCallDuration((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [activeVideoCall]);

  // Step 1: Google Sign-In Only
  const handleGoogleSignIn = () => {
    setUser((prev) => ({
      ...prev,
      email: 'alex.rivera@gmail.com',
      full_name: 'Alex Rivera'
    }));
    setNameInput('Alex Rivera');
    setAuthStep('dob');
  };

  // Step 2: Mandatory Age Verification & Pool Assignment
  const handleDobSubmit = (e) => {
    e.preventDefault();
    setDobError('');
    if (!dobInput) {
      setDobError('Please enter your date of birth.');
      return;
    }
    const age = calculateAge(dobInput);
    if (age === null || isNaN(age) || age > 110) {
      setDobError('Please enter a valid date of birth.');
      return;
    }
    if (age < 16) {
      setAuthStep('underage');
      return;
    }
    const pool = getAgePool(age);
    setUser((prev) => ({
      ...prev,
      date_of_birth: dobInput,
      dob_locked: true,
      age,
      age_pool: pool
    }));
    setRequests(INITIAL_REQUESTS[pool] || []);
    setAuthStep('selfie');
    startLiveCamera();
  };

  // Step 3: Live Camera Selfie Only
  const startLiveCamera = async () => {
    setCameraError('');
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error('Camera unavailable');
      }
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 640 } },
        audio: false
      });
      setCameraStream(stream);
      if (videoRef.current) videoRef.current.srcObject = stream;
    } catch {
      setCameraError(
        'Live camera access was blocked in this preview window. On a real device your front camera opens automatically—use the button below to test capture.'
      );
    }
  };

  const captureLiveSelfie = () => {
    setFaceCheckStatus('checking');
    let dataUrl = null;
    if (videoRef.current && canvasRef.current && cameraStream) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth || 480;
      canvas.height = video.videoHeight || 480;
      canvas.getContext('2d').drawImage(video, 0, 0, canvas.width, canvas.height);
      dataUrl = canvas.toDataURL('image/jpeg', 0.85);
      cameraStream.getTracks().forEach((t) => t.stop());
      setCameraStream(null);
    } else {
      const canvas = document.createElement('canvas');
      canvas.width = 400;
      canvas.height = 400;
      const ctx = canvas.getContext('2d');
      const grad = ctx.createLinearGradient(0, 0, 400, 400);
      grad.addColorStop(0, '#6366f1');
      grad.addColorStop(1, '#f43f5e');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 400, 400);
      ctx.fillStyle = 'rgba(255,255,255,0.24)';
      ctx.beginPath();
      ctx.arc(200, 155, 65, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(200, 340, 115, Math.PI, 0);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 17px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('LIVE VERIFIED SELFIE', 200, 365);
      dataUrl = canvas.toDataURL('image/jpeg', 0.9);
    }

    setTimeout(() => {
      setCapturedSelfie(dataUrl);
      setFaceCheckStatus('verified');
      setUser((prev) => ({
        ...prev,
        selfie_url: dataUrl,
        face_hash: 'fh_8b21c94d7a10'
      }));
    }, 850);
  };

  const completeProfileSetup = (e) => {
    e.preventDefault();
    setUser((prev) => ({
      ...prev,
      full_name: nameInput.trim() || 'Alex Rivera',
      bio: bioInput.trim() || 'Always up for genuine conversations.',
      interests: selectedInterests
    }));
    setAuthStep('app');
    showToast(`Welcome to FaceBond! (${user.age_pool === 'teen' ? 'Teen 16–17' : 'Adult 18+'} pool)`, 'success');
  };

  // Random Match Logic
  const startRandomMatch = () => {
    if (user.is_banned) return;
    setMatchState('searching');
    setFriendRequestSent(false);
    setInCallMessages([]);

    setTimeout(() => {
      const poolList = MOCK_CANDIDATES[user.age_pool] || MOCK_CANDIDATES.adult;
      const nextCandidate = poolList[matchIndex % poolList.length];
      setMatchIndex((i) => i + 1);
      setCurrentMatch(nextCandidate);
      setTalkTimer(60);
      setMatchState('matched');
      setInCallMessages([
        {
          id: 'sys_1',
          sender: 'system',
          text: `Connected with ${nextCandidate.full_name}. Say hi! Next/Skip unlocks after 60s.`
        }
      ]);
    }, 950);
  };

  const handleNextMatch = () => {
    if (talkTimer > 0) return;
    startRandomMatch();
  };

  const handleSendInCallMessage = (e) => {
    e.preventDefault();
    if (!inCallInput.trim() || !currentMatch) return;
    const text = inCallInput.trim();
    setInCallMessages((prev) => [...prev, { id: Date.now(), sender: 'me', text }]);
    setInCallInput('');
    setTimeout(() => {
      setInCallMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          sender: 'them',
          text: `Love that! I'm really into ${currentMatch.interests[0]} too.`
        }
      ]);
    }, 850);
  };

  const handleAddFriend = () => {
    if (!currentMatch || friendRequestSent) return;
    setFriendRequestSent(true);
    showToast(`Friend request sent to ${currentMatch.full_name}`, 'success');
    setTimeout(() => {
      setFriends((prev) => (prev.some((f) => f.id === currentMatch.id) ? prev : [...prev, currentMatch]));
      setMessagesByFriend((prev) => ({
        ...prev,
        [currentMatch.id]: prev[currentMatch.id] || [
          {
            id: `m_${Date.now()}`,
            sender_id: currentMatch.id,
            text: `Hey! Glad we matched — feel free to text or start a video call anytime!`,
            created_at: 'Just now'
          }
        ]
      }));
      setUnreadByFriend((prev) => ({ ...prev, [currentMatch.id]: (prev[currentMatch.id] || 0) + 1 }));
      showToast(`${currentMatch.full_name} accepted your request!`, 'success');
    }, 2400);
  };

  const handleReportAndEnd = () => {
    setShowReportModal(false);
    setMatchState('idle');
    setCurrentMatch(null);
    setTalkTimer(60);
    showToast(`Session ended & report submitted (${reportReason}).`, 'warning');
  };

  const triggerAiNsfwBan = () => {
    setMatchState('idle');
    setCurrentMatch(null);
    setActiveVideoCall(null);
    setUser((prev) => ({
      ...prev,
      is_banned: true,
      ban_reason: 'Real-time AI NSFW moderation flagged a policy-violating frame.'
    }));
    setAuthStep('banned');
  };

  // Requests Handlers
  const handleAcceptRequest = (req) => {
    setRequests((prev) => prev.filter((r) => r.id !== req.id));
    setFriends((prev) => (prev.some((f) => f.id === req.sender.id) ? prev : [...prev, req.sender]));
    setMessagesByFriend((prev) => ({
      ...prev,
      [req.sender.id]: prev[req.sender.id] || [
        {
          id: `w_${Date.now()}`,
          sender_id: req.sender.id,
          text: `Hey! Great talking with you earlier. Ready for a video call whenever you are!`,
          created_at: 'Just now'
        }
      ]
    }));
    setUnreadByFriend((prev) => ({ ...prev, [req.sender.id]: 1 }));
    showToast(`You and ${req.sender.full_name} are now friends!`, 'success');
  };

  const handleDeclineRequest = (reqId) => {
    setRequests((prev) => prev.filter((r) => r.id !== reqId));
    showToast('Friend request declined.', 'info');
  };

  // Private Chat & Video-Only Call Handlers
  const openFriendChat = (friendId) => {
    setActiveChatId(friendId);
    setUnreadByFriend((prev) => ({ ...prev, [friendId]: 0 }));
  };

  const handleSendPrivateMessage = (e) => {
    e.preventDefault();
    if (!chatInput.trim() || !activeChatId) return;
    if (!friends.some((f) => f.id === activeChatId)) {
      showToast('RLS Policy: Only accepted friends can message.', 'warning');
      return;
    }
    const text = chatInput.trim();
    const newMsg = {
      id: `msg_${Date.now()}`,
      sender_id: user.id,
      text,
      created_at: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    setMessagesByFriend((prev) => ({
      ...prev,
      [activeChatId]: [...(prev[activeChatId] || []), newMsg]
    }));
    setChatInput('');

    const friend = friends.find((f) => f.id === activeChatId);
    setTimeout(() => {
      setMessagesByFriend((prev) => ({
        ...prev,
        [activeChatId]: [
          ...(prev[activeChatId] || []),
          {
            id: `msg_r_${Date.now()}`,
            sender_id: activeChatId,
            text: `Sounds good! Want to hop on a quick video call? (${friend?.full_name.split(' ')[0]})`,
            created_at: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          }
        ]
      }));
    }, 950);
  };

  const startVideoOnlyCall = (friend) => {
    setCallDuration(0);
    setCallMicMuted(false);
    setCallCamOff(false);
    setActiveVideoCall(friend);
  };

  const toggleInterest = (tag) => {
    setSelectedInterests((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : prev.length < 5 ? [...prev, tag] : prev
    );
  };

  // --- BANNED SCREEN ---
  if (authStep === 'banned') {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 font-sans text-slate-900">
        <div className="w-full max-w-md bg-white border border-rose-200 rounded-3xl p-7 text-center shadow-xl">
          <div className="w-16 h-16 rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-4">
            <ShieldAlert className="w-9 h-9" />
          </div>
          <h1 className="text-2xl font-bold text-slate-900 mb-2">Account Permanently Banned</h1>
          <p className="text-sm text-slate-600 mb-5 leading-relaxed">
            {user.ban_reason || 'Your account and face record have been permanently suspended for violating FaceBond safety rules.'}
          </p>
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 text-left text-xs text-slate-600 space-y-1.5 mb-6">
            <div className="flex justify-between">
              <span>Database Flag:</span>
              <span className="text-rose-600 font-mono font-semibold">is_banned = true</span>
            </div>
            <div className="flex justify-between">
              <span>Blocked Face Hash:</span>
              <span className="text-rose-600 font-mono font-semibold">{user.face_hash || 'fh_locked'}</span>
            </div>
          </div>
          <button
            onClick={() => {
              setUser((p) => ({ ...p, is_banned: false, ban_reason: '' }));
              setAuthStep('login');
            }}
            className="w-full py-3.5 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold transition cursor-pointer"
          >
            Reset Demo Session
          </button>
        </div>
      </div>
    );
  }

  // --- UNDERAGE BLOCK (<16) ---
  if (authStep === 'underage') {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 font-sans text-slate-900">
        <div className="w-full max-w-md bg-white border border-amber-200 rounded-3xl p-7 text-center shadow-xl">
          <div className="w-16 h-16 rounded-2xl bg-amber-100 text-amber-600 flex items-center justify-center mx-auto mb-4">
            <Lock className="w-8 h-8" />
          </div>
          <h1 className="text-2xl font-bold mb-2">Minimum Age Requirement</h1>
          <p className="text-sm text-slate-600 mb-6 leading-relaxed">
            Thanks for your interest in FaceBond! To keep our community safe, you must be at least <strong>16 years old</strong> to create an account.
          </p>
          <button
            onClick={() => {
              setDobInput('');
              setAuthStep('dob');
            }}
            className="w-full py-3.5 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold transition cursor-pointer"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  // --- ONBOARDING FLOW ---
  if (authStep !== 'app') {
    const stepIndex = authStep === 'login' ? 0 : authStep === 'dob' ? 1 : authStep === 'selfie' ? 2 : 3;
    return (
      <div className="min-h-screen bg-gradient-to-b from-indigo-50/70 via-slate-50 to-rose-50/60 flex items-center justify-center p-4 font-sans text-slate-900">
        <div className="w-full max-w-md bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-8 shadow-xl shadow-slate-200/60">
          {/* Header */}
         
