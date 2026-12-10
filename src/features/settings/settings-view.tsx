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
import { useHistory, useSettings } from "@/hooks/use-local-data";
import { SUPPORTED_ALGORITHMS } from "@/lib/jwt/algorithms";
import { DEFAULT_SETTINGS } from "@/lib/jwt/schemas";
import { clearAllLocalData, SETTINGS_EVENT } from "@/lib/storage/settings";
import { HISTORY_EVENT } from "@/lib/storage/history";
import { cn } from "@/lib/utils";

const emptySubscribe = () => () => {};

export function SettingsView() {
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
          <CardTitle>Appearance</CardTitle>
          <CardDescription>Choose light, dark or follow your system.</CardDescription>
        </CardHeader>
        <CardContent>
          <div role="radiogroup" aria-label="Theme" className="grid grid-cols-3 gap-2">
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
                  {label}
                </button>
              );
            })}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Validation</CardTitle>
          <CardDescription>
            Used by the Inspector, Claims Validator and Verify pages.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor={ids.tol}>Clock tolerance (seconds)</Label>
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
              Allowed clock skew for exp / nbf / iat. Keep it small (0–60s).
            </p>
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor={ids.life}>Default custom lifetime in Generator (minutes)</Label>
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
          <CardTitle>Default allowed algorithms for verification</CardTitle>
          <CardDescription>
            Leave everything unchecked to allow the whole family that matches the key type (HMAC for
            secrets, asymmetric for public keys). You can still adjust per verification.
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
          <CardTitle>Local data</CardTitle>
          <CardDescription>
            JWT Studio stores only preferences
            {history.enabled ? ` and ${history.entries.length} history token(s)` : ""} in
            localStorage. Secrets and keys are never stored.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            onClick={() => {
              update(DEFAULT_SETTINGS);
              toast.success("Settings reset to defaults");
            }}
          >
            <RotateCcw />
            Reset settings
          </Button>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="destructive">
                <Trash2 />
                Clear all local data
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Clear all JWT Studio data in this browser?</AlertDialogTitle>
                <AlertDialogDescription>
                  Deletes settings, theme choice, history consent and all saved history tokens.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction
                  variant="destructive"
                  onClick={() => {
                    clearAllLocalData(window.localStorage);
                    window.dispatchEvent(new Event(SETTINGS_EVENT));
                    window.dispatchEvent(new Event(HISTORY_EVENT));
                    setTheme("system");
                    toast.success("All local data cleared");
                  }}
                >
                  Clear everything
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </CardContent>
      </Card>
    </div>
  );
}
