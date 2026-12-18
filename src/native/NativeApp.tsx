import * as React from 'react';
import { lazy, Suspense } from 'react';
import { BottomNavigation, BottomNavigationAction, Box, CircularProgress, Paper } from '@mui/material';
import * as Icons from '@mui/icons-material';
import { Redirect, Route, Switch, useHistory, useLocation } from 'react-router';
import { App as CapacitorApp } from '@capacitor/app';
import { StatusBar, Style } from '@capacitor/status-bar';
import { publicUrl } from '../helpers';
import { tc, useT } from '../i18n';
import HeightProvider from '../components/layout/ViewPort/Providers/HeightProvider';
import WidthProvider from '../components/layout/ViewPort/Providers/WidthProvider';
import useRefDimensions from '../components/layout/ViewPort/hooks/useRefDimensions';
import PwaLayout from '../components/pwa/PwaLayout';
import Pwa from '../components/pwa/Pwa';
import Apps from '../components/pages/Apps';
import ViewApp, { AppPage } from '../components/pages/ViewApp';
import TopicPage from '../components/pages/TopicPage';
import NativePageLayout from './NativePageLayout';
import SavedTab from './SavedTab';
import MoreTab from './MoreTab';
import { NativeTab, navDepth, setNavDepth, tabForPath, tabPaths } from './navigation';
import AnalyticsConsentBanner from '../components/layout/AnalyticsConsentBanner';
import './native.css';

const SubmitApp = lazy(() => import('../components/pages/SubmitApp/SubmitApp'));
const PrivacyPolicy = lazy(() => import('../components/pages/PrivacyPolicy'));
const FrameworkQuestions = lazy(() => import('../components/pages/FrameWorkQuestions/FrameworkQuestions'));

/*
 * The iOS/Android store app (Capacitor): the website's public pages arranged under a bottom tab bar —
 * Find (the guided quiz from the PWA), Browse (the app library), Saved and More. Rendered by AppRouter only
 * when isNativeApp(); the website and the PWA never reach this file.
 *
 * Version 1 is discovery only: no sign-in, rating or admin pages (those stay on mindapps.org).
 */

const tabs: { tab: NativeTab; label: string; Icon: any }[] = [
  { tab: 'find', label: tc('tab', 'Find'), Icon: Icons.TravelExplore },
  { tab: 'browse', label: tc('tab', 'Browse'), Icon: Icons.GridView },
  { tab: 'saved', label: tc('tab', 'Saved'), Icon: Icons.BookmarkBorder },
  { tab: 'more', label: tc('tab', 'More'), Icon: Icons.MoreHoriz }
];

const topicPaths = ['/conditions/:slug', '/approaches/:slug', '/fr/conditions/:slug', '/fr/approaches/:slug', '/de/conditions/:slug', '/de/approaches/:slug'];

function NativeRoutes() {
  return (
    <Switch>
      <Route exact path={tabPaths.find}>
        <PwaLayout>
          <Pwa />
        </PwaLayout>
      </Route>
      <Route exact path={tabPaths.browse}>
        <NativePageLayout>
          <Apps />
        </NativePageLayout>
      </Route>
      <Route exact path={tabPaths.saved}>
        <NativePageLayout>
          <SavedTab />
        </NativePageLayout>
      </Route>
      <Route exact path={tabPaths.more}>
        <NativePageLayout>
          <MoreTab />
        </NativePageLayout>
      </Route>
      <Route exact path={[publicUrl('/apps/:slug'), publicUrl('/fr/apps/:slug'), publicUrl('/de/apps/:slug')]}>
        <NativePageLayout back>
          <AppPage />
        </NativePageLayout>
      </Route>
      <Route exact path={publicUrl('/ViewApp')}>
        <NativePageLayout back>
          <ViewApp />
        </NativePageLayout>
      </Route>
      <Route exact path={topicPaths.map(p => publicUrl(p))}>
        <NativePageLayout back>
          <TopicPage />
        </NativePageLayout>
      </Route>
      <Route exact path={publicUrl('/SuggestApp')}>
        <NativePageLayout back>
          <SubmitApp />
        </NativePageLayout>
      </Route>
      <Route exact path={publicUrl('/FrameworkQuestions')}>
        <NativePageLayout back>
          <FrameworkQuestions />
        </NativePageLayout>
      </Route>
      <Route exact path={publicUrl('/Privacy')}>
        <NativePageLayout back>
          <PrivacyPolicy />
        </NativePageLayout>
      </Route>
      {/* The app opens on Find; anything else (a website-only page) falls back to it too. */}
      <Redirect to={tabPaths.find} />
    </Switch>
  );
}

