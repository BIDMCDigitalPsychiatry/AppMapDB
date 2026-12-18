import React from 'react';
import { Grid, Typography, Theme, Button } from '@mui/material';
import { makeStyles } from '../../../../styles/jss';
import { createStyles } from '../../../../styles/jss';
import { onlyUnique, sortAscendingToLower } from '../../../../helpers';
import { withReplacement } from '../../../../database/models/Application';
import { useT } from '../../../../i18n';
import { trackStoreClick, type LinkLocation } from '../../../../analytics/events';
import { visiblePlatforms } from '../../../../native/platform';

const useStyles = makeStyles((theme: Theme) =>
  createStyles({
    secondaryButton: {
      color: theme.palette.primary.dark,
      background: 'rgba(34, 120, 207, 0.08)',
      fontWeight: 600,
      borderRadius: 8,
      paddingLeft: 10,
      paddingRight: 10,
      '&:hover': {
        color: theme.palette.common.white,
        background: theme.palette.primary.main
      }
    }
  })
);

export default function PlatformButtons({
  platforms = [],
  androidLink,
  iosLink,
  webLink,
  appName = undefined,
  linkLocation = 'library' as LinkLocation
}) {
  const classes = useStyles({});
  const t = useT();

  const handleLink = React.useCallback(
    platform => event => {
      event && event.stopPropagation && event.stopPropagation();
      const url = platform === 'Android' ? androidLink : platform === 'iOS' ? iosLink : webLink;
      trackStoreClick(platform, appName, linkLocation);
      var win = window.open(url, '_blank');
      win?.focus();
    },
    [androidLink, iosLink, webLink, appName, linkLocation]
  );

  return (
    <Typography noWrap component='span'>
      <Grid container spacing={1}>
        {visiblePlatforms(platforms)
          .sort(sortAscendingToLower)
          .filter(onlyUnique)
          .map((p, i) => (
            <Grid item key={`platform-${p}-${i}`}>
              <Button size='small' className={classes.secondaryButton} onClick={handleLink(p)}>
                {t(withReplacement(p))}
              </Button>
            </Grid>
          ))}
      </Grid>
    </Typography>
  );
}
