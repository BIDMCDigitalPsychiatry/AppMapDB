import * as React from 'react';
import { Button, IconButton, Tooltip } from '@mui/material';
import * as Icons from '@mui/icons-material';
import { useT } from '../i18n';
import { track } from '../analytics/events';
import { appDisplayName } from '../appUrl';
import { saveApp, unsaveApp, useIsSaved } from './saved';

/*
 * Save / unsave an app (store app only: callers render it behind isNativeApp()). `icon` is the bookmark
 * alone, for app cards; otherwise a labelled button for the app's page. Stops the click so a card under
 * it doesn't open.
 */
export default function SaveButton({ app, icon = false }: { app: any; icon?: boolean }) {
  const t = useT();
  const saved = useIsSaved(app);

  const toggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (saved) unsaveApp(app);
    else saveApp(app);
    track(saved ? 'app_unsave' : 'app_save', { app_name: appDisplayName(app) || '(unknown)' });
  };

  const label = saved ? t('Remove from saved') : t('Save app');
  const Icon = saved ? Icons.Bookmark : Icons.BookmarkBorder;

  return icon ? (
    <Tooltip title={label}>
      <IconButton aria-label={label} aria-pressed={saved} onClick={toggle} size='small' color='primary' sx={{ mt: -0.5, mr: -0.5 }}>
        <Icon />
      </IconButton>
    </Tooltip>
  ) : (
    <Button
      variant={saved ? 'contained' : 'outlined'}
      size='small'
      aria-pressed={saved}
      startIcon={<Icon />}
      onClick={toggle}
      sx={{ textTransform: 'none', fontWeight: 600 }}
    >
      {saved ? t('Saved') : t('Save app')}
    </Button>
  );
}
