import React from 'react';
import { isDev, isEmpty } from '../../helpers';
import LogRocket from 'logrocket';
import { useUserEmail, useUserId } from './hooks';
import pkg from '../../../package.json';
import { isNativeApp } from '../../native/platform';

const useLogRocketUser = () => {
  const email = useUserEmail();
  const userId = useUserId();

  React.useEffect(() => {
    if (pkg.enableLogRocket && !isDev() && !isNativeApp() && !isEmpty(userId) && !isEmpty(email)) {
      LogRocket.identify(userId, {
        email
      });
    }
  }, [email, userId]);
};

export default useLogRocketUser;
