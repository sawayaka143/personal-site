export type LocaleCode = 'en' | 'ru' | 'kk';

export type CatReactionKey = 'zzz' | 'note' | 'heart' | 'question' | 'star';
export type PageId = 'home' | 'story' | 'work' | 'interests' | 'contact' | 'not-found';
export type WorkCategory = 'all' | 'mobile' | 'coursework' | 'craft';
export type ShelfItemId = 'guitar' | 'sketchbook' | 'manga' | 'sports' | 'games';

export interface PageMeta {
  title: string;
  description: string;
}

export interface SnapshotStat {
  label: string;
  value: string;
  note: string;
}

export interface HomeHighlight {
  page: Exclude<PageId, 'home' | 'not-found'>;
  href: string;
  badge: string;
  title: string;
  summary: string;
  actionLabel: string;
}

export interface ChapterItem {
  id: string;
  era: string;
  title: string;
  summary: string;
  detail: string;
  tag: string;
}

export interface WorkItem {
  id: string;
  category: Exclude<WorkCategory, 'all'>;
  title: string;
  badge: string;
  privacyBadge: 'public' | 'omitted';
  privacyLabel: string;
  summary: string;
  detail: string;
  stack: string[];
}

export interface SubjectItem {
  id: string;
  name: string;
  area: string;
  summary: string;
}

export interface ShelfItem {
  id: ShelfItemId;
  title: string;
  subtitle: string;
  description: string;
  slotNote: string;
}

export interface LocaleDictionary {
  code: LocaleCode;
  nativeLabel: string;
  meta: {
    author: string;
    role: string;
    location: string;
    school: string;
    university: string;
    skipToContent: string;
    pages: Record<PageId, PageMeta>;
  };
  nav: {
    ariaLabel: string;
    langGroupLabel: string;
    home: string;
    story: string;
    work: string;
    interests: string;
    contact: string;
    mobileHome: string;
    mobileStory: string;
    mobileWork: string;
    mobileInterests: string;
    mobileContact: string;
  };
  home: {
    greeting: string;
    intro: string;
    companionStageLabel: string;
    snapshotAriaLabel: string;
    homeNotes: string[];
    milestoneNotes: Record<string, string>;
    rareNotes: string[];
    ultraRareNote: string;
    catButtonLabel: string;
    catPrompt: string;
    catReactions: Record<CatReactionKey, { bubble: string; status: string }>;
    nextNoteLabel: string;
    ctaPrimary: string;
    ctaSecondary: string;
    stats: SnapshotStat[];
    highlightsHeading: string;
    highlights: HomeHighlight[];
  };
  story: {
    heading: string;
    subheading: string;
    overviewAriaLabel: string;
    chaptersAriaLabel: string;
    routeSteps: string[];
    chapters: ChapterItem[];
    prevLinkLabel: string;
    nextLinkLabel: string;
  };
  work: {
    heading: string;
    subheading: string;
    filterGroupLabel: string;
    filterLabels: Record<WorkCategory, string>;
    entries: WorkItem[];
    subjectsHeading: string;
    subjectsSubheading: string;
    subjectsNote: string;
    subjects: SubjectItem[];
    prevLinkLabel: string;
    nextLinkLabel: string;
  };
  interests: {
    heading: string;
    subheading: string;
    items: ShelfItem[];
    paletteCardTitle: string;
    paletteCardBody: string;
    prevLinkLabel: string;
    nextLinkLabel: string;
  };
  contact: {
    heading: string;
    subheading: string;
    channelsHeading: string;
    emailLabel: string;
    emailValue: string;
    githubLabel: string;
    githubUrl: string;
    githubHandle: string;
    formHeading: string;
    nameLabel: string;
    namePlaceholder: string;
    emailInputLabel: string;
    emailPlaceholder: string;
    messageLabel: string;
    messagePlaceholder: string;
    submitLabel: string;
    copyLabel: string;
    copiedLabel: string;
    copyFailedLabel: string;
    validation: {
      nameRequired: string;
      emailInvalid: string;
      messageShort: string;
      readyStatus: string;
      mailSubjectPrefix: string;
    };
    privacyHeading: string;
    privacyStatement: string;
    publishedHeading: string;
    publishedItems: string[];
    omittedHeading: string;
    omittedItems: string[];
    prevLinkLabel: string;
    nextLinkLabel: string;
  };
  notFound: {
    code: string;
    heading: string;
    description: string;
    backHomeLabel: string;
    secondaryLabel: string;
  };
}
