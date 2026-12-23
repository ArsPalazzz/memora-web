import { Box } from "@mui/material";
import BottomNav from "./BottomNav";
import { ReactNode } from "react";
import { BOTTOM_NAV_HEIGHT } from "./bottom-nav.constants";
import { APP_CONTENT_COLUMN_SX } from "./content.constants";

interface WithBottomNavProps {
  children: ReactNode;
}

export default function WithBottomNav({ children }: WithBottomNavProps) {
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
              flex: 1,
              minHeight: 0,
              display: "flex",
              flexDirection: "column",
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
