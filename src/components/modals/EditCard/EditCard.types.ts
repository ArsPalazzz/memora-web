import { Control, FieldErrors, UseFormRegister, UseFormSetValue } from "react-hook-form";
import { UpdateCardValues } from "@/schemas/updateCard.schema";

export interface EditCardModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (e?: React.BaseSyntheticEvent) => Promise<void>;
  errors: FieldErrors<UpdateCardValues>;
  register: UseFormRegister<UpdateCardValues>;
  control: Control<UpdateCardValues>;
  setValue: UseFormSetValue<UpdateCardValues>;
  onDelete: () => void;
  onRegenerateExamples?: () => void;
  isRegeneratingExamples?: boolean;
  isUpdating?: boolean;
  isDirty?: boolean;
  examplesDirty?: boolean;
  imageUrl?: string | null;
  onImageSelected?: (file: File) => void;
  onImageDelete?: () => void;
  isImageUploading?: boolean;
  isImageDeleting?: boolean;
}
