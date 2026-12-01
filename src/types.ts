export interface Member {
  id: string; // ex: ADESCO-KIN-2026-001
  nom: string;
  postnom: string;
  prenom: string;
  sexe: 'M' | 'F';
  dateNaissance: string;
  lieuNaissance: string;
  nationalite?: string;
  adressePhysique?: string;
  telephone: string;
  email: string;
  // II. Origine et ancrage géographique
  province: string;
  ville?: string;
  territoire?: string;
  territoireVille?: string;
  commune?: string;
  secteurChefferie?: string;
  circonscriptionElectorale?: string;
  lieuEnrolement?: string;
  zoneInfluencePolitique?: string;
  federation?: string;
  section?: string;
  cellule?: string;
  // III. Formation et profil professionnel
  niveauEtudes?: string;
  diplome?: string;
  profession: string;
  employeurActuel?: string;
  competencesExpertises?: string;
  // IV. Parcours et situation politique
  ancienPartiPolitique?: string;
  motivationAdhesion?: string;
  dateAdhesion?: string;
  fonctionActuelle?: string;
  commissionsStructures?: string;
  categorieMembre?: 'Membre simple' | 'Membre d\'honneur';
  // V. Expérience publique et observations
  mandatsPolitiquesPasses?: string;
  fonctionsOccupees?: string;
  autresEngagements?: string;
  observationsRemarques?: string;
  // VI. Certification et validation
  lieuFait?: string;
  dateFait?: string;

  photoUrl: string;
  dateEnrollement: string;
  statut: 'Actif' | 'En attente' | 'Suspendu';
  cotisationAJour?: boolean;
}

export interface Voter {
  id: string;
  nomComplet: string;
  email: string;
  password?: string;
  telephone: string;
  province: string;
  isMember: boolean;
  memberId?: string;
  dateInscription: string;
}

export interface VoteProof {
  id: string;
  voterId: string;
  voterNom: string;
  bureauVote: string;
  candidatVote: string;
  preuveImageUrl: string;
  commentaire: string;
  dateSoumission: string;
  statut: 'En attente' | 'Validé' | 'Rejeté';
}

export interface NewsItem {
  id: string;
  titre: string;
  resume: string;
  contenu: string;
  date: string;
  auteur: string;
  imageUrl?: string;
  categorie: 'Communiqué' | 'Élections' | 'Actualité du Parti' | 'Urgent';
}

export interface Candidate {
  id: string;
  nom: string;
  parti: string;
  poste: string;
  photoUrl: string;
  voixRecues: number;
}
