import {
  Box,
  IconButton,
  InputAdornment,
  TextField,
  Typography,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import { forwardRef, useImperativeHandle, useState } from "react";

export interface CardExamplesEditorHandle {
  flush: () => string[];
}

const CardExamplesEditor = forwardRef<
  CardExamplesEditorHandle,
  {
    examples: string[];
    onChange: (examples: string[]) => void;
    disabled?: boolean;
  }
>(function CardExamplesEditor(
  { examples, onChange, disabled = false },
  ref
) {
  const [draft, setDraft] = useState("");

  const addDraft = (raw = draft) => {
    const trimmed = raw.trim();
    if (!trimmed) {
      setDraft("");
      return examples;
    }
    if (examples.some((example) => example.trim() === trimmed)) {
      setDraft("");
      return examples;
    }

    const next = [...examples, trimmed];
    onChange(next);
    setDraft("");
    return next;
  };

  useImperativeHandle(ref, () => ({
    flush: () => addDraft(),
  }));

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
      {examples.length > 0 ? (
        examples.map((example, index) => (
          <Box
            key={index}
            sx={{ display: "flex", alignItems: "flex-start", gap: 0.5 }}
          >
            <TextField
              value={example}
              onChange={(event) => {
                const next = [...examples];
                next[index] = event.target.value;
                onChange(next);
              }}
              fullWidth
              multiline
              minRows={1}
              size="small"
              disabled={disabled}
            />
            <IconButton
              aria-label={`Delete example ${index + 1}`}
              onClick={() =>
                onChange(examples.filter((_, itemIndex) => itemIndex !== index))
              }
              disabled={disabled}
              size="small"
              sx={{ mt: 0.5 }}
            >
              <DeleteOutlineIcon fontSize="small" />
            </IconButton>
          </Box>
        ))
      ) : (
        <Typography variant="body2" color="text.secondary">
          No examples yet.
        </Typography>
      )}

      <TextField
        label="Add example"
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
        onBlur={() => addDraft()}
        onKeyDown={(event) => {
          if (event.key === "Enter" && !event.shiftKey) {
            event.preventDefault();
            addDraft();
          }
        }}
        fullWidth
        size="small"
        disabled={disabled}
        InputProps={{
          endAdornment: (
            <InputAdornment position="end">
              <IconButton
                aria-label="Add example"
                onClick={() => addDraft()}
                disabled={disabled || !draft.trim()}
                edge="end"
              >
                <AddIcon />
              </IconButton>
            </InputAdornment>
          ),
        }}
      />
    </Box>
  );
});

export default CardExamplesEditor;
