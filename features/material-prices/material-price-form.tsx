"use client";

import { Form, Formik } from "formik";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { FormAlert } from "@/components/ui/form-alert";
import type { CompanyMaterialPrice } from "@/lib/api/types";
import { useSetMaterialPrice } from "./hooks";
import {
  describePriceFailure,
  formatCentsInput,
  parsePriceToCents,
  validatePriceInput,
} from "./logic";

interface Props {
  material: CompanyMaterialPrice;
  onDone: () => void;
}

export function MaterialPriceForm({ material, onDone }: Props) {
  const setPrice = useSetMaterialPrice();
  const [failure, setFailure] = useState<string | null>(null);

  return (
    <Formik
      initialValues={{ price: material.price_cents_per_kg === null ? "" : formatCentsInput(material.price_cents_per_kg) }}
      validate={(values) => {
        const message = validatePriceInput(values.price);
        return message ? { price: message } : {};
      }}
      onSubmit={async (values) => {
        setFailure(null);
        const parsed = parsePriceToCents(values.price);
        if (!parsed.ok) return;
        try {
          await setPrice.mutateAsync({ uuid: material.uuid, cents: parsed.cents });
          toast.success(`Preço de ${material.name} salvo.`);
          onDone();
        } catch (error) {
          setFailure(describePriceFailure(error));
        }
      }}
    >
      {({ isSubmitting }) => (
        <Form noValidate className="flex flex-col gap-4">
          <FormAlert message={failure} />
          <p className="text-sm">
            <span className="text-muted">Material: </span>
            <strong>{material.name}</strong>
          </p>
          <Field
            name="price"
            label="Preço (R$/kg)"
            inputMode="decimal"
            autoComplete="off"
            mono
            placeholder="12,50"
            hint="Em reais por quilo, com até 2 casas decimais."
          />
          <div className="mt-2 flex justify-end gap-3">
            <Button variant="secondary" onClick={onDone}>Cancelar</Button>
            <Button type="submit" loading={isSubmitting}>Salvar preço</Button>
          </div>
        </Form>
      )}
    </Formik>
  );
}
