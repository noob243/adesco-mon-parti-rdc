import React, { useState, useEffect, useRef } from 'react';
import { 
  Users, 
  CreditCard, 
  UserCheck, 
  Vote, 
  FileText, 
  Database, 
  Search, 
  Camera, 
  Printer, 
  Download, 
  CheckCircle, 
  XCircle, 
  ShieldCheck, 
  LogOut, 
  LogIn, 
  MapPin,
  Award,
  Check,
  Globe,
  Volume2,
  Menu,
  X,
  UserPlus,
  Home,
  BarChart2,
  FileDown,
  SwitchCamera,
  Upload
} from 'lucide-react';
import { Member, Voter, VoteProof, NewsItem, Candidate } from './types';
import { INITIAL_MEMBERS, INITIAL_VOTERS, INITIAL_NEWS, INITIAL_CANDIDATES, INITIAL_PROOFS, PROVINCES_RDC, LOGO_PATH } from './data/mockData';
import { Language, TRANSLATIONS } from './translations';

const loadFirestore = () => import('./lib/firestore');

export default function App() {
  // Language State
  const [lang, setLang] = useState<Language>(() => {
    return (localStorage.getItem('adesco_lang') as Language) || 'fr';
  });

  useEffect(() => {
    localStorage.setItem('adesco_lang', lang);
  }, [lang]);

  const t = (key: string) => {
    return TRANSLATIONS[lang]?.[key] || TRANSLATIONS['fr'][key] || key;
  };

  // Mobile Menu State
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Voice Guidance State
  const [voiceActive, setVoiceActive] = useState(false);

  const speak = (text: string) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = lang === 'en' ? 'en-US' : lang === 'sw' ? 'sw-TZ' : 'fr-FR';
      window.speechSynthesis.speak(utterance);
    }
  };

  // Navigation State
  const [activeTab, setActiveTab] = useState<'dashboard' | 'enrolment' | 'directory' | 'voters' | 'tally' | 'supabase'>('dashboard');

  // Persistent Data States (Connected to Google Firebase Firestore)
  const [members, setMembers] = useState<Member[]>(INITIAL_MEMBERS);
  const [voters, setVoters] = useState<Voter[]>(INITIAL_VOTERS);
  const [news, setNews] = useState<NewsItem[]>(INITIAL_NEWS);
  const [candidates, setCandidates] = useState<Candidate[]>(INITIAL_CANDIDATES);
  const [voteProofs, setVoteProofs] = useState<VoteProof[]>(INITIAL_PROOFS);
  const [currentVoter, setCurrentVoter] = useState<Voter | null>(() => {
    const saved = localStorage.getItem('adesco_current_voter');
    return saved ? JSON.parse(saved) : null;
  });

  const [firestoreConnected, setFirestoreConnected] = useState(false);

  useEffect(() => {
    initFirestore();
  }, []);

  const initFirestore = async () => {
    try {
      const { testConnection } = await loadFirestore();
      const connected = await testConnection();
      setFirestoreConnected(connected);
      if (connected) {
        await loadFirestoreData();
      }
    } catch (err) {
      console.error("Firestore connection error:", err);
    }
  };

  const loadFirestoreData = async () => {
    try {
      const { db, collection, getDocs, setDoc, doc } = await loadFirestore();
      const membersSnap = await getDocs(collection(db, 'members'));
      if (!membersSnap.empty) {
        setMembers(membersSnap.docs.map(d => d.data() as Member));
      } else {
        for (const m of INITIAL_MEMBERS) {
          await setDoc(doc(db, 'members', m.id), m);
        }
      }

      const votersSnap = await getDocs(collection(db, 'voters'));
      if (!votersSnap.empty) {
        setVoters(votersSnap.docs.map(d => d.data() as Voter));
      } else {
        for (const v of INITIAL_VOTERS) {
          await setDoc(doc(db, 'voters', v.id), v);
        }
      }

      const candSnap = await getDocs(collection(db, 'candidates'));
      if (!candSnap.empty) {
        setCandidates(candSnap.docs.map(d => d.data() as Candidate));
      } else {
        for (const c of INITIAL_CANDIDATES) {
          await setDoc(doc(db, 'candidates', c.id), c);
        }
      }

      const proofsSnap = await getDocs(collection(db, 'voteProofs'));
      if (!proofsSnap.empty) {
        setVoteProofs(proofsSnap.docs.map(d => d.data() as VoteProof));
      } else {
        for (const p of INITIAL_PROOFS) {
          await setDoc(doc(db, 'voteProofs', p.id), p);
        }
      }

      const newsSnap = await getDocs(collection(db, 'news'));
      if (!newsSnap.empty) {
        setNews(newsSnap.docs.map(d => d.data() as NewsItem));
      } else {
        for (const n of INITIAL_NEWS) {
          await setDoc(doc(db, 'news', n.id), n);
        }
      }
    } catch (e) {
      console.error("Error loading Firestore data:", e);
    }
  };

  useEffect(() => {
    if (currentVoter) {
      localStorage.setItem('adesco_current_voter', JSON.stringify(currentVoter));
    } else {
      localStorage.removeItem('adesco_current_voter');
    }
  }, [currentVoter]);

  // Enrolment Form State (Aligned with official ADESCO membership form)
  const [formData, setFormData] = useState({
    nom: '',
    postnom: '',
    prenom: '',
    sexe: 'M' as 'M' | 'F',
    dateNaissance: '',
    lieuNaissance: '',
    nationalite: 'Congolaise',
    adressePhysique: '',
    telephone: '',
    email: '',
    // II. Origine et ancrage géographique
    province: 'Kinshasa',
    ville: 'Kinshasa',
    territoire: '',
    secteurChefferie: '',
    circonscriptionElectorale: '',
    lieuEnrolement: '',
    zoneInfluencePolitique: '',
    // III. Formation et profil professionnel
    niveauEtudes: '',
    diplome: '',
    profession: '',
    employeurActuel: '',
    competencesExpertises: '',
    // IV. Parcours et situation politique
    ancienPartiPolitique: '',
    motivationAdhesion: '',
    dateAdhesion: new Date().toISOString().split('T')[0],
    fonctionActuelle: 'Membre actif',
    commissionsStructures: '',
    categorieMembre: 'Membre simple' as 'Membre simple' | 'Membre d\'honneur',
    // V. Expérience publique et observations
    mandatsPolitiquesPasses: '',
    fonctionsOccupees: '',
    autresEngagements: '',
    observationsRemarques: '',
    // VI. Certification et validation
    lieuFait: 'Kinshasa',
    dateFait: new Date().toISOString().split('T')[0],

    photoUrl: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=400&q=80',
  });

  const [webcamActive, setWebcamActive] = useState(false);
  const [facingMode, setFacingMode] = useState<'user' | 'environment'>('user');
  const [webcamStream, setWebcamStream] = useState<MediaStream | null>(null);
  const [proofWebcamActive, setProofWebcamActive] = useState(false);
  const [proofFacingMode, setProofFacingMode] = useState<'user' | 'environment'>('user');
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const proofVideoRef = useRef<HTMLVideoElement | null>(null);
  const cardRef = useRef<HTMLDivElement | null>(null);

  const [selectedCardMember, setSelectedCardMember] = useState<Member | null>(null);
  const [qrCodeDataUrl, setQrCodeDataUrl] = useState<string>('');
  const [proofWebcamStream, setProofWebcamStream] = useState<MediaStream | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [provinceFilter, setProvinceFilter] = useState('Tous');

  // Voter Auth State (Using Phone Number)
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [authPhone, setAuthPhone] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authNom, setAuthNom] = useState('');
  const [authProvince, setAuthProvince] = useState('Kinshasa');
  const [authIsMember, setAuthIsMember] = useState(false);
  const [authMemberId, setAuthMemberId] = useState('');

  const [proofBureau, setProofBureau] = useState('');
  const [proofCandidat, setProofCandidat] = useState(candidates[0]?.nom || '');
  const [proofComment, setProofComment] = useState('');
  const [proofImage, setProofImage] = useState('https://images.unsplash.com/photo-1540910419892-4a36d2c3266c?auto=format&fit=crop&w=600&q=80');

  useEffect(() => {
    if (selectedCardMember) {
      import('qrcode').then(({ default: QRCode }) => QRCode.toDataURL(JSON.stringify({
        id: selectedCardMember.id,
        nom: `${selectedCardMember.nom} ${selectedCardMember.postnom} ${selectedCardMember.prenom}`,
        parti: 'ADESCO (Alliance des Démocrates Socialistes Congolais)',
        province: selectedCardMember.province,
        date: selectedCardMember.dateEnrollement
      }), { width: 150, margin: 1 }))
        .then(url => setQrCodeDataUrl(url))
        .catch(err => console.error(err));
    }
  }, [selectedCardMember]);

  useEffect(() => {
    if (!webcamActive || !webcamStream || !videoRef.current) return;
    const video = videoRef.current;
    video.srcObject = webcamStream;
    void video.play().catch(err => console.error("Erreur lecture caméra:", err));
    return () => {
      if (video.srcObject === webcamStream) video.srcObject = null;
    };
  }, [webcamActive, webcamStream]);

  useEffect(() => {
    if (!proofWebcamActive || !proofWebcamStream || !proofVideoRef.current) return;
    const video = proofVideoRef.current;
    video.srcObject = proofWebcamStream;
    void video.play().catch(err => console.error("Erreur lecture caméra preuve:", err));
    return () => {
      if (video.srcObject === proofWebcamStream) video.srcObject = null;
    };
  }, [proofWebcamActive, proofWebcamStream]);

  // Camera start supporting PC webcam and Phone cameras (front/back)
  const startCamera = async (mode: 'user' | 'environment' = 'user') => {
    setFacingMode(mode);
    webcamStream?.getTracks().forEach(track => track.stop());
    setWebcamStream(null);
    try {
      let stream: MediaStream;
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: mode,
            width: { ideal: 1280 },
            height: { ideal: 720 }
          }
        });
      } catch (err) {
        console.error("Erreur caméra:", err);
        stream = await navigator.mediaDevices.getUserMedia({ video: true });
      }
      setWebcamStream(stream);
      setWebcamActive(true);
    } catch (err) {
      console.error("Impossible d'accéder à la caméra:", err);
      alert("Impossible d'accéder à la caméra de votre ordinateur ou de votre téléphone. Veuillez vérifier les autorisations ou utiliser l'importation de fichier photo.");
      setWebcamActive(false);
    }
  };

  const switchCamera = () => {
    const newMode = facingMode === 'user' ? 'environment' : 'user';
    startCamera(newMode);
  };

  const capturePhoto = () => {
    const video = videoRef.current;
    if (!video || video.videoWidth === 0 || video.videoHeight === 0) {
      alert("La caméra n'est pas encore prête. Veuillez patienter un instant.");
      return;
    }
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
      setFormData(prev => ({ ...prev, photoUrl: dataUrl }));
      stopCamera();
    }
  };

  const stopCamera = () => {
    webcamStream?.getTracks().forEach(track => track.stop());
    setWebcamStream(null);
    setWebcamActive(false);
  };

  // Handle direct file upload from phone gallery or computer
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (uploadEvent) => {
        const result = (uploadEvent.target as FileReader)?.result;
        if (result) {
          setFormData(prev => ({ ...prev, photoUrl: result as string }));
        }
      };
      reader.readAsDataURL(file);
    }
  };

  // Proof Camera State & Handlers
  const startProofCamera = async (mode: 'user' | 'environment' = 'user') => {
    setProofFacingMode(mode);
    proofWebcamStream?.getTracks().forEach(track => track.stop());
    setProofWebcamStream(null);
    try {
      let stream: MediaStream;
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: mode,
            width: { ideal: 1280 },
            height: { ideal: 720 }
          }
        });
      } catch (err) {
        console.error("Erreur caméra preuve:", err);
        stream = await navigator.mediaDevices.getUserMedia({ video: true });
      }
      setProofWebcamStream(stream);
      setProofWebcamActive(true);
    } catch (err) {
      console.error("Impossible d'accéder à la caméra preuve:", err);
      alert("Impossible d'accéder à la caméra. Veuillez vérifier les autorisations ou importer un fichier.");
      setProofWebcamActive(false);
    }
  };

  const switchProofCamera = () => {
    const newMode = proofFacingMode === 'user' ? 'environment' : 'user';
    startProofCamera(newMode);
  };

  const captureProofPhoto = () => {
    const video = proofVideoRef.current;
    if (!video || video.videoWidth === 0 || video.videoHeight === 0) {
      alert("La caméra n'est pas encore prête. Veuillez patienter un instant.");
      return;
    }
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
      setProofImage(dataUrl);
      stopProofCamera();
    }
  };

  const stopProofCamera = () => {
    proofWebcamStream?.getTracks().forEach(track => track.stop());
    setProofWebcamStream(null);
    setProofWebcamActive(false);
  };

  const handleProofFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (uploadEvent) => {
        const result = (uploadEvent.target as FileReader)?.result;
        if (result) {
          setProofImage(result as string);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleEnrolmentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.nom || !formData.prenom || !formData.telephone) {
      alert("Veuillez remplir au moins le nom, le prénom et le téléphone.");
      return;
    }

    const provCode = formData.province.substring(0, 3).toUpperCase();
    const randomSeq = String(Math.floor(1000 + Math.random() * 9000));
    const newId = `ADESCO-${provCode}-2026-${randomSeq}`;

    const newMember: Member = {
      id: newId,
      ...formData,
      dateEnrollement: new Date().toISOString().split('T')[0],
      statut: 'Actif',
      cotisationAJour: true
    };

    try {
      const { db, doc, setDoc } = await loadFirestore();
      await setDoc(doc(db, 'members', newMember.id), newMember);
      setMembers(prev => [newMember, ...prev.filter(m => m.id !== newMember.id)]);
      alert(`Enrôlement réussi (Google Firebase Firestore) ! Numéro de carte : ${newId}`);
      setSelectedCardMember(newMember);
    } catch (err) {
      console.error(err);
      setMembers(prev => [newMember, ...prev]);
      alert(`Enrôlement réussi ! Numéro de carte : ${newId}`);
      setSelectedCardMember(newMember);
    }

    setFormData({
      nom: '',
      postnom: '',
      prenom: '',
      sexe: 'M',
      dateNaissance: '',
      lieuNaissance: '',
      nationalite: 'Congolaise',
      adressePhysique: '',
      telephone: '',
      email: '',
      province: 'Kinshasa',
      ville: 'Kinshasa',
      territoire: '',
      secteurChefferie: '',
      circonscriptionElectorale: '',
      lieuEnrolement: '',
      zoneInfluencePolitique: '',
      niveauEtudes: '',
      diplome: '',
      profession: '',
      employeurActuel: '',
      competencesExpertises: '',
      ancienPartiPolitique: '',
      motivationAdhesion: '',
      dateAdhesion: new Date().toISOString().split('T')[0],
      fonctionActuelle: 'Membre actif',
      commissionsStructures: '',
      categorieMembre: 'Membre simple',
      mandatsPolitiquesPasses: '',
      fonctionsOccupees: '',
      autresEngagements: '',
      observationsRemarques: '',
      lieuFait: 'Kinshasa',
      dateFait: new Date().toISOString().split('T')[0],
      photoUrl: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=400&q=80',
    });
  };

  const downloadCardAsImage = async () => {
    if (cardRef.current) {
      try {
        const { default: html2canvas } = await import('html2canvas');
        const canvas = await html2canvas(cardRef.current, { scale: 3, useCORS: true });
        const link = document.createElement('a');
        link.download = `Carte_ADESCO_${selectedCardMember?.id || 'membre'}.png`;
        link.href = canvas.toDataURL('image/png');
        link.click();
      } catch (err) {
        console.error("Erreur:", err);
      }
    }
  };

  const printCard = () => {
    const cleanup = () => document.body.classList.remove('printing-card');
    document.body.classList.add('printing-card');
    window.addEventListener('afterprint', cleanup, { once: true });
    window.print();
  };

  const exportDirectoryPDF = () => {
    window.print();
  };

  const handleVoterLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/voters/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ telephone: authPhone.trim(), pin: authPassword })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setCurrentVoter(data.voter);
        alert(`Bienvenue, ${data.voter.nomComplet} !`);
      } else {
        const found = voters.find(v => v.telephone.trim() === authPhone.trim() && v.password === authPassword);
        if (found) {
          setCurrentVoter(found);
          alert(`Bienvenue, ${found.nomComplet} !`);
        } else {
          alert(data.error || "Numéro de téléphone ou mot de passe incorrect.");
        }
      }
    } catch (err) {
      const found = voters.find(v => v.telephone.trim() === authPhone.trim() && v.password === authPassword);
      if (found) {
        setCurrentVoter(found);
        alert(`Bienvenue, ${found.nomComplet} !`);
      } else {
        alert("Numéro de téléphone ou mot de passe incorrect.");
      }
    }
  };

  const handleVoterRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!authNom || !authPhone || !authPassword) {
      alert("Veuillez remplir les champs obligatoires (Nom, Téléphone, Mot de passe).");
      return;
    }

    const newVoter: Voter = {
      id: `VOT-${String(Math.floor(100 + Math.random() * 900))}`,
      nomComplet: authNom,
      email: `${authPhone.replace(/\s+/g, '')}@adesco.cd`,
      password: authPassword,
      telephone: authPhone,
      province: authProvince,
      isMember: authIsMember,
      memberId: authIsMember ? authMemberId : undefined,
      dateInscription: new Date().toISOString().split('T')[0],
    };

    try {
      const { db, doc, setDoc } = await loadFirestore();
      await setDoc(doc(db, 'voters', newVoter.id), newVoter);
      setVoters(prev => [newVoter, ...prev.filter(v => v.id !== newVoter.id)]);
      setCurrentVoter(newVoter);
      alert("Compte électeur créé avec succès (Google Firestore) !");
    } catch (err) {
      setVoters(prev => [newVoter, ...prev]);
      setCurrentVoter(newVoter);
      alert("Compte électeur créé avec succès !");
    }
  };

  const handleProofSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentVoter) return;
    if (!proofBureau) {
      alert("Veuillez indiquer le bureau de vote.");
      return;
    }

    const newProof: VoteProof = {
      id: `PRF-${String(Math.floor(100 + Math.random() * 900))}`,
      voterId: currentVoter.id,
      voterNom: currentVoter.nomComplet,
      bureauVote: proofBureau,
      candidatVote: proofCandidat,
      preuveImageUrl: proofImage,
      commentaire: proofComment,
      dateSoumission: new Date().toLocaleString(),
      statut: 'En attente',
    };

    try {
      const { db, doc, setDoc } = await loadFirestore();
      await setDoc(doc(db, 'voteProofs', newProof.id), newProof);
      setVoteProofs(prev => [newProof, ...prev.filter(p => p.id !== newProof.id)]);
      alert("Preuve de vote transmise avec succès (Google Firestore) !");
    } catch (err) {
      setVoteProofs(prev => [newProof, ...prev]);
      alert("Preuve de vote transmise avec succès !");
    }

    setProofBureau('');
    setProofComment('');
  };

  const updateProofStatus = async (proofId: string, newStatus: 'Validé' | 'Rejeté') => {
    const targetProof = voteProofs.find(p => p.id === proofId);
    if (!targetProof) return;

    let updatedCandidates = [...candidates];
    if (targetProof.statut !== 'Validé' && newStatus === 'Validé') {
      updatedCandidates = updatedCandidates.map(c => c.nom === targetProof.candidatVote ? { ...c, voixRecues: c.voixRecues + 1 } : c);
    }
    if (targetProof.statut === 'Validé' && newStatus === 'Rejeté') {
      updatedCandidates = updatedCandidates.map(c => c.nom === targetProof.candidatVote ? { ...c, voixRecues: Math.max(0, c.voixRecues - 1) } : c);
    }

    setCandidates(updatedCandidates);
    setVoteProofs(prev => prev.map(p => p.id === proofId ? { ...p, statut: newStatus } : p));

    try {
      const { db, doc, updateDoc } = await loadFirestore();
      await updateDoc(doc(db, 'voteProofs', proofId), { statut: newStatus });
      const cand = updatedCandidates.find(c => c.nom === targetProof.candidatVote);
      if (cand) {
        await updateDoc(doc(db, 'candidates', cand.id), { voixRecues: cand.voixRecues });
      }
    } catch (err) {
      console.error("Error updating proof status in Firestore:", err);
    }
  };

  const filteredMembers = members.filter(m => {
    const matchQuery = `${m.nom} ${m.postnom} ${m.prenom} ${m.id} ${m.section}`.toLowerCase().includes(searchQuery.toLowerCase());
    const matchProv = provinceFilter === 'Tous' || m.province === provinceFilter;
    return matchQuery && matchProv;
  });

  const totalMembers = members.length;
  const activeMembers = members.filter(m => m.statut === 'Actif').length;
  const totalVoters = voters.length;
  const totalProofs = voteProofs.length;
  const validatedVotes = voteProofs.filter(p => p.statut === 'Validé').length;
  const totalCandidateVoices = candidates.reduce((sum, c) => sum + (Number(c.voixRecues) || 0), 0);

  return (
    <div className="min-h-screen bg-[#f4f6f9] text-slate-900 flex font-sans">
      
      {/* LEFT SIDEBAR NAVIGATION */}
      <aside className={`fixed inset-y-0 left-0 z-50 w-64 bg-slate-900 text-slate-300 flex flex-col transition-transform duration-300 md:translate-x-0 ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="p-6 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-yellow-400 p-1 flex items-center justify-center shadow border border-yellow-500">
              <img src={LOGO_PATH} alt="Logo ADESCO" className="w-full h-full object-cover rounded-lg" referrerPolicy="no-referrer" />
            </div>
            <div>
              <span className="text-base font-black tracking-tight text-white block">ADESCO RDC</span>
              <span className="text-[9px] text-slate-400 font-bold block leading-tight">Alliance des Démocrates Socialistes</span>
            </div>
          </div>
          <button onClick={() => setMobileMenuOpen(false)} className="md:hidden text-slate-400 hover:text-white">
            <X size={20} />
          </button>
        </div>

        <div className="flex-1 py-6 px-4 space-y-2 overflow-y-auto">
          <button 
            onClick={() => { setActiveTab('dashboard'); setMobileMenuOpen(false); if(voiceActive) speak(t('home')); }}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-bold transition-all ${activeTab === 'dashboard' ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/30' : 'hover:bg-slate-800 text-slate-300'}`}
          >
            <Home size={18} /> {t('home')}
          </button>
          <button 
            onClick={() => { setActiveTab('enrolment'); setMobileMenuOpen(false); if(voiceActive) speak(t('enrolment')); }}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-bold transition-all ${activeTab === 'enrolment' ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/30' : 'hover:bg-slate-800 text-slate-300'}`}
          >
            <CreditCard size={18} /> {t('enrolment')}
          </button>
          <button 
            onClick={() => { setActiveTab('directory'); setMobileMenuOpen(false); if(voiceActive) speak(t('directory')); }}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-bold transition-all ${activeTab === 'directory' ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/30' : 'hover:bg-slate-800 text-slate-300'}`}
          >
            <Users size={18} /> {t('directory')}
          </button>
          <button 
            onClick={() => { setActiveTab('voters'); setMobileMenuOpen(false); if(voiceActive) speak(t('voters')); }}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-bold transition-all ${activeTab === 'voters' ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/30' : 'hover:bg-slate-800 text-slate-300'}`}
          >
            <Vote size={18} /> {t('voters')}
          </button>
          <button 
            onClick={() => { setActiveTab('tally'); setMobileMenuOpen(false); if(voiceActive) speak(t('tally')); }}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-bold transition-all ${activeTab === 'tally' ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/30' : 'hover:bg-slate-800 text-slate-300'}`}
          >
            <BarChart2 size={18} /> {t('tally')}
          </button>

        </div>

        <div className="p-4 border-t border-slate-800 text-xs text-slate-500 text-center">
          <span>ADESCO RDC v2.6 • Dashboard</span>
        </div>
      </aside>

      {/* MAIN CONTENT WRAPPER */}
      <div className="flex-1 flex flex-col md:pl-64 min-w-0">
        
        {/* TOP HEADER BAR */}
        <header className="bg-white border-b border-slate-200 sticky top-0 z-40 px-6 py-4 flex items-center justify-between gap-4 shadow-xs">
          <div className="flex items-center gap-3">
            <button 
              onClick={() => setMobileMenuOpen(true)}
              className="md:hidden p-2 rounded-xl bg-slate-100 text-slate-800 border border-slate-200"
            >
              <Menu size={20} />
            </button>
            <h1 className="text-lg font-extrabold text-slate-900 tracking-tight">
              {activeTab === 'dashboard' && t('home')}
              {activeTab === 'enrolment' && t('enrolment')}
              {activeTab === 'directory' && t('directory')}
              {activeTab === 'voters' && t('voters')}
              {activeTab === 'tally' && t('tally')}

            </h1>
          </div>

          <div className="flex items-center gap-3">
            {/* Language Selector */}
            <div className="flex items-center gap-1.5 bg-slate-100 border border-slate-200 rounded-xl px-3 py-1.5 shadow-inner">
              <Globe size={16} className="text-blue-600 shrink-0" />
              <select 
                value={lang} 
                onChange={(e) => {
                  const newLang = e.target.value as Language;
                  setLang(newLang);
                  if (voiceActive) speak(newLang === 'en' ? 'Language changed to English' : 'Langue changée en Français');
                }}
                className="bg-transparent text-xs font-bold text-slate-800 focus:outline-none cursor-pointer"
              >
                <option value="fr">🇫🇷 Français</option>
                <option value="en">🇬🇧 English</option>
                <option value="ln">🇨🇩 Lingala</option>
                <option value="kg">🇨🇩 Kikongo</option>
                <option value="lua">🇨🇩 Tshiluba</option>
                <option value="sw">🇹🇿/🇨🇩 Swahili</option>
              </select>
            </div>

            {/* Voice Guidance Toggle */}
            <button 
              onClick={() => {
                const nextState = !voiceActive;
                setVoiceActive(nextState);
                if (nextState) {
                  speak(lang === 'en' ? 'Voice guidance activated.' : 'Guide vocal activé.');
                } else {
                  if ('speechSynthesis' in window) window.speechSynthesis.cancel();
                }
              }}
              className={`hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all border ${
                voiceActive ? 'bg-emerald-600 text-white border-emerald-700 shadow animate-pulse' : 'bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-200'
              }`}
            >
              <Volume2 size={16} />
              <span>{voiceActive ? t('voiceGuideActive') : t('voiceGuideBtn')}</span>
            </button>

            {/* User Login state */}
            {currentVoter ? (
              <div className="flex items-center gap-2 bg-slate-100 px-3 py-1.5 rounded-xl border border-slate-200 text-xs">
                <span className="font-bold text-blue-700">{currentVoter.nomComplet} ({currentVoter.telephone})</span>
                <button onClick={() => setCurrentVoter(null)} className="text-red-600 hover:underline"><LogOut size={16} /></button>
              </div>
            ) : (
              <button 
                onClick={() => setActiveTab('voters')}
                className="px-4 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow transition-all flex items-center gap-1.5"
              >
                <LogIn size={14} /> {t('loginTab')}
              </button>
            )}
          </div>
        </header>

        {/* MAIN VIEWPORT */}
        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-8 py-8 space-y-8">

          {/* ================= TAB 1: DASHBOARD ================= */}
          {activeTab === 'dashboard' && (
            <div className="space-y-8">
              <div className="bg-gradient-to-r from-blue-700 via-blue-800 to-indigo-900 text-white p-8 rounded-3xl shadow-xl flex flex-col md:flex-row items-center justify-between gap-8 relative overflow-hidden">
                <div className="space-y-3 max-w-2xl relative z-10">
                  <span className="inline-block px-3.5 py-1 bg-yellow-400 text-slate-950 font-black rounded-full text-xs shadow">
                    🇨🇩 Alliance des Démocrates Socialistes Congolais
                  </span>
                  <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
                    {t('welcomeTitle')}
                  </h1>
                  <p className="text-sm text-blue-100 leading-relaxed">
                    {t('welcomeDesc')}
                  </p>
                  <div className="flex flex-wrap gap-3 pt-2">
                    <button 
                      onClick={() => setActiveTab('enrolment')}
                      className="px-5 py-3.5 bg-yellow-400 hover:bg-yellow-300 text-slate-950 font-extrabold rounded-2xl shadow-lg transition-all flex items-center gap-2 text-sm"
                    >
                      <UserPlus size={18} /> {t('newMemberBtn')}
                    </button>
                    <button 
                      onClick={() => setActiveTab('voters')}
                      className="px-5 py-3.5 bg-white/10 hover:bg-white/20 text-white border border-white/30 font-bold rounded-2xl transition-all flex items-center gap-2 text-sm"
                    >
                      <Vote size={18} /> {t('voterSpaceBtn')}
                    </button>
                  </div>
                </div>

                <div className="shrink-0 relative z-10 bg-white p-3.5 rounded-3xl shadow-2xl border-4 border-yellow-400 w-36 h-36 flex items-center justify-center">
                  <img src={LOGO_PATH} alt="Logo ADESCO" className="w-full h-full object-cover rounded-2xl" referrerPolicy="no-referrer" />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-xs hover:shadow-md transition-all">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs uppercase tracking-wider text-slate-500 font-bold">{t('membersEnrolled')}</span>
                    <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-full">+12% cette sem.</span>
                  </div>
                  <div className="flex items-baseline gap-2">
                    <span className="text-3xl font-black text-slate-900 font-mono tabular-nums">{totalMembers}</span>
                    <span className="text-xs text-slate-500">({activeMembers} actifs)</span>
                  </div>
                  <div className="w-full bg-slate-100 h-2 rounded-full mt-4 overflow-hidden">
                    <div className="bg-blue-600 h-full rounded-full" style={{ width: '85%' }}></div>
                  </div>
                </div>

                <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-xs hover:shadow-md transition-all">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs uppercase tracking-wider text-slate-500 font-bold">{t('votersRegistered')}</span>
                    <span className="text-xs font-bold text-blue-600 bg-blue-50 px-2.5 py-1 rounded-full">Actif</span>
                  </div>
                  <div className="flex items-baseline gap-2">
                    <span className="text-3xl font-black text-slate-900 font-mono tabular-nums">{totalVoters}</span>
                    <span className="text-xs text-slate-500">électeurs</span>
                  </div>
                  <div className="w-full bg-slate-100 h-2 rounded-full mt-4 overflow-hidden">
                    <div className="bg-yellow-500 h-full rounded-full" style={{ width: '70%' }}></div>
                  </div>
                </div>

                <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-xs hover:shadow-md transition-all">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs uppercase tracking-wider text-slate-500 font-bold">{t('voteProofs')}</span>
                    <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-full">{validatedVotes} validées</span>
                  </div>
                  <div className="flex items-baseline gap-2">
                    <span className="text-3xl font-black text-slate-900 font-mono tabular-nums">{totalProofs}</span>
                    <span className="text-xs text-slate-500">soumissions</span>
                  </div>
                  <div className="w-full bg-slate-100 h-2 rounded-full mt-4 overflow-hidden">
                    <div className="bg-emerald-500 h-full rounded-full" style={{ width: '92%' }}></div>
                  </div>
                </div>

                <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-xs hover:shadow-md transition-all">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs uppercase tracking-wider text-slate-500 font-bold">{t('countedVoices')}</span>
                    <span className="text-xs font-bold text-blue-600 bg-blue-50 px-2.5 py-1 rounded-full">Temps réel</span>
                  </div>
                  <div className="flex items-baseline gap-2">
                    <span className="text-3xl font-black text-slate-900 font-mono tabular-nums">{totalCandidateVoices}</span>
                    <span className="text-xs text-slate-500">suffrages</span>
                  </div>
                  <div className="w-full bg-slate-100 h-2 rounded-full mt-4 overflow-hidden">
                    <div className="bg-indigo-600 h-full rounded-full" style={{ width: '88%' }}></div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-xs">
                  <h2 className="text-lg font-extrabold text-slate-900 mb-6 flex items-center gap-2">
                    <Award className="text-blue-600" size={20} /> {t('newsTitle')}
                  </h2>
                  <div className="space-y-4">
                    {news.map(item => (
                      <div key={item.id} className="border border-slate-100 rounded-2xl p-4 flex flex-col sm:flex-row gap-4 items-start bg-slate-50 hover:bg-white transition-all">
                        {item.imageUrl && (
                          <img src={item.imageUrl} alt={item.titre} className="w-full sm:w-32 h-24 object-cover rounded-xl border border-slate-200 shrink-0" referrerPolicy="no-referrer" />
                        )}
                        <div>
                          <div className="flex items-center gap-2 text-xs text-blue-600 font-bold mb-1">
                            <span>{item.categorie}</span>
                            <span>•</span>
                            <span>{item.date}</span>
                          </div>
                          <h3 className="font-extrabold text-slate-900 text-sm mb-1">{item.titre}</h3>
                          <p className="text-xs text-slate-600 leading-relaxed">{item.contenu}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="space-y-6">
                  <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-xs">
                    <h3 className="text-base font-extrabold text-slate-900 mb-4 flex items-center gap-2">
                      <MapPin className="text-red-600" size={18} /> {t('provincesTitle')}
                    </h3>
                    <div className="space-y-3 text-xs">
                      <div className="flex justify-between p-3 bg-slate-50 rounded-xl font-bold">
                        <span>Kinshasa</span>
                        <span className="text-blue-600 font-mono">65%</span>
                      </div>
                      <div className="flex justify-between p-3 bg-slate-50 rounded-xl font-bold">
                        <span>Haut-Katanga</span>
                        <span className="text-blue-600 font-mono">18%</span>
                      </div>
                      <div className="flex justify-between p-3 bg-slate-50 rounded-xl font-bold">
                        <span>Kasaï-Central</span>
                        <span className="text-blue-600 font-mono">12%</span>
                      </div>
                    </div>
                  </div>

                  <div className="bg-slate-900 text-white rounded-3xl p-6 shadow-xs">
                    <ShieldCheck className="text-yellow-400 mb-3" size={28} />
                    <h4 className="font-bold text-sm mb-1">{t('securityTitle')}</h4>
                    <p className="text-xs text-slate-300 mb-4 leading-relaxed">
                      {t('securityDesc')}
                    </p>
                    <button 
                      onClick={() => setActiveTab('enrolment')}
                      className="w-full py-3 bg-yellow-400 hover:bg-yellow-300 text-slate-950 font-extrabold text-xs rounded-xl shadow transition-all"
                    >
                      {t('newMemberBtn')}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ================= TAB 2: ENROLMENT (PHONE & PC CAMERA SUPPORTED) ================= */}
          {activeTab === 'enrolment' && (
            <div className="space-y-8">
              <div className="border-b border-slate-200 pb-4">
                <h1 className="text-2xl font-extrabold text-slate-900">{t('enrolTitle')}</h1>
                <p className="text-xs text-slate-600 mt-1">{t('enrolDesc')}</p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <form onSubmit={handleEnrolmentSubmit} className="lg:col-span-2 bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-xs space-y-8">
                  <div className="text-center pb-4 border-b border-slate-200">
                    <span className="text-[10px] font-black uppercase text-blue-700 tracking-wider block">Alliance des Démocrates Socialistes Congolais</span>
                    <h2 className="text-lg font-black text-slate-900 mt-1">SECRÉTARIAT GÉNÉRAL — FICHE D'ADHÉSION, D'IDENTIFICATION ET PROFIL DU MEMBRE</h2>
                  </div>

                  {/* SECTION I */}
                  <div className="space-y-4">
                    <h3 className="text-sm font-bold text-blue-700 border-b border-slate-100 pb-2 flex items-center gap-2">
                      <span className="w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center text-xs">I</span>
                      INFORMATIONS PERSONNELLES ET COORDONNÉES
                    </h3>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">Nom *</label>
                        <input type="text" required value={formData.nom} onChange={e => setFormData({...formData, nom: e.target.value})} placeholder="Ex: Kabeya" className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-blue-600 font-medium" />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">Post nom</label>
                        <input type="text" value={formData.postnom} onChange={e => setFormData({...formData, postnom: e.target.value})} placeholder="Ex: Mutombo" className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-blue-600 font-medium" />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">Prénom *</label>
                        <input type="text" required value={formData.prenom} onChange={e => setFormData({...formData, prenom: e.target.value})} placeholder="Ex: Alain" className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-blue-600 font-medium" />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">Sexe</label>
                        <select value={formData.sexe} onChange={e => setFormData({...formData, sexe: e.target.value as 'M' | 'F'})} className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-blue-600 font-medium">
                          <option value="M">Masculin</option>
                          <option value="F">Féminin</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">Date de Naissance</label>
                        <input type="date" value={formData.dateNaissance} onChange={e => setFormData({...formData, dateNaissance: e.target.value})} className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-blue-600 font-medium" />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">Lieu de Naissance</label>
                        <input type="text" value={formData.lieuNaissance} onChange={e => setFormData({...formData, lieuNaissance: e.target.value})} placeholder="Ex: Kinshasa" className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-blue-600 font-medium" />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">Nationalité</label>
                        <input type="text" value={formData.nationalite} onChange={e => setFormData({...formData, nationalite: e.target.value})} placeholder="Ex: Congolaise" className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-blue-600 font-medium" />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">Adresse physique</label>
                        <input type="text" value={formData.adressePhysique} onChange={e => setFormData({...formData, adressePhysique: e.target.value})} placeholder="Ex: Av. de la Paix #12, Gombe" className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-blue-600 font-medium" />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">Tél / WhatsApp *</label>
                        <input type="text" required value={formData.telephone} onChange={e => setFormData({...formData, telephone: e.target.value})} placeholder="+243 810 000 000" className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-blue-600 font-medium" />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">E-mail</label>
                        <input type="email" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} placeholder="membre@adesco.cd" className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-blue-600 font-medium" />
                      </div>
                    </div>

                    {/* Photo Capture */}
                    <div className="space-y-3 pt-2">
                      <label className="block text-xs font-bold text-slate-700">Photo d'Identité (Caméra PC / Téléphone ou Importer)</label>
                      <div className="flex flex-wrap items-center gap-4">
                        <img src={formData.photoUrl} alt="Aperçu" className="w-20 h-20 rounded-2xl object-cover border-2 border-blue-600 shadow" referrerPolicy="no-referrer" />
                        <div className="flex flex-wrap items-center gap-2">
                          <button type="button" onClick={() => startCamera('user')} className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow transition-all flex items-center gap-2">
                            <Camera size={16} /> Caméra / Selfie
                          </button>
                          <label className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow transition-all flex items-center gap-2 cursor-pointer">
                            <Upload size={16} /> Importer une Photo
                            <input type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
                          </label>
                        </div>
                      </div>

                      {webcamActive && (
                        <div className="p-4 bg-slate-900 border border-blue-500 rounded-2xl space-y-3 mt-4">
                          <div className="relative w-full max-w-sm mx-auto overflow-hidden rounded-xl bg-black aspect-video">
                            <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover" />
                          </div>
                          <div className="flex flex-wrap justify-center gap-3">
                            <button type="button" onClick={capturePhoto} className="px-4 py-2 bg-emerald-600 text-white font-bold text-xs rounded-xl flex items-center gap-1">
                              <Camera size={14} /> Prendre la photo
                            </button>
                            <button type="button" onClick={switchCamera} className="px-4 py-2 bg-blue-600 text-white font-bold text-xs rounded-xl flex items-center gap-1">
                              <SwitchCamera size={14} /> Changer de Caméra
                            </button>
                            <button type="button" onClick={stopCamera} className="px-4 py-2 bg-red-600 text-white font-bold text-xs rounded-xl">
                              Fermer
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* SECTION II */}
                  <div className="space-y-4 pt-4 border-t border-slate-100">
                    <h3 className="text-sm font-bold text-blue-700 border-b border-slate-100 pb-2 flex items-center gap-2">
                      <span className="w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center text-xs">II</span>
                      ORIGINE ET ANCRAGE GÉOGRAPHIQUE
                    </h3>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">Province</label>
                        <select value={formData.province} onChange={e => setFormData({...formData, province: e.target.value})} className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-blue-600 font-medium">
                          {PROVINCES_RDC.map(prov => <option key={prov} value={prov}>{prov}</option>)}
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">Ville</label>
                        <input type="text" value={formData.ville} onChange={e => setFormData({...formData, ville: e.target.value})} placeholder="Ex: Kinshasa" className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-blue-600 font-medium" />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">Territoire</label>
                        <input type="text" value={formData.territoire} onChange={e => setFormData({...formData, territoire: e.target.value})} placeholder="Ex: Lukunga" className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-blue-600 font-medium" />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">Secteur / Chéfferie</label>
                        <input type="text" value={formData.secteurChefferie} onChange={e => setFormData({...formData, secteurChefferie: e.target.value})} placeholder="Ex: Secteur Nord" className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-blue-600 font-medium" />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">Circonscription électorale</label>
                        <input type="text" value={formData.circonscriptionElectorale} onChange={e => setFormData({...formData, circonscriptionElectorale: e.target.value})} placeholder="Ex: Funa / Mont-Amba" className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-blue-600 font-medium" />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">Lieu d'enrôlement</label>
                        <input type="text" value={formData.lieuEnrolement} onChange={e => setFormData({...formData, lieuEnrolement: e.target.value})} placeholder="Ex: EP Bosangani" className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-blue-600 font-medium" />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">Zone d'influence politique</label>
                        <input type="text" value={formData.zoneInfluencePolitique} onChange={e => setFormData({...formData, zoneInfluencePolitique: e.target.value})} placeholder="Ex: Quartier Masina" className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-blue-600 font-medium" />
                      </div>
                    </div>
                  </div>

                  {/* SECTION III */}
                  <div className="space-y-4 pt-4 border-t border-slate-100">
                    <h3 className="text-sm font-bold text-blue-700 border-b border-slate-100 pb-2 flex items-center gap-2">
                      <span className="w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center text-xs">III</span>
                      FORMATION ET PROFIL PROFESSIONNEL
                    </h3>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">Niveau d'études</label>
                        <input type="text" value={formData.niveauEtudes} onChange={e => setFormData({...formData, niveauEtudes: e.target.value})} placeholder="Ex: Universitaire / Gradué" className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-blue-600 font-medium" />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">Diplôme</label>
                        <input type="text" value={formData.diplome} onChange={e => setFormData({...formData, diplome: e.target.value})} placeholder="Ex: Licence en Droit" className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-blue-600 font-medium" />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">Profession</label>
                        <input type="text" value={formData.profession} onChange={e => setFormData({...formData, profession: e.target.value})} placeholder="Ex: Avocat / Enseignant" className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-blue-600 font-medium" />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">Employeur actuel</label>
                        <input type="text" value={formData.employeurActuel} onChange={e => setFormData({...formData, employeurActuel: e.target.value})} placeholder="Ex: Cabinet Privé / Indépendant" className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-blue-600 font-medium" />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">Compétences et expertises</label>
                        <input type="text" value={formData.competencesExpertises} onChange={e => setFormData({...formData, competencesExpertises: e.target.value})} placeholder="Ex: Gestion de projet, Communication" className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-blue-600 font-medium" />
                      </div>
                    </div>
                  </div>

                  {/* SECTION IV */}
                  <div className="space-y-4 pt-4 border-t border-slate-100">
                    <h3 className="text-sm font-bold text-blue-700 border-b border-slate-100 pb-2 flex items-center gap-2">
                      <span className="w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center text-xs">IV</span>
                      PARCOURS ET SITUATION POLITIQUE AU SEIN DE L'ADESCO
                    </h3>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">Ancien parti politique ?</label>
                        <input type="text" value={formData.ancienPartiPolitique} onChange={e => setFormData({...formData, ancienPartiPolitique: e.target.value})} placeholder="Ex: Aucun ou nom du parti" className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-blue-600 font-medium" />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">Date d'adhésion</label>
                        <input type="date" value={formData.dateAdhesion} onChange={e => setFormData({...formData, dateAdhesion: e.target.value})} className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-blue-600 font-medium" />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Motivation d'adhésion</label>
                      <textarea rows={2} value={formData.motivationAdhesion} onChange={e => setFormData({...formData, motivationAdhesion: e.target.value})} placeholder="Pourquoi rejoignez-vous l'ADESCO ?" className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-blue-600 font-medium" />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">Fonction actuelle</label>
                        <input type="text" value={formData.fonctionActuelle} onChange={e => setFormData({...formData, fonctionActuelle: e.target.value})} placeholder="Ex: Membre actif" className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-blue-600 font-medium" />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">Commissions ou structures occupées</label>
                        <input type="text" value={formData.commissionsStructures} onChange={e => setFormData({...formData, commissionsStructures: e.target.value})} placeholder="Ex: Commission Jeunesse" className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-blue-600 font-medium" />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-2">Catégorie de membre :</label>
                      <div className="flex gap-6">
                        <label className="flex items-center gap-2 text-xs font-bold text-slate-800 cursor-pointer">
                          <input type="radio" name="catMembre" checked={formData.categorieMembre === 'Membre simple'} onChange={() => setFormData({...formData, categorieMembre: 'Membre simple'})} className="text-blue-600" />
                          Membre simple
                        </label>
                        <label className="flex items-center gap-2 text-xs font-bold text-slate-800 cursor-pointer">
                          <input type="radio" name="catMembre" checked={formData.categorieMembre === "Membre d'honneur"} onChange={() => setFormData({...formData, categorieMembre: "Membre d'honneur"})} className="text-blue-600" />
                          Membre d'honneur
                        </label>
                      </div>
                    </div>
                  </div>

                  {/* SECTION V */}
                  <div className="space-y-4 pt-4 border-t border-slate-100">
                    <h3 className="text-sm font-bold text-blue-700 border-b border-slate-100 pb-2 flex items-center gap-2">
                      <span className="w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center text-xs">V</span>
                      EXPÉRIENCE PUBLIQUE ET OBSERVATIONS
                    </h3>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">Mandats politiques passés</label>
                        <input type="text" value={formData.mandatsPolitiquesPasses} onChange={e => setFormData({...formData, mandatsPolitiquesPasses: e.target.value})} placeholder="Ex: Aucun ou mandat communal" className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-blue-600 font-medium" />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">Fonctions occupées</label>
                        <input type="text" value={formData.fonctionsOccupees} onChange={e => setFormData({...formData, fonctionsOccupees: e.target.value})} placeholder="Ex: Ancien conseiller" className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-blue-600 font-medium" />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">Autres engagements</label>
                        <input type="text" value={formData.autresEngagements} onChange={e => setFormData({...formData, autresEngagements: e.target.value})} placeholder="Ex: Société civile" className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-blue-600 font-medium" />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">Observations / Remarques</label>
                        <input type="text" value={formData.observationsRemarques} onChange={e => setFormData({...formData, observationsRemarques: e.target.value})} placeholder="Remarques particulières" className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-blue-600 font-medium" />
                      </div>
                    </div>
                  </div>

                  {/* SECTION VI */}
                  <div className="space-y-4 pt-4 border-t border-slate-100 bg-blue-50/50 p-4 rounded-2xl border border-blue-100">
                    <h3 className="text-sm font-bold text-blue-700 border-b border-blue-200 pb-2 flex items-center gap-2">
                      <span className="w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center text-xs">VI</span>
                      CERTIFICATION ET VALIDATION
                    </h3>
                    <p className="text-xs text-slate-700 italic leading-relaxed">
                      "Je soussigné(e), certifie que les informations fournies sont exactes et m'engage à respecter les statuts, le règlement intérieur ainsi que les valeurs du parti politique ADESCO."
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">Fait à</label>
                        <input type="text" value={formData.lieuFait} onChange={e => setFormData({...formData, lieuFait: e.target.value})} placeholder="Ex: Kinshasa" className="w-full px-3.5 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-blue-600 font-medium" />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">Le</label>
                        <input type="date" value={formData.dateFait} onChange={e => setFormData({...formData, dateFait: e.target.value})} className="w-full px-3.5 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-blue-600 font-medium" />
                      </div>
                    </div>
                  </div>

                  <button type="submit" className="w-full py-4 bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-sm rounded-2xl transition-all shadow-lg mt-6">
                    {t('submitEnrolBtn')}
                  </button>
                </form>

                <div className="space-y-6">
                  <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-xs">
                    <h3 className="text-base font-bold text-slate-900 mb-2 flex items-center gap-2">
                      <CreditCard className="text-blue-600" size={18} /> {t('cardTitle')}
                    </h3>
                    <p className="text-xs text-slate-500 mb-4">Aperçu officiel au format PVC CR80 (8.5cm x 5.5cm).</p>

                    {selectedCardMember ? (
                      <div className="space-y-4">
                        <div 
                          ref={cardRef}
                          className="print-card w-full max-w-[380px] h-[230px] mx-auto bg-gradient-to-r from-blue-600 via-yellow-400 to-red-600 rounded-2xl p-4 text-slate-900 shadow-xl relative overflow-hidden border-2 border-slate-900 flex flex-col justify-between"
                        >
                          <div className="absolute inset-0 bg-white/92 backdrop-blur-[1px] z-0"></div>

                          <div className="relative z-10 flex items-center justify-between border-b border-slate-300 pb-2">
                            <div className="flex items-center gap-2">
                              <img src={LOGO_PATH} alt="Logo" className="w-8 h-8 object-cover rounded-lg border border-slate-900" referrerPolicy="no-referrer" />
                              <div>
                                <span className="font-black text-[10px] text-blue-700 block leading-tight">ALLIANCE DES DÉMOCRATES</span>
                                <span className="text-[8px] font-bold text-red-600">SOCIALISTES CONGOLAIS</span>
                              </div>
                            </div>
                            <span className="text-[9px] font-mono bg-blue-700 text-yellow-300 px-2 py-0.5 rounded font-bold">ADESCO</span>
                          </div>

                          <div className="relative z-10 flex items-center gap-3 my-1">
                            <img src={selectedCardMember.photoUrl} alt="Photo" className="w-16 h-20 object-cover rounded-lg border-2 border-blue-700 shadow" referrerPolicy="no-referrer" />
                            <div className="flex-1 text-xs space-y-0.5">
                              <p className="font-extrabold text-sm uppercase truncate text-slate-900">{selectedCardMember.nom} {selectedCardMember.postnom}</p>
                              <p className="font-bold text-slate-800 uppercase truncate">{selectedCardMember.prenom}</p>
                              <p className="text-[11px] font-mono font-bold text-red-600">ID: {selectedCardMember.id}</p>
                              <p className="text-[10px] text-slate-600 truncate">Prov: {selectedCardMember.province}</p>
                            </div>
                            {qrCodeDataUrl && <img src={qrCodeDataUrl} alt="QR" className="w-16 h-16 bg-white p-1 rounded shadow border border-slate-200" />}
                          </div>

                          <div className="relative z-10 flex items-center justify-between text-[9px] font-bold text-slate-700 border-t border-slate-300 pt-1.5">
                            <span>Délivré le: {selectedCardMember.dateEnrollement}</span>
                            <span className="text-blue-700 uppercase">SECRÉTARIAT ADESCO</span>
                          </div>
                        </div>

                        <div className="flex gap-2 justify-center">
                          <button onClick={printCard} className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl flex items-center gap-1.5 shadow">
                            <Printer size={14} /> {t('printCardBtn')}
                          </button>
                          <button onClick={downloadCardAsImage} className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-yellow-400 font-bold text-xs rounded-xl flex items-center gap-1.5">
                            <Download size={14} /> {t('downloadCardBtn')}
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="text-center py-12 text-slate-400 text-xs">Aucun membre sélectionné.</div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ================= TAB 3: DIRECTORY ================= */}
          {activeTab === 'directory' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
                <div>
                  <h1 className="text-2xl font-extrabold text-slate-900">Annuaire des Membres ADESCO</h1>
                  <p className="text-xs text-slate-600 mt-1">Recherchez par ID, nom, prénom ou province et exportez la liste.</p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <div className="relative">
                    <Search className="absolute left-3 top-2.5 text-slate-400" size={16} />
                    <input type="text" value={searchQuery} onChange={e => setSearchQuery(e.target.value)} placeholder={t('searchPlaceholder')} className="pl-9 pr-4 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-blue-600 w-56 shadow-xs" />
                  </div>
                  <select value={provinceFilter} onChange={e => setProvinceFilter(e.target.value)} className="px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-700 focus:outline-none focus:border-blue-600 shadow-xs font-semibold">
                    <option value="Tous">{t('allProvinces')}</option>
                    {PROVINCES_RDC.map(p => <option key={p} value={p}>{p}</option>)}
                  </select>
                  <button 
                    onClick={exportDirectoryPDF}
                    className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-bold text-xs rounded-xl shadow transition-all flex items-center gap-2"
                  >
                    <FileDown size={16} /> {t('exportPdfBtn')}
                  </button>
                </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-3xl overflow-hidden shadow-xs">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-100 text-slate-700 uppercase tracking-wider border-b border-slate-200">
                      <tr>
                        <th className="px-4 py-3">Membre / Photo</th>
                        <th className="px-4 py-3">ID Carte ADESCO</th>
                        <th className="px-4 py-3">Province & Section</th>
                        <th className="px-4 py-3">Téléphone</th>
                        <th className="px-4 py-3">Enrôlement</th>
                        <th className="px-4 py-3">Statut</th>
                        <th className="px-4 py-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-slate-800">
                      {filteredMembers.map(m => (
                        <tr key={m.id} className="hover:bg-slate-50 transition-colors">
                          <td className="px-4 py-3 flex items-center gap-3">
                            <img src={m.photoUrl} alt={m.nom} className="w-9 h-9 rounded-full object-cover border border-blue-600" referrerPolicy="no-referrer" />
                            <div>
                              <span className="font-bold text-slate-900 block">{m.nom} {m.postnom} {m.prenom}</span>
                              <span className="text-[10px] text-slate-500">{m.profession || 'Membre ADESCO'}</span>
                            </div>
                          </td>
                          <td className="px-4 py-3 font-mono text-blue-700 font-bold">{m.id}</td>
                          <td className="px-4 py-3"><span className="block font-medium">{m.province}</span><span className="text-[10px] text-slate-500">{m.section || 'Section Centre'}</span></td>
                          <td className="px-4 py-3 font-mono">{m.telephone}</td>
                          <td className="px-4 py-3 font-mono text-slate-500">{m.dateEnrollement}</td>
                          <td className="px-4 py-3"><span className="px-2.5 py-0.5 rounded-full text-[10px] bg-emerald-100 text-emerald-800 font-bold">{m.statut}</span></td>
                          <td className="px-4 py-3 text-right"><button onClick={() => { setSelectedCardMember(m); setActiveTab('enrolment'); }} className="px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg text-xs shadow">Voir Carte</button></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ================= TAB 4: VOTERS PORTAL ================= */}
          {activeTab === 'voters' && (
            <div className="space-y-8">
              <div className="flex items-center justify-between border-b border-slate-200 pb-4">
                <div>
                  <h1 className="text-2xl font-extrabold text-slate-900">{t('voterPortalTitle')}</h1>
                  <p className="text-xs text-slate-600 mt-1">{t('voterPortalDesc')}</p>
                </div>
                {currentVoter && (
                  <div className="flex items-center gap-3 bg-white px-4 py-2 rounded-xl border border-slate-200 shadow-xs">
                    <span className="text-xs font-bold text-blue-700">Connecté : {currentVoter.nomComplet} ({currentVoter.telephone})</span>
                    <button onClick={() => setCurrentVoter(null)} className="text-xs text-red-600 hover:underline">Déconnexion</button>
                  </div>
                )}
              </div>

              {!currentVoter ? (
                <div className="max-w-md mx-auto bg-white border border-slate-200 rounded-3xl p-8 shadow-xs">
                  <div className="flex items-center justify-center gap-3 mb-6">
                    <div className="w-12 h-12 rounded-2xl bg-yellow-400 p-1 flex items-center justify-center border border-yellow-500 shadow">
                      <img src={LOGO_PATH} alt="Logo" className="w-full h-full object-cover rounded-xl" referrerPolicy="no-referrer" />
                    </div>
                    <div>
                      <h2 className="text-lg font-bold text-slate-900">Portail Électeur ADESCO</h2>
                      <span className="text-xs text-slate-500">Connexion par Numéro de Téléphone</span>
                    </div>
                  </div>

                  <div className="flex bg-slate-100 rounded-2xl p-1 mb-6 border border-slate-200">
                    <button onClick={() => setAuthMode('login')} className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all ${authMode === 'login' ? 'bg-blue-600 text-white shadow' : 'text-slate-600'}`}>
                      {t('loginTab')}
                    </button>
                    <button onClick={() => setAuthMode('register')} className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all ${authMode === 'register' ? 'bg-blue-600 text-white shadow' : 'text-slate-600'}`}>
                      {t('registerTab')}
                    </button>
                  </div>

                  {authMode === 'login' ? (
                    <form onSubmit={handleVoterLogin} className="space-y-4">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">Numéro de Téléphone *</label>
                        <input type="text" required value={authPhone} onChange={e => setAuthPhone(e.target.value)} placeholder="+243 810 000 000" className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-blue-600 font-medium" />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">{t('password')}</label>
                        <input type="password" required value={authPassword} onChange={e => setAuthPassword(e.target.value)} placeholder="••••••••" className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-blue-600 font-medium" />
                      </div>
                      <button type="submit" className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow">
                        {t('loginBtn')}
                      </button>
                      <p className="text-[11px] text-slate-500 text-center">
                        Test: Tél <code className="text-blue-600 font-bold">+243 970 456 789</code> / Mdp <code className="text-blue-600 font-bold">password123</code>
                      </p>
                    </form>
                  ) : (
                    <form onSubmit={handleVoterRegister} className="space-y-4">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">Nom Complet</label>
                        <input type="text" required value={authNom} onChange={e => setAuthNom(e.target.value)} placeholder="Prénom et Nom" className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-blue-600 font-medium" />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">Numéro de Téléphone *</label>
                        <input type="text" required value={authPhone} onChange={e => setAuthPhone(e.target.value)} placeholder="+243 810 000 000" className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-blue-600 font-medium" />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">{t('password')}</label>
                        <input type="password" required value={authPassword} onChange={e => setAuthPassword(e.target.value)} placeholder="••••••••" className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-blue-600 font-medium" />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">{t('province')}</label>
                        <select value={authProvince} onChange={e => setAuthProvince(e.target.value)} className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-blue-600 font-medium">
                          {PROVINCES_RDC.map(p => <option key={p} value={p}>{p}</option>)}
                        </select>
                      </div>

                      <div className="flex items-center gap-2 pt-1">
                        <input type="checkbox" id="isMemCheckbox" checked={authIsMember} onChange={e => setAuthIsMember(e.target.checked)} className="rounded border-slate-300 text-blue-600" />
                        <label htmlFor="isMemCheckbox" className="text-xs font-bold text-slate-700">{t('isMemberCheckbox')}</label>
                      </div>

                      {authIsMember && (
                        <div>
                          <label className="block text-xs font-bold text-slate-700 mb-1">{t('memberIdLabel')}</label>
                          <input type="text" value={authMemberId} onChange={e => setAuthMemberId(e.target.value)} placeholder="ADESCO-KIN-2026-XXXX" className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-blue-600 font-medium" />
                        </div>
                      )}

                      <button type="submit" className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow mt-2">
                        {t('registerBtn')}
                      </button>
                    </form>
                  )}
                </div>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                  <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-xs space-y-4">
                    <h3 className="text-sm font-bold text-blue-700 flex items-center gap-2 border-b border-slate-100 pb-2">
                      <Vote size={18} /> {t('submitProofTitle')}
                    </h3>
                    <p className="text-xs text-slate-600">{t('submitProofDesc')}</p>

                    <form onSubmit={handleProofSubmit} className="space-y-3">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">{t('votingBureau')} *</label>
                        <input type="text" required value={proofBureau} onChange={e => setProofBureau(e.target.value)} placeholder="Ex: EP Bosangani" className="w-full px-3.5 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-blue-600" />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">{t('candidateList')} *</label>
                        <select value={proofCandidat} onChange={e => setProofCandidat(e.target.value)} className="w-full px-3.5 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-blue-600 font-semibold">
                          {candidates.map(c => <option key={c.id} value={c.nom}>{c.nom} ({c.poste})</option>)}
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">{t('proofUrl')}</label>
                        <div className="space-y-2">
                          <input type="text" value={proofImage} onChange={e => setProofImage(e.target.value)} placeholder="URL ou photo de la preuve" className="w-full px-3.5 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-blue-600" />
                          
                          {/* Camera & File Upload Controls for Proof */}
                          <div className="flex items-center gap-2 flex-wrap">
                            {!proofWebcamActive ? (
                              <button 
                                type="button" 
                                onClick={() => startProofCamera('environment')} 
                                className="px-3 py-1.5 bg-slate-900 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 hover:bg-slate-800"
                              >
                                <Camera size={14} /> Prendre une photo (Caméra)
                              </button>
                            ) : (
                              <div className="space-y-2 w-full p-3 bg-slate-900 rounded-2xl text-white">
                                <video ref={proofVideoRef} autoPlay playsInline className="w-full h-40 object-cover rounded-xl bg-black" />
                                <div className="flex items-center justify-between gap-2">
                                  <button type="button" onClick={captureProofPhoto} className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 rounded-xl text-xs font-bold flex items-center gap-1">
                                    <Check size={14} /> Capturer
                                  </button>
                                  <button type="button" onClick={switchProofCamera} className="px-3 py-1.5 bg-slate-700 hover:bg-slate-600 rounded-xl text-xs font-bold flex items-center gap-1">
                                    <SwitchCamera size={14} /> Basculer Caméra
                                  </button>
                                  <button type="button" onClick={stopProofCamera} className="px-3 py-1.5 bg-red-600 hover:bg-red-500 rounded-xl text-xs font-bold">
                                    Annuler
                                  </button>
                                </div>
                              </div>
                            )}

                            <label className="cursor-pointer px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow">
                              <Upload size={14} /> Joindre un fichier
                              <input type="file" accept="image/*" onChange={handleProofFileUpload} className="hidden" />
                            </label>
                          </div>

                          {proofImage && (
                            <div className="mt-2 flex items-center gap-2">
                              <img src={proofImage} alt="Aperçu preuve" className="w-12 h-12 rounded-xl object-cover border border-slate-300" referrerPolicy="no-referrer" />
                              <span className="text-[10px] text-emerald-600 font-bold">✓ Preuve prête</span>
                            </div>
                          )}
                        </div>
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">{t('comment')}</label>
                        <textarea rows={2} value={proofComment} onChange={e => setProofComment(e.target.value)} placeholder="Remarques..." className="w-full px-3.5 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-blue-600" />
                      </div>
                      <button type="submit" className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow">
                        {t('sendProofBtn')}
                      </button>
                    </form>
                  </div>

                  <div className="lg:col-span-2 space-y-6">
                    <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-xs">
                      <h3 className="text-base font-bold text-slate-900 mb-4 flex items-center gap-2">
                        <FileText className="text-blue-600" size={18} /> {t('newsTitle')}
                      </h3>
                      <div className="space-y-3">
                        {news.map(n => (
                          <div key={n.id} className="border border-slate-200 rounded-2xl p-4 bg-slate-50">
                            <span className="text-[10px] text-blue-700 font-bold">{n.categorie} • {n.date}</span>
                            <h4 className="font-bold text-slate-900 text-sm mt-1">{n.titre}</h4>
                            <p className="text-xs text-slate-600 mt-1 leading-relaxed">{n.contenu}</p>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-xs">
                      <h3 className="text-base font-bold text-slate-900 mb-4 flex items-center gap-2">
                        <ShieldCheck className="text-emerald-600" size={18} /> {t('mySubmissions')}
                      </h3>
                      <div className="space-y-3">
                        {voteProofs.filter(p => p.voterId === currentVoter.id || p.voterNom === currentVoter.nomComplet).map(p => (
                          <div key={p.id} className="flex items-center justify-between p-3 border border-slate-200 rounded-2xl text-xs bg-slate-50">
                            <div>
                              <span className="font-bold text-slate-900 block">{p.bureauVote}</span>
                              <span className="text-slate-500">Candidat: {p.candidatVote} • {p.dateSoumission}</span>
                            </div>
                            <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                              p.statut === 'Validé' ? 'bg-emerald-100 text-emerald-800' :
                              p.statut === 'Rejeté' ? 'bg-red-100 text-red-800' :
                              'bg-yellow-100 text-yellow-800'
                            }`}>{p.statut}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ================= TAB 5: VOTE TALLY ================= */}
          {activeTab === 'tally' && (
            <div className="space-y-8">
              <div className="border-b border-slate-200 pb-4">
                <h1 className="text-2xl font-extrabold text-slate-900">{t('tallyTitle')}</h1>
                <p className="text-xs text-slate-600 mt-1">{t('tallyDesc')}</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {candidates.map(cand => {
                  const voix = Number(cand.voixRecues) || 0;
                  const percentage = totalCandidateVoices > 0 ? Math.round((voix / totalCandidateVoices) * 100) : 0;
                  return (
                    <div key={cand.id} className="bg-white border border-slate-200 rounded-3xl p-6 shadow-xs flex flex-col justify-between">
                      <div>
                        <div className="flex items-center gap-3 mb-4">
                          <img src={cand.photoUrl} alt={cand.nom} className="w-14 h-14 rounded-full object-cover border-2 border-blue-600 shadow" referrerPolicy="no-referrer" />
                          <div>
                            <h3 className="font-bold text-slate-900 text-sm">{cand.nom}</h3>
                            <span className="text-xs text-blue-600 font-bold">{cand.parti}</span>
                            <span className="block text-[10px] text-slate-500">{cand.poste}</span>
                          </div>
                        </div>

                        <div className="space-y-1 mb-4">
                          <div className="flex justify-between text-xs font-mono">
                            <span className="text-slate-500">{t('verifiedVoices')}:</span>
                            <span className="font-bold text-slate-900 text-base">{cand.voixRecues}</span>
                          </div>
                          <div className="flex justify-between text-xs font-mono">
                            <span className="text-slate-500">{t('voteShare')}:</span>
                            <span className="font-bold text-blue-600">{percentage}%</span>
                          </div>
                        </div>

                        <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                          <div className="bg-blue-600 h-full transition-all duration-500" style={{ width: `${percentage}%` }}></div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-xs">
                <h2 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
                  <CheckCircle className="text-blue-600" size={20} /> {t('verifyQueue')}
                </h2>
                <div className="space-y-4">
                  {voteProofs.map(proof => (
                    <div key={proof.id} className="border border-slate-200 rounded-2xl p-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 bg-slate-50">
                      <div className="flex items-center gap-4">
                        <img src={proof.preuveImageUrl} alt="Preuve" className="w-16 h-16 object-cover rounded-xl border border-slate-200 shrink-0" referrerPolicy="no-referrer" />
                        <div>
                          <div className="flex items-center gap-2 text-xs text-blue-700 font-bold mb-0.5">
                            <span>Électeur: {proof.voterNom}</span>
                            <span>•</span>
                            <span>Bureau: {proof.bureauVote}</span>
                          </div>
                          <h4 className="text-sm font-bold text-slate-900">Vote pour: {proof.candidatVote}</h4>
                          <p className="text-xs text-slate-600 mt-1 italic">"{proof.commentaire || 'Aucun commentaire'}"</p>
                          <span className="text-[10px] text-slate-400 block mt-1">Soumis le {proof.dateSoumission}</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 w-full md:w-auto justify-end">
                        <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                          proof.statut === 'Validé' ? 'bg-emerald-100 text-emerald-800' :
                          proof.statut === 'Rejeté' ? 'bg-red-100 text-red-800' :
                          'bg-yellow-100 text-yellow-800'
                        }`}>{proof.statut}</span>
                        <button onClick={() => updateProofStatus(proof.id, 'Validé')} className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl flex items-center gap-1 shadow">
                          <Check size={14} /> {t('validateBtn')}
                        </button>
                        <button onClick={() => updateProofStatus(proof.id, 'Rejeté')} className="px-3 py-1.5 bg-red-600 hover:bg-red-500 text-white font-bold text-xs rounded-xl flex items-center gap-1 shadow">
                          <XCircle size={14} /> {t('rejectBtn')}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ================= TAB 6: GOOGLE FIREBASE FIRESTORE ================= */}
          {activeTab === 'supabase' && (
            <div className="space-y-8">
              <div className="border-b border-slate-200 pb-4 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div>
                  <h1 className="text-2xl font-extrabold text-slate-900">Base de Données Google Firebase Firestore</h1>
                  <p className="text-xs text-slate-600 mt-1">Connecté en temps réel au service de base de données managé de Google Cloud (Project: gen-lang-client-0089224348).</p>
                </div>
                <div className={`px-4 py-2 rounded-2xl text-xs font-bold flex items-center gap-2 ${
                  firestoreConnected ? 'bg-emerald-100 text-emerald-800 border border-emerald-200' : 'bg-amber-100 text-amber-800 border border-amber-200'
                }`}>
                  <Database size={16} />
                  <span>{firestoreConnected ? 'Connecté à Google Firestore' : 'Vérification de la connexion...'}</span>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Firebase Project Info */}
                <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-xs space-y-6">
                  <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                    <ShieldCheck className="text-blue-600" size={20} /> Statut Google Cloud & Firestore
                  </h3>
                  <div className="space-y-3 text-xs">
                    <div className="flex justify-between p-3 bg-slate-50 rounded-xl font-mono">
                      <span className="text-slate-500">Project ID:</span>
                      <span className="font-bold text-slate-900">gen-lang-client-0089224348</span>
                    </div>
                    <div className="flex justify-between p-3 bg-slate-50 rounded-xl font-mono">
                      <span className="text-slate-500">Database ID:</span>
                      <span className="font-bold text-slate-900">ai-studio-adescogestionlec-efc67fd7-...</span>
                    </div>
                    <div className="flex justify-between p-3 bg-slate-50 rounded-xl font-mono">
                      <span className="text-slate-500">Statut du Service:</span>
                      <span className={`font-bold ${firestoreConnected ? 'text-emerald-600' : 'text-amber-600'}`}>
                        {firestoreConnected ? 'Actif & Opérationnel' : 'Connexion en cours...'}
                      </span>
                    </div>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Toutes les données de l'application (membres, électeurs, preuves de vote et candidats) sont persistées et sécurisées via les règles de sécurité Firestore de Google Cloud.
                  </p>
                </div>

                {/* Firestore Collections Schema */}
                <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-xs space-y-4">
                  <h3 className="text-base font-bold text-blue-700 flex items-center gap-2">
                    <FileText size={20} /> Collections Google Firestore
                  </h3>
                  <p className="text-xs text-slate-600">
                    Structure des documents JSON stockés dans les collections Firestore :
                  </p>
                  <pre className="bg-slate-900 border border-slate-700 rounded-2xl p-4 text-[11px] font-mono text-yellow-300 overflow-x-auto leading-relaxed">
{`// Collection: members
{
  "id": "ADESCO-KIN-2026-8492",
  "nom": "Mukendi",
  "postnom": "Kabeya",
  "prenom": "Jean-Pierre",
  "telephone": "+243812345678",
  "province": "Kinshasa",
  "statut": "Actif"
}

// Collection: voters
{
  "id": "VOT-482",
  "nomComplet": "Marie Kanyama",
  "telephone": "+243998765432",
  "province": "Haut-Katanga"
}

// Collection: voteProofs
{
  "id": "PRF-912",
  "voterId": "VOT-482",
  "bureauVote": "EP Maele #3",
  "candidatVote": "Hon. Faustin Mutombo",
  "statut": "En attente"
}`}
                  </pre>
                </div>
              </div>
            </div>
          )}

        </main>

        <footer className="bg-white border-t border-slate-200 py-6 text-center text-xs text-slate-500 mt-auto">
          <p className="font-bold">© 2026 ADESCO — Alliance des Démocrates Socialistes Congolais. Tous droits réservés.</p>
          <p className="mt-1">Plateforme officielle de gestion des adhésions, cartes de membres et comptage électoral.</p>
        </footer>
      </div>
    </div>
  );
}
