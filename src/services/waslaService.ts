import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  increment,
  limit,
  query,
  serverTimestamp,
  where,
  writeBatch,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import {
  AvatarPreset,
  LayoutMode,
  LinkCategory,
  normalizeHandle,
  normalizeUrl,
  Profile,
  SocialLink,
  ThemeId,
  VALIDATION_LIMITS,
} from '../types/wasla';

export interface ProfileInput {
  handle: string;
  displayName: string;
  bio: string;
  avatarPreset: AvatarPreset;
  avatarUrl: string;
  themeId: ThemeId;
  layoutMode: LayoutMode;
}

export interface LinkInput {
  title: string;
  subtitle: string;
  url: string;
  platform: string;
  iconId: string;
  category: LinkCategory;
  accentColor: string;
  isActive: boolean;
  isFeatured: boolean;
}

export async function fetchPublicProfileByHandle(
  rawHandle: string
): Promise<{ profile: Profile; links: SocialLink[] } | null> {
  const handle = normalizeHandle(rawHandle);
  if (!VALIDATION_LIMITS.HANDLE_REGEX.test(handle)) {
    return null;
  }

  let ownerId = '';
  const handlePath = `handles/${handle}`;
  try {
    const handleSnap = await getDoc(doc(db, 'handles', handle));
    if (!handleSnap.exists()) {
      return null;
    }
    ownerId = String(handleSnap.data().ownerId || '');
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, handlePath);
  }

  if (!ownerId || !VALIDATION_LIMITS.ID_REGEX.test(ownerId)) {
    return null;
  }

  const profilePath = `profiles/${ownerId}`;
  let profile: Profile | null = null;
  try {
    const profileSnap = await getDoc(doc(db, 'profiles', ownerId));
    if (!profileSnap.exists()) {
      return null;
    }
    profile = profileSnap.data() as Profile;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, profilePath);
  }

  const linksPath = `profiles/${ownerId}/links`;
  try {
    const q = query(
      collection(db, linksPath),
      where('isActive', '==', true),
      limit(VALIDATION_LIMITS.MAX_LINKS)
    );
    const linksSnap = await getDocs(q);
    const links: SocialLink[] = linksSnap.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<SocialLink, 'id'>) }))
      .sort((a, b) => a.order - b.order);

    return { profile: profile!, links };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, linksPath);
  }
}

