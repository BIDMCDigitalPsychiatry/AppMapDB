import { Alert, Box, Divider, Link, List, ListItemButton, ListItemIcon, ListItemText, Typography } from '@mui/material';
import * as Icons from '@mui/icons-material';
import { useHistory } from 'react-router';
import pkg from '../../package.json';
import { publicUrl } from '../helpers';
import { useT } from '../i18n';
import { isAnalyticsActive, isEuropeanVisitor, openConsentSettings } from '../analytics/consent';

/*
 * About, links and the health-app notices store reviewers look for. Rating apps and the admin tools stay on
 * the website, which the list links to. External links are plain hrefs: the app hands any address outside
 * itself (https, mailto, tel) to the phone's browser, mail or phone app.
 */
export default function MoreTab() {
  const t = useT();
  const history = useHistory();

  const internal = [
    { label: t('Suggest an App'), Icon: Icons.AddCircleOutline, route: publicUrl('/SuggestApp') },
    { label: t('How apps are evaluated'), Icon: Icons.FactCheckOutlined, route: publicUrl('/FrameworkQuestions') },
    { label: t('Privacy Policy'), Icon: Icons.PrivacyTipOutlined, route: publicUrl('/Privacy') }
  ];
  const external = [
    { label: t('Contact'), secondary: pkg.contactEmail, Icon: Icons.MailOutline, href: `mailto:${pkg.contactEmail}` },
    { label: t('Division of Digital Psychiatry'), secondary: 'digitalpsych.org', Icon: Icons.OpenInNew, href: 'https://www.digitalpsych.org/' },
    { label: t('Rate apps or manage the site at mindapps.org'), secondary: 'mindapps.org', Icon: Icons.Language, href: 'https://mindapps.org/' }
  ];

  return (
    <Box sx={{ maxWidth: 640, mx: 'auto', px: 2, py: 2 }}>
      <Typography variant='h6' sx={{ fontWeight: 700, color: 'primary.dark' }}>
        MIND Apps
      </Typography>
      <Typography color='textSecondary' sx={{ mt: 0.5 }}>
        {t('An objective, evidence-informed database of mental health apps from the BIDMC Division of Digital Psychiatry.')}
      </Typography>

      <Alert severity='info' icon={<Icons.InfoOutlined />} sx={{ mt: 2 }}>
        {t('MIND Apps is an information resource. It does not endorse any app and is not medical advice: talk with a clinician about what is right for you.')}
      </Alert>
      <Alert severity='warning' icon={<Icons.Phone />} sx={{ mt: 1 }}>
        <Link href='tel:988' underline='always' color='inherit'>
          {t('In a crisis, call or text 988 (US) or your local emergency number.')}
        </Link>
      </Alert>

      <List sx={{ mt: 1 }}>
        {internal.map(({ label, Icon, route }) => (
          <ListItemButton key={route} onClick={() => history.push(route)}>
            <ListItemIcon>
              <Icon color='primary' />
            </ListItemIcon>
            <ListItemText primary={label} />
            <Icons.ChevronRight color='action' />
          </ListItemButton>
        ))}
        {isAnalyticsActive() && isEuropeanVisitor() && (
          <ListItemButton onClick={openConsentSettings}>
            <ListItemIcon>
              <Icons.CookieOutlined color='primary' />
            </ListItemIcon>
            <ListItemText primary={t('Cookie settings')} />
            <Icons.ChevronRight color='action' />
          </ListItemButton>
        )}
        <Divider sx={{ my: 1 }} />
        {external.map(({ label, secondary, Icon, href }) => (
          <ListItemButton key={href} component='a' href={href}>
            <ListItemIcon>
              <Icon color='primary' />
            </ListItemIcon>
            <ListItemText primary={label} secondary={secondary} />
          </ListItemButton>
        ))}
      </List>

      <Typography variant='caption' color='textSecondary' component='div' sx={{ mt: 2, textAlign: 'center' }}>
        {t('© {{year}} BIDMC Division of Digital Psychiatry', { year: new Date().getFullYear() })}
        <br />
        {t('Made possible by support from the Argosy Foundation')}
        <br />
        {t('Version')} {pkg.version}
      </Typography>
    </Box>
  );
}
