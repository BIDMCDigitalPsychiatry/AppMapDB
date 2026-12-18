import { Alert, Box, Link, Typography } from '@mui/material';
import pkg from '../../../package.json';
import { useT } from '../../i18n';

/*
 * Privacy policy for mindapps.org, the installable web app (PWA) and the MIND Apps iOS/Android apps. The app
 * stores require a public privacy-policy address: https://mindapps.org/Privacy.
 *
 * The policy text is English only (the page title and the links to it are translated): a legal text should
 * not be published in machine translation.
 *
 * It describes what the code actually does. When you add or change anything that collects data (a new
 * analytics tool, a new form field, tracking in the store apps...), update the matching section and
 * LAST_UPDATED in the same change.
 *
 * DRAFT: written from the code, not yet reviewed by MIND/BIDMC. Set DRAFT to false once they approve it.
 */
const DRAFT = true;
const LAST_UPDATED = 'December 17, 2026';
const email = pkg.contactEmail;

const H = ({ children }) => (
  <Typography variant='h6' component='h2' sx={{ fontWeight: 700, color: 'primary.dark', mt: 4, mb: 1 }}>
    {children}
  </Typography>
);
const H3 = ({ children }) => (
  <Typography component='h3' sx={{ fontWeight: 700, mt: 2, mb: 0.5 }}>
    {children}
  </Typography>
);
const P = ({ children }) => <Typography sx={{ mb: 1.5, lineHeight: 1.6 }}>{children}</Typography>;
const Ul = ({ children }) => (
  <Box component='ul' sx={{ mt: 0, mb: 1.5, pl: 3, '& li': { mb: 0.75, lineHeight: 1.6 } }}>
    {children}
  </Box>
);
const Mail = () => <Link href={`mailto:${email}`}>{email}</Link>;

