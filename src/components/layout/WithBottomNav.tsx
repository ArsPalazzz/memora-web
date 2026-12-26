import { Box } from "@mui/material";
import BottomNav from "./BottomNav";
import { ReactNode } from "react";
import { BOTTOM_NAV_HEIGHT } from "./bottom-nav.constants";
import { APP_CONTENT_COLUMN_SX } from "./content.constants";

interface WithBottomNavProps {
  children: ReactNode;
  /**
   * When true, the content column is locked to the viewport so nested panes
   * can scroll internally. When false, the column grows with page content and
   * the shell scrolls above the footer.
   */
  fill?: boolean;
}

export default function WithBottomNav({
  children,
  fill = true,
}: WithBottomNavProps) {
  return (
    <>
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          minHeight: "100dvh",
          maxHeight: "100dvh",
          overflow: "hidden",
        }}
      >
        <Box
          component="main"
          sx={{
            flex: 1,
            overflow: "auto",
            display: "flex",
            flexDirection: "column",
            WebkitOverflowScrolling: "touch",
            pb: {
              xs: BOTTOM_NAV_HEIGHT,
              md: 7,
            },
          }}
        >
          <Box
            sx={{
              ...APP_CONTENT_COLUMN_SX,
              display: "flex",
              flexDirection: "column",
              ...(fill
                ? { flex: 1, minHeight: 0 }
                : { flex: "1 0 auto", minHeight: "100%" }),
            }}
          >
            {children}
          </Box>
        </Box>
      </Box>
      <BottomNav />
    </>
  );
}
