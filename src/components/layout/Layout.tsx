import * as React from 'react';
import { useScrollTrigger } from '@mui/material';
import { makeStyles } from '../../styles/jss';
import { createStyles } from '../../styles/jss';
import SnackBar from '../application/SnackBar/SnackBar';
import AnalyticsConsentBanner from './AnalyticsConsentBanner';
import { useAssistantPanel, useLeftDrawer } from './store';
import { useAppBarHeight, useFooterHeight, useTourCompleted } from './hooks';
import ApplicationBar from './ApplicationBar';
import Footer from './Footer';
import { useLocation } from 'react-router';
import LeftDrawer from './LeftDrawer/LeftDrawer';
import DevRoleSwitcher from './DevRoleSwitcher';
import StudyPanel from '../../study/StudyPanel';
import KeyWords from './KeyWords';
import { useUrlParameter } from '../../hooks';
import { useChangeRoute } from './hooks';
import { isEmpty, publicUrl } from '../../helpers';
import ScrollElementProvider from './ScrollElementProvider';
import useHeight from './ViewPort/hooks/useHeight';
import IntroInstallPromptDialog, { title } from '../application/GenericDialog/IntroInstallPrompt';
import { useDialogState } from '../application/GenericDialog/useDialogState';
import { useSessionCheck } from '../../database/session';
import { useSignedIn } from '../../hooks';
import { markInternalDevice } from '../../analytics/events';

const useStyles = makeStyles(({ breakpoints, palette, layout }: any) =>
  createStyles({
    root: {
      display: 'static'
    },
    // The assistant panel docks like the left drawer: a margin on the
    // scrolling content reserves its width, so the grid (whose columns come
    // from container queries on its own width) reflows instead of being
    // covered. Below 'sm' the panel is a bottom sheet, so no margin.
    content: ({ leftDrawerOpen, assistantOpen, overflow = 'auto' }) => ({
      flexGrow: 1,
      overflow,
      overflowX: 'hidden',
      height: '100vh',
      backgroundColor: palette.common.white,
      marginLeft: leftDrawerOpen ? layout.leftDrawerWidth : 0,
      marginRight: assistantOpen ? layout.assistantPanelWidth : 0,
      transition: 'margin 195ms cubic-bezier(0.4, 0, 0.6, 1)',
      [breakpoints.down('sm')]: {
        marginLeft: 0,
        marginRight: 0,
        flexShrink: 0
      }
    }),
    innerContent: ({ fullHeight, minHeight, contentHeight }) => ({
      minHeight: minHeight,
      height: fullHeight ? undefined : contentHeight,
      overflow: 'hidden'
    }),
    toolbar: ({ appBarHeight }: any) => ({
      background: palette.white,
      height: appBarHeight
    })
  })
);

const smallRoutes = ['/Home', '/', '', '/Apps', 'Admin', '/MyRatings'];
const noScrollPaths = ['/Admin', '/MyRatings'];
const noFooterPaths = ['/Home', '/', '', '/Apps', '/Admin', '/MyRatings'];
export const noPadPaths = ['/Home', '/', '', '/Apps'];

export default function Layout({ children }) {
  const signedIn = useSignedIn();
  React.useEffect(() => {
    if (signedIn) markInternalDevice(); // staff/rater devices stay out of visitor counts (src/analytics/events.ts)
  }, [signedIn]);
  // If redux-persist claims a signed-in user, confirm Amplify actually holds
  // a live session; otherwise sign the UI out (see src/database/session.ts).
  useSessionCheck();
  const [leftDrawerOpen] = useLeftDrawer();
  const [assistantOpen] = useAssistantPanel();
  const height = useHeight();
  const [appBarHeight] = useAppBarHeight();
  const [footerHeight] = useFooterHeight();
  const componentsOnPage = [appBarHeight, footerHeight];
  const minHeight = height - appBarHeight - footerHeight - 1;
  var contentHeight = height - componentsOnPage.reduce((t, c) => t + c, 0);

  var [scrollElement, setScrollElement] = React.useState(null);

  const { pathname } = useLocation();
  const variant = smallRoutes.find(p => p === pathname) ? 'small' : 'normal';

  const classes = useStyles({
    leftDrawerOpen,
    assistantOpen,
    fullHeight: true,
    overflow: noScrollPaths.find(p => p === pathname) ? 'hidden' : 'auto',
    contentHeight,
    appBarHeight,
    footerHeight,
    minHeight
  });

  const trigger = useScrollTrigger({ target: scrollElement ?? undefined });

  const surveyId = useUrlParameter('surveyId');
  const followUpSurveyType = useUrlParameter('followUpSurveyType');
  const appId = useUrlParameter('appId');

  const changeRoute = useChangeRoute();

  React.useEffect(() => {
    if (!isEmpty(surveyId) && !isEmpty(appId)) {
      changeRoute(publicUrl('/SurveyFollowUp'), { surveyId, followUpSurveyType, appId });
    }
  }, [changeRoute, surveyId, followUpSurveyType, appId]);

  const [, setState] = useDialogState(title);
  const { tourCompleted } = useTourCompleted();

  // First-visit "Try MIND Mobile App" prompt — not over the Suggest an App
  // form (developers often land there straight from a link) or the privacy
  // policy (opened from the app stores); it shows on their next page instead.
  const isFormPage = pathname === publicUrl('/SuggestApp') || pathname === publicUrl('/Privacy');
  React.useEffect(() => {
    if (!tourCompleted && !isFormPage) {
      setState({ open: true });
    }
  }, [setState, tourCompleted, isFormPage]);

  return (
    <div data-testid='app-container' className={classes.root}>
      <main id='app-content' ref={setScrollElement} className={classes.content}>
        <ScrollElementProvider value={scrollElement}>
          <ApplicationBar trigger={trigger} />
          <LeftDrawer />
          <IntroInstallPromptDialog />
          <div className={classes.toolbar} />
          <div className={classes.innerContent}>{children}</div>
          {!noFooterPaths.find(p => p === pathname) && <Footer variant={variant} />}
          <SnackBar />
          <AnalyticsConsentBanner />
          {/* MIND study participants only (analytics role); renders nothing for anyone else */}
          <StudyPanel />
          <KeyWords />
          {/* Renders only under REACT_APP_USE_LOCAL_DATA (npm run start:local) */}
          <DevRoleSwitcher />
        </ScrollElementProvider>
      </main>
    </div>
  );
}