export async function fetchProfileByUid(uid: string): Promise<Profile | null> {
  const path = `profiles/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'profiles', uid));
    if (!snap.exists()) return null;
    return snap.data() as Profile;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function isHandleAvailable(rawHandle: string, currentUid: string): Promise<boolean> {
  const handle = normalizeHandle(rawHandle);
  if (!VALIDATION_LIMITS.HANDLE_REGEX.test(handle)) return false;

  const path = `handles/${handle}`;
  try {
    const snap = await getDoc(doc(db, 'handles', handle));
    if (!snap.exists()) return true;
    return snap.data().ownerId === currentUid;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function saveProfileWithHandle(
  uid: string,
  input: ProfileInput,
  existingProfile: Profile | null
): Promise<Profile> {
  const cleanHandle = normalizeHandle(input.handle);
  if (!VALIDATION_LIMITS.HANDLE_REGEX.test(cleanHandle)) {
    throw new Error('المعرّف يجب أن يحتوي على 3 إلى 32 حرفاً إنجليزياً صغيراً أو أرقاماً أو شرطة فقط.');
  }

  const displayName = input.displayName.trim().slice(0, VALIDATION_LIMITS.MAX_DISPLAY_NAME);
  if (!displayName) {
    throw new Error('يرجى كتابة الاسم المعروض.');
  }

  const bio = input.bio.trim().slice(0, VALIDATION_LIMITS.MAX_BIO);
  const avatarUrl =
    input.avatarUrl && /^https:\/\/.+$/.test(input.avatarUrl.trim())
      ? input.avatarUrl.trim().slice(0, 500)
      : '';

  const available = await isHandleAvailable(cleanHandle, uid);
  if (!available) {
    throw new Error('هذا المعرّف محجوز لمستخدم آخر، يرجى اختيار اسم مختلف.');
  }

  const batch = writeBatch(db);
  const profileRef = doc(db, 'profiles', uid);
  const newHandleRef = doc(db, 'handles', cleanHandle);

  const handleChanged = !existingProfile || existingProfile.handle !== cleanHandle;
  if (handleChanged) {
    batch.set(newHandleRef, {
      handle: cleanHandle,
      ownerId: uid,
      createdAt: serverTimestamp(),
    });
    if (existingProfile?.handle) {
      batch.delete(doc(db, 'handles', existingProfile.handle));
    }
  }

  if (!existingProfile) {
    batch.set(profileRef, {
      ownerId: uid,
      handle: cleanHandle,
      displayName,
      bio,
      avatarPreset: input.avatarPreset,
      avatarUrl,
      themeId: input.themeId,
      layoutMode: input.layoutMode,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } else {
    batch.update(profileRef, {
      handle: cleanHandle,
      displayName,
      bio,
      avatarPreset: input.avatarPreset,
      avatarUrl,
      themeId: input.themeId,
      layoutMode: input.layoutMode,
      updatedAt: serverTimestamp(),
    });
  }

  try {
    await batch.commit();
    return {
      ownerId: uid,
      handle: cleanHandle,
      displayName,
      bio,
      avatarPreset: input.avatarPreset,
      avatarUrl,
      themeId: input.themeId,
      layoutMode: input.layoutMode,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `profiles/${uid}`);
  }
}

function sanitizeLinkPayload(uid: string, input: LinkInput) {
  const title = input.title.trim().slice(0, VALIDATION_LIMITS.MAX_TITLE);
  if (!title) {
    throw new Error('يرجى كتابة عنوان للرابط.');
  }

  const url = normalizeUrl(input.url).slice(0, VALIDATION_LIMITS.MAX_URL);
  if (!VALIDATION_LIMITS.URL_REGEX.test(url)) {
    throw new Error('يرجى إدخال رابط صحيح يبدأ بـ https:// أو بريد إلكتروني أو رقم هاتف.');
  }

  const subtitle = input.subtitle.trim().slice(0, VALIDATION_LIMITS.MAX_SUBTITLE);
  const platform = (input.platform || 'website').toLowerCase().replace(/[^a-z0-9_-]/g, '').slice(0, 32) || 'website';
  const iconId = (input.iconId || 'globe').toLowerCase().replace(/[^a-z0-9_-]/g, '').slice(0, 40) || 'globe';
  const accentColor = VALIDATION_LIMITS.COLOR_REGEX.test(input.accentColor)
    ? input.accentColor
    : '#2563EB';

  return {
    ownerId: uid,
    title,
    subtitle,
    url,
    platform,
    iconId,
    category: input.category,
    accentColor,
    isActive: Boolean(input.isActive),
    isFeatured: Boolean(input.isFeatured),
  };
}

export async function createLink(
  uid: string,
  input: LinkInput,
  order: number
): Promise<string> {
  const sanitized = sanitizeLinkPayload(uid, input);
  const linksCol = collection(db, 'profiles', uid, 'links');
  const newLinkRef = doc(linksCol);
  const boundedOrder = Math.max(0, Math.min(1000, Math.floor(order)));

  try {
    const batch = writeBatch(db);
    batch.set(newLinkRef, {
      ...sanitized,
      order: boundedOrder,
      clicks: 0,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
    return newLinkRef.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `profiles/${uid}/links/${newLinkRef.id}`);
  }
}

export async function updateLink(
  uid: string,
  linkId: string,
  input: LinkInput,
  order: number
): Promise<void> {
  const sanitized = sanitizeLinkPayload(uid, input);
  const linkRef = doc(db, 'profiles', uid, 'links', linkId);
  const boundedOrder = Math.max(0, Math.min(1000, Math.floor(order)));

  try {
    const batch = writeBatch(db);
    batch.update(linkRef, {
      title: sanitized.title,
      subtitle: sanitized.subtitle,
      url: sanitized.url,
      platform: sanitized.platform,
      iconId: sanitized.iconId,
      category: sanitized.category,
      accentColor: sanitized.accentColor,
      isActive: sanitized.isActive,
      isFeatured: sanitized.isFeatured,
      order: boundedOrder,
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `profiles/${uid}/links/${linkId}`);
  }
}

export async function deleteLink(uid: string, linkId: string): Promise<void> {
  const path = `profiles/${uid}/links/${linkId}`;
  try {
    await deleteDoc(doc(db, 'profiles', uid, 'links', linkId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function swapLinkOrders(
  uid: string,
  first: SocialLink,
  second: SocialLink
): Promise<void> {
  const batch = writeBatch(db);
  batch.update(doc(db, 'profiles', uid, 'links', first.id), {
    order: second.order,
    updatedAt: serverTimestamp(),
  });
  batch.update(doc(db, 'profiles', uid, 'links', second.id), {
    order: first.order,
    updatedAt: serverTimestamp(),
  });

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `profiles/${uid}/links`);
  }
}

export async function recordOwnerPreviewClick(uid: string, linkId: string): Promise<void> {
  const linkRef = doc(db, 'profiles', uid, 'links', linkId);
  try {
    const batch = writeBatch(db);
    batch.update(linkRef, {
      clicks: increment(1),
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `profiles/${uid}/links/${linkId}`);
  }
}

export async function seedStarterLinks(uid: string, starterItems: LinkInput[]): Promise<void> {
  const batch = writeBatch(db);
  const linksCol = collection(db, 'profiles', uid, 'links');

  starterItems.slice(0, 6).forEach((item, index) => {
    const sanitized = sanitizeLinkPayload(uid, item);
    const ref = doc(linksCol);
    batch.set(ref, {
      ...sanitized,
      order: index,
      clicks: 0,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  });

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `profiles/${uid}/links`);
  }
}

export function buildLinksQuery(uid: string) {
  return query(
    collection(db, 'profiles', uid, 'links'),
    where('ownerId', '==', uid),
    limit(VALIDATION_LIMITS.MAX_LINKS)
  );
}
