import { useState } from "react";
import { Ban, CircleCheckBig, Trash2 } from "./icons";

import { useStickyNotesMessages } from "../i18n/MessagesContext";
import { cn } from "../lib/cn";
import {
  STICKY_CHROME_ICON_BUTTON_CLASS,
  STICKY_CHROME_ICON_GLYPH_CLASS,
} from "../model/constants";
import { IconButton } from "./IconButton";

type ConfirmDeleteProps = {
  onConfirm: () => void;
  testId?: string;
  className?: string;
};

export function ConfirmDelete({
  onConfirm,
  testId,
  className,
}: ConfirmDeleteProps) {
  const messages = useStickyNotesMessages();
  // Each step replaces the focused button, so focus moves to its replacement.
  const [step, setStep] = useState<"idle" | "confirming" | "dismissed">("idle");
  const buttonClass = cn(
    STICKY_CHROME_ICON_BUTTON_CLASS,
    "risn:rounded-full risn:!rounded-full",
    className,
  );
  const confirmPairClass = cn(
    buttonClass,
    "risn:size-5 risn:!size-5 risn:p-0 risn:!p-0",
  );

  return (
    <div
      className="risn:inline-flex risn:min-w-0 risn:shrink"
      data-testid={testId}
    >
      {step === "confirming" ? (
        <div className="risn:inline-flex risn:flex-nowrap risn:flex-row-reverse risn:items-center risn:gap-0.5">
          <IconButton
            autoFocus
            data-testid="delete-cancel-button"
            aria-label={messages.cancel}
            className={cn(
              confirmPairClass,
              "risn:bg-emerald-600 risn:text-white risn:hover:!bg-emerald-700 risn:hover:!text-white risn:hover:!rounded-full risn:dark:bg-emerald-600 risn:dark:text-white risn:dark:hover:!bg-emerald-500",
            )}
            onClick={() => setStep("dismissed")}
          >
            <Ban className="risn:size-3" />
          </IconButton>
          <IconButton
            data-testid="delete-confirm-button"
            aria-label={messages.confirmDelete}
            className={cn(
              confirmPairClass,
              "risn:bg-red-600 risn:text-white risn:hover:bg-red-700 risn:hover:text-white risn:dark:bg-red-600 risn:dark:text-white risn:dark:hover:bg-red-500",
            )}
            onClick={() => {
              setStep("idle");
              onConfirm();
            }}
          >
            <CircleCheckBig className="risn:size-3" />
          </IconButton>
        </div>
      ) : (
        <IconButton
          autoFocus={step === "dismissed"}
          data-testid="delete-initiate-button"
          aria-label={messages.deleteNote}
          className={cn(
            buttonClass,
            "risn:text-red-500 risn:hover:bg-red-50 risn:hover:text-red-600 risn:dark:text-red-400 risn:dark:hover:bg-red-950/40",
          )}
          onClick={() => setStep("confirming")}
        >
          <Trash2 className={STICKY_CHROME_ICON_GLYPH_CLASS} />
        </IconButton>
      )}
    </div>
  );
}
