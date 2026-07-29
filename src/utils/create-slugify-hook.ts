import type { FieldHook } from 'payload/types';

function format(value: string): string {
  return value
    .replace(/ /g, '-')
    .replace(/[^\w-\/]+/g, '')
    .toLowerCase();
}

function createSlugifyHook(fallback: string): FieldHook {
  return ({ operation, value, originalDoc, data }) => {
    if (typeof value === 'string') {
      return format(value);
    }

    if (operation === 'create') {
      const fallbackData = data?.[fallback] || originalDoc?.[fallback];

      if (fallbackData && typeof fallbackData === 'string') {
        return format(fallbackData);
      }
    }

    return value;
  };
}

export default createSlugifyHook;
