import { useTranslation } from "react-i18next";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { CheckCircle, Lock } from "lucide-react";

interface UpgradeDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function UpgradeDialog({ open, onOpenChange }: UpgradeDialogProps) {
  const { t } = useTranslation();

  const benefits = [
    t("membership.benefit1"),
    t("membership.benefit2"),
    t("membership.benefit3"),
    t("membership.benefit4"),
  ];

  const handleUpgrade = () => {
    window.location.href = "/settings#billing";
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md" data-testid="dialog-upgrade">
        <DialogHeader>
          <div className="flex items-center gap-2">
            <Lock className="h-5 w-5 text-primary" />
            <DialogTitle>{t("membership.upgradeTitle")}</DialogTitle>
          </div>
          <DialogDescription>{t("membership.upgradeMessage")}</DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <h4 className="text-sm font-semibold">{t("membership.benefits")}</h4>
          <ul className="space-y-2">
            {benefits.map((benefit, index) => (
              <li key={index} className="flex items-start gap-2">
                <CheckCircle className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" />
                <span className="text-sm text-muted-foreground">{benefit}</span>
              </li>
            ))}
          </ul>
        </div>

        <DialogFooter className="gap-2 sm:gap-0">
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            data-testid="button-cancel-upgrade"
          >
            {t("membership.cancel")}
          </Button>
          <Button onClick={handleUpgrade} data-testid="button-upgrade-now">
            {t("membership.upgradeNow")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
