import * as React from 'react';
import { useTheme } from '@mui/material';
import ScrollElementProvider from '../components/layout/ScrollElementProvider';
import useHeight from '../components/layout/ViewPort/hooks/useHeight';
import { useAppBarHeight } from '../components/layout/hooks';
import { useLeftDrawer } from '../components/layout/store';
import LeftDrawer from '../components/layout/LeftDrawer/LeftDrawer';
import SnackBar from '../components/application/SnackBar/SnackBar';
import { useFullScreen } from '../hooks';
import NativeTopBar from './NativeTopBar';

/*
 * The app's page frame (Browse, app pages, More...): the same structure as the website's Layout — one
 * scrolling <main>, a fixed top bar, the filter drawer — without the website's header, footer, install
 * prompt, sign-in checks or study panel. Fills the space between the status bar and the tab bar
 * (NativeApp), which is also what useHeight() reports inside the app.
 */
export default function NativePageLayout({ children, back = false }) {
  const height = useHeight();
  const [appBarHeight = 56] = useAppBarHeight();
  const [leftDrawerOpen] = useLeftDrawer();
  const fullScreen = useFullScreen();
  const { layout } = useTheme() as any;
  const [scrollElement, setScrollElement] = React.useState(null);

  return (
    <main
      id='app-content'
      ref={setScrollElement}
      style={{
        height: '100%',
        overflowY: 'auto',
        overflowX: 'hidden',
        backgroundColor: '#fff',
        // Tablets: the filter panel docks beside the results, as on the website.
        marginLeft: !fullScreen && leftDrawerOpen ? layout.leftDrawerWidth : 0
      }}
    >
      <ScrollElementProvider value={scrollElement}>
        <NativeTopBar back={back} />
        <LeftDrawer />
        <div style={{ height: appBarHeight }} />
        <div style={{ minHeight: height - appBarHeight - 1 }}>{children}</div>
        <SnackBar />
      </ScrollElementProvider>
    </main>
  );
}
