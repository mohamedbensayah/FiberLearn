import type { PonIssue } from './pon';

type Language = 'en' | 'fr' | 'ar';

// validatePonDesign reports in English; this maps each report to the interface language.
const rules: Array<[RegExp, string, string]> = [
  [/^Name must/, 'Le nom doit contenir de 1 à 160 caractères.', 'يجب أن يكون الاسم بين حرف واحد و160 حرفاً.'],
  [/^OLT power/, 'La puissance OLT doit être entre -60 et 30 dBm.', 'قدرة OLT يجب أن تكون بين ‎-60 و30 dBm.'],
  [/^Required margin/, 'La marge requise doit être entre 0 et 30 dB.', 'الهامش المطلوب يجب أن يكون بين 0 و30 dB.'],
  [/^A design needs 2/, 'La conception doit contenir de 2 à 200 éléments.', 'يجب أن يحتوي التصميم على 2 إلى 200 عنصر.'],
  [/^A design needs 1/, 'La conception doit contenir de 1 à 400 liaisons.', 'يجب أن يحتوي التصميم على 1 إلى 400 وصلة.'],
  [/^Splitter ratio/, 'Le rapport du diviseur doit être un entier de 2 à 128.', 'نسبة المقسم يجب أن تكون عدداً صحيحاً من 2 إلى 128.'],
  [/^Splitter excess/, 'La perte excédentaire doit être entre 0 et 30 dB.', 'الفقد الزائد للمقسم يجب أن يكون بين 0 و30 dB.'],
  [/^ONT sensitivity/, 'La sensibilité ONT doit être entre -60 et 10 dBm.', 'حساسية ONT يجب أن تكون بين ‎-60 و10 dBm.'],
  [/^Invalid /, 'Valeur de liaison vide ou hors limites.', 'قيمة فارغة أو خارج الحدود في إحدى الوصلات.'],
  [/^Splitter capacity/, 'Trop de sorties pour le rapport de ce diviseur.', 'عدد المخارج يتجاوز سعة هذا المقسم.'],
  [/^Splitter must feed/, 'Ce diviseur n’alimente aucun élément.', 'هذا المقسم لا يغذي أي عنصر.'],
  [/exactly one parent/, 'Chaque diviseur et ONT doit avoir un seul parent.', 'يجب أن يكون لكل مقسم و ONT أب واحد.'],
  [/loop/, 'La topologie contient une boucle.', 'المخطط يحتوي على حلقة.'],
  [/disconnected/, 'Certains éléments ne sont pas reliés.', 'توجد عناصر غير متصلة.'],
];

export function ponIssueMessage(language: Language, issue: PonIssue): string {
  if (language === 'en') return issue.message;
  const rule = rules.find(([pattern]) => pattern.test(issue.message));
  if (!rule) return language === 'fr' ? 'Structure du réseau non valide.' : 'بنية المخطط غير صالحة.';
  return language === 'fr' ? rule[1] : rule[2];
}

// Names the node or link a report is about, so the user can find it.
export function ponIssueSubject(issue: PonIssue, nodes: Array<{ id: string; label: string }>, links: Array<{ id: string; from: string; to: string }>): string {
  const label = (id: string) => nodes.find((node) => node.id === id)?.label ?? id;
  const [root, index] = issue.field.split('.');
  const link = root === 'links' && index !== undefined ? links[Number(index)] : links.find((item) => item.id === issue.field);
  if (link) return `${label(link.from)} → ${label(link.to)}`;
  if (root === 'nodes' && index !== undefined) return nodes[Number(index)]?.label ?? '';
  return nodes.find((node) => node.id === issue.field)?.label ?? '';
}
