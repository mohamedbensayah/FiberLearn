import { useEffect, useState } from 'react';
import { authClient } from './auth';
import { ApiError, cloudErrorKind, cloudErrorMessages } from './cloudErrors';
import { validatePonDesign, type PonDesign } from './pon';
import { apiUrl } from './apiUrl';
import './cloud-projects.css';

type Language = 'en' | 'fr' | 'ar';
type Summary = { id: string; slug: string; name: string; description: string; kind: string | null; current_revision: number };
type Details = Summary & { document: { kind?: string; design?: unknown } };
type Revision = { revision: number; created_at: string };
const labels = {
  en: { title: 'PON CLOUD PROJECTS', subtitle: 'Save branched OLT / splitter / ONT designs to your account.', signIn: 'Sign in above to use cloud projects.', save: 'Save PON to cloud', saveChanges: 'Save changes', saveNew: 'Save as new', load: 'Load', history: 'History', restore: 'Open revision', remove: 'Delete', refresh: 'Refresh', empty: 'No PON cloud projects yet.', saved: 'PON design saved to your account.', loaded: 'PON design loaded.', restored: 'Revision opened. Save to make it current.', deleted: 'Project deleted.', confirm: 'Permanently delete this PON project?', invalid: 'This project is not a valid branched PON design.', revision: 'Revision' },
  fr: { title: 'PROJETS PON CLOUD', subtitle: 'Enregistrez les conceptions OLT / diviseurs / ONT dans votre compte.', signIn: 'Connectez-vous pour utiliser les projets cloud.', save: 'Enregistrer PON', saveChanges: 'Enregistrer les modifications', saveNew: 'Enregistrer comme nouveau', load: 'Charger', history: 'Historique', restore: 'Ouvrir la révision', remove: 'Supprimer', refresh: 'Actualiser', empty: 'Aucun projet PON cloud.', saved: 'Conception PON enregistrée.', loaded: 'Conception PON chargée.', restored: 'Révision ouverte. Enregistrez pour la rendre actuelle.', deleted: 'Projet supprimé.', confirm: 'Supprimer définitivement ce projet PON ?', invalid: 'Ce projet ne contient pas une conception PON valide.', revision: 'Révision' },
  ar: { title: 'مشاريع PON السحابية', subtitle: 'احفظ تصاميم OLT والمقسمات وONT داخل حسابك.', signIn: 'سجّل الدخول أعلاه لاستخدام المشاريع السحابية.', save: 'حفظ PON في السحابة', saveChanges: 'حفظ التعديلات', saveNew: 'حفظ كنسخة جديدة', load: 'تحميل', history: 'السجل', restore: 'فتح المراجعة', remove: 'حذف', refresh: 'تحديث', empty: 'لا توجد مشاريع PON سحابية بعد.', saved: 'تم حفظ تصميم PON في حسابك.', loaded: 'تم تحميل تصميم PON.', restored: 'فُتحت المراجعة. احفظ لجعلها الحالية.', deleted: 'تم حذف المشروع.', confirm: 'هل تريد حذف مشروع PON نهائياً؟', invalid: 'المشروع لا يحتوي على تصميم PON صالح.', revision: 'المراجعة' },
};
async function token() {
  const { data, error } = await authClient.token();
  if (error || !data?.token) throw new ApiError(401);
  return data.token;
}
async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const bearer = await token();
  const response = await fetch(apiUrl(path), { ...init, headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${bearer}` } });
  if (!response.ok) {
    const payload = await response.json().catch(() => null) as { detail?: { current_revision?: number } } | null;
    throw new ApiError(response.status, payload?.detail?.current_revision);
  }
  if (response.status === 204) return undefined as T;
  return response.json() as Promise<T>;
}
function validPon(value: unknown): value is PonDesign { return validatePonDesign(value).length === 0; }

export default function PonCloudProjectsPanel({ language, design, onLoad }: { language: Language; design: PonDesign; onLoad: (design: PonDesign) => void }) {
  const t = labels[language];
  const { data: session, isPending } = authClient.useSession();
  const [projects, setProjects] = useState<Summary[]>([]);
  const [selectedId, setSelectedId] = useState('');
  const [revision, setRevision] = useState(0);
  const [history, setHistory] = useState<{ id: string; items: Revision[] } | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [failed, setFailed] = useState(false);
  const showError = (error: unknown) => {
    setFailed(true);
    const kind = cloudErrorKind(error);
    const suffix = error instanceof ApiError && kind === 'conflict' ? ` (${t.revision} ${error.currentRevision})` : '';
    setMessage(cloudErrorMessages[language][kind] + suffix);
  };
  const refresh = async () => {
    setBusy(true);
    try {
      const result = await request<{ items: Summary[] }>('/api/v1/projects?limit=100');
      setProjects(result.items.filter((item) => item.kind === 'fiberlearn-branched-pon'));
    } catch (error) { showError(error); } finally { setBusy(false); }
  };
  useEffect(() => {
    let active = true;
    if (!session?.user) { setProjects([]); setSelectedId(''); setRevision(0); return () => { active = false; }; }
    setBusy(true);
    void request<{ items: Summary[] }>('/api/v1/projects?limit=100')
      .then((result) => { if (active) setProjects(result.items.filter((item) => item.kind === 'fiberlearn-branched-pon')); })
      .catch((error) => { if (active) showError(error); })
      .finally(() => { if (active) setBusy(false); });
    return () => { active = false; };
  }, [session?.user?.id, language]);
  const save = async (asNew = false) => {
    if (!validPon(design)) { setFailed(true); setMessage(t.invalid); return; }
    setBusy(true); setMessage(''); setFailed(false);
    try {
      const selected = projects.find((item) => item.id === selectedId);
      const payload = { name: design.name.trim(), description: 'FiberLearn branched PON design', document: { kind: 'fiberlearn-branched-pon', design }, schema_version: 1 };
      const saved = selected && !asNew
        ? await request<Summary>(`/api/v1/projects/${selected.id}`, { method: 'PATCH', body: JSON.stringify({ ...payload, expected_revision: revision || selected.current_revision }) })
        : await request<Summary>('/api/v1/projects', { method: 'POST', body: JSON.stringify(payload) });
      setSelectedId(saved.id); setRevision(saved.current_revision);
      const result = await request<{ items: Summary[] }>('/api/v1/projects?limit=100');
      setProjects(result.items.filter((item) => item.kind === 'fiberlearn-branched-pon'));
      setMessage(t.saved);
    } catch (error) { showError(error); } finally { setBusy(false); }
  };
  const load = async (project: Summary, targetRevision?: number) => {
    setBusy(true); setMessage(''); setFailed(false);
    try {
      const url = targetRevision ? `/api/v1/projects/${project.id}/revisions/${targetRevision}` : `/api/v1/projects/${project.id}`;
      const result = await request<Details>(url);
      if (result.document?.kind !== 'fiberlearn-branched-pon' || !validPon(result.document.design)) throw new Error('invalid-pon');
      onLoad(result.document.design);
      setSelectedId(project.id); setRevision(project.current_revision);
      setMessage(targetRevision ? t.restored : t.loaded);
    } catch (error) {
      if (error instanceof Error && error.message === 'invalid-pon') { setFailed(true); setMessage(t.invalid); }
      else showError(error);
    } finally { setBusy(false); }
  };
  const toggleHistory = async (project: Summary) => {
    if (history?.id === project.id) { setHistory(null); return; }
    setBusy(true);
    try {
      const result = await request<{ items: Revision[] }>(`/api/v1/projects/${project.id}/revisions`);
      setHistory({ id: project.id, items: result.items });
    } catch (error) { showError(error); } finally { setBusy(false); }
  };
  const remove = async (project: Summary) => {
    if (!window.confirm(`${t.confirm}\n${project.name}`)) return;
    setBusy(true);
    try {
      await request<void>(`/api/v1/projects/${project.id}`, { method: 'DELETE' });
      setProjects((items) => items.filter((item) => item.id !== project.id));
      if (selectedId === project.id) { setSelectedId(''); setRevision(0); }
      setMessage(t.deleted);
    } catch (error) { showError(error); } finally { setBusy(false); }
  };
  const selected = projects.find((item) => item.id === selectedId);
  return <section className="workspace-panel cloud-projects" aria-label={t.title}>
    <div className="cloud-projects-heading"><div><div className="eyebrow">{t.title}</div><p>{t.subtitle}</p></div>
      {session?.user && <button type="button" className="workspace-button secondary" onClick={() => void refresh()} disabled={busy}>{t.refresh}</button>}
    </div>
    {isPending ? <p className="workspace-note">…</p> : !session?.user ? <p className="workspace-note">{t.signIn}</p> : <>
      <div className="cloud-project-list">{projects.length === 0 && !busy ? <p className="workspace-note">{t.empty}</p> : projects.map((project) => <div className={`cloud-project-row ${selectedId === project.id ? 'selected' : ''}`} key={project.id}>
        <div className="cloud-project-select"><strong>{project.name}</strong><span>{t.revision} {project.current_revision} · {project.slug}</span></div>
        <button type="button" className="workspace-button secondary" onClick={() => void load(project)} disabled={busy}>{t.load}</button>
        <button type="button" className="workspace-button secondary" onClick={() => void toggleHistory(project)} disabled={busy} aria-expanded={history?.id === project.id}>{t.history}</button>
        <button type="button" className="workspace-button secondary" onClick={() => void remove(project)} disabled={busy}>{t.remove}</button>
        {history?.id === project.id && <ul className="cloud-project-history">{history.items.map((item) => <li key={item.revision}><span>{t.revision} {item.revision} · {new Date(item.created_at).toLocaleString(language)}</span>{item.revision !== project.current_revision && <button type="button" className="workspace-button secondary" onClick={() => void load(project, item.revision)} disabled={busy}>{t.restore}</button>}</li>)}</ul>}
      </div>)}</div>
      <div className="cloud-project-actions"><button type="button" className="workspace-button primary" onClick={() => void save(false)} disabled={busy || !validPon(design)}>{selected ? t.saveChanges : t.save}</button>{selected && <button type="button" className="workspace-button secondary" onClick={() => void save(true)} disabled={busy || !validPon(design)}>{t.saveNew}</button>}</div>
    </>}
    {message && <p className={failed ? 'workspace-warning' : 'workspace-success'} role="status">{message}</p>}
  </section>;
}
