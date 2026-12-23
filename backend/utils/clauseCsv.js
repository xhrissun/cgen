import { Parser } from 'json2csv';

// Column order matches cgen-clauses-template.csv
const FIELDS = [
  'clause_number', 'title', 'content', 'clause_type',
  'sort_order', 'is_before_witnesseth', 'is_fixed', 'groups'
];

const yesNo = (value) => (value ? 'yes' : 'no');

// Membership comes from ClauseGroup.clauses (what the Clause Groups screen
// edits), not from the legacy Clause.groups string array.
export function buildClauseCsv(clauses, groups) {
  const groupNames = new Map();
  for (const group of groups) {
    for (const clauseId of new Set((group.clauses || []).map(String))) {
      if (!groupNames.has(clauseId)) groupNames.set(clauseId, []);
      groupNames.get(clauseId).push(group.name);
    }
  }

  // Same ordering as GET /clauses/all
  const sorted = [...clauses].sort(
    (a, b) => (a.sortOrder ?? a.clauseNumber) - (b.sortOrder ?? b.clauseNumber)
  );

  const rows = sorted.map(c => ({
    clause_number: c.clauseNumber,
    title: c.title || '',
    content: c.content,
    clause_type: c.clauseType || 'NORMAL',
    sort_order: c.sortOrder ?? '',
    is_before_witnesseth: yesNo(c.isBeforeWitnesseth),
    is_fixed: yesNo(c.isFixed),
    groups: (groupNames.get(String(c._id)) || []).join('; ')
  }));

  // BOM so Excel reads ñ, curly quotes and ₱ correctly
  return '\uFEFF' + new Parser({ fields: FIELDS }).parse(rows);
}