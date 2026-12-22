"use client";

import { T } from "@/components/i18n/t";
import { useI18n } from "@/hooks/use-i18n";
import { Label, NativeSelect, Checkbox } from "@/components/ui/form-controls";
import {
  ALGORITHM_GROUPS,
  ALGORITHM_INFO,
  isSupportedAlgorithm,
  type SupportedAlgorithm,
} from "@/lib/jwt/algorithms";
import { useId } from "react";

export function AlgorithmSelect({
  value,
  onChange,
  label,
  testId = "algorithm-select",
}: {
  value: SupportedAlgorithm;
  onChange: (alg: SupportedAlgorithm) => void;
  label?: string;
  testId?: string;
}) {
  const { t } = useI18n();
  const id = useId();
  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id}>{label ?? t("Algorithm")}</Label>
      <NativeSelect
        id={id}
        data-testid={testId}
        value={value}
        onChange={(e) => {
          if (isSupportedAlgorithm(e.target.value)) onChange(e.target.value);
        }}
      >
        {ALGORITHM_GROUPS.map((group) => (
          <optgroup key={group.label} label={t(group.label)}>
            {group.algorithms.map((alg) => (
              <option key={alg} value={alg}>
                {alg} – {t(ALGORITHM_INFO[alg].description)}
              </option>
            ))}
          </optgroup>
        ))}
      </NativeSelect>
    </div>
  );
}

/** Checkbox list for the verification allow-list. `none` is never offered. */
export function AllowedAlgorithms({
  value,
  onChange,
  available,
}: {
  value: SupportedAlgorithm[];
  onChange: (algs: SupportedAlgorithm[]) => void;
  available: readonly SupportedAlgorithm[];
}) {
  const { t } = useI18n();
  const toggle = (alg: SupportedAlgorithm, checked: boolean) =>
    onChange(checked ? [...value, alg] : value.filter((a) => a !== alg));
  return (
    <fieldset className="flex flex-col gap-2" data-testid="allowed-algorithms">
      <legend className="mb-1 text-sm font-medium">{t("Allowed algorithms")}</legend>
      <div className="flex flex-wrap gap-x-4 gap-y-2">
        {available.map((alg) => (
          <Label key={alg} className="cursor-pointer font-mono text-xs font-normal">
            <Checkbox
              checked={value.includes(alg)}
              onCheckedChange={(checked) => toggle(alg, checked === true)}
              aria-label={t("Allow {alg}", { alg })}
            />
            {alg}
          </Label>
        ))}
      </div>
      <p className="text-muted-foreground text-xs">
        <T id="The token's own <code>alg</code> header is never trusted by itself. It must be in this list. <code>none</code> is never accepted." />
      </p>
    </fieldset>
  );
}
