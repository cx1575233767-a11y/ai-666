import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useTranslation } from "react-i18next";
import { Sparkles, TrendingUp, History, Zap, Lock } from "lucide-react";
import { useLocation } from "wouter";

export function MembershipWall() {
  const { t } = useTranslation();
  const [, setLocation] = useLocation();

  const benefits = [
    {
      icon: <Sparkles className="w-5 h-5" />,
      title: t("membership.benefits.unlimited_analysis"),
      description: t("membership.benefits.unlimited_analysis_desc"),
    },
    {
      icon: <History className="w-5 h-5" />,
      title: t("membership.benefits.history_access"),
      description: t("membership.benefits.history_access_desc"),
    },
    {
      icon: <Zap className="w-5 h-5" />,
      title: t("membership.benefits.ai_strategies"),
      description: t("membership.benefits.ai_strategies_desc"),
    },
    {
      icon: <TrendingUp className="w-5 h-5" />,
      title: t("membership.benefits.advanced_indicators"),
      description: t("membership.benefits.advanced_indicators_desc"),
    },
  ];

  return (
    <div className="flex items-center justify-center min-h-[600px] p-6">
      <Card className="max-w-2xl w-full">
        <CardHeader className="text-center space-y-4">
          <div className="mx-auto w-16 h-16 bg-gradient-to-br from-primary/20 to-primary/5 rounded-full flex items-center justify-center">
            <Lock className="w-8 h-8 text-primary" data-testid="icon-lock" />
          </div>
          <div className="space-y-2">
            <Badge variant="outline" className="bg-gradient-to-r from-amber-500/10 to-orange-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20" data-testid="badge-pro-required">
              🔒 {t("membership.pro_required")}
            </Badge>
            <CardTitle className="text-3xl font-bold bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
              {t("membership.upgrade_title")}
            </CardTitle>
            <CardDescription className="text-base">
              {t("membership.upgrade_description")}
            </CardDescription>
          </div>
        </CardHeader>

        <CardContent className="space-y-6">
          <div className="grid gap-4">
            {benefits.map((benefit, index) => (
              <div
                key={index}
                className="flex gap-4 p-4 rounded-lg border bg-card/50 hover-elevate"
                data-testid={`benefit-${index}`}
              >
                <div className="flex-shrink-0 w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center text-primary">
                  {benefit.icon}
                </div>
                <div className="flex-1 space-y-1">
                  <h4 className="font-semibold text-sm">{benefit.title}</h4>
                  <p className="text-sm text-muted-foreground">{benefit.description}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="p-4 bg-muted/50 rounded-lg border">
            <div className="flex items-start gap-3">
              <Sparkles className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
              <div className="space-y-1">
                <h4 className="font-medium text-sm">{t("membership.special_offer")}</h4>
                <p className="text-xs text-muted-foreground">
                  {t("membership.special_offer_desc")}
                </p>
              </div>
            </div>
          </div>
        </CardContent>

        <CardFooter className="flex flex-col gap-3">
          <Button
            className="w-full bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70"
            size="lg"
            onClick={() => setLocation("/billing")}
            data-testid="button-upgrade-to-pro"
          >
            <Sparkles className="w-4 h-4 mr-2" />
            {t("membership.upgrade_button")}
          </Button>
          <p className="text-xs text-center text-muted-foreground">
            {t("membership.payment_methods")}
          </p>
        </CardFooter>
      </Card>
    </div>
  );
}
