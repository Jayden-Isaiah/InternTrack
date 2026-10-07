// Palette : fond brume, encre bleu-ardoise, bleu pétrole pour l'action.
// Les couleurs de statut sont la seule vraie "couleur" de l'app : elles
// racontent où en est chaque candidature.
export const colors = {
  fog: '#EDF0F3',
  paper: '#FFFFFF',
  ink: '#12222E',
  muted: '#5C6B77',
  hairline: '#D8DFE5',
  action: '#14506B',
  actionPressed: '#0D3A4F',
  danger: '#B83A2E',
  dangerSoft: '#F8E4E1',
};

// Doit correspondre à l'enum ApplicationStatus du backend (Java).
export const STATUS_ORDER = ['APPLIED', 'INTERVIEW', 'OFFER', 'REJECTED', 'WITHDRAWN'];

export const STATUS = {
  APPLIED: { label: 'Postulé', color: '#3C6EA6' },
  INTERVIEW: { label: 'Entrevue', color: '#D18A00' },
  OFFER: { label: 'Offre', color: '#2A9D6E' },
  REJECTED: { label: 'Refusé', color: '#C0463A' },
  WITHDRAWN: { label: 'Retiré', color: '#8795A1' },
};

export const type = {
  display: { fontSize: 23, lineHeight: 36, fontWeight: '800', letterSpacing: -1, color: colors.ink },
  title: { fontSize: 22, lineHeight: 28, fontWeight: '700', letterSpacing: -0.4, color: colors.ink },
  body: { fontSize: 16, lineHeight: 22, color: colors.ink },
  label: { fontSize: 14, lineHeight: 18, fontWeight: '600', color: colors.ink },
  small: { fontSize: 13, lineHeight: 18, color: colors.muted },
};

export const spacing = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32 };
