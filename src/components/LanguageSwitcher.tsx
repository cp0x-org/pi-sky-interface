import { useId, useState } from 'react';
import { useIntl } from 'react-intl';
import TranslateTwoToneIcon from '@mui/icons-material/TranslateTwoTone';
import IconButton from '@mui/material/IconButton';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import Typography from '@mui/material/Typography';
import useConfig from 'hooks/useConfig';
import type { I18n } from 'types/config';

const languages: { value: I18n; label: string; captionId: string }[] = [
  { value: 'en', label: 'English', captionId: 'language.english' },
  { value: 'zh', label: '中文', captionId: 'language.chinese' }
];

const menuMargin = 16;

export default function LanguageSwitcher() {
  const { i18n, onChangeLocale } = useConfig();
  const intl = useIntl();
  const menuId = useId();
  const [anchorEl, setAnchorEl] = useState<HTMLButtonElement | null>(null);
  const open = Boolean(anchorEl);
  const label = intl.formatMessage({ id: 'language.change' });

  const handleClose = () => setAnchorEl(null);

  const handleSelect = (locale: I18n) => {
    onChangeLocale(locale);
    handleClose();
  };

  return (
    <>
      <IconButton
        aria-label={label}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        onClick={(event) => setAnchorEl(event.currentTarget)}
        sx={{
          width: 40,
          height: 40,
          borderRadius: 'var(--r-control)',
          bgcolor: 'var(--surface2)',
          color: 'var(--ink2)',
          boxShadow: 'var(--sh-button)',
          '&:hover': { bgcolor: 'var(--menu-hover)' },
          '&[aria-expanded="true"], &[aria-expanded="true"]:hover': { bgcolor: 'var(--accent-bg)', color: 'var(--accent)' }
        }}
      >
        {i18n === 'en' ? (
          <TranslateTwoToneIcon sx={{ fontSize: '1.3rem' }} aria-hidden />
        ) : (
          <Typography variant="overline" color="inherit" aria-hidden>
            {i18n}
          </Typography>
        )}
      </IconButton>

      <Menu
        anchorEl={anchorEl}
        open={open}
        onClose={handleClose}
        marginThreshold={menuMargin}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        slotProps={{
          list: { id: menuId, 'aria-label': label },
          paper: { sx: { mt: '8px', minWidth: 160 } }
        }}
      >
        {languages.map((language) => {
          const selected = i18n === language.value;
          return (
            <MenuItem
              key={language.value}
              selected={selected}
              aria-current={selected ? 'true' : undefined}
              onClick={() => handleSelect(language.value)}
              sx={{ columnGap: 1, flexWrap: 'wrap', px: { xs: 1, sm: 2 }, whiteSpace: 'normal', overflowWrap: 'anywhere' }}
            >
              <Typography component="span" lang={language.value}>
                {language.label}
              </Typography>
              <Typography component="span" variant="caption" color="text.secondary">
                ({intl.formatMessage({ id: language.captionId })})
              </Typography>
            </MenuItem>
          );
        })}
      </Menu>
    </>
  );
}
