"use client";

import { Monitor, Moon, RotateCcw, Sun, Trash2 } from "lucide-react";
import { useTheme } from "next-themes";
import { useId, useSyncExternalStore } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/dialog";
import { Input, Label } from "@/components/ui/form-controls";
import { AllowedAlgorithms } from "@/components/jwt/algorithm-select";
import { setLocale, useI18n } from "@/hooks/use-i18n";
import { useHistory, useSettings } from "@/hooks/use-local-data";
import { SUPPORTED_ALGORITHMS } from "@/lib/jwt/algorithms";
import { DEFAULT_SETTINGS } from "@/lib/jwt/schemas";
import { clearAllLocalData, SETTINGS_EVENT } from "@/lib/storage/settings";
import { LOCALE_EVENT, LOCALE_NAMES, LOCALES } from "@/lib/i18n/locale";
import { HISTORY_EVENT } from "@/lib/storage/history";
import { cn } from "@/lib/utils";

const emptySubscribe = () => () => {};

export function SettingsView() {
  const { locale, t } = useI18n();
  const [settings, update] = useSettings();
  const history = useHistory();
  const { theme, setTheme } = useTheme();
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
  const ids = { tol: useId(), life: useId() };

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>{t("Appearance")}</CardTitle>
          <CardDescription>{t("Choose light, dark or follow your system.")}</CardDescription>
        </CardHeader>
        <CardContent>
          <div role="radiogroup" aria-label={t("Theme")} className="grid grid-cols-3 gap-2">
            {(
              [
                ["light", "Light", Sun],
                ["dark", "Dark", Moon],
                ["system", "System", Monitor],
              ] as const
            ).map(([value, label, Icon]) => {
              const active = mounted && theme === value;
              return (
                <button
                  key={value}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => setTheme(value)}
                  className={cn(
                    "hover:bg-accent focus-visible:ring-ring/50 flex flex-col items-center gap-2 rounded-lg border p-3 text-sm transition-colors focus-visible:ring-[3px]",
                    active && "border-primary bg-accent",
                  )}
                >
                  <Icon className="size-5" aria-hidden />
                  {t(label)}
                </button>
              );
            })}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>{t("Language")}</CardTitle>
          <CardDescription>
            {t(
              "Choose the interface language. Tokens and technical identifiers are never translated.",
            )}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div role="radiogroup" aria-label={t("Language")} className="grid grid-cols-2 gap-2">
            {LOCALES.map((value) => {
              const active = locale === value;
              return (
                <button
                  key={value}
                  type="button"
                  role="radio"
                  lang={value}
                  aria-checked={active}
                  data-testid={`locale-${value}`}
                  onClick={() => setLocale(value)}
                  className={cn(
                    "hover:bg-accent focus-visible:ring-ring/50 rounded-lg border p-3 text-sm transition-colors focus-visible:ring-[3px]",
                    active && "border-primary bg-accent",
                  )}
                >
                  {LOCALE_NAMES[value]}
                </button>
              );
            })}
          </div>
        </CardContent>
      </Card>

      <Card className="lg:col-span-2">
        <CardHeader>
          <CardTitle>{t("Validation")}</CardTitle>
          <CardDescription>
            {t("Used by the Inspector, Claims Validator and Verify pages.")}
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor={ids.tol}>{t("Clock tolerance (seconds)")}</Label>
            <Input
              id={ids.tol}
              type="number"
              min={0}
              max={3600}
              value={settings.clockToleranceSec}
              onChange={(e) =>
                update({
                  clockToleranceSec: Math.min(
                    3600,
                    Math.max(0, Math.floor(Number(e.target.value) || 0)),
                  ),
                })
              }
            />
            <p className="text-muted-foreground text-xs">
              {t("Allowed clock skew for exp / nbf / iat. Keep it small (0–60s).")}
            </p>
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor={ids.life}>{t("Default custom lifetime in Generator (minutes)")}</Label>
            <Input
              id={ids.life}
              type="number"
              min={1}
              value={settings.defaultLifetimeMinutes}
              onChange={(e) =>
                update({
                  defaultLifetimeMinutes: Math.min(
                    525_600,
                    Math.max(1, Math.floor(Number(e.target.value) || 1)),
                  ),
                })
              }
            />
          </div>
        </CardContent>
      </Card>

      <Card className="lg:col-span-2">
        <CardHeader>
          <CardTitle>{t("Default allowed algorithms for verification")}</CardTitle>
          <CardDescription>
            {t(
              "Leave everything unchecked to allow the whole family that matches the key type (HMAC for secrets, asymmetric for public keys). You can still adjust per verification.",
            )}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <AllowedAlgorithms
            value={settings.defaultAllowedAlgorithms}
            onChange={(algs) => update({ defaultAllowedAlgorithms: algs })}
            available={SUPPORTED_ALGORITHMS}
          />
        </CardContent>
      </Card>

      <Card className="lg:col-span-2">
        <CardHeader>
          <CardTitle>{t("Local data")}</CardTitle>
          <CardDescription>
            {history.enabled
              ? t(
                  "JWT Studio stores only preferences and {count} history token(s) in localStorage. Secrets and keys are never stored.",
                  { count: history.entries.length },
                )
              : t(
                  "JWT Studio stores only preferences in localStorage. Secrets and keys are never stored.",
                )}
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            onClick={() => {
              update(DEFAULT_SETTINGS);
              toast.success(t("Settings reset to defaults"));
            }}
          >
            <RotateCcw />
            {t("Reset settings")}
          </Button>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="destructive">
                <Trash2 />
                {t("Clear all local data")}
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>
                  {t("Clear all JWT Studio data in this browser?")}
                </AlertDialogTitle>
                <AlertDialogDescription>
                  {t(
                    "Deletes settings, theme and language choice, history consent and all saved history tokens.",
                  )}
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>{t("Cancel")}</AlertDialogCancel>
                <AlertDialogAction
                  variant="destructive"
                  onClick={() => {
                    clearAllLocalData(window.localStorage);
                    window.dispatchEvent(new Event(SETTINGS_EVENT));
                    window.dispatchEvent(new Event(HISTORY_EVENT));
                    window.dispatchEvent(new Event(LOCALE_EVENT));
                    setTheme("system");
                    toast.success(t("All local data cleared"));
                  }}
                >
                  {t("Clear everything")}
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </CardContent>
      </Card>
    </div>
  );
}
