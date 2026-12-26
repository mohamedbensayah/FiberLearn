import { useEffect, useState } from 'react';
import { authClient } from './auth';
import { hasDesignShape, type Design } from './optical';
import './cloud-projects.css';

type Language = 'en' | 'fr' | 'ar';
type ProjectSummary = {
  id: string;
  slug: string;
  name: string;
  description: string;
  schema_version: number;
  current_revision: number;
  updated_at: string;
};
type ProjectDetails = ProjectSummary & { document: Record<string, unknown> };
type Revision = { revision: number; created_at: string };
type Props = { language: Language; design: Design; canSave: boolean; onLoad: (design: Design) => void };

const labels = {
  en: {
    title: 'CLOUD PROJECTS', subtitle: 'Keep this network design in your FiberLearn account.',
    signIn: 'Sign in above to use cloud projects.', refresh: 'Refresh', save: 'Save to cloud',
    saveChanges: 'Save changes to', history: 'History', restore: 'Restore', restored: 'Old revision opened. Press save to make it the latest.', remove: 'Delete', confirmDelete: 'Delete this cloud project permanently?', deleted: 'Project deleted.', saveNew: 'Save as new', load: 'Load', empty: 'No cloud projects yet.',
    saved: 'Project saved to your account.', loaded: 'Cloud project loaded.',
    failed: 'Cloud storage is unavailable. Please try again.', name: 'Project', revision: 'Revision',
    conflict: 'This project changed elsewhere. Refresh the list and load the latest version before saving.',
    invalid: 'This project does not contain a FiberLearn network design.',
  },
  fr: {
    title: 'PROJETS CLOUD', subtitle: 'Conservez cette conception réseau dans votre compte FiberLearn.',
    signIn: 'Connectez-vous ci-dessus pour utiliser les projets cloud.', refresh: 'Actualiser', save: 'Enregistrer dans le cloud',
    saveChanges: 'Enregistrer les modifications dans', history: 'Historique', restore: 'Restaurer', restored: 'Ancienne révision ouverte. Enregistrez pour en faire la dernière.', remove: 'Supprimer', confirmDelete: 'Supprimer définitivement ce projet cloud ?', deleted: 'Projet supprimé.', saveNew: 'Enregistrer comme nouveau', load: 'Charger',
    empty: 'Aucun projet cloud pour le moment.', saved: 'Projet enregistré dans votre compte.', loaded: 'Projet cloud chargé.',
    failed: 'Stockage cloud indisponible. Réessayez.', name: 'Projet', revision: 'Révision',
    conflict: 'Ce projet a changé ailleurs. Actualisez la liste et chargez la dernière version avant l’enregistrement.',
    invalid: 'Ce projet ne contient pas de conception réseau FiberLearn.',
  },
  ar: {
    title: 'المشاريع السحابية', subtitle: 'احتفظ بتصميم الشبكة في حسابك على FiberLearn.',
    signIn: 'سجّل الدخول من الأعلى لاستخدام المشاريع السحابية.', refresh: 'تحديث', save: 'حفظ في السحابة',
    saveChanges: 'حفظ التعديلات في', history: 'السجل', restore: 'استرجاع', restored: 'فُتحت نسخة قديمة. اضغط حفظ لجعلها الأحدث.', remove: 'حذف', confirmDelete: 'هل تريد حذف هذا المشروع السحابي نهائياً؟', deleted: 'تم حذف المشروع.', saveNew: 'حفظ كمشروع جديد', load: 'تحميل',
    empty: 'لا توجد مشاريع سحابية بعد.', saved: 'تم حفظ المشروع في حسابك.', loaded: 'تم تحميل المشروع السحابي.',
    failed: 'التخزين السحابي غير متاح. حاول مجدداً.', name: 'المشروع', revision: 'المراجعة',
    conflict: 'تغير المشروع في مكان آخر. حدّث القائمة وحمّل آخر نسخة قبل الحفظ.',
    invalid: 'هذا المشروع لا يحتوي على تصميم شبكة متوافق مع FiberLearn.',
  },
};

async function accessToken(): Promise<string> {
  const { data, error } = await authClient.token();
  if (error || !data?.token) throw new Error('Authentication token unavailable');
  return data.token;
}

class ApiError extends Error {
  constructor(readonly status: number, readonly currentRevision?: number) {
    super(`HTTP ${status}`);
  }
}

