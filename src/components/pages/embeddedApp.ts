import { appGroupId } from '../../appUrl';

/*
 * The app record a statically generated app page embeds (scripts/seo/generate.ts), read once at load. It only
 * applies to the app whose page was loaded; later in-app navigation won't match its id.
 *
 * The generator also embeds `_extras` (similar apps and condition/approach links) in the same JSON. They're
 * split off here so the record handed to the rest of the site is exactly the database record.
 */
const parsed = (() => {
  try {
    const json = document.getElementById('mind-app-data')?.textContent;
    return json ? JSON.parse(json) : undefined;
  } catch {
    return undefined;
  }
})();

const { _extras, ...record } = parsed ?? {};

export const EMBEDDED_APP: any = parsed ? record : undefined;

export const embeddedExtrasFor = (app: any) => (EMBEDDED_APP && _extras && appGroupId(app) === appGroupId(EMBEDDED_APP) ? _extras : undefined);
