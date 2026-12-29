import { useEffect, type MouseEvent } from 'react';
import { matchPath, Outlet, useHref, useLocation, useNavigate } from 'react-router-dom';
import { AppShell } from '@cp0x/pi-ui';
// The top menu of cp0x.com, the same in every cp0x interface: registers <cp0x-site-menu>.
import '@cp0x/site-menu';
import type {} from '@cp0x/site-menu/react';

// third party
import { useIntl } from 'react-intl';

// material-ui
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import Box from '@mui/material/Box';

// project imports
import { donate, footerLinks, socials } from './Footer';
import ConnectButtonCustom from 'components/ConnectButtonCustom';
import LanguageSwitcher from 'components/LanguageSwitcher';
import Loader from 'ui-component/Loader';
import Breadcrumbs from 'ui-component/extended/Breadcrumbs';
import { STICKY_TOP, VALUE_CARD_PAD_RIGHT, WIDE_STEPS } from '../wideLayout';

import useConfig from 'hooks/useConfig';
import { handlerDrawerOpen, useGetMenuMaster } from 'api/menu';
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import { ReactComponent as RewardSvg } from 'assets/images/sky/rewardlogo.svg';
import { ReactComponent as SavingsSvg } from 'assets/images/sky/savings.svg';
import { ReactComponent as UpgradeSvg } from 'assets/images/sky/upgrade.svg';
import { ReactComponent as StakeSvg } from 'assets/images/sky/stake.svg';
import { ReactComponent as ExpertSvg } from 'assets/images/sky/expertlogo.svg';

const [wideStep, railStep] = WIDE_STEPS;
const wideQuery = `(min-width: ${wideStep.minWidth}px)`;
const railQuery = `(min-width: ${railStep.minWidth}px)`;
const wideMedia = `@media ${wideQuery}`;
const railMedia = `@media ${railQuery}`;

const widePageStyles = Object.fromEntries(
  WIDE_STEPS.map((step) => [
    `@media (min-width: ${step.minWidth}px)`,
    {
      '--page-max-w': `${step.page}px`,
      '--page-pad-x': `${step.padX}px`,
      '--page-pad-top': `${step.padTop}px`,
      '--rail-w': `${step.rail}px`,
      '--rail-gap': `${step.railGap}px`,
      '--action-card-w': `${step.action}px`,
      '--summary-card-w': `${step.summary}px`,
      '--expert-action-w': `${step.expertAction}px`,
      '--expert-summary-w': `${step.expertSummary}px`,
      '--card-gap': `${step.cardGap}px`,
      '--stake-summary-w': `${step.stakeSummary}px`,
      '--stake-gap': `${step.stakeGap}px`,
      '--rewards-gap': `${step.rewardsGap}px`,
      '--value-card-pad-right': `${VALUE_CARD_PAD_RIGHT}px`
    }
  ])
);

// ==============================|| MAIN LAYOUT ||============================== //

