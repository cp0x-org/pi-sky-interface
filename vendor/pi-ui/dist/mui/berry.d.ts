import type { TypographyStyle } from "@mui/material/styles";
interface BerryShades {
    100?: string;
    200?: string;
    400?: string;
    800?: string;
}
interface BerryDark {
    light: string;
    main: string;
    dark: string;
    800: string;
    900: string;
}
interface BerryTypography {
    customInput: TypographyStyle;
    menuCaption: TypographyStyle;
    subMenuCaption: TypographyStyle;
    commonAvatar: TypographyStyle;
    smallAvatar: TypographyStyle;
    mediumAvatar: TypographyStyle;
    largeAvatar: TypographyStyle;
}
interface BerryShadows {
    z1: string;
    z8: string;
    z12: string;
    z16: string;
    z20: string;
    z24: string;
    primary: string;
    secondary: string;
    orange: string;
    success: string;
    warning: string;
    error: string;
}
declare module "@mui/material/styles" {
    interface Theme {
        customShadows: BerryShadows;
    }
    interface ThemeOptions {
        customShadows?: BerryShadows;
    }
    interface Palette {
        dark: BerryDark;
        orange: PaletteColor;
    }
    interface PaletteOptions {
        dark?: BerryDark;
        orange?: SimplePaletteColorOptions;
    }
    interface PaletteColor extends BerryShades {
    }
    interface SimplePaletteColorOptions extends BerryShades {
    }
    interface TypeText {
        dark: string;
        hint: string;
        heading: string;
    }
    interface TypographyVariants extends BerryTypography {
    }
    interface TypographyVariantsOptions extends Partial<BerryTypography> {
    }
}
declare module "@mui/material/Typography" {
    interface TypographyPropsVariantOverrides extends Record<keyof BerryTypography, true> {
    }
}
export {};
