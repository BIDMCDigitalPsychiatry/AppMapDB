import { Button, Box, Divider, Stack, Container, Grid, useMediaQuery } from '@mui/material';
import logo from '../../images/logo_no_text_large.png';
import { usePwaActions } from './store';
import useHeight from '../layout/ViewPort/hooks/useHeight';
import useWidth from '../layout/ViewPort/hooks/useWidth';
import { useT } from '../../i18n';
import { isNativeApp } from '../../native/platform';

// The store app's Find tab sits above a tab bar, so the landing fills its own box there, not the screen.
const fullHeight = isNativeApp() ? 'var(--native-content-height, 100vh)' : '100vh';

const headerFontSize = 48;
const textFontSize = 24;
export const buttonWidth = 140;
export const buttonMinHeight = 60;

const Header = ({ xs = undefined }) => {
  const t = useT();
  return (
    <Stack spacing={0}>
      <Box sx={{ color: 'primary.dark', fontWeight: 700, fontSize: xs ? headerFontSize - 8 : headerFontSize, textAlign: 'center' }}>{t('Welcome to')}</Box>
      <Box sx={{ color: 'primary.dark', fontWeight: 700, fontSize: xs ? headerFontSize - 8 : headerFontSize, textAlign: 'center' }}>MINDapps!</Box>
      <Box sx={{ mt: 1 }}>
        <Divider sx={{ backgroundColor: 'primary.main', height: 6 }} />
      </Box>
    </Stack>
  );
};

const StartButton = () => {
  const t = useT();
  const { next } = usePwaActions();
  return (
    <Button
      onClick={next}
      variant='contained'
      size='medium'
      sx={{
        p: 0,
        m: 0,
        backgroundColor: 'primary.dark',
        '&:hover': { backgroundColor: 'primary.main' },
        fontSize: 15,
        minHeight: buttonMinHeight,
        fontWeight: 700,
        width: buttonWidth
      }}
    >
      {t('START QUIZ')}
    </Button>
  );
};

const SearchButton = () => {
  const t = useT();
  const { search } = usePwaActions();
  return (
    <Button
      onClick={search}
      variant='contained'
      size='medium'
      sx={{
        p: 0,
        m: 0,
        backgroundColor: 'primary.dark',
        '&:hover': { backgroundColor: 'primary.main' },
        fontSize: 15,
        minHeight: buttonMinHeight,
        fontWeight: 700,
        width: buttonWidth
      }}
    >
      {t('SEARCH APPS')}
    </Button>
  );
};

const HorizontalButtons = () => {
  const t = useT();
  const xs = useMediaQuery('(max-width:800px)');
  const xs2 = useMediaQuery('(max-width:625px)');
  return (
    <Grid container spacing={1.5} justifyContent='center' alignItems='center'>
      <Grid item>
        <StartButton />
      </Grid>
      {!xs2 && (
        <Grid item sx={{ fontWeight: 'bold' }}>
          {t('OR')}
        </Grid>
      )}
      <Grid item>
        <SearchButton />
      </Grid>
    </Grid>
  );
};

const VerticalButtons = () => {
  const t = useT();
  const xs = useMediaQuery('(max-width:340px)');
  return (
    <Grid container spacing={1.5} justifyContent='center' alignItems='center'>
      <Grid item>
        <StartButton />
      </Grid>

      {!xs && (
        <Grid item sx={{ fontWeight: 'bold' }}>
          {t('OR')}
        </Grid>
      )}

      <Grid item>
        <SearchButton />
      </Grid>
    </Grid>
  );
};

const HorizontalLayout = () => {
  const t = useT();
  const xs = useMediaQuery('(max-width:800px)');
  return (
    <Stack spacing={0} alignItems='center' justifyContent='space-evenly' height={fullHeight} px={2}>
      <Grid container justifyContent='space-between' alignItems='center' spacing={xs ? 6 : 8}>
        <Grid item sx={{ textAlign: 'center' }}>
          <Header xs={xs} /> <img src={logo} alt='mindapp' style={{ width: 120, marginTop: 32 }} />
        </Grid>
        <Grid item xs>
          <Box sx={{ fontSize: xs ? textFontSize - 4 : textFontSize, textAlign: 'center' }}>
            {t('Answer a few questions, and we will recommend mental health apps that meet your needs and preferences.')}
          </Box>
          <Box sx={{ mt: 4, textAlign: 'center' }}>
            <HorizontalButtons />
          </Box>
        </Grid>
      </Grid>
    </Stack>
  );
};

const VerticalLayout = () => {
  const t = useT();
  return (
    <Stack spacing={0} alignItems='center' justifyContent='space-evenly' height={fullHeight}>
      <Box sx={{ px: 1 }}>
        <Header />
        <Box sx={{ fontSize: textFontSize, textAlign: 'center', maxWidth: 400, pt: 2 }}>
          {t('Answer a few questions, and we will recommend mental health apps that meet your needs and preferences.')}
        </Box>
      </Box>
      <img src={logo} alt='mindapp' style={{ width: 180 }} />
      <Box sx={{ textAlign: 'center' }}>
        <VerticalButtons />
      </Box>
    </Stack>
  );
};

export default function Landing() {
  const height = useHeight();
  const width = useWidth();
  const isLandscape = width > height && height < 500;
  return (
    <Container disableGutters={true} maxWidth='xl' sx={{ px: 0.5, m: 0 }}>
      {isLandscape ? <HorizontalLayout /> : <VerticalLayout />}
    </Container>
  );
}
