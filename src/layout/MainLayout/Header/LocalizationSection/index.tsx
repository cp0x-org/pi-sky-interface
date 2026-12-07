import { useEffect, useRef, useState } from 'react';

// material-ui
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import Avatar from '@mui/material/Avatar';
import ClickAwayListener from '@mui/material/ClickAwayListener';
import Grid from '@mui/material/Grid';
import List from '@mui/material/List';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemText from '@mui/material/ListItemText';
import Paper from '@mui/material/Paper';
import Popper from '@mui/material/Popper';
import Typography from '@mui/material/Typography';

// third party
import { useIntl } from 'react-intl';

// project imports
import Transitions from 'ui-component/extended/Transitions';

// assets
import TranslateTwoToneIcon from '@mui/icons-material/TranslateTwoTone';
import useConfig from 'hooks/useConfig';

// types
import { I18n } from 'types/config';

// available languages: the label stays in its own language, the caption is translated
const languages: { value: I18n; label: string; captionId: string }[] = [
  { value: 'en', label: 'English', captionId: 'language.english' },
  { value: 'zh', label: '中文', captionId: 'language.chinese' }
];

// ==============================|| LOCALIZATION ||============================== //

export default function LocalizationSection() {
  const { i18n, onChangeLocale } = useConfig();
  const intl = useIntl();

  const theme = useTheme();
  const downMD = useMediaQuery(theme.breakpoints.down('md'));

  const [open, setOpen] = useState(false);
  const anchorRef = useRef<any>(null);

  const handleListItemClick = (lng: I18n) => {
    onChangeLocale(lng);
    setOpen(false);
  };

  const handleToggle = () => {
    setOpen((prevOpen) => !prevOpen);
  };

  const handleClose = (event: MouseEvent | TouchEvent) => {
    if (anchorRef.current && anchorRef.current.contains(event.target)) {
      return;
    }
    setOpen(false);
  };

  const prevOpen = useRef(open);

  useEffect(() => {
    if (prevOpen.current === true && open === false) {
      anchorRef.current.focus();
    }
    prevOpen.current = open;
  }, [open]);

  return (
    <>
      <Avatar
        component="button"
        variant="rounded"
        sx={{
          width: 40,
          height: 40,
          borderRadius: 'var(--r-control)',
          bgcolor: 'var(--surface2)',
          color: 'var(--ink2)',
          boxShadow: 'var(--sh-button)',
          '&:hover': { bgcolor: 'var(--menu-hover)' },
          '&[aria-expanded="true"]': { bgcolor: 'var(--accent-bg)', color: 'var(--accent)' }
        }}
        ref={anchorRef}
        aria-haspopup="true"
        aria-expanded={open}
        aria-label={intl.formatMessage({ id: 'language.change' })}
        onClick={handleToggle}
        color="inherit"
      >
        {i18n !== 'en' && (
          <Typography variant="overline" color="inherit" aria-hidden>
            {i18n}
          </Typography>
        )}
        {i18n === 'en' && <TranslateTwoToneIcon sx={{ fontSize: '1.3rem' }} aria-hidden />}
      </Avatar>

      <Popper
        placement={downMD ? 'bottom-end' : 'bottom'}
        open={open}
        anchorEl={anchorRef.current}
        role={undefined}
        transition
        disablePortal
        sx={{ zIndex: 2 }}
        modifiers={[
          {
            name: 'offset',
            options: {
              offset: [0, 8]
            }
          }
        ]}
      >
        {({ TransitionProps }) => (
          <ClickAwayListener onClickAway={handleClose}>
            <Transitions position={downMD ? 'top-right' : 'top'} in={open} {...TransitionProps}>
              <Paper sx={{ bgcolor: 'var(--menu)', borderRadius: 'var(--r-control)', boxShadow: 'var(--sh-menu)', p: 0.5 }}>
                {open && (
                  <List
                    aria-label={intl.formatMessage({ id: 'language.change' })}
                    sx={{
                      width: '100%',
                      minWidth: 200,
                      maxWidth: { xs: 250, sm: 280 },
                      p: 0
                    }}
                  >
                    {languages.map((language) => (
                      <ListItemButton
                        key={language.value}
                        selected={i18n === language.value}
                        aria-current={i18n === language.value ? 'true' : undefined}
                        onClick={() => handleListItemClick(language.value)}
                        sx={{
                          borderRadius: 'var(--r-chip)',
                          '&.Mui-selected, &.Mui-selected:hover': {
                            bgcolor: 'var(--accent-bg)',
                            boxShadow: 'inset 0 0 0 1px var(--accent-border)'
                          }
                        }}
                      >
                        <ListItemText
                          primary={
                            <Grid container>
                              <Typography color="textPrimary">{language.label}</Typography>
                              <Typography variant="caption" color="textSecondary" sx={{ ml: '8px' }}>
                                ({intl.formatMessage({ id: language.captionId })})
                              </Typography>
                            </Grid>
                          }
                        />
                      </ListItemButton>
                    ))}
                  </List>
                )}
              </Paper>
            </Transitions>
          </ClickAwayListener>
        )}
      </Popper>
    </>
  );
}
