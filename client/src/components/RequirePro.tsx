import { ReactNode, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { UpgradeDialog } from "./UpgradeDialog";
import { Button } from "./ui/button";
import { Lock } from "lucide-react";

interface RequireProProps {
  children: ReactNode;
  fallback?: ReactNode;
  showUpgradeButton?: boolean;
}

export function RequirePro({ children, fallback, showUpgradeButton = true }: RequireProProps) {
  const { user } = useAuth();
  const [showUpgradeDialog, setShowUpgradeDialog] = useState(false);
  const isPro = user?.membership === "PRO" || user?.membership === "VIP";

  if (isPro) {
    return <>{children}</>;
  }

  if (fallback) {
    return <>{fallback}</>;
  }

  if (showUpgradeButton) {
    return (
      <>
        <Button
          variant="outline"
          onClick={() => setShowUpgradeDialog(true)}
          className="gap-2"
          data-testid="button-require-pro"
        >
          <Lock className="h-4 w-4" />
          升级到 PRO
        </Button>
        <UpgradeDialog open={showUpgradeDialog} onOpenChange={setShowUpgradeDialog} />
      </>
    );
  }

  return null;
}

interface RequireProButtonProps {
  onClick: () => void;
  children: ReactNode;
  className?: string;
  variant?: "default" | "outline" | "ghost" | "secondary";
}

export function RequireProButton({ onClick, children, className, variant = "default" }: RequireProButtonProps) {
  const { user } = useAuth();
  const [showUpgradeDialog, setShowUpgradeDialog] = useState(false);
  const isPro = user?.membership === "PRO" || user?.membership === "VIP";

  const handleClick = () => {
    if (isPro) {
      onClick();
    } else {
      setShowUpgradeDialog(true);
    }
  };

  return (
    <>
      <Button
        onClick={handleClick}
        className={className}
        variant={variant}
        data-testid="button-require-pro-action"
      >
        {!isPro && <Lock className="h-4 w-4 mr-2" />}
        {children}
      </Button>
      <UpgradeDialog open={showUpgradeDialog} onOpenChange={setShowUpgradeDialog} />
    </>
  );
}