export default function PrivacyPolicy() {
  const t = useT();
  return (
    <Box sx={{ maxWidth: 820, mx: 'auto', px: { xs: 2, sm: 4 }, py: { xs: 2, sm: 4 } }}>
      <Typography variant='h4' component='h1' sx={{ fontWeight: 700, color: 'primary.dark' }}>
        {t('Privacy Policy')}
      </Typography>
      <Typography color='textSecondary' sx={{ mt: 0.5 }}>
        Last updated: {LAST_UPDATED}
      </Typography>
      {DRAFT && (
        <Alert severity='warning' sx={{ mt: 2 }}>
          Draft for review by MIND / BIDMC. Not yet in effect.
        </Alert>
      )}

      <Box sx={{ mt: 3 }} />
      <P>
        MIND Apps helps people find and compare mental health apps. It is run by the Division of Digital Psychiatry at Beth Israel Deaconess Medical
        Center (BIDMC) in Boston, Massachusetts (“we”, “us”). This policy covers the website mindapps.org, the version of it you can install on your
        phone’s home screen, and the MIND Apps apps for iPhone and Android. Questions: <Mail />.
      </P>

      <H>The short version</H>
      <Ul>
        <li>You can search, browse and compare apps without an account and without telling us who you are.</li>
        <li>We do not sell your information, show ads, or share your information for advertising.</li>
        <li>We collect personal information (such as your name and email) only when you choose to give it: suggesting an app, taking part in research, or signing in as a rater or administrator.</li>
        <li>The website measures how it is used (Google Analytics) and records sessions to fix problems (LogRocket). The iPhone and Android apps use Google Analytics too, but do not record sessions.</li>
        <li>MIND Apps is an information resource, not a medical service. Please do not send us personal health details.</li>
      </Ul>

      <H>Information we collect</H>

      <H3>When you use the website</H3>
      <P>
        <b>Usage statistics (Google Analytics).</b> We use Google Analytics to understand how the site is used: pages viewed, how you arrived, approximate
        location (country or city, from your IP address), device and browser type, and a few actions such as opening an app’s App Store or Google Play
        link, submitting a suggestion, or installing the site to your home screen. Google Analytics uses cookies. Visitors in the European Economic Area,
        the United Kingdom and Switzerland are asked first, and Google Analytics stores nothing for them unless they accept; they can change their choice
        at any time with “Cookie settings” at the bottom of the site. Devices on which someone has signed in (our team and app raters) are marked so their
        visits are left out of the statistics.
      </P>
      <P>
        <b>Session recording (LogRocket).</b> To find and fix problems, we use LogRocket, which records how the site behaves during a visit: the pages you
        open, where you click and scroll, what the page shows, and technical details such as errors, your browser and your IP address. This can include
        text you type into forms on the site. Password fields are never recorded. If you are signed in, the recording is linked to your account email.
      </P>
      <P>
        <b>Installed web app.</b> If you add the website to your home screen, we count installs and active use with an identifier calculated from your
        browser’s characteristics, stored with the dates you first and last used it, the page you opened and your browser type. It does not contain your
        name or contact details.
      </P>
      <P>
        <b>Search assistant.</b> If you use the chat search assistant, your messages are sent to Claude, an AI service from Anthropic, which uses them to
        choose search filters. We do not save your conversations; we count how many messages are sent. A random ID is kept in your browser to prevent
        abuse; it says nothing about you. Please leave out personal health details.
      </P>

      <H3>When you give us information</H3>
      <Ul>
        <li>
          <b>Suggest an App:</b> your name, email address, your relationship to the app (for example, its developer), the app’s details and your answers
          about it. We use them to review the suggestion and to contact you about it.
        </li>
        <li>
          <b>Accounts (app raters, administrators and researchers):</b> your name and email address, and the ratings and changes you make, which are
          linked to your account. Sign-in is handled by Amazon Cognito.
        </li>
        <li>
          <b>Research surveys and studies:</b> if you choose to take part, your email address, background questions (such as age range and sex) and your
          answers, used for the research you agreed to. Participants in a usability study who start a recorded session have their activity on the site
          (pages, searches, filters used, scrolling) recorded until they stop the session.
        </li>
        <li>
          <b>Email:</b> anything you send us at <Mail />.
        </li>
      </Ul>

      <H3>When you use the iPhone or Android app</H3>
      <P>
        The apps let you search and compare apps without an account. They use Google Analytics, as described above, to understand how the apps are used:
        screens opened, actions such as opening an app’s store link or saving an app, approximate location, and device type. Instead of a cookie, the app keeps a random
        Google Analytics ID on your phone. Users in Europe are asked first and can change their choice at any time under More, then “Cookie settings”.
        The apps do not record sessions (no LogRocket), do not use the installed-web-app identifier described above, and do not track you across other
        companies’ apps or websites. Apps you save stay on your phone. If you send a suggestion
        from the app, it collects the same information as Suggest an App on the website. Opening a link to the App Store, Google Play, an app’s website,
        email or phone hands you over to that service, under its own privacy policy.
      </P>

      <H3>Stored on your device</H3>
      <P>
        The website and apps keep some settings in your browser or phone so they work as you left them: your language, your cookie choice, your search
        filters, the apps you saved and, if you sign in, your session. You can remove them by clearing your browsing data or deleting the app.
      </P>

      <H>Services we use</H>
      <P>These companies process information for us, only to run MIND Apps:</P>
      <Ul>
        <li>Amazon Web Services: our database, sign-in and servers (United States).</li>
        <li>GitHub Pages and Vercel: hosting the website and the installable web app.</li>
        <li>Google Analytics: usage statistics for the website and the apps.</li>
        <li>LogRocket: website session recording (website only).</li>
        <li>Anthropic: the search assistant (website only, when you use it).</li>
        <li>
          Apple and Google: app icons and screenshots are loaded from the App Store’s and Google Play’s servers, which receive your IP address as they
          would for any image.
        </li>
        <li>YouTube: our introduction video, if you choose to play it.</li>
      </Ul>
      <P>
        We may also share information if the law requires it, to protect the safety of people or the service, or with your permission. We do not sell or
        rent personal information.
      </P>

      <H>How long we keep it</H>
      <P>
        We keep information only as long as we need it for the purposes above: suggestions until they are reviewed and closed, account information while
        the account is active, research data as the study you joined describes. Usage statistics and session recordings are kept for the limited periods
        those services allow. You can ask us to delete your information at any time (see below).
      </P>

      <H>Your choices and rights</H>
      <Ul>
        <li>Use MIND Apps without an account and without giving any personal information.</li>
        <li>Turn Google Analytics on or off with “Cookie settings” (European visitors; in the apps, under More), or block cookies in your browser.</li>
        <li>
          Ask to see, correct or delete the personal information we hold about you, including your account: email <Mail />. Depending on where you live
          you may have further rights under your local law; we will respond as that law requires.
        </li>
      </Ul>

      <H>Children</H>
      <P>
        MIND Apps is meant for adults, including people looking for apps for someone in their care. It is not directed at children under 13, and we do
        not knowingly collect personal information from them. If you believe a child has given us personal information, contact us and we will delete it.
      </P>

      <H>Security</H>
      <P>
        Information is sent over encrypted connections (HTTPS) and stored with access limited to the people who need it. No service can guarantee
        complete security.
      </P>

      <H>Not medical advice</H>
      <P>
        MIND Apps does not recommend or endorse any app and does not provide medical care. Talk with a clinician about what is right for you. In a crisis,
        call or text 988 in the United States, or your local emergency number.
      </P>

      <H>Changes to this policy</H>
      <P>
        We will post any changes on this page and update the date at the top. If a change affects how we use information you already gave us, we will
        ask for your permission where the law requires it.
      </P>

      <H>Contact</H>
      <P>
        Division of Digital Psychiatry, Beth Israel Deaconess Medical Center, Boston, Massachusetts. Email: <Mail />.
      </P>
    </Box>
  );
}
