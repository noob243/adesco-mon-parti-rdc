import { Member, Voter, VoteProof, NewsItem, Candidate } from '../types';

export const LOGO_PATH = '/public/assets/aistudio/adesco---_228fe41f.jpg';

export const INITIAL_MEMBERS: Member[] = [
  {
    id: 'ADESCO-KIN-2026-00124',
    nom: 'Kabeya',
    postnom: 'Mutombo',
    prenom: 'Alain',
    sexe: 'M',
    dateNaissance: '1979-03-12',
    lieuNaissance: 'Kinshasa',
    province: 'Kinshasa',
    territoireVille: 'Kinshasa',
    commune: 'Lingwala',
    federation: 'Fédération ADESCO Kinshasa',
    section: 'Section Centre',
    cellule: 'Cellule Démocratie',
    telephone: '+243 812 345 678',
    email: 'alain.kabeya@adesco.cd',
    profession: 'Avocat',
    photoUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80',
    dateEnrollement: '2026-01-15',
    statut: 'Actif',
  },
  {
    id: 'ADESCO-KAT-2026-00089',
    nom: 'Mulilo',
    postnom: 'Kipulu',
    prenom: 'Chantal',
    sexe: 'F',
    dateNaissance: '1988-11-22',
    lieuNaissance: 'Lubumbashi',
    province: 'Haut-Katanga',
    territoireVille: 'Lubumbashi',
    commune: 'Kampemba',
    federation: 'Fédération ADESCO Katanga',
    section: 'Section Industrielle',
    cellule: 'Cellule Progrès',
    telephone: '+243 970 456 789',
    email: 'chantal.mulilo@gmail.com',
    profession: 'Enseignante',
    photoUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80',
    dateEnrollement: '2026-02-02',
    statut: 'Actif',
  },
  {
    id: 'ADESCO-KAS-2026-00045',
    nom: 'Kanku',
    postnom: 'Bope',
    prenom: 'Tharcisse',
    sexe: 'M',
    dateNaissance: '1982-09-05',
    lieuNaissance: 'Kananga',
    province: 'Kasaï-Central',
    territoireVille: 'Kananga',
    commune: 'Kananga',
    federation: 'Fédération ADESCO Kananga',
    section: 'Section Lumumba',
    cellule: 'Cellule Sociale',
    telephone: '+243 821 987 654',
    email: 'tharcisse.kanku@yahoo.fr',
    profession: 'Agro-économiste',
    photoUrl: 'https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?auto=format&fit=crop&w=400&q=80',
    dateEnrollement: '2026-02-10',
    statut: 'Actif',
  }
];

export const INITIAL_VOTERS: Voter[] = [
  {
    id: 'VOT-001',
    nomComplet: 'Chantal Mulilo',
    email: 'chantal.mulilo@gmail.com',
    password: 'password123',
    telephone: '+243 970 456 789',
    province: 'Haut-Katanga',
    isMember: true,
    memberId: 'ADESCO-KAT-2026-00089',
    dateInscription: '2026-02-03',
  },
  {
    id: 'VOT-002',
    nomComplet: 'Patient Mukendi',
    email: 'patient.mukendi@gmail.com',
    password: 'password123',
    telephone: '+243 851 122 334',
    province: 'Kinshasa',
    isMember: false,
    dateInscription: '2026-02-18',
  }
];

export const INITIAL_NEWS: NewsItem[] = [
  {
    id: 'NEWS-1',
    titre: 'Lancement de la campagne nationale ADESCO : Alliance des Démocrates Socialistes Congolais',
    resume: 'Le Bureau Politique National de l’ADESCO lance sa campagne d’enrôlement et de sécurisation des votes.',
    contenu: 'Sous la houlette de sa hiérarchie, l’Alliance des Démocrates Socialistes Congolais (ADESCO) déploie sa plateforme numérique moderne pour l’enrôlement des membres, l’émission instantanée de cartes biométriques et le suivi transparent des scrutins.',
    date: '2026-02-15',
    auteur: 'Secrétariat Général ADESCO',
    imageUrl: 'https://images.unsplash.com/photo-1540910419892-4a36d2c3266c?auto=format&fit=crop&w=800&q=80',
    categorie: 'Communiqué',
  },
  {
    id: 'NEWS-2',
    titre: 'Instructions pour la transmission des preuves de vote',
    resume: 'Chers membres et sympathisants ADESCO, utilisez l’application pour envoyer vos captures de vote le jour du scrutin.',
    contenu: 'Garantissons la vérité des urnes. Chaque électeur enregistré peut soumettre sa capture de vote instantanément afin de participer au comptage officiel sécurisé.',
    date: '2026-02-18',
    auteur: 'Commission Électorale ADESCO',
    imageUrl: 'https://images.unsplash.com/photo-1575505586569-646b2ca898fc?auto=format&fit=crop&w=800&q=80',
    categorie: 'Élections',
  }
];

export const INITIAL_CANDIDATES: Candidate[] = [
  {
    id: 'CAND-1',
    nom: 'Liste Nationale ADESCO & Alliés',
    parti: 'ADESCO',
    poste: 'Députation Nationale',
    photoUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=400&q=80',
    voixRecues: 1350,
  },
  {
    id: 'CAND-2',
    nom: 'Listes Provinciales ADESCO',
    parti: 'ADESCO',
    poste: 'Assemblée Provinciale',
    photoUrl: 'https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=400&q=80',
    voixRecues: 1040,
  }
];

export const INITIAL_PROOFS: VoteProof[] = [
  {
    id: 'PRF-01',
    voterId: 'VOT-001',
    voterNom: 'Chantal Mulilo',
    bureauVote: 'EP Josué / Lubumbashi',
    candidatVote: 'Liste Nationale ADESCO & Alliés',
    preuveImageUrl: 'https://images.unsplash.com/photo-1586075010923-2dd4570fb338?auto=format&fit=crop&w=600&q=80',
    commentaire: 'Vote effectué pour ADESCO à 9h00.',
    dateSoumission: '2026-02-18 10:30',
    statut: 'Validé',
  }
];

export const PROVINCES_RDC = [
  'Kinshasa',
  'Kongo-Central',
  'Kwango',
  'Kwilu',
  'Mai-Ndombe',
  'Kasaï',
  'Kasaï-Central',
  'Kasaï-Oriental',
  'Lomami',
  'Sankuru',
  'Maniema',
  'Sud-Kivu',
  'Nord-Kivu',
  'Ituri',
  'Haut-Uele',
  'Bas-Uele',
  'Tshopo',
  'Équateur',
  'Nord-Ubangi',
  'Sud-Ubangi',
  'Mongala',
  'Tshuapa',
  'Tanganyika',
  'Haut-Lomami',
  'Lualaba',
  'Haut-Katanga'
];