function TabBar() {
  const t = useT();
  const history = useHistory();
  const { pathname } = useLocation();
  // A page opened from a tab (an app's page, a topic...) keeps that tab highlighted.
  const lastTab = React.useRef<NativeTab>('find');
  const current = tabForPath(pathname);
  if (current) lastTab.current = current;

  return (
    <Paper elevation={8} square sx={{ flexShrink: 0, pb: 'env(safe-area-inset-bottom)', zIndex: 2 }}>
      <BottomNavigation
        showLabels
        value={current ?? lastTab.current}
        onChange={(_, tab: NativeTab) => tabPaths[tab].toLowerCase() !== pathname.toLowerCase() && history.push(tabPaths[tab])}
      >
        {tabs.map(({ tab, label, Icon }) => (
          <BottomNavigationAction key={tab} value={tab} label={t(label)} icon={<Icon />} />
        ))}
      </BottomNavigation>
    </Paper>
  );
}

// Android's back button/gesture: go back a page, else to the Find tab, else leave the app.
function useAndroidBackButton() {
  const history = useHistory();
  const { pathname } = useLocation();
  const pathRef = React.useRef(pathname);
  pathRef.current = pathname;
  React.useEffect(() => {
    const listener = CapacitorApp.addListener('backButton', () => {
      if (navDepth() > 0) history.goBack();
      else if (pathRef.current.toLowerCase() !== tabPaths.find.toLowerCase()) history.replace(tabPaths.find);
      else CapacitorApp.exitApp();
    });
    return () => {
      listener.then(l => l.remove());
    };
  }, [history]);
}

// Counts the pages opened since launch, so "back" knows whether there is anywhere to go back to.
function useNavDepth() {
  const history = useHistory();
  React.useEffect(
    () =>
      history.listen((_, action) => {
        if (action === 'PUSH') setNavDepth(navDepth() + 1);
        else if (action === 'POP') setNavDepth(navDepth() - 1);
      }),
    [history]
  );
}

export default function NativeApp() {
  useNavDepth();
  useAndroidBackButton();

  React.useEffect(() => {
    StatusBar.setStyle({ style: Style.Light }).catch(() => undefined); // dark text on the white top bars
  }, []);

  // useHeight()/useWidth() inside the app report the space between the status bar and the tab bar.
  const { height, width, setRef } = useRefDimensions();

  return (
    <Box sx={{ position: 'fixed', inset: 0, display: 'flex', flexDirection: 'column', backgroundColor: 'common.white' }}>
      <Box sx={{ height: 'env(safe-area-inset-top)', flexShrink: 0, backgroundColor: 'common.white' }} />
      {/* transform: position:fixed bars inside the pages anchor to this box, not to the whole screen */}
      <Box
        ref={setRef}
        sx={{ flex: 1, minHeight: 0, position: 'relative', overflow: 'hidden', transform: 'translateZ(0)' }}
        // Shared pages that size themselves to the screen (100vh on the website) use this inside the app.
        style={{ ['--native-content-height' as any]: height ? `${height}px` : undefined }}
      >
        {height > 0 && (
          <HeightProvider value={height}>
            <WidthProvider value={width}>
              <Suspense
                fallback={
                  <Box sx={{ display: 'flex', justifyContent: 'center', mt: 8 }}>
                    <CircularProgress />
                  </Box>
                }
              >
                <NativeRoutes />
              </Suspense>
            </WidthProvider>
          </HeightProvider>
        )}
      </Box>
      <TabBar />
      <AnalyticsConsentBanner />
    </Box>
  );
}
