export interface CardExamplesModalProps {
  open: boolean;
  onClose: () => void;
  examples: string[];
  canRegenerate?: boolean;
  isRegenerating?: boolean;
  onRegenerate?: () => void;
  canEdit?: boolean;
  isSaving?: boolean;
  onSave?: (examples: string[]) => void;
}
