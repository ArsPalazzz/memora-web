export const APP_CONTENT_MAX_WIDTH = 1200;

export const APP_CONTENT_COLUMN_SX = {
  width: "100%",
  maxWidth: APP_CONTENT_MAX_WIDTH,
  mx: "auto",
} as const;

export const APP_FIXED_CONTENT_BAR_SX = {
  position: "fixed" as const,
  left: "50%",
  transform: "translateX(-50%)",
  width: "100%",
  maxWidth: APP_CONTENT_MAX_WIDTH,
};

export const COLLECTION_GRID_SIZE = {
  xs: 12,
  sm: 6,
  lg: 4,
  xl: 3,
} as const;
