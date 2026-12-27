"use client";

import { FileBox } from "lucide-react";
import { useRef, useState, type DragEvent, type KeyboardEvent } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardHeader } from "@/components/ui/card";
import { FormAlert, SuccessAlert } from "@/components/ui/form-alert";
import { ApiError } from "@/lib/api/errors";
import { useSendWeightRequest } from "./hooks";
import { MissingPriceNotice } from "./missing-price-notice";
import {
  FILE_INPUT_ACCEPT,
  formatFileSize,
  messageForRejectedFile,
  messageForWeightRequestFailure,
  validateWeightRequestFile,
  weightRequestFileHint,
} from "./weight-request-file";

export function WeightRequestCard() {
  const inputRef = useRef<HTMLInputElement>(null);
  const sendWeightRequest = useSendWeightRequest();
  const [file, setFile] = useState<File | null>(null);
  const [dragging, setDragging] = useState(false);
  const [rejection, setRejection] = useState<string | null>(null);
  const [failure, setFailure] = useState<string | null>(null);
  const [confirmationEmail, setConfirmationEmail] = useState<string | null>(null);

  const chooseFile = (chosenFile: File | undefined) => {
    if (!chosenFile) return;
    setConfirmationEmail(null);
    setFailure(null);
    const result = validateWeightRequestFile(chosenFile);
    if (!result.ok) {
      setFile(null);
      setRejection(messageForRejectedFile(result.reason));
      if (inputRef.current) inputRef.current.value = "";
      return;
    }
    setRejection(null);
    setFile(chosenFile);
  };

  const onDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragging(false);
    chooseFile(event.dataTransfer.files[0]);
  };

  const openPicker = () => inputRef.current?.click();

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      openPicker();
    }
  };

  const onSend = () => {
    if (!file) return;
    setFailure(null);
    sendWeightRequest.mutate(file, {
      onSuccess: (result) => {
        setFile(null);
        setConfirmationEmail(result.email);
        if (inputRef.current) inputRef.current.value = "";
      },
      onError: (error) => {
        if (error instanceof ApiError && error.isUnauthenticated) return;
        setFailure(messageForWeightRequestFailure(error));
      },
    });
  };

  return (
    <Card>
      <CardHeader
        title="Requisição de peso"
        description="Envie o arquivo 3D do dispositivo. O resultado chega no seu e-mail."
      />
      <div className="flex flex-col gap-4 p-5">
        {confirmationEmail ? (
          <SuccessAlert>Requisição enviada. O resultado chega em {confirmationEmail}.</SuccessAlert>
        ) : null}
        <MissingPriceNotice />
        <FormAlert message={rejection ?? failure} />
        <p className="text-sm text-muted">{weightRequestFileHint()}</p>
        <input
          ref={inputRef}
          type="file"
          accept={FILE_INPUT_ACCEPT}
          className="sr-only"
          tabIndex={-1}
          onChange={(event) => chooseFile(event.target.files?.[0])}
        />
        <div
          role="button"
          tabIndex={0}
          aria-label="Escolher arquivo da Requisição de peso"
          onClick={openPicker}
          onKeyDown={onKeyDown}
          onDragEnter={(event) => {
            event.preventDefault();
            setDragging(true);
          }}
          onDragOver={(event) => {
            event.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
          className={`flex cursor-pointer flex-col items-center gap-2 rounded-md border border-dashed px-4 py-8 text-center transition-colors ${
            dragging ? "border-accent bg-accent-soft" : "border-line-strong bg-canvas hover:bg-subtle"
          }`}
        >
          <FileBox size={20} className="text-muted" aria-hidden />
          <p className="text-sm font-medium">Arraste o arquivo aqui ou clique para escolher</p>
          <p className="text-[13px] text-muted">Um arquivo por vez.</p>
        </div>
        {file ? (
          <p className="text-sm">
            <span className="font-medium">{file.name}</span>
            <span className="text-muted"> · {formatFileSize(file.size)}</span>
          </p>
        ) : null}
        <div className="flex justify-end">
          <Button onClick={onSend} disabled={!file} loading={sendWeightRequest.isPending}>
            Enviar arquivo
          </Button>
        </div>
      </div>
    </Card>
  );
}
