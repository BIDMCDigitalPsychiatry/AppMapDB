import * as React from 'react';
import { AppBar, Box, IconButton, Toolbar, Typography } from '@mui/material';
import * as Icons from '@mui/icons-material';
import { useHistory } from 'react-router';
import Logo from '../components/layout/Logo';
import LanguageSelector from '../i18n/LanguageSelector';
import { useAppBarHeightSetRef } from '../components/layout/hooks';
import { useLeftDrawer } from '../components/layout/store';
import FilterCount from '../components/layout/LeftDrawer/FilterCount';
import { useT } from '../i18n';
import { navDepth, tabPaths } from './navigation';
import { useOfflineCatalogStatus } from './offlineCatalog';

// navigator.onLine, kept current by the browser's online/offline events.
function useOnline() {
  const [online, setOnline] = React.useState(() => navigator.onLine);
  React.useEffect(() => {
    const update = () => setOnline(navigator.onLine);
    window.addEventListener('online', update);
    window.addEventListener('offline', update);
    return () => {
      window.removeEventListener('online', update);
      window.removeEventListener('offline', update);
    };
  }, []);
  return online;
}

/*
 * The app's top bar, in place of the website's ApplicationBar (no sign-in menu, admin tools or page tabs:
 * the bottom tab bar does that job). Pages opened from a tab get a back arrow; Browse gets the filter button.
 */
export default function NativeTopBar({ back = false }) {
  const t = useT();
  const setRef = useAppBarHeightSetRef();
  const history = useHistory();
  const [leftDrawerOpen, setLeftDrawerOpen, leftDrawerEnabled] = useLeftDrawer();
  const online = useOnline();
  const { savedAt: catalogDate, loadFailed } = useOfflineCatalogStatus();

  const handleBack = () => (navDepth() > 0 ? history.goBack() : history.push(tabPaths.browse));

  return (
    <AppBar ref={setRef} position='fixed' color='inherit' elevation={1} sx={{ backgroundColor: 'common.white' }}>
      <Toolbar disableGutters sx={{ px: 1, minHeight: 56 }}>
        {back ? (
          <IconButton aria-label={t('Back')} onClick={handleBack} size='large'>
            <Icons.ArrowBack />
          </IconButton>
        ) : (
          leftDrawerEnabled && (
            <IconButton aria-label={t('toggle filter panel')} onClick={() => setLeftDrawerOpen(!leftDrawerOpen)} size='large'>
              <Icons.FilterList />
              <FilterCount />
            </IconButton>
          )
        )}
        <Box sx={{ flex: 1, minWidth: 0, display: 'flex', alignItems: 'center', ml: back || leftDrawerEnabled ? 0 : 1 }}>
          <Logo condensed autoHide={false} showText={false} />
        </Box>
        <LanguageSelector />
      </Toolbar>
      {/* Inside the bar, so the page below moves down with it (its height is measured). */}
      {(!online || loadFailed) && (
        <Box sx={{ px: 2, py: 0.75, backgroundColor: 'grey.100', display: 'flex', alignItems: 'center', gap: 1 }}>
          <Icons.CloudOff fontSize='small' color='action' />
          <Typography variant='caption' color='textSecondary'>
            {catalogDate
              ? t('Offline: showing the app list from {{date}}', { date: new Date(catalogDate).toLocaleDateString() })
              : t('Offline: connect to the internet to load the app list')}
          </Typography>
        </Box>
      )}
    </AppBar>
  );
}
