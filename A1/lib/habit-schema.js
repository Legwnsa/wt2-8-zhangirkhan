const CATEGORIES = ['health', 'sport', 'study', 'work', 'mindfulness', 'other'];
const FREQUENCIES = ['daily', 'weekly'];
const SORT_FIELDS = ['name', 'startDate', 'targetPerWeek'];

const habitSchema = {
  name: { label: 'Name', type: 'string', required: true, min: 2, max: 80 },
  frequency: { label: 'Frequency', type: 'enum', required: true, values: FREQUENCIES },
  targetPerWeek: { label: 'Target per week', type: 'integer', required: true, min: 1, max: 7 },
  category: { label: 'Category', type: 'enum', required: true, values: CATEGORIES },
  startDate: { label: 'Start date', type: 'date', required: true },
  archived: { label: 'Archived', type: 'boolean' },
};

module.exports = { CATEGORIES, FREQUENCIES, SORT_FIELDS, habitSchema };
