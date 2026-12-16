import { Box, Button, Typography } from '@mui/material';
import * as Icons from '@mui/icons-material';
import { useHistory } from 'react-router';
import { useT } from '../i18n';
import { tabPaths } from './navigation';

// Saved apps (favorites kept on the phone) arrive in the next change; for now the tab explains itself.
export default function SavedTab() {
  const t = useT();
  const history = useHistory();
  return (
    <Box sx={{ px: 3, py: 6, textAlign: 'center', maxWidth: 480, mx: 'auto' }}>
      <Icons.BookmarkBorder sx={{ fontSize: 56, color: 'primary.main' }} />
      <Typography variant='h6' sx={{ mt: 1, fontWeight: 700 }}>
        {t('No saved apps yet')}
      </Typography>
      <Typography color='textSecondary' sx={{ mt: 1 }}>
        {t('Apps you save will appear here, ready to compare, even without an internet connection.')}
      </Typography>
      <Button variant='contained' sx={{ mt: 3 }} onClick={() => history.push(tabPaths.browse)}>
        {t('Browse all apps')}
      </Button>
    </Box>
  );
}