export default function MainLayout() {
  const theme = useTheme();
  const intl = useIntl();
  const downMD = useMediaQuery(theme.breakpoints.down('md'));
  const verticalRail = useMediaQuery(railQuery);

  const { miniDrawer } = useConfig();
  const { menuMasterLoading } = useGetMenuMaster();

  const tabs = [
    {
      label: intl.formatMessage({ id: 'nav.rewards' }),
      path: 'rewards',
      icon: <RewardSvg width="24" height="24" aria-hidden />
    },
    {
      label: intl.formatMessage({ id: 'nav.savings' }),
      path: 'savings',
      icon: <SavingsSvg width="24" height="24" aria-hidden />
    },
    {
      label: intl.formatMessage({ id: 'nav.upgrade' }),
      path: 'upgrade',
      icon: <UpgradeSvg width="24" height="24" aria-hidden />
    },
    {
      label: intl.formatMessage({ id: 'nav.stake' }),
      path: 'stake',
      icon: <StakeSvg width="24" height="24" aria-hidden />
    },
    {
      label: intl.formatMessage({ id: 'nav.expert' }),
      path: 'expert',
      icon: <ExpertSvg width="24" height="24" aria-hidden />
    }
  ];

  const navigate = useNavigate();
  const location = useLocation();
  const isHome = location.pathname === '/' || matchPath('/rewards', location.pathname) !== null;
  const homeHref = useHref('/');
  const currentTabIndex = tabs.findIndex((tab) => location.pathname.includes(tab.path));

  const handleChange = (event: React.SyntheticEvent, newValue: number) => {
    navigate(`/${tabs[newValue].path}`);
  };

  const handleShellClick = (event: MouseEvent<HTMLDivElement>) => {
    if (!(event.target instanceof Element)) return;
    const link = event.target.closest<HTMLAnchorElement>('a[href]');
    const shellSection = link?.closest('header, footer');
    if (!link || shellSection?.parentElement?.parentElement !== event.currentTarget) return;

    const href = link.getAttribute('href');
    // AppShell renders anchors (new-tab links carry their target); a plain click on Home navigates inside the app.
    if (href === homeHref && !event.defaultPrevented && event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
      event.preventDefault();
      navigate('/', { replace: isHome && location.search === '' && location.hash === '' });
    }
  };

  useEffect(() => {
    handlerDrawerOpen(!miniDrawer);
  }, [miniDrawer]);

  useEffect(() => {
    downMD && handlerDrawerOpen(false);
  }, [downMD]);

  if (menuMasterLoading) return <Loader />;

  return (
    <div className="sky-shell" onClick={handleShellClick}>
      <AppShell
        product="Sky"
        homeHref={homeHref}
        // The short header: cp0x, Permissionless Interfaces and More leave room for the interface's own controls.
        menu={<cp0x-site-menu locale={intl.locale} compact />}
        labels={{
          menu: intl.formatMessage({ id: 'menu.open' }),
          closeMenu: intl.formatMessage({ id: 'menu.close' }),
          nav: intl.formatMessage({ id: 'nav.siteLinks' }),
          copied: intl.formatMessage({ id: 'common.copied' }),
          copyFailed: intl.formatMessage({ id: 'common.addressCopyFailed' }),
          copyAddress: (label) => intl.formatMessage({ id: 'common.copyAddressAria' }, { address: label })
        }}
        actions={
          <>
            <LanguageSwitcher />
            <ConnectButtonCustom chainStatus="icon" showBalance={false} />
          </>
        }
        donate={donate}
        socials={socials}
        footerLinks={footerLinks}
      >
        <Box
          data-ui="page"
          sx={{
            '--page-gutter': '20px',
            width: 'calc(100% - 2 * var(--page-gutter))',
            maxWidth: '1200px',
            containerType: 'inline-size',
            containerName: 'sky-page',
            mx: 'auto',
            py: { xs: 2, sm: 3 },
            '@media (min-width: 1024px)': { '--page-gutter': '32px' },
            ...widePageStyles,
            [wideMedia]: {
              ...widePageStyles[wideMedia],
              width: 'min(var(--page-max-w), calc(100% - 2 * var(--page-pad-x)))',
              maxWidth: 'none',
              pt: 'var(--page-pad-top)',
              pb: '32px'
            },
            [railMedia]: {
              ...widePageStyles[railMedia],
              display: 'grid',
              gridTemplateColumns: 'var(--rail-w) minmax(0, 1fr)',
              columnGap: 'var(--rail-gap)',
              alignItems: 'start',
              '& > :not(.MuiTabs-root, #main-content)': { gridColumn: '1 / -1' },
              '& > p:empty': { display: 'none' }
            }
          }}
        >
          <Breadcrumbs />
          {/* Below the rail breakpoint, the tab row wraps instead of scrolling. */}
          <Tabs
            value={currentTabIndex === -1 ? false : currentTabIndex}
            onChange={handleChange}
            orientation={verticalRail ? 'vertical' : 'horizontal'}
            variant="standard"
            slotProps={verticalRail ? { scroller: { style: { overflow: 'visible' } } } : undefined}
            aria-label={intl.formatMessage({ id: 'nav.mainSections' })}
            sx={{
              '& .MuiTabs-list': { flexWrap: 'wrap' },
              '& .MuiTab-root': {
                flex: '1 1 0',
                minWidth: 'max-content',
                maxWidth: 'none',
                px: { xs: 0, sm: 2 },
                fontSize: { xs: 'var(--t-body-size)', sm: 'var(--t-nav-size)' },
                whiteSpace: 'nowrap'
              },
              [railMedia]: {
                gridColumn: 1,
                position: 'sticky',
                top: `${STICKY_TOP}px`,
                minHeight: 0,
                overflow: 'visible',
                '& .MuiTabs-list': { gap: '6px', flexWrap: 'nowrap' },
                '& .MuiTabs-indicator': { display: 'none' },
                '& .MuiTab-root': {
                  flex: 'none',
                  justifyContent: 'flex-start',
                  gap: '12px',
                  maxWidth: 'none',
                  minWidth: 0,
                  minHeight: '48px',
                  padding: '10px 16px',
                  textAlign: 'left',
                  whiteSpace: 'normal',
                  '& > .MuiTab-icon': { margin: 0, width: '20px', height: '20px', flex: 'none' }
                }
              }
            }}
          >
            {tabs.map((tab, index) => (
              <Tab
                key={tab.path}
                label={tab.label}
                icon={tab.icon}
                iconPosition={verticalRail ? 'start' : 'top'}
                aria-current={currentTabIndex === index ? 'page' : undefined}
              />
            ))}
          </Tabs>
          <Box
            id="main-content"
            sx={{
              pt: 3,
              [wideMedia]: { '& > .MuiBox-root > .MuiTypography-h4': { maxWidth: '66ch' } },
              [railMedia]: { gridColumn: 2, minWidth: 0, pt: 0 }
            }}
          >
            <Outlet />
          </Box>
        </Box>
      </AppShell>
    </div>
  );
}
