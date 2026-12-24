import { useEffect, useMemo, useState } from "react";
import {
  Box,
  CircularProgress,
  Dialog,
  IconButton,
  InputAdornment,
  List,
  ListItemButton,
  ListItemText,
  TextField,
  Typography,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import CloseIcon from "@mui/icons-material/Close";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { USER_CARD_SEARCH } from "@/routes/react-query";
import { useProtectedRequest } from "@/utils/protected";
import { searchCardsRequest } from "@/services/desk/desk";
import { APP_CONTENT_MAX_WIDTH } from "@/components/layout/content.constants";
import { BOTTOM_SHEET_Z_INDEX } from "@/components/layout/overlay.constants";
import { VIEWPORT_TOP_SAFE_PADDING } from "@/components/layout/viewport.constants";

const SEARCH_MIN_LENGTH = 2;
const SEARCH_DEBOUNCE_MS = 250;

function HighlightMatch({ text, query }: { text: string; query: string }) {
  const index = text.toLowerCase().indexOf(query.toLowerCase());

  if (!query || index < 0) {
    return <>{text}</>;
  }

  return (
    <>
      {text.slice(0, index)}
      <Box
        component="span"
        sx={{ bgcolor: "warning.light", borderRadius: 0.5, px: 0.25 }}
      >
        {text.slice(index, index + query.length)}
      </Box>
      {text.slice(index + query.length)}
    </>
  );
}

export function CardSearchButton() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <IconButton
        aria-label="Search cards"
        onClick={() => setOpen(true)}
        sx={{ color: "white" }}
      >
        <SearchIcon sx={{ fontSize: 28 }} />
      </IconButton>
      <CardSearchDialog open={open} onClose={() => setOpen(false)} />
    </>
  );
}

function CardSearchDialog({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const navigate = useNavigate();
  const { call } = useProtectedRequest();
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");

  useEffect(() => {
    if (!open) {
      setQuery("");
      setDebouncedQuery("");
      return;
    }

    const timer = window.setTimeout(() => {
      setDebouncedQuery(query.trim());
    }, SEARCH_DEBOUNCE_MS);

    return () => window.clearTimeout(timer);
  }, [open, query]);

  const canSearch = debouncedQuery.length >= SEARCH_MIN_LENGTH;

  const { data: results = [], isFetching } = useQuery({
    queryKey: [USER_CARD_SEARCH, debouncedQuery],
    queryFn: async () => call((token) => searchCardsRequest(debouncedQuery, token)),
    enabled: open && canSearch,
  });

  const helperText = useMemo(() => {
    if (query.trim().length > 0 && query.trim().length < SEARCH_MIN_LENGTH) {
      return "Type at least 2 characters";
    }
    if (canSearch && !isFetching && results.length === 0) {
      return "No cards found in your decks";
    }
    return "Search front and back sides in your decks";
  }, [canSearch, isFetching, query, results.length]);

  const handleOpenDesk = (deskSub: string) => {
    onClose();
    navigate(`/desk/${deskSub}`);
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth="sm"
      sx={{ zIndex: BOTTOM_SHEET_Z_INDEX }}
      slotProps={{
        paper: {
          sx: {
            width: "100%",
            maxWidth: { xs: "100%", sm: APP_CONTENT_MAX_WIDTH },
            m: { xs: 0, sm: 3 },
            height: { xs: "100%", sm: "auto" },
            maxHeight: { xs: "100%", sm: "80dvh" },
            borderRadius: { xs: 0, sm: 2 },
          },
        },
      }}
    >
      <Box
        sx={{
          px: 2,
          pb: 1.5,
          pt: { xs: VIEWPORT_TOP_SAFE_PADDING, sm: 3 },
          display: "flex",
          alignItems: "flex-start",
          gap: 1,
        }}
      >
        <TextField
          autoFocus
          fullWidth
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search your cards"
          helperText={helperText}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon />
              </InputAdornment>
            ),
            endAdornment: isFetching ? (
              <InputAdornment position="end">
                <CircularProgress size={18} />
              </InputAdornment>
            ) : undefined,
          }}
        />
        <IconButton
          aria-label="Close search"
          onClick={onClose}
          sx={{ mt: 0.5 }}
        >
          <CloseIcon />
        </IconButton>
      </Box>

      <List
        sx={{
          overflowY: "auto",
          px: 1,
          pb: { xs: "calc(16px + env(safe-area-inset-bottom, 0px))", sm: 2 },
        }}
      >
        {results.map((card) => {
          const front = card.frontVariants[0] ?? "";
          const back = card.backVariants[0] ?? "";

          return (
            <ListItemButton
              key={card.sub}
              onClick={() => handleOpenDesk(card.deskSub)}
              sx={{ borderRadius: 2, mb: 0.5, alignItems: "flex-start" }}
            >
              <ListItemText
                primary={
                  <Typography fontWeight={600}>
                    <HighlightMatch text={front} query={debouncedQuery} />
                  </Typography>
                }
                secondary={
                  <>
                    <Typography
                      component="span"
                      variant="body2"
                      color="text.secondary"
                      sx={{ display: "block" }}
                    >
                      <HighlightMatch text={back} query={debouncedQuery} />
                    </Typography>
                    <Typography
                      component="span"
                      variant="caption"
                      color="primary.main"
                      fontWeight={600}
                    >
                      {card.deskTitle}
                    </Typography>
                  </>
                }
              />
            </ListItemButton>
          );
        })}
      </List>
    </Dialog>
  );
}
