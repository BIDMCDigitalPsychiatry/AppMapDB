import { Box, Button, Typography } from '@mui/material';
import * as Icons from '@mui/icons-material';
import { useHistory } from 'react-router';
import { useT } from '../i18n';
import ApplicationsGridItem from '../components/application/GenericTable/ApplicationsGrid/ApplicationsGridItem';
import { ItemContainer, ListContainer } from '../components/application/GenericTable/ExploreGrid';
import styled from '@emotion/styled';
import { tabPaths } from './navigation';
import { useSavedApps } from './saved';

// Browse's card cell, sized inside its padding (the virtualized Browse grid does this for its own cells).
const SavedItem = styled(ItemContainer)`
  box-sizing: border-box;
`;

/*
 * The Saved tab: apps the user bookmarked, newest first, as the same cards Browse shows. The cards come
 * from the copies kept on the phone (see saved.ts), so the tab and each app's page work offline.
 */
export default function SavedTab() {
  const t = useT();
  const history = useHistory();
  const saved = useSavedApps();

  if (saved.length === 0) {
    return (
      <Box sx={{ px: 3, py: 6, textAlign: 'center', maxWidth: 480, mx: 'auto' }}>
        <Icons.BookmarkBorder sx={{ fontSize: 56, color: 'primary.main' }} />
        <Typography variant='h6' sx={{ mt: 1, fontWeight: 700 }}>
          {t('No saved apps yet')}
        </Typography>
        <Typography color='textSecondary' sx={{ mt: 1 }}>
          {t('Tap the bookmark on any app to save it here. Saved apps stay on your phone and open even without an internet connection.')}
        </Typography>
        <Button variant='contained' sx={{ mt: 3 }} onClick={() => history.push(tabPaths.browse)}>
          {t('Browse all apps')}
        </Button>
      </Box>
    );
  }

  return (
    <Box>
      <Typography variant='h5' sx={{ px: 2.5, pt: 2.5, fontWeight: 700 }}>
        {t('Saved apps ({{count}})', { count: saved.length })}
      </Typography>
      <ListContainer>
        {saved.map(({ id, app }) => (
          <SavedItem key={id}>
            <ApplicationsGridItem {...app} />
          </SavedItem>
        ))}
      </ListContainer>
    </Box>
  );
}
