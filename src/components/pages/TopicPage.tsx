import * as React from 'react';
import { Box, Button, Typography, Chip, Divider, Link as MuiLink } from '@mui/material';
import * as Icons from '@mui/icons-material';
import { useHistory, useLocation } from 'react-router';
import { Link as RouterLink } from 'react-router-dom';
import { useLanguage, useT } from '../../i18n';
import { publicUrl } from '../../helpers';
import { withReplacement } from '../../database/models/Application';
import { useTableFilterUpdate } from '../application/GenericTable/store';
import { parseTopicPath, topicPath, type TopicKind, type TopicListEntry } from '../../seo/topics';
import { text } from '../../seo/pageText';
import { useFullScreen } from '../../hooks';
import { isIosApp } from '../../native/platform';

/*
 * Condition and treatment-approach pages: /conditions/<slug>, /approaches/<slug> (+ /fr, /de). The page is
 * generated at build time (scripts/seo/generate.ts) with its data embedded; this renders that data in the
 * site's own layout. Strictly factual: what raters recorded in each app's latest approved evaluation,
 * listed alphabetically, never ranked. See src/seo/topics.ts.
 */

interface TopicData {
  kind: TopicKind;
  value: string;
  slug: string;
  filter: string;
  stats: { total: number; totallyFree: number; privacyPolicy: number; supportingStudies: number; ios: number; android: number };
  apps: TopicListEntry[];
}

// Read once at load; it only applies to the page that was loaded.
const EMBEDDED_TOPIC: TopicData | undefined = (() => {
  try {
    const json = document.getElementById('mind-topic-data')?.textContent;
    return json ? JSON.parse(json) : undefined;
  } catch {
    return undefined;
  }
})();

const DEFAULT_TITLE = 'MIND: Find and Compare Mental Health Apps'; // matches index.html
const DATE_LOCALE = { en: 'en-US', fr: 'fr-FR', de: 'de-DE' };

export default function TopicPage() {
  const t = useT();
  const { pathname } = useLocation();
  const history = useHistory();
  const [lang, setLang] = useLanguage();
  const sm = useFullScreen('sm');
  const tableFilterUpdate = useTableFilterUpdate();
  const parsed = parseTopicPath(pathname);
  const data = EMBEDDED_TOPIC && parsed && EMBEDDED_TOPIC.slug === parsed.slug && EMBEDDED_TOPIC.kind === parsed.kind ? EMBEDDED_TOPIC : undefined;

  // Same language handling as app pages: a /fr or /de address sets the language on arrival, then the address
  // follows the interface language.
  const urlLanguage = parsed && parsed.lang !== 'en' ? parsed.lang : null;
  const arrivalApplied = React.useRef(!urlLanguage);
  React.useEffect(() => {
    if (urlLanguage && urlLanguage !== lang) setLang(urlLanguage);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  React.useEffect(() => {
    if (!parsed) return;
    if (!arrivalApplied.current) {
      if (lang !== urlLanguage) return;
      arrivalApplied.current = true;
    }
    const canonical = topicPath(parsed, lang);
    if (canonical.toLowerCase() !== pathname.toLowerCase()) history.replace(canonical);
  }, [lang, pathname, parsed, history, urlLanguage]);

  const topic = data ? t(data.value) : '';
  const vars = data ? { topic, count: data.stats.total, ...data.stats } : {};

  React.useEffect(() => {
    if (!data) return;
    document.title = t(text.topicTitle, vars);
    return () => {
      document.title = DEFAULT_TITLE;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data, lang]);

  const openInLibrary = React.useCallback(() => {
    if (!data) return;
    tableFilterUpdate('Applications', { [data.filter]: [data.value] });
    history.push(publicUrl('/Apps'));
  }, [data, tableFilterUpdate, history]);

  const appHref = (e: TopicListEntry) => `${lang === 'en' ? '' : `/${lang}`}/apps/${e.shortPath}`;
  const formatDate = (ms: number) =>
    ms ? new Intl.DateTimeFormat(DATE_LOCALE[lang] ?? 'en-US', { dateStyle: 'long', timeZone: 'America/New_York' }).format(new Date(ms)) : '';

  return (
    <Box style={{ maxWidth: 1160, margin: '0 auto', padding: sm ? 16 : 32, boxSizing: 'border-box' }}>
      <Button startIcon={<Icons.ArrowBack />} onClick={() => history.push(publicUrl('/Apps'))} sx={{ textTransform: 'none', fontWeight: 600, mb: 2 }}>
        {t(text.backToLibrary)}
      </Button>

      {!data ? (
        <Typography>{t(text.topicUnavailable)}</Typography>
      ) : (
        <>
          <Typography variant='h4' component='h1' sx={{ fontWeight: 700, mb: 1 }}>
            {t(text.topicHeading, vars)}
          </Typography>
          <Typography sx={{ mb: 1 }}>{t(data.kind === 'conditions' ? text.topicIntroConditions : text.topicIntroApproaches, vars)}</Typography>
          <Typography sx={{ fontWeight: 600, mb: 0.5 }}>
            {/* The iOS store app leaves out the Android count (Apple guideline 2.3.10). */}
            {isIosApp()
              ? t(text.topicStats, vars)
                  .split(' · ')
                  .filter(part => !part.includes('Android'))
                  .join(' · ')
              : t(text.topicStats, vars)}
          </Typography>
          <Typography variant='caption' color='textSecondary' display='block' sx={{ mb: 2 }}>
            {t(text.topicOrder)}
          </Typography>
          <Button variant='contained' startIcon={<Icons.FilterList />} onClick={openInLibrary} sx={{ textTransform: 'none', mb: 3 }}>
            {t(text.topicOpenInLibrary)}
          </Button>

          <Box component='ul' sx={{ listStyle: 'none', p: 0, m: 0 }}>
            {data.apps.map(e => (
              <Box component='li' key={e.shortPath} sx={{ py: 1.5, borderBottom: '1px solid #E5EAF0' }}>
                <MuiLink component={RouterLink} to={appHref(e)} underline='hover' sx={{ fontWeight: 600, fontSize: 17 }}>
                  {e.name}
                </MuiLink>
                <Typography variant='body2' color='textSecondary'>
                  {[
                    e.costs.map(v => t(withReplacement(v))).join(', ') || t(text.unknownCost),
                    e.platforms.map(v => t(v)).join(', '),
                    e.updated ? t(text.lastReviewed, { date: formatDate(e.updated) }) : ''
                  ]
                    .filter(Boolean)
                    .join(' · ')}
                </Typography>
                {(e.privacyPolicy || e.supportingStudies) && (
                  <Box sx={{ mt: 0.5, display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
                    {e.privacyPolicy && <Chip size='small' variant='outlined' label={t(text.privacyPolicyShort)} />}
                    {e.supportingStudies && <Chip size='small' variant='outlined' label={t(text.supportingStudiesShort)} />}
                  </Box>
                )}
              </Box>
            ))}
          </Box>

          <Divider sx={{ my: 3 }} />
          <MuiLink component={RouterLink} to={publicUrl('/FrameworkQuestions')} underline='hover'>
            {t(text.aboutFramework)}
          </MuiLink>
        </>
      )}
    </Box>
  );
}
