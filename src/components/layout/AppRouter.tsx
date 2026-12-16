import { Suspense } from 'react';
import { CircularProgress, Box } from '@mui/material';
import Routes from './routes';
import { ConnectedRouter } from 'connected-react-router';
import { AppState } from '../../store';
import { connect } from 'react-redux';
import Layout from './Layout';
import useLogRocketUser from './useLogRocketUser';
import VersionSelector from './VersionSelector';
import PwaLayout from '../pwa/PwaLayout';
import Pwa from '../pwa/Pwa';
import { isNativeApp } from '../../native/platform';
import NativeApp from '../../native/NativeApp';

export interface AppRouterProps {
  history?: any;
}

function AppRouter(props: AppRouterProps) {
  const { history } = props;
  useLogRocketUser();
  var pathname = window.location?.pathname;
  const isPwa = pathname?.toLowerCase()?.startsWith('/pwa') ? true : false;

  return (
    // @ts-ignore
    <ConnectedRouter history={history}>
      {isNativeApp() ? (
        // The iOS/Android store app has its own tab layout (src/native); the website and PWA below are unchanged.
        <NativeApp />
      ) : isPwa ? (
        <PwaLayout>
          <Pwa />
        </PwaLayout>
      ) : (
        <VersionSelector>
          <Layout>
            {/* Fallback for the lazy-loaded route chunks (see routes.tsx) */}
            <Suspense
              fallback={
                <Box sx={{ display: 'flex', justifyContent: 'center', mt: 8 }}>
                  <CircularProgress />
                </Box>
              }
            >
              <Routes />
            </Suspense>
          </Layout>
        </VersionSelector>
      )}
    </ConnectedRouter>
  );
}

const mapStateToProps = (state: AppState, ownProp: AppRouterProps): AppRouterProps => {
  var history = ownProp.history;
  const location = state && state.router && state.router.location; //location from redux store (previously persisted location)
  // Restore the persisted location (and its route state) only when it is the
  // page actually being opened — otherwise a shared link (e.g. /SuggestApp
  // from an email) would show whatever page the visitor last viewed.
  const samePage = location && location.pathname === history.location?.pathname;
  history.location = samePage ? location : history.location;
  return { history };
};

export default connect(mapStateToProps)(AppRouter);
