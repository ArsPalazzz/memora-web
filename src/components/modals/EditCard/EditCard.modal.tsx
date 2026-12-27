import {
  Dialog,
  DialogContent,
  DialogTitle,
  useMediaQuery,
  useTheme,
  DialogActions,
  Button,
  IconButton,
  Typography,
} from "@mui/material";
import { useEffect, useState } from "react";
import { EditCardModalProps } from "./EditCard.types";
import EditCard from "@/components/forms/EditCard/EditCard.form";
import DeleteIcon from "@mui/icons-material/Delete";

export default function EditCardModal(props: EditCardModalProps) {
  const {
    open,
    onClose,
    onSubmit,
    errors,
    register,
    control,
    setValue,
    onDelete,
    onRegenerateExamples,
    isRegeneratingExamples,
    isUpdating = false,
    isDirty = false,
    examplesDirty = false,
    imageUrl,
    onImageSelected,
    onImageDelete,
    isImageUploading,
    isImageDeleting,
  } = props;
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));
  const [confirmClose, setConfirmClose] = useState(false);
  const [hasExampleDraft, setHasExampleDraft] = useState(false);
  const canUpdate =
    (isDirty || hasExampleDraft) && !isUpdating && !isRegeneratingExamples;
  const hasUnsavedExamples = examplesDirty || hasExampleDraft;

  useEffect(() => {
    if (open) {
      setConfirmClose(false);
      setHasExampleDraft(false);
    }
  }, [open]);

  const requestClose = () => {
    if (hasUnsavedExamples) {
      setConfirmClose(true);
      return;
    }

    setHasExampleDraft(false);
    onClose();
  };

  const discardAndClose = () => {
    setConfirmClose(false);
    setHasExampleDraft(false);
    onClose();
  };

  return (
    <>
      <Dialog
        open={open}
        onClose={requestClose}
        PaperProps={{
          sx: {
            maxWidth: isMobile ? "80vw" : "40vw",
            width: isMobile ? "80vw" : "40vw",
            maxHeight: "90vh",
            bgcolor: "background.default",
          },
        }}
      >
        <DialogTitle
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          Edit Card
          {onDelete && (
            <IconButton
              onClick={onDelete}
              color="error"
              size="small"
              sx={{ ml: 2 }}
            >
              <DeleteIcon />
            </IconButton>
          )}
        </DialogTitle>

        <DialogContent sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
          <EditCard
            onClose={requestClose}
            onSubmit={onSubmit}
            errors={errors}
            register={register}
            control={control}
            setValue={setValue}
            onRegenerateExamples={onRegenerateExamples}
            isRegeneratingExamples={isRegeneratingExamples}
            onExampleDraftChange={setHasExampleDraft}
            imageUrl={imageUrl}
            onImageSelected={onImageSelected}
            onImageDelete={onImageDelete}
            isImageUploading={isImageUploading}
            isImageDeleting={isImageDeleting}
          />
        </DialogContent>

        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={requestClose} variant="outlined">
            Cancel
          </Button>
          <Button
            type="submit"
            form="edit-card-form"
            variant="contained"
            disabled={!canUpdate}
          >
            {isUpdating ? "Updating..." : "Update"}
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog open={confirmClose} onClose={() => setConfirmClose(false)}>
        <DialogTitle>Discard example changes?</DialogTitle>
        <DialogContent>
          <Typography>
            You changed the examples but did not save them. If you close now,
            those changes will be lost.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setConfirmClose(false)}>Keep editing</Button>
          <Button color="error" variant="contained" onClick={discardAndClose}>
            Discard
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