async function apiRequest<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = await accessToken();
  const response = await fetch(path, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
  });
  if (!response.ok) {
    const payload = await response.json().catch(() => null) as { detail?: unknown } | null;
    const detail = payload?.detail as { current_revision?: unknown } | undefined;
    const revision = typeof detail?.current_revision === 'number' ? detail.current_revision : undefined;
    throw new ApiError(response.status, revision);
  }
  if (response.status === 204) return undefined as T;
  return response.json() as Promise<T>;
}

export default function CloudProjectsPanel({ language, design, canSave, onLoad }: Props) {
  const t = labels[language];
  const { data: session, isPending } = authClient.useSession();
  const [projects, setProjects] = useState<ProjectSummary[]>([]);
  const [selectedId, setSelectedId] = useState('');
  const [selectedRevision, setSelectedRevision] = useState(0);
  const [history, setHistory] = useState<{ id: string; items: Revision[] } | null>(null);
  const [busy, setBusy] = useState(false);
  // selectedId is set only by loading or saving, so "save changes" never targets an unopened project.
  const [message, setMessage] = useState('');
  const [error, setError] = useState(false);

  async function refreshProjects() {
    setBusy(true);
    setMessage('');
    setError(false);
    try {
      const response = await apiRequest<{ items: ProjectSummary[] }>('/api/v1/projects?limit=100');
      setProjects(response.items);
      setHistory(null);
      if (selectedId && !response.items.some((project) => project.id === selectedId)) {
        setSelectedId('');
        setSelectedRevision(0);
      }
    } catch {
      setError(true);
      setMessage(t.failed);
    } finally {
      setBusy(false);
    }
  }

  useEffect(() => {
    let active = true;
    if (!session?.user) {
      setProjects([]);
      setHistory(null);
      setSelectedId('');
      setSelectedRevision(0);
      return () => { active = false; };
    }
    setBusy(true);
    void apiRequest<{ items: ProjectSummary[] }>('/api/v1/projects?limit=100')
      .then((response) => { if (active) setProjects(response.items); })
      .catch(() => { if (active) { setError(true); setMessage(t.failed); } })
      .finally(() => { if (active) setBusy(false); });
    return () => { active = false; };
  }, [session?.user?.id, t.failed]);

  async function saveProject(asNew: boolean) {
    setBusy(true);
    setMessage('');
    setError(false);
    const payload = {
      name: design.name.trim() || 'FTTH access link',
      description: 'FiberLearn optical access network design',
      document: { kind: 'fiberlearn-network-design', design },
      schema_version: 1,
    };
    try {
      const selected = projects.find((project) => project.id === selectedId);
      const saved = selected && !asNew
        ? await apiRequest<ProjectSummary>(`/api/v1/projects/${selected.id}`, {
            method: 'PATCH',
            body: JSON.stringify({ ...payload, expected_revision: selectedRevision || selected.current_revision }),
          })
        : await apiRequest<ProjectSummary>('/api/v1/projects', {
            method: 'POST',
            body: JSON.stringify(payload),
          });
      setSelectedId(saved.id);
      setSelectedRevision(saved.current_revision);
      await refreshProjects();
      setError(false);
      setMessage(t.saved);
    } catch (reason) {
      const conflict = reason instanceof ApiError && reason.currentRevision !== undefined ? reason.currentRevision : null;
      setError(true);
      setMessage(conflict === null ? t.failed : `${t.conflict} (${t.revision} ${conflict})`);
    } finally {
      setBusy(false);
    }
  }

  async function loadProject(project: ProjectSummary) {
    setBusy(true);
    setMessage('');
    setError(false);
    try {
      const loaded = await apiRequest<ProjectDetails>(`/api/v1/projects/${project.id}`);
      const document = loaded.document as { kind?: string; design?: Design };
      if (document?.kind !== 'fiberlearn-network-design' || !hasDesignShape(document.design)) {
        throw new Error('invalid project document');
      }
      onLoad(document.design);
      setSelectedId(loaded.id);
      setSelectedRevision(loaded.current_revision);
      setMessage(t.loaded);
    } catch (reason) {
      setError(true);
      setMessage(reason instanceof Error && reason.message === 'invalid project document' ? t.invalid : t.failed);
    } finally {
      setBusy(false);
    }
  }

  async function deleteProject(project: ProjectSummary) {
    if (!window.confirm(`${t.confirmDelete}\n${project.name}`)) return;
    setBusy(true);
    setMessage('');
    setError(false);
    try {
      await apiRequest<void>(`/api/v1/projects/${project.id}`, { method: 'DELETE' });
      setProjects((current) => current.filter((item) => item.id !== project.id));
      if (selectedId === project.id) {
        setSelectedId('');
        setSelectedRevision(0);
      }
      setMessage(t.deleted);
    } catch {
      setError(true);
      setMessage(t.failed);
    } finally {
      setBusy(false);
    }
  }

  async function toggleHistory(project: ProjectSummary) {
    if (history?.id === project.id) { setHistory(null); return; }
    setBusy(true);
    setMessage('');
    setError(false);
    try {
      const response = await apiRequest<{ items: Revision[] }>(`/api/v1/projects/${project.id}/revisions`);
      setHistory({ id: project.id, items: response.items });
    } catch {
      setError(true);
      setMessage(t.failed);
    } finally {
      setBusy(false);
    }
  }

  // Restoring only opens the old design; saving appends a new revision, so nothing is lost.
  async function restoreRevision(project: ProjectSummary, revision: number) {
    setBusy(true);
    setMessage('');
    setError(false);
    try {
      const old = await apiRequest<{ document: { kind?: string; design?: unknown } }>(`/api/v1/projects/${project.id}/revisions/${revision}`);
      if (old.document?.kind !== 'fiberlearn-network-design' || !hasDesignShape(old.document.design)) throw new Error('invalid project document');
      onLoad(old.document.design);
      setSelectedId(project.id);
      setSelectedRevision(project.current_revision);
      setMessage(t.restored);
    } catch (reason) {
      setError(true);
      setMessage(reason instanceof Error && reason.message === 'invalid project document' ? t.invalid : t.failed);
    } finally {
      setBusy(false);
    }
  }

  const openProject = projects.find((project) => project.id === selectedId);

  return (
    <section className="workspace-panel cloud-projects" aria-label={t.title}>
      <div className="cloud-projects-heading">
        <div><div className="eyebrow">{t.title}</div><p>{t.subtitle}</p></div>
        {session?.user && <button type="button" className="workspace-button secondary" onClick={() => void refreshProjects()} disabled={busy}>{t.refresh}</button>}
      </div>
      {isPending ? <p className="workspace-note">…</p> : !session?.user ? <p className="workspace-note">{t.signIn}</p> : (
        <>
          <div className="cloud-project-list">
            {projects.length === 0 && !busy ? <p className="workspace-note">{t.empty}</p> : projects.map((project) => (
              <div className={`cloud-project-row ${selectedId === project.id ? 'selected' : ''}`} key={project.id}>
                <div className="cloud-project-select">
                  <strong>{project.name}</strong>
                  <span>{t.revision} {project.current_revision} · {project.slug}</span>
                </div>
                <button type="button" className="workspace-button secondary" onClick={() => void loadProject(project)} disabled={busy}>{t.load}</button>
                <button type="button" className="workspace-button secondary" onClick={() => void toggleHistory(project)} disabled={busy} aria-expanded={history?.id === project.id}>{t.history}</button>
                <button type="button" className="workspace-button secondary" onClick={() => void deleteProject(project)} disabled={busy}>{t.remove}</button>
                {history?.id === project.id && (
                  <ul className="cloud-project-history">
                    {history.items.map((item) => (
                      <li key={item.revision}>
                        <span>{t.revision} {item.revision} · {new Date(item.created_at).toLocaleString(language)}</span>
                        {item.revision !== project.current_revision && <button type="button" className="workspace-button secondary" onClick={() => void restoreRevision(project, item.revision)} disabled={busy}>{t.restore}</button>}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
          <div className="cloud-project-actions">
            <button type="button" className="workspace-button primary" onClick={() => void saveProject(false)} disabled={busy || !canSave}>{openProject ? `${t.saveChanges} «${openProject.name}»` : t.save}</button>
            {openProject && <button type="button" className="workspace-button secondary" onClick={() => void saveProject(true)} disabled={busy || !canSave}>{t.saveNew}</button>}
          </div>
        </>
      )}
      {message && <p className={error ? 'workspace-warning' : 'workspace-success'} role="status">{message}</p>}
    </section>
  );
}
