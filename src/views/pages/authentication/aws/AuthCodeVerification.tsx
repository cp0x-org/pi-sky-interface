import { useState } from 'react';

// material-ui
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';

// third party
import OTPInput from 'react-otp-input';

// ============================|| AWS COGNITO - CODE VERIFICATION ||============================ //

export default function AuthCodeVerification() {
  const [otp, setOtp] = useState<string>();

  return (
    <Stack sx={{ gap: 3 }}>
      <Box
        sx={{
          '& input:focus-visible': {
            outline: '2px solid var(--accent)',
            outlineOffset: '2px'
          }
        }}
      >
        <OTPInput
          value={otp}
          onChange={(otpNumber: string) => setOtp(otpNumber)}
          numInputs={4}
          inputType="tel"
          shouldAutoFocus
          containerStyle={{ gap: 6 }}
          inputStyle={{
            width: '100%',
            margin: '8px',
            padding: '10px',
            border: 0,
            borderRadius: 'var(--r-control)',
            backgroundColor: 'var(--surface3)'
          }}
          renderInput={(props) => <input {...props} />}
        />
      </Box>
      <Button disableElevation fullWidth size="large" type="submit" variant="contained">
        Continue
      </Button>
      <Stack direction="row" sx={{ ustifyContent: 'space-between', alignItems: 'baseline' }}>
        <Typography>Did not receive the email? Check your spam filter, or</Typography>
        <Typography variant="body1" sx={{ minWidth: 85, ml: 2, textDecoration: 'none', cursor: 'pointer' }} color="primary">
          Resend code
        </Typography>
      </Stack>
    </Stack>
  );
}
