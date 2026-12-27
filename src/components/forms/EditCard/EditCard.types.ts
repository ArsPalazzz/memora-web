import { UpdateCardValues } from "@/schemas/updateCard.schema";
import { Control, FieldErrors, UseFormRegister, UseFormSetValue } from "react-hook-form";

export interface EditCardFormProps {
  onSubmit: (e?: React.BaseSyntheticEvent) => Promise<void>;
  register: UseFormRegister<UpdateCardValues>;
  errors: FieldErrors<UpdateCardValues>;
  onClose: () => void;
  control: Control<UpdateCardValues>;
  setValue: UseFormSetValue<UpdateCardValues>;
  onRegenerateExamples?: () => void;
  isRegeneratingExamples?: boolean;
  onExampleDraftChange?: (hasDraft: boolean) => void;
  imageUrl?: string | null;
  onImageSelected?: (file: File) => void;
  onImageDelete?: () => void;
  isImageUploading?: boolean;
  isImageDeleting?: boolean;
}
