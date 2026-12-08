'use client';

import type { BusinessType } from '@vyaparflow/shared-types';

interface DynamicMetadataFieldsProps {
  businessType: BusinessType;
  metadata: Record<string, string>;
  onChange: (next: Record<string, string>) => void;
}

export function DynamicMetadataFields({
  businessType,
  metadata,
  onChange,
}: DynamicMetadataFieldsProps) {
  const setField = (key: string, value: string) => {
    onChange({ ...metadata, [key]: value });
  };

  if (businessType === 'ELECTRONICS') {
    return (
      <div className="grid gap-3 sm:grid-cols-2">
        <input
          type="text"
          value={metadata.brand ?? ''}
          onChange={(e) => setField('brand', e.target.value)}
          placeholder="Brand"
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
        />
        <input
          type="text"
          value={metadata.model ?? ''}
          onChange={(e) => setField('model', e.target.value)}
          placeholder="Model"
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
        />
        <input
          type="text"
          value={metadata.serialOrImei ?? ''}
          onChange={(e) => setField('serialOrImei', e.target.value)}
          placeholder="Serial / IMEI"
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
        />
        <input
          type="number"
          value={metadata.warrantyMonths ?? ''}
          onChange={(e) => setField('warrantyMonths', e.target.value)}
          placeholder="Warranty (months)"
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
        />
      </div>
    );
  }

  if (businessType === 'FOOD_BEVERAGE') {
    return (
      <div className="grid gap-3 sm:grid-cols-2">
        <input
          type="text"
          value={metadata.batchNumber ?? ''}
          onChange={(e) => setField('batchNumber', e.target.value)}
          placeholder="Batch Number"
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
        />
        <input
          type="date"
          value={metadata.expiryDate ?? ''}
          onChange={(e) => setField('expiryDate', e.target.value)}
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
        />
        <input
          type="number"
          value={metadata.prepTimeMins ?? ''}
          onChange={(e) => setField('prepTimeMins', e.target.value)}
          placeholder="Prep time (mins)"
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
        />
        <label className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300">
          <input
            type="checkbox"
            checked={metadata.isVeg === 'true'}
            onChange={(e) => setField('isVeg', e.target.checked ? 'true' : 'false')}
            className="h-4 w-4 rounded border-slate-300"
          />
          Vegetarian item
        </label>
      </div>
    );
  }

  if (businessType === 'SERVICE_CENTER') {
    return (
      <div className="grid gap-3 sm:grid-cols-2">
        <input
          type="number"
          value={metadata.estimatedDurationMins ?? ''}
          onChange={(e) => setField('estimatedDurationMins', e.target.value)}
          placeholder="Estimated duration (mins)"
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
        />
        <label className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300">
          <input
            type="checkbox"
            checked={metadata.includesParts === 'true'}
            onChange={(e) =>
              setField('includesParts', e.target.checked ? 'true' : 'false')
            }
            className="h-4 w-4 rounded border-slate-300"
          />
          Includes spare parts
        </label>
      </div>
    );
  }

  return (
    <input
      type="text"
      value={metadata.notes ?? ''}
      onChange={(e) => setField('notes', e.target.value)}
      placeholder="Additional item notes"
      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
    />
  );
}
