import * as React from 'react';
import { Box, Typography, Chip, Link as MuiLink } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import { useT, useLanguage } from '../../i18n';
import { useApplications } from '../../database/useApplications';
import { appDisplayName, appGroupId, appPath } from '../../appUrl';
import { similarApps } from '../../seo/appMeta';
import { buildTopics, currentApprovedApps, topicPath, topicsForApp, type TopicKind } from '../../seo/topics';
import { text } from '../../seo/pageText';
import { embeddedExtrasFor } from './embeddedApp';

/*
 * Bottom of an app page: "All N “OCD” apps" links to the condition / approach pages, and similar apps.
 *
 * Arriving from a search result, the generated page embeds these (_extras, split off in embeddedApp.ts),
 * so nothing extra loads. Arriving from the library, the library's apps are already in the store, so they're
 * computed with the same shared functions. Otherwise the section is simply left out.
 */

interface Extras {
  similar: { name: string; path: string }[];
  topics: { kind: TopicKind; value: string; slug: string; count: number }[];
}

const MIN_LIBRARY = 100; // fewer loaded rows means the library isn't loaded (e.g. one looked-up app)

export default function AppRelated({ app }) {
  const t = useT();
  const [lang] = useLanguage();
  const [rows] = useApplications();

  const extras: Extras | undefined = React.useMemo(() => {
    const all = currentApprovedApps(Object.values(rows ?? {}));
    if (all.length >= MIN_LIBRARY) {
      const self = all.find(a => appGroupId(a) === appGroupId(app)) ?? app;
      const topics = buildTopics(all);
      return {
        similar: similarApps(self, all).map(o => ({ name: appDisplayName(o), path: appPath(o) })),
        topics: topicsForApp(self, topics).map(tp => ({ kind: tp.kind, value: tp.value, slug: tp.slug, count: (tp as any).apps.length }))
      };
    }
    return embeddedExtrasFor(app);
  }, [rows, app]);

  if (!extras || (!extras.similar?.length && !extras.topics?.length)) return null;

  const localized = (path: string) => (lang === 'en' ? path : `/${lang}${path}`);

  return (
    <Box sx={{ mt: 2 }}>
      {extras.topics?.length > 0 && (
        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mb: 3 }}>
          {extras.topics.map(tp => (
            // A full page load: the topic page's data is embedded in its generated HTML.
            <Chip
              key={`${tp.kind}-${tp.slug}`}
              component='a'
              href={topicPath(tp, lang)}
              clickable
              color='primary'
              variant='outlined'
              label={t(text.seeAllTopicApps, { count: tp.count, topic: t(tp.value) })}
            />
          ))}
        </Box>
      )}
      {extras.similar?.length > 0 && (
        <>
          <Typography variant='h5' sx={{ mb: 1 }}>
            {t(text.similarAppsHeading)}
          </Typography>
          <Box component='ul' sx={{ m: 0, pl: 2.5 }}>
            {extras.similar.map(s => (
              <li key={s.path}>
                <MuiLink component={RouterLink} to={localized(s.path)} underline='hover'>
                  {s.name}
                </MuiLink>
              </li>
            ))}
          </Box>
        </>
      )}
    </Box>
  );
}
