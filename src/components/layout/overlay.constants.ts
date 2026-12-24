/** Fixed bottom navigation bar. */
export const BOTTOM_NAV_Z_INDEX = 1300;

/** App header — above page content, below modal overlays. */
export const APP_HEADER_Z_INDEX = 1400;

/** Bottom sheets, drawers, and full-screen dialogs — above header and footer. */
export const BOTTOM_SHEET_Z_INDEX = 1500;

export const bottomSheetSlotProps = {
  root: {
    sx: { zIndex: BOTTOM_SHEET_Z_INDEX },
  },
} as const;
